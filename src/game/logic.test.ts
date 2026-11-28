import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAIN_LIST } from "./content.ts";
import { playTimeReport, simulateCasual } from "./balance.ts";
import { LOCATIONS } from "./content.ts";
import {
  COLS,
  FULL_REFILL_COST,
  Game,
  MAX_TIER,
  REGEN_MS,
  canMerge,
  createGenerator,
  createItem,
  createTool,
  discoveredCount,
  ensureOrders,
  formatClock,
  freshState,
  generatorPrice,
  idx,
  lineFlags,
  normalize,
  orderReady,
  settle,
  xpToNext,
} from "./logic.ts";
import type { Ref } from "./types.ts";

const NOW = 1_700_000_000_000;
const zero = () => 0;

test("fresh board is 7x9 with generators and merge pairs", () => {
  const g = Game.create(NOW);
  assert.equal(g.state.board.length, 63);
  assert.equal(COLS, 7);
  const a = g.state.board[idx(1, 2)];
  const b = g.state.board[idx(2, 2)];
  assert.equal(a?.kind, "item");
  assert.equal(a?.chainId, "coffee");
  assert.equal(b?.kind === "item" && b.tier, 1);
  const gen = g.state.board[idx(0, 8)];
  assert.equal(gen?.kind, "generator");
  assert.equal(g.state.orders.length, 3);
  assert.equal(g.state.orders[0].lines[0].tier, 2);
  assert.equal(g.state.energy, 100);
  assert.equal(g.state.locationId, "beach");
  assert.deepEqual(g.state.unlocked, ["beach"]);
});

test("merging climbs every chain to the top tier and then stops", () => {
  for (const chain of CHAIN_LIST) {
    assert.equal(chain.items.length, MAX_TIER);
    const g = Game.create(NOW);
    g.state.board.fill(null);
    g.state.locked.fill(false);
    let tier = 1;
    while (tier < MAX_TIER) {
      g.state.board[0] = createItem(g.state, chain.id, tier);
      g.state.board[1] = createItem(g.state, chain.id, tier);
      const result = g.move({ where: "board", index: 0 }, { where: "board", index: 1 }, NOW);
      assert.equal(result.ok, true, chain.id);
      const next = g.state.board[1];
      assert.equal(next?.kind, "item");
      if (next?.kind === "item") assert.equal(next.tier, tier + 1);
      assert.equal(g.state.board[0], null);
      tier += 1;
    }
    g.state.board[0] = createItem(g.state, chain.id, MAX_TIER);
    const blocked = g.move({ where: "board", index: 0 }, { where: "board", index: 1 }, NOW);
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.equal(blocked.code, "max-tier");
  }
});

test("different items swap and empty cells receive", () => {
  const g = Game.create(NOW);
  const from: Ref = { where: "board", index: idx(1, 2) };
  const to: Ref = { where: "board", index: idx(5, 3) };
  const result = g.move(from, to, NOW);
  assert.equal(result.ok, true);
  assert.equal(g.state.board[idx(5, 3)]?.chainId, "coffee");
  assert.equal(g.state.board[idx(1, 2)]?.chainId, "tea");
  const empty = g.move({ where: "board", index: idx(5, 3) }, { where: "board", index: idx(6, 6) }, NOW);
  assert.equal(empty.ok, true);
  assert.equal(g.state.board[idx(6, 6)]?.chainId, "coffee");
  assert.equal(g.state.board[idx(5, 3)], null);
});

test("generators merge up to level 4", () => {
  const g = Game.create(NOW);
  g.state.board[idx(6, 8)] = createGenerator(g.state, "coffee", 1);
  let from = idx(6, 8);
  let target = idx(0, 8);
  for (let level = 1; level < 4; level++) {
    const result = g.move({ where: "board", index: from }, { where: "board", index: target }, NOW);
    assert.equal(result.ok, true);
    const piece = g.state.board[target];
    assert.equal(piece?.kind, "generator");
    if (piece?.kind === "generator") assert.equal(piece.level, level + 1);
    if (level < 3) {
      from = idx(5, 8);
      g.state.board[from] = createGenerator(g.state, "coffee", level + 1);
    }
  }
  g.state.board[idx(5, 8)] = createGenerator(g.state, "coffee", 4);
  const blocked = g.move({ where: "board", index: idx(5, 8) }, { where: "board", index: target }, NOW);
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.equal(blocked.code, "max-tier");
});

test("tapping a generator spends one energy and spawns nearby", () => {
  const g = Game.create(NOW);
  const result = g.tap(idx(0, 8), NOW, () => 0);
  assert.equal(result.ok, true);
  assert.equal(g.state.energy, 99);
  const spawned = g.state.board[idx(0, 7)];
  assert.equal(spawned?.kind, "item");
  if (spawned?.kind === "item") {
    assert.equal(spawned.chainId, "coffee");
    assert.equal(spawned.tier, 1);
  }
  assert.equal(g.state.energyAt, NOW);
});

test("higher generator levels can spawn higher tiers", () => {
  const g = Game.create(NOW);
  g.state.board[idx(0, 8)] = createGenerator(g.state, "coffee", 4);
  const result = g.tap(idx(0, 8), NOW, () => 0.999);
  assert.equal(result.ok, true);
  const spawned = g.state.board[idx(0, 7)];
  assert.equal(spawned?.kind === "item" && spawned.tier, 4);
});

test("no energy and a full board do not spend or spawn", () => {
  const g = Game.create(NOW);
  g.state.energy = 0;
  const denied = g.tap(idx(0, 8), NOW);
  assert.equal(denied.ok, false);
  if (!denied.ok) assert.equal(denied.code, "no-energy");
  assert.equal(g.state.board[idx(0, 7)], null);

  const g2 = Game.create(NOW);
  for (let i = 0; i < g2.state.board.length; i++) {
    if (!g2.state.board[i]) g2.state.board[i] = createItem(g2.state, "tea", 1);
  }
  const before = g2.state.energy;
  const full = g2.tap(idx(0, 8), NOW);
  assert.equal(full.ok, false);
  if (!full.ok) assert.equal(full.code, "board-full");
  assert.equal(g2.state.energy, before);
});

test("energy regenerates one point every two minutes and caps at max", () => {
  const state = freshState(NOW);
  state.energy = 50;
  state.energyAt = NOW;
  assert.equal(settle(state, NOW + 30_000), false);
  assert.equal(state.energy, 50);
  assert.equal(settle(state, NOW + REGEN_MS), true);
  assert.equal(state.energy, 51);
  assert.equal(settle(state, NOW + REGEN_MS + REGEN_MS * 2 - 1), true);
  assert.equal(state.energy, 52);
  state.energy = 99;
  state.energyAt = NOW;
  assert.equal(settle(state, NOW + REGEN_MS * 5), true);
  assert.equal(state.energy, 100);
  assert.equal(settle(state, NOW + REGEN_MS * 9), false);
  assert.equal(state.energy, 100);
  assert.equal(formatClock(REGEN_MS), "2:00");
  assert.equal(formatClock(90_000), "1:30");
});

test("tutorial order pays coins after the matching merge", () => {
  const g = Game.create(NOW);
  const merged = g.move({ where: "board", index: idx(1, 2) }, { where: "board", index: idx(2, 2) }, NOW);
  assert.equal(merged.ok, true);
  const order = g.state.orders[0];
  assert.equal(orderReady(g.state, order), true);
  assert.deepEqual(lineFlags(g.state, order), [true]);
  const paid = g.deliver(order.id, NOW, zero);
  assert.equal(paid.ok, true);
  assert.equal(g.state.coins, 75);
  assert.equal(g.state.board[idx(2, 2)], null);
  assert.equal(g.state.orders.length, 3);
  assert.equal(g.state.ordersDone, 1);
  assert.equal(g.state.level, 1);
  const missing = g.deliver(g.state.orders[0].id, NOW, zero);
  if (g.state.orders[0].lines[0].tier === 2) {
    assert.equal(missing.ok, false);
  }
});

test("duplicate lines need two copies, including storage", () => {
  const g = Game.create(NOW);
  g.state.orders = [
    {
      id: "double-tea",
      customerId: "yoru",
      lines: [
        { chainId: "tea", tier: 1 },
        { chainId: "tea", tier: 1 },
      ],
      coins: 10,
      xp: 5,
    },
  ];
  const first = g.deliver("double-tea", NOW, zero);
  assert.equal(first.ok, false);
  g.state.storage[0] = createItem(g.state, "tea", 1);
  const second = g.deliver("double-tea", NOW, zero);
  assert.equal(second.ok, true);
  assert.equal(g.state.coins, 30);
  assert.equal(g.state.board[idx(5, 3)], null);
  assert.equal(g.state.storage[0], null);
});

test("second tutorial order levels the player and leaves a gift bubble", () => {
  const g = Game.create(NOW);
  g.move({ where: "board", index: idx(1, 2) }, { where: "board", index: idx(2, 2) }, NOW);
  g.deliver("tutorial-coffee", NOW, zero);
  g.move({ where: "board", index: idx(4, 2) }, { where: "board", index: idx(5, 2) }, NOW);
  const result = g.deliver("tutorial-berry", NOW, zero);
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.levelUps, [2]);
  assert.equal(g.state.level, 2);
  assert.equal(g.state.xp, 16 + 16 + 4 - xpToNext(1));
  assert.ok(g.state.bubbles.length >= 1);
  assert.equal(g.state.gems, 11);
});

test("coins unlock a second city and travel is gated", () => {
  const g = Game.create(NOW);
  const poor = g.unlock("oldtown", NOW);
  assert.equal(poor.ok, false);
  if (!poor.ok) assert.equal(poor.code, "need-coins");
  g.state.coins = 100;
  const opened = g.unlock("oldtown", NOW);
  assert.equal(opened.ok, true);
  if (opened.ok) assert.equal(opened.story, "oldtown");
  assert.equal(g.state.locationId, "oldtown");
  assert.ok(g.state.unlocked.includes("oldtown"));
  assert.equal(g.state.coins, 0);
  assert.equal(g.state.pendingStory, "oldtown");
  assert.ok(g.state.bubbles.some((p) => p.kind === "item" && p.tier === 3));
  const locked = g.travel("japan");
  assert.equal(locked.ok, false);
  const back = g.travel("beach");
  assert.equal(back.ok, true);
  assert.equal(g.state.locationId, "beach");
});

test("buying a second generator lets it merge", () => {
  const g = Game.create(NOW);
  assert.equal(generatorPrice(g.state, "bake"), 50);
  g.state.coins = 50;
  const bought = g.buyGenerator("bake");
  assert.equal(bought.ok, true);
  assert.equal(g.state.coins, 0);
  const bubble = g.state.bubbles[0];
  assert.equal(bubble?.kind, "generator");
  const placed = g.popBubble();
  assert.equal(placed.ok, true);
  const spot = g.state.board.findIndex((p) => p?.kind === "generator" && p.chainId === "bake" && p.level === 1 && p !== g.state.board[idx(2, 8)]);
  assert.ok(spot >= 0);
  const merged = g.move({ where: "board", index: spot }, { where: "board", index: idx(2, 8) }, NOW);
  assert.equal(merged.ok, true);
  const oven = g.state.board[idx(2, 8)];
  assert.equal(oven?.kind === "generator" && oven.level, 2);
});

test("cannot sell the last generator, can sell items and extras", () => {
  const g = Game.create(NOW);
  const blocked = g.sell({ where: "board", index: idx(0, 8) });
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.equal(blocked.code, "last-generator");
  const sold = g.sell({ where: "board", index: idx(5, 3) });
  assert.equal(sold.ok, true);
  assert.equal(g.state.coins, 22);
  assert.equal(g.state.board[idx(5, 3)], null);
  g.state.board[idx(6, 8)] = createGenerator(g.state, "coffee", 1);
  const extra = g.sell({ where: "board", index: idx(6, 8) });
  assert.equal(extra.ok, true);
  assert.equal(g.state.board[idx(0, 8)]?.kind, "generator");
});

test("storage roundtrip and bubble placement", () => {
  const g = Game.create(NOW);
  assert.equal(g.toStorage(idx(5, 3)).ok, true);
  assert.equal(g.state.storage[0]?.chainId, "tea");
  assert.equal(g.fromStorage(0).ok, true);
  assert.equal(g.state.storage[0], null);
  assert.ok(g.state.board.some((p) => p?.kind === "item" && p.chainId === "tea"));
  for (let i = 0; i < 6; i++) g.state.storage[i] = createItem(g.state, "ice", 1);
  const full = g.toStorage(idx(0, 4));
  assert.equal(full.ok, false);
  if (!full.ok) assert.equal(full.code, "storage-full");
  g.state.bubbles.push(createItem(g.state, "berry", 3));
  assert.equal(g.popBubble().ok, true);
  assert.equal(g.popBubble().ok, false);
});

test("storage can merge", () => {
  const g = Game.create(NOW);
  g.state.storage[0] = createItem(g.state, "tea", 3);
  g.state.storage[1] = createItem(g.state, "tea", 3);
  const result = g.move({ where: "storage", index: 0 }, { where: "storage", index: 1 }, NOW);
  assert.equal(result.ok, true);
  const piece = g.state.storage[1];
  assert.equal(piece?.kind === "item" && piece.tier, 4);
  assert.equal(canMerge(createItem(g.state, "tea", 1), createItem(g.state, "coffee", 1)), false);
});

test("refill spends gems and refuses when short or full", () => {
  const g = Game.create(NOW);
  const full = g.refill("full", NOW);
  assert.equal(full.ok, false);
  g.state.energy = 10;
  g.state.gems = 2;
  const poor = g.refill("part", NOW);
  assert.equal(poor.ok, false);
  assert.equal(g.state.energy, 10);
  g.state.gems = FULL_REFILL_COST;
  const paid = g.refill("full", NOW);
  assert.equal(paid.ok, true);
  assert.equal(g.state.energy, 100);
  assert.equal(g.state.gems, 0);
});

test("save data roundtrips and rejects garbage", () => {
  const g = Game.create(NOW);
  g.state.coins = 77;
  g.state.introSeen = true;
  const copy = normalize(JSON.parse(JSON.stringify(g.state)));
  assert.ok(copy);
  assert.equal(copy?.coins, 77);
  assert.equal(copy?.introSeen, true);
  assert.equal(copy?.board.length, 63);
  assert.equal(normalize(null), null);
  assert.equal(normalize({ v: 2, board: [] }), null);
  const loaded = Game.load(JSON.parse(JSON.stringify(g.state)));
  assert.equal(loaded?.state.coins, 77);
  assert.equal(discoveredCount(g.state, "coffee") >= 1, true);
});

test("a short session can open the old town", () => {
  const g = Game.create(NOW);
  g.move({ where: "board", index: idx(1, 2) }, { where: "board", index: idx(2, 2) }, NOW);
  assert.equal(g.deliver("tutorial-coffee", NOW, zero).ok, true);
  g.move({ where: "board", index: idx(4, 2) }, { where: "board", index: idx(5, 2) }, NOW);
  assert.equal(g.deliver("tutorial-berry", NOW, zero).ok, true);
  assert.ok(g.state.coins >= 100);
  assert.equal(g.unlock("oldtown", NOW).ok, true);
  assert.equal(g.state.unlocked.length, 2);
  ensureOrders(g.state, zero);
  assert.equal(g.state.orders.length, 3);
});

test("locked cells block placement and open for coins", () => {
  const g = Game.create(NOW);
  assert.equal(g.state.locked.filter(Boolean).length, 14);
  assert.equal(g.state.locked[0], true);
  const blocked = g.move({ where: "board", index: idx(1, 2) }, { where: "board", index: 0 }, NOW);
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.equal(blocked.code, "locked");
  g.state.coins = 20;
  const opened = g.clearLock(0);
  assert.equal(opened.ok, true);
  assert.equal(g.state.locked[0], false);
  assert.equal(g.state.coins, 0);
  assert.equal(g.state.cellsOpened, 1);
});

test("scissors split an item and a wildcard merges any chain", () => {
  const g = Game.create(NOW);
  g.state.locked.fill(false);
  g.state.board[0] = createItem(g.state, "coffee", 3);
  g.state.board[1] = createTool(g.state, "scissors", 1);
  const split = g.move({ where: "board", index: 1 }, { where: "board", index: 0 }, NOW);
  assert.equal(split.ok, true);
  assert.equal(g.state.board[0]?.kind === "item" && g.state.board[0].tier, 2);
  assert.equal(g.state.board[1]?.kind === "item" && g.state.board[1].tier, 2);
  g.state.board[2] = createItem(g.state, "tea", 4);
  g.state.board[3] = createTool(g.state, "wild", 1);
  const wild = g.move({ where: "board", index: 3 }, { where: "board", index: 2 }, NOW);
  assert.equal(wild.ok, true);
  assert.equal(g.state.board[2]?.kind === "item" && g.state.board[2].chainId, "tea");
  assert.equal(g.state.board[2]?.kind === "item" && g.state.board[2].tier, 5);
  assert.equal(g.state.board[3], null);
});

test("chests, daily tasks, streak, album and event milestones", () => {
  const g = Game.create(NOW);
  g.state.board[10] = createTool(g.state, "energy", 2);
  g.state.energy = 10;
  const chest = g.openTool({ where: "board", index: 10 }, NOW);
  assert.equal(chest.ok, true);
  assert.equal(g.state.energy, 50);
  g.state.daily.tasks[0].progress = g.state.daily.tasks[0].goal;
  assert.equal(g.claimTask("merge").ok, true);
  assert.equal(g.state.coins, 20 + 40);
  assert.equal(g.claimTask("merge").ok, false);
  g.tick(NOW);
  assert.equal(g.state.streak.count, 1);
  assert.equal(g.claimStreak(NOW).ok, true);
  assert.equal(g.claimStreak(NOW).ok, false);
  g.tick(NOW + 24 * 60 * 60 * 1000);
  assert.equal(g.state.streak.count, 2);
  assert.equal(g.state.streak.claimed, false);
  g.tick(NOW + 3 * 24 * 60 * 60 * 1000);
  assert.equal(g.state.streak.count, 1);
  for (let tier = 1; tier <= MAX_TIER; tier++) g.state.discovered[`berry:${tier}`] = true;
  const album = g.claimAlbum("berry");
  assert.equal(album.ok, true);
  assert.equal(g.claimAlbum("berry").ok, false);
  g.state.event.petals = 15;
  assert.equal(g.claimMilestone(0).ok, true);
  assert.equal(g.claimMilestone(1).ok, false);
  g.state.board[8] = createItem(g.state, "ice", 1);
  const festival = g.deliverEvent("ev-ice", NOW, zero);
  assert.equal(festival.ok, true);
  assert.equal(g.state.event.petals, 15 + 8);
  assert.equal(g.state.event.orders.length, 2);
});

test("decorations change a city and storage can grow", () => {
  const g = Game.create(NOW);
  g.state.stars = 2;
  const first = g.restoreDecor("beach", 0);
  assert.equal(first.ok, true);
  assert.equal(g.state.decor.beach, 1);
  assert.equal(g.state.stars, 0);
  const skip = g.restoreDecor("beach", 2);
  assert.equal(skip.ok, false);
  g.state.coins = 30;
  assert.equal(g.expandStorage().ok, true);
  assert.equal(g.state.storage.length, 7);
  assert.equal(g.state.coins, 0);
});

test("an older save migrates without locking occupied cells", () => {
  const board = Array.from({ length: 63 }, () => null);
  board[0] = { uid: "old", kind: "item", chainId: "coffee", tier: 4 };
  const migrated = normalize({
    v: 1,
    board,
    coins: 12,
    level: 3,
    xp: 1,
    gems: 2,
    energy: 40,
    maxEnergy: 100,
    energyAt: NOW,
    orders: [],
    locationId: "beach",
    unlocked: ["beach"],
    discovered: { "coffee:1": true },
    merges: 4,
    ordersDone: 2,
    introSeen: true,
    sound: true,
    nextUid: 20,
  });
  assert.ok(migrated);
  assert.equal(migrated?.v, 2);
  assert.equal(migrated?.locked[0], false);
  assert.equal(migrated?.locked[1], true);
  assert.equal(migrated?.stars, 0);
  assert.equal(migrated?.board[0]?.kind, "item");
});

test("casual play lasts for weeks and still finishes the map", () => {
  const week = simulateCasual(7);
  const report = playTimeReport();
  assert.equal(LOCATIONS.length, 12);
  assert.ok(week.cities >= 3 && week.cities <= 7);
  assert.ok(report.cityDay >= 28 && report.cityDay <= 60);
  assert.ok(report.decorDay > report.cityDay);
  assert.ok(report.levelDay >= 20 && report.levelDay <= 40);
});
