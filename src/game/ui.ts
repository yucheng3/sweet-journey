import { installAudio, isIOSAudio, noteVisibility, playCheer, playChest, playCoin, playDeny, playMerge, playSpawn, prepAudio, syncMusic } from "./audio";
import { EVENT_MS, decorCoinCost, decorStarCost, lockPrice, storagePrice } from "./balance";
import {
  CHAIN_LIST,
  EVENT_INFO,
  LOCATIONS,
  STREAK_REWARDS,
  THEME,
  albumReward,
  chainColor,
  findCustomer,
  getChain,
  getLocation,
  isChainId,
  locationIndex,
  pieceDetail,
  pieceTitle,
  sellValue,
  spawnHint,
} from "./content";
import {
  faceIcon,
  generatorIcon,
  heroIcon,
  mascotIcon,
  iconBolt,
  iconBook,
  iconBubble,
  iconCoin,
  iconGem,
  iconBag,
  iconHelp,
  iconHome,
  iconMap,
  iconSound,
  iconStar,
  itemIcon,
  landmarkIcon,
  sceneArt,
  toolIcon,
} from "./icons";
import {
  FULL_REFILL_COST,
  MAX_TIER,
  PART_REFILL_AMOUNT,
  PART_REFILL_COST,
  SAVE_KEY,
  Game,
  canMerge,
  countGenerators,
  discoveredCount,
  eventActive,
  formatClock,
  formatLong,
  generatorLevelSeen,
  generatorPrice,
  isLastGenerator,
  lineFlags,
  msUntilFull,
  msUntilNext,
  pieceAt,
  xpToNext,
} from "./logic";
import type { MascotMood } from "./icons";
import type { ChainId, Fx, Piece, Ref, Result } from "./types";

type Modal =
  | { type: "intro" }
  | { type: "energy" }
  | { type: "map" }
  | { type: "codex" }
  | { type: "help" }
  | { type: "chain"; chainId: ChainId; focus: number; gen: boolean }
  | { type: "story"; id: string }
  | { type: "level"; level: number }
  | { type: "reset" }
  | { type: "journey" }
  | { type: "decor" }
  | { type: "sound" }
  | { type: "cell"; index: number };

type Sheet = { where: Ref["where"]; index: number; uid: string } | null;

type PointerState = {
  id: number;
  x: number;
  y: number;
  moved: boolean;
  from: Ref | null;
  wantInfo: boolean;
  timer: number;
};

const queue: Modal[] = [];
let game = Game.create();
let app: HTMLElement;
let topEl: HTMLElement;
let artEl: HTMLElement;
let ordersEl: HTMLElement;
let boardEl: HTMLElement;
let storageEl: HTMLElement;
let dockEl: HTMLElement;
let sheetEl: HTMLElement;
let modalEl: HTMLElement;
let toastEl: HTMLElement;
let fxEl: HTMLElement;
let uiModal: Modal | null = null;
let sheet: Sheet = null;
let armSell = false;
let flash: Fx | null = null;
let pointer: PointerState | null = null;
let dragGhost: HTMLElement | null = null;
let toastTimer = 0;
let seenCoins = -1;
let seenGems = -1;
let saveFailed = false;
let bagOpen = false;
let combo = 0;
let comboAt = 0;

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === '"') return "&quot;";
    return "&#39;";
  });
}

function loadGame(): Game {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return Game.create(Date.now());
    const loaded = Game.load(JSON.parse(raw));
    if (!loaded) return Game.create(Date.now());
    loaded.tick(Date.now());
    return loaded;
  } catch {
    return Game.create(Date.now());
  }
}

function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game.state));
  } catch {
    if (!saveFailed) {
      saveFailed = true;
      toast("這個瀏覽器沒把進度存下來");
    }
  }
}

function toast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 1700);
}

function clockText(now: number): { energy: string; next: string; full: string } {
  const { energy, maxEnergy } = game.state;
  if (energy >= maxEnergy) return { energy: `${energy}/${maxEnergy}`, next: "已滿", full: "已經滿了" };
  return {
    energy: `${energy}/${maxEnergy}`,
    next: formatClock(msUntilNext(game.state, now)),
    full: formatLong(msUntilFull(game.state, now)),
  };
}

function paintClock(): void {
  const now = Date.now();
  const changed = game.tick(now);
  const text = clockText(now);
  app.querySelectorAll<HTMLElement>("[data-bind]").forEach((el) => {
    const key = el.dataset.bind;
    if (key === "energy") el.textContent = text.energy;
    if (key === "next") el.textContent = text.next;
    if (key === "full") el.textContent = text.full;
  });
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const dayLeft = midnight.getTime() - now;
  const block = 4 * 60 * 60 * 1000;
  const left: Record<string, number> = {
    event: game.state.event.startAt + EVENT_MS - now,
    daily: dayLeft,
    streak: dayLeft,
    boost: Math.ceil(now / block) * block - now,
  };
  app.querySelectorAll<HTMLElement>("[data-cd]").forEach((el) => {
    const key = el.dataset.cd ?? "";
    if (key in left) el.textContent = remainLabel(left[key]);
  });
  app.querySelectorAll(".cell.is-gen").forEach((el) => el.classList.toggle("is-dry", game.state.energy <= 0));
  const energyBtn = app.querySelector(".pill.energy");
  energyBtn?.classList.toggle("is-low", game.state.energy < 10);
  if (changed) save();
}

function pieceHTML(piece: Piece, anim = "", delay = ""): string {
  const icon =
    piece.kind === "item" ? itemIcon(piece.chainId, piece.tier) : piece.kind === "generator" ? generatorIcon(piece.chainId) : toolIcon(piece.tool, piece.tier);
  const extra =
    piece.kind === "generator"
      ? `<span class="pips">${[1, 2, 3, 4].map((n) => `<i class="${n <= piece.level ? "on" : ""}"></i>`).join("")}</span><i class="strip" style="background:${chainColor(piece.chainId)}"></i>`
      : `<span class="badge">${piece.tier}</span>`;
  const juicy = piece.kind === "tool" || (piece.kind === "item" && piece.tier >= 8) ? "sparkle" : "";
  const wait = !anim && delay ? ` style="animation-delay:${delay}"` : "";
  return `<span class="piece ${piece.kind === "generator" ? "is-machine" : ""} ${juicy} ${anim}"${wait}>${icon}${extra}</span>`;
}

function sheetPiece(): Piece | null {
  if (!sheet) return null;
  const piece = pieceAt(game.state, sheet);
  if (!piece || piece.uid !== sheet.uid) {
    sheet = null;
    armSell = false;
    return null;
  }
  return piece;
}

function refFrom(el: HTMLElement): Ref | null {
  const where = el.dataset.where;
  const index = Number(el.dataset.i);
  if ((where !== "board" && where !== "storage") || !Number.isInteger(index)) return null;
  return { where, index };
}

function tip(): { text: string; hot: boolean; skip: boolean } {
  if (game.state.guideDone) return { text: getLocation(game.state.locationId).tip, hot: false, skip: false };
  if (game.state.merges === 0) return { text: "教學 1/4　把兩個貓罐頭拖到一起", hot: true, skip: true };
  if (game.state.spawns === 0) return { text: "教學 2/4　點最下方的罐頭機", hot: true, skip: true };
  if (game.state.ordersDone === 0) return { text: "教學 3/4　點綠色點單，交給毛孩", hot: true, skip: true };
  if (!game.state.sawMap) return { text: "教學 4/4　打開地圖，看看下一座城市", hot: true, skip: true };
  return { text: getLocation(game.state.locationId).tip, hot: false, skip: false };
}

function remainLabel(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (days > 0) return `${days}天 ${hours}時`;
  if (hours > 0) return `${hours}時 ${minutes}分`;
  return `${minutes}分 ${total % 60}秒`;
}

function renderTop(): void {
  const state = game.state;
  const loc = getLocation(state.locationId);
  const pct = Math.max(4, Math.min(100, (state.xp / xpToNext(state.level)) * 100));
  const now = Date.now();
  const text = clockText(now);
  const coinPop = seenCoins >= 0 && state.coins > seenCoins;
  const gemPop = seenGems >= 0 && state.gems > seenGems;
  seenCoins = state.coins;
  seenGems = state.gems;
  topEl.innerHTML = `
    <div class="row">
      <button type="button" class="avatar-ring" style="--pct:${pct}%" data-act="open-map" aria-label="${esc(loc.name)}">
        <span class="avatar">${heroIcon()}</span>
        <span class="lv-pip">${state.level}</span>
      </button>
      <button type="button" class="pill energy ${state.energy < 10 ? "is-low" : ""}" data-act="open-energy" aria-label="體力">
        ${iconBolt()}<span data-bind="energy">${text.energy}</span><span class="plus">+</span>
      </button>
      <span class="pill coins ${coinPop ? "pop" : ""}" data-hud="coins">${iconCoin()}<b data-bind="coins">${state.coins}</b><button type="button" class="plus" data-act="open-map" aria-label="地圖">+</button></span>
      <span class="pill gems ${gemPop ? "pop" : ""}" data-hud="gems">${iconGem()}<b>${state.gems}</b><button type="button" class="plus" data-act="open-energy" aria-label="補體力">+</button></span>
      <span class="pill stars" data-hud="stars">${iconStar()}<b>${state.stars}</b></span>
      <button type="button" class="iconbtn" data-act="open-sound" aria-label="聲音">${iconSound(state.sound || state.music)}</button>
    </div>`;
}

function renderEvents(): void {
  const now = Date.now();
  const eventLeft = game.state.event.startAt + EVENT_MS - now;
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const dayLeft = midnight.getTime() - now;
  const block = 4 * 60 * 60 * 1000;
  const boostLeft = Math.ceil(now / block) * block - now;
  const tasksDone = game.state.daily.tasks.filter((task) => task.claimed).length;
  const fairReady = EVENT_INFO.milestones.some((milestone, index) => game.state.event.petals >= milestone.petals && !game.state.event.claimed.includes(index));
  artEl.innerHTML = `
    <button type="button" class="ev petal" data-act="open-journey">
      ${fairReady ? `<em class="badge-n">!</em>` : ""}
      <b>毛孩嘉年華</b>
      <i class="meter"><b style="width:${Math.min(100, (game.state.event.petals / 140) * 100)}%"></b></i>
      <small data-cd="event">${remainLabel(eventLeft)}</small>
    </button>
    <button type="button" class="ev daily" data-act="open-journey">
      <b>每日陪伴 ${tasksDone}/3</b>
      <i class="meter"><b style="width:${(tasksDone / 3) * 100}%"></b></i>
      <small data-cd="daily">${remainLabel(dayLeft)}</small>
    </button>
    <button type="button" class="ev login" data-act="open-journey">
      ${game.state.streak.claimed ? "" : `<em class="badge-n">1</em>`}
      <b>連登 ${game.state.streak.count} 天</b>
      <i class="meter"><b style="width:${((game.state.streak.count % 7) / 7) * 100}%"></b></i>
      <small data-cd="streak">${remainLabel(dayLeft)}</small>
    </button>
    <button type="button" class="ev boost" data-act="open-journey">
      <b>撒嬌 150%</b>
      <i class="meter"><b style="width:70%"></b></i>
      <small data-cd="boost">${remainLabel(boostLeft)}</small>
    </button>`;
}

function renderOrders(): void {
  const scroll = ordersEl.scrollLeft;
  ordersEl.innerHTML = game.state.orders
    .map((order) => {
      const customer = findCustomer(order.customerId);
      const flags = lineFlags(game.state, order);
      const ready = flags.every(Boolean);
      const names = order.lines.map((line) => getChain(line.chainId).items[line.tier - 1]).join("、");
      return `<div class="order ${ready ? "is-ready" : ""}" data-act="deliver" data-id="${esc(order.id)}" role="button" tabindex="0" aria-label="${esc(`${customer.name}想要${names}，獎勵${order.coins}金幣`)}">
        <div class="who">
          <div class="face">${faceIcon(customer.species, customer.skin, customer.hair, customer.look)}</div>
          <div>
            <strong>${esc(customer.name)}</strong>
            <p class="line">${esc(customer.line)}</p>
          </div>
        </div>
        <div class="needs">
          ${order.lines
            .map(
              (line, i) =>
                `<span class="need ${flags[i] ? "have" : ""}">${itemIcon(line.chainId, line.tier)}<i>${line.tier}</i></span>`,
            )
            .join("")}
        </div>
        <div class="foot"><span class="coinb">+${order.coins}</span>${ready ? `<b class="ready-tag">可交付</b>` : ""}</div>
      </div>`;
    })
    .join("");
  ordersEl.scrollLeft = scroll;
}

function renderBoard(): void {
  const mark = flash;
  const wanted = new Set<string>();
  for (const order of game.state.orders) for (const line of order.lines) wanted.add(`${line.chainId}:${line.tier}`);
  const pairCounts = new Map<string, number>();
  for (const piece of game.state.board) {
    if (!piece || piece.kind === "tool") continue;
    const key = piece.kind === "item" ? `i:${piece.chainId}:${piece.tier}` : `g:${piece.chainId}:${piece.level}`;
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
  }
  boardEl.innerHTML = game.state.board
    .map((piece, index) => {
      const classes = ["cell", (Math.floor(index / 7) + (index % 7)) % 2 ? "tile-b" : "tile-a"];
      const locked = !!game.state.locked[index];
      if (locked && !piece) classes.push("is-locked");
      if (!piece) classes.push("is-empty");
      else if (piece.kind === "generator") {
        classes.push("is-gen");
        if (game.state.energy <= 0) classes.push("is-dry");
      } else if (piece.kind !== "tool" && wanted.has(`${piece.chainId}:${piece.tier}`)) classes.push("is-wanted");
      if (piece && piece.kind !== "tool") {
        const key = piece.kind === "item" ? `i:${piece.chainId}:${piece.tier}` : `g:${piece.chainId}:${piece.level}`;
        if ((pairCounts.get(key) ?? 0) >= 2) classes.push("is-pair");
      }
      if (piece?.kind === "item" && game.state.merges === 0 && piece.chainId === "coffee" && piece.tier === 1) classes.push("nudge");
      if (sheet && sheet.where === "board" && sheet.index === index) classes.push("is-selected");
      let anim = "";
      if (mark && mark.where === "board" && mark.index === index && mark.kind !== "swap") {
        anim = mark.kind === "merge" ? "anim-merge" : "anim-spawn";
      }
      const label = piece ? pieceTitle(piece) : locked ? "鎖住的格子" : "空格";
      const bolt = piece?.kind === "generator" ? `<span class="bolt-badge">${iconBolt()}</span>` : "";
      return `<button type="button" class="${classes.join(" ")}" data-where="board" data-i="${index}" aria-label="${esc(label)}">${piece ? pieceHTML(piece, anim, `${(index % 7) * 0.12}s`) : locked ? `<span class="lock">鎖</span>` : ""}${bolt}</button>`;
    })
    .join("");
}

function renderStorage(): void {
  const bubbles = game.state.bubbles;
  const first = bubbles[0];
  const bubble = `<button type="button" class="bubble ${first ? "" : "is-empty"}" data-act="bubble" aria-label="氣泡禮物">${
    first ? pieceHTML(first) : iconBubble()
  }${bubbles.length > 1 ? `<em>${bubbles.length}</em>` : ""}</button>`;
  const slots = game.state.storage
    .map((piece, index) => {
      const selected = sheet && sheet.where === "storage" && sheet.index === index ? "is-selected" : "";
      let anim = "";
      if (flash && flash.where === "storage" && flash.index === index && flash.kind === "merge") anim = "anim-merge";
      const label = piece ? pieceTitle(piece) : "空的收納格";
      return `<button type="button" class="slot ${piece ? "" : "is-empty"} ${selected}" data-where="storage" data-i="${index}" aria-label="${esc(label)}">${piece ? pieceHTML(piece, anim) : ""}</button>`;
    })
    .join("");
  storageEl.classList.toggle("is-shut", !bagOpen);
  storageEl.innerHTML = bubble + slots;
}

function infoCopy(): { title: string; detail: string } {
  const piece = sheetPiece();
  if (piece) {
    const rank = piece.kind === "generator" ? piece.level : piece.tier;
    const verb =
      piece.kind === "generator" ? "點擊收集用品，花費 1 點體力。合成後生產器會升級。" : piece.kind === "item" ? "點擊查看。合成後提升至下一等級。" : pieceDetail(piece);
    return { title: `${pieceTitle(piece)}（等級.${rank}）`, detail: verb };
  }
  const hint = tip();
  return { title: hint.hot ? "跟著做做看" : getLocation(game.state.locationId).name, detail: hint.text };
}

function renderDock(): void {
  const hint = tip();
  const info = infoCopy();
  const packed = game.state.bubbles.length + game.state.storage.filter(Boolean).length;
  dockEl.innerHTML = `
    <div class="infobar">
      <button type="button" class="suitcase" data-act="toggle-bag" aria-label="收納">${iconBag()}${packed ? `<em>${packed}</em>` : ""}</button>
      <div class="info-copy">
        <strong>${esc(info.title)}</strong>
        <span>${esc(info.detail)}${hint.skip ? "" : ""}</span>
      </div>
      ${hint.skip ? `<button type="button" class="skip" data-act="skip-guide">略過</button>` : ""}
    </div>
    <div class="actions slim">
      <button type="button" data-act="open-map">${iconMap()}<span>地圖</span></button>
      <button type="button" data-act="open-decor">${iconHome()}<span>佈置</span></button>
      <button type="button" data-act="open-codex">${iconBook()}<span>圖鑑</span></button>
      <button type="button" data-act="open-journey">${iconHelp()}<span>旅程</span></button>
    </div>`;
}

function renderSheet(): void {
  const piece = sheetPiece();
  if (!piece || !sheet) {
    sheetEl.innerHTML = "";
    return;
  }
  const chainName = piece.kind === "tool" ? "旅途道具" : getChain(piece.chainId).name;
  const placeLabel = sheet.where === "board" ? "收納" : "放到棋盤";
  const placeAct = sheet.where === "board" ? "store" : "place";
  const last = isLastGenerator(game.state, piece);
  const sellLabel = last ? "要留下" : armSell ? "確定出售" : `出售 ${sellValue(piece)}`;
  const sellAct = last ? "last-gen" : "sell";
  const rank = piece.kind === "item" ? `第 ${piece.tier} / ${MAX_TIER} 階` : piece.kind === "generator" ? `等級 ${piece.level} / 4` : "使用說明";
  const extra = piece.kind === "generator" ? spawnHint(piece.level) : "";
  sheetEl.innerHTML = `
    <div class="sheet">
      <button type="button" class="x" data-act="sheet-close" aria-label="關閉">×</button>
      <div class="sheet-main">
        <div class="sheet-icon">${pieceHTML(piece)}</div>
        <div>
          <h3>${esc(pieceTitle(piece))}</h3>
          <p>${esc(chainName)} · ${rank}</p>
          <p>${esc(pieceDetail(piece))}${extra ? ` ${esc(extra)}` : ""}</p>
        </div>
      </div>
      <div class="sheet-actions">
        ${piece.kind === "tool" && (piece.tool === "energy" || piece.tool === "gems") ? `<button type="button" class="primary" data-act="use-tool">打開</button>` : ""}
        ${piece.kind !== "tool" ? `<button type="button" class="act" data-act="open-chain">合成鏈</button>` : ""}
        <button type="button" class="act" data-act="${placeAct}">${placeLabel}</button>
        <button type="button" class="act ${last ? "is-disabled" : ""}" data-act="${sellAct}">${sellLabel}</button>
      </div>
    </div>`;
}

function renderModal(): void {
  modalEl.innerHTML = uiModal ? modalHTML(uiModal) : "";
}

function modalHTML(modal: Modal): string {
  if (modal.type === "intro") {
    return `<div class="backdrop is-center" data-act="noop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" data-act="noop">
      <div class="hero-wrap">${heroIcon()}</div>
      <h2 id="dlg-title">毛孩日記</h2>
      <p class="lead">我是毛毛。行李箱裡有一台罐頭機、一袋飼料，還有想到處開寵物咖啡廳的念頭。</p>
      <p class="lead">每一座城市，都有貓貓狗狗在等一口剛好的好吃。</p>
      <ol class="steps">
        <li>點生產器，花 1 點體力。</li>
        <li>把兩個相同的東西拖到一起。</li>
        <li>綠框點單點一下就送出。</li>
      </ol>
      <button type="button" class="primary" data-act="intro-start">開始看店</button>
    </div></div>`;
  }
  if (modal.type === "energy") {
    const text = clockText(Date.now());
    const full = game.state.energy >= game.state.maxEnergy;
    return sheetDialog(
      "體力",
      `
      <p class="lead" data-bind="energy">${text.energy}</p>
      <p>下一點體力 <strong data-bind="next">${text.next}</strong></p>
      <p>完全恢復約 <span data-bind="full">${text.full}</span>。每 2 分鐘恢復 1 點，離開頁面也會繼續算。</p>
      ${
        full
          ? `<p class="lead">體力是滿的，去陪毛孩玩吧。</p>`
          : `<div class="stack">
              <button type="button" class="primary ${game.state.gems < FULL_REFILL_COST ? "is-disabled" : ""}" data-act="refill-full">用 ${FULL_REFILL_COST} 寶石補滿</button>
              <button type="button" class="act ${game.state.gems < PART_REFILL_COST ? "is-disabled" : ""}" data-act="refill-part">用 ${PART_REFILL_COST} 寶石恢復 ${PART_REFILL_AMOUNT}</button>
            </div>`
      }
      <p>這些寶石是旅途中得到的，不能用真實的錢買。</p>`,
    );
  }
  if (modal.type === "map") return sheetDialog("世界地圖", mapHTML(), true);
  if (modal.type === "decor") return sheetDialog("佈置這座城市", decorHTML(), true);
  if (modal.type === "journey") return sheetDialog("旅程", journeyHTML(), true);
  if (modal.type === "sound") return sheetDialog("聲音", soundHTML());
  if (modal.type === "cell") return cellHTML(modal.index);
  if (modal.type === "codex") return sheetDialog("毛孩圖鑑", codexHTML(), true);
  if (modal.type === "help") return sheetDialog("怎麼玩", helpHTML(), true);
  if (modal.type === "chain") return sheetDialog(getChain(modal.chainId).name, chainHTML(modal), true);
  if (modal.type === "story") {
    const loc = getLocation(modal.id);
    return `<div class="backdrop" data-act="close"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" data-act="noop">
      <div class="hero-wrap">${landmarkIcon(loc.id)}</div>
      <h2 id="dlg-title">${esc(loc.name)}</h2>
      <p class="lead">${esc(loc.story)}</p>
      <p>禮物放在氣泡裡，點一下就能放到棋盤。</p>
      <button type="button" class="primary" data-act="close">開始看店</button>
    </div></div>`;
  }
  if (modal.type === "level") {
    return `<div class="backdrop is-center level-up" data-act="close"><div class="rays" aria-hidden="true"></div><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" data-act="noop">
      <div class="hero-wrap">${heroIcon()}</div>
      <p class="lead">升級了</p>
      <h2 id="dlg-title">Lv.${modal.level}</h2>
      <p class="lead">毛孩又多認識你一點。寶石 +3，氣泡裡有一份小禮物。</p>
      <button type="button" class="primary" data-act="close">太好了</button>
    </div></div>`;
  }
  return `<div class="backdrop" data-act="close"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" data-act="noop">
    <h2 id="dlg-title">重新開始？</h2>
    <p class="lead">這台裝置上的毛孩日記會全部清掉，沒辦法復原。</p>
    <div class="stack">
      <button type="button" class="primary" data-act="reset-yes">確定清除</button>
      <button type="button" class="act" data-act="close">再想想</button>
    </div>
  </div></div>`;
}

function sheetDialog(title: string, body: string, tall = false): string {
  return `<div class="backdrop" data-act="close"><div class="dialog ${tall ? "tall" : ""}" role="dialog" aria-modal="true" aria-labelledby="dlg-title" data-act="noop">
    <h2 id="dlg-title">${esc(title)}</h2>
    ${body}
    <button type="button" class="act" data-act="close" style="width:100%;margin-top:8px">關閉</button>
  </div></div>`;
}

function mapHTML(): string {
  const state = game.state;
  const cards = LOCATIONS.map((loc) => {
    const unlocked = state.unlocked.includes(loc.id);
    const here = state.locationId === loc.id;
    let action = "";
    if (here) action = `<strong>看店中</strong>`;
    else if (unlocked) action = `<button type="button" class="act" data-act="travel" data-id="${loc.id}">前往</button>`;
    else action = `<button type="button" class="primary" data-act="unlock" data-id="${loc.id}" style="min-height:36px">用 ${loc.cost} 金幣解鎖</button>`;
    return `<article class="loc-card ${here ? "is-here" : ""} ${unlocked ? "" : "is-locked"}">
      <div class="mark">${landmarkIcon(loc.id)}</div>
      <div>
        <h3>${esc(loc.name)}</h3>
        <div class="region">${esc(loc.chapter)} · ${esc(loc.region)}${loc.cost ? ` · ${loc.cost} 金幣` : ""}</div>
        <p>${unlocked ? esc(loc.story) : "這座城市還在路程上。"}</p>
        <div class="loc-actions">${action}</div>
      </div>
    </article>`;
  }).join("");
  const shop = CHAIN_LIST.map((chain) => {
    const owned = countGenerators(state, chain.id);
    const price = generatorPrice(state, chain.id);
    return `<div class="shop-row">
      ${generatorIcon(chain.id)}
      <div class="grow"><strong>${esc(chain.generators[0])}</strong><span>已有 ${owned} 台</span></div>
      <button type="button" class="act ${state.coins < price ? "is-disabled" : ""}" data-act="buy-gen" data-chain="${chain.id}">${price} 金幣</button>
    </div>`;
  }).join("");
  return `<div class="wallet"><span class="pill">${iconCoin()}<b>${state.coins}</b></span><span class="pill">${iconStar()}<b>${state.stars}</b></span><span class="pill">${iconGem()}<b>${state.gems}</b></span></div>
    <p>已解鎖 ${state.unlocked.length} / ${LOCATIONS.length} 座城市</p>
    ${cards}
    <h3>用品店</h3>
    <p>再買一台相同的生產器，就能拖在一起升級。等級愈高，愈容易拿到好東西。</p>
    ${shop}`;
}

function codexHTML(): string {
  const rows = CHAIN_LIST.map((chain) => {
    const found = discoveredCount(game.state, chain.id);
    const seen = generatorLevelSeen(game.state, chain.id);
    const ready = found >= MAX_TIER && !game.state.albumClaimed[chain.id];
    const reward = albumReward(chain.id);
    return `<div class="shop-row">
      <button type="button" data-act="open-chain" data-chain="${chain.id}">${itemIcon(chain.id, Math.max(1, found))}</button>
      <span class="grow"><strong>${esc(chain.name)}</strong><span>${esc(chain.blurb)} · ${chain.noun} Lv.${seen || 1}</span>
      <i class="meter"><b style="width:${(found / MAX_TIER) * 100}%"></b></i></span>
      <b>${found}/${MAX_TIER}</b>
      ${ready ? `<button type="button" class="act" data-act="claim-album" data-chain="${chain.id}">領 ${reward.gems} 寶石</button>` : game.state.albumClaimed[chain.id] ? `<span>已領</span>` : ""}
    </div>`;
  }).join("");
  return `<div class="codex">${rows}</div>`;
}

function chainHTML(modal: Extract<Modal, { type: "chain" }>): string {
  const chain = getChain(modal.chainId);
  const gens = chain.generators
    .map((name, index) => {
      const level = index + 1;
      const seen = !!game.state.discovered[`g:${chain.id}:${level}`];
      const focus = modal.gen && modal.focus === level;
      return `<div class="${seen ? "" : "locked"} ${focus ? "focus" : ""}">${generatorIcon(chain.id)}<span>${seen ? esc(name) : "尚未擁有"}</span></div>`;
    })
    .join("");
  const items = chain.items
    .map((name, index) => {
      const tier = index + 1;
      const seen = !!game.state.discovered[`${chain.id}:${tier}`];
      const focus = !modal.gen && modal.focus === tier;
      return `<li class="${seen ? "" : "locked"} ${focus ? "focus" : ""}"><span class="n">${tier}</span>${itemIcon(chain.id, tier)}<span>${esc(name)}</span></li>`;
    })
    .join("");
  return `<p>${esc(chain.blurb)}</p><div class="gen-grid">${gens}</div><ol class="ladder">${items}</ol>`;
}

function helpHTML(): string {
  return `<p class="lead">毛毛帶著罐頭機環遊世界。請幫這間寵物咖啡廳完成貓貓狗狗的點單。</p>
    <ol class="steps">
      <li>點最下方的生產器，花 1 點體力拿出用品。棋盤滿了就不會扣體力。</li>
      <li>按住一個物品，拖到另一個相同的物品上，就會變成下一階。生產器也可以這樣升級。</li>
      <li>上方點單亮綠框時，點一下就能交付，獲得金幣和經驗。</li>
      <li>金幣可以在地圖解鎖新的城市。兩座以上的城市，點單會不一樣。</li>
      <li>體力上限 100，每 2 分鐘恢復 1 點。不夠時可以用寶石補充，沒有真實付款。</li>
      <li>長按生產器可以看說明。拆罐剪能拆開用品，萬用肉泥能幫忙合成。</li>
      <li>上方兩排格子要用金幣打開。佈置會改變城市風景。每日陪伴、連登和毛孩嘉年華都在「旅程」。</li>
    </ol>
    <div class="stats">
      <div class="stat"><b>${game.state.merges}</b><span>次合成</span></div>
      <div class="stat"><b>${game.state.ordersDone}</b><span>張點單</span></div>
      <div class="stat"><b>Lv.${game.state.level}</b><span>等級</span></div>
    </div>
    <button type="button" class="texty" data-act="reset-ask">清除這台裝置上的進度</button>`;
}

function decorHTML(): string {
  const id = game.state.locationId;
  const loc = getLocation(id);
  const have = game.state.decor[id] ?? 0;
  const city = locationIndex(id);
  const rows = loc.decors
    .map((decor, index) => {
      const done = index < have;
      const next = index === have;
      const coins = decorCoinCost(city, index);
      const stars = decorStarCost(index);
      const price = [coins ? `${coins} 金幣` : "", stars ? `${stars} 星` : ""].filter(Boolean).join(" + ");
      return `<div class="shop-row ${done ? "is-done" : ""}">
        <div class="grow"><strong>${esc(decor.name)}</strong><span>${esc(decor.blurb)}</span></div>
        ${done ? `<b>已放好</b>` : next ? `<button type="button" class="act" data-act="restore" data-id="${id}" data-i="${index}">${price}</button>` : `<span>之後</span>`}
      </div>`;
    })
    .join("");
  return `<div class="preview">${sceneArt(id, have)}</div><p>${esc(loc.chapter)}　${esc(loc.name)}</p>${rows}
    <button type="button" class="act" data-act="expand-storage" style="width:100%">擴充收納（${game.state.storage.length}/${12}）　${storagePrice(game.state.storage.length)} 金幣</button>`;
}

function journeyHTML(): string {
  const state = game.state;
  const tasks = state.daily.tasks
    .map((task) => {
      const name = task.kind === "merge" ? "合成" : task.kind === "deliver" ? "交付點單" : "消耗體力";
      const ready = task.progress >= task.goal && !task.claimed;
      return `<div class="shop-row"><div class="grow"><strong>${name}</strong><span>${task.progress} / ${task.goal}</span><i class="meter"><b style="width:${Math.min(100, (task.progress / task.goal) * 100)}%"></b></i></div>
        ${task.claimed ? `<b>已領</b>` : `<button type="button" class="act ${ready ? "" : "is-disabled"}" data-act="claim-task" data-id="${task.id}">領取</button>`}</div>`;
    })
    .join("");
  const streak = STREAK_REWARDS.map((_, index) => `<i class="${index < state.streak.count % 7 || (state.streak.claimed && index === (state.streak.count - 1) % 7) ? "on" : ""}">${index + 1}</i>`).join("");
  const active = eventActive(state, Date.now());
  const milestones = EVENT_INFO.milestones.map((milestone, index) => {
    const claimed = state.event.claimed.includes(index);
    const ready = state.event.petals >= milestone.petals && !claimed;
    return `<button type="button" class="act ${ready ? "" : "is-disabled"}" data-act="claim-milestone" data-i="${index}">${milestone.petals}　${esc(milestone.label)}${claimed ? " ✓" : ""}</button>`;
  }).join("");
  const eventOrders = state.event.orders
    .map((order) => {
      const ready = lineFlags(state, order).every(Boolean);
      const name = getChain(order.lines[0].chainId).items[order.lines[0].tier - 1];
      return `<button type="button" class="order ${ready ? "is-ready" : ""}" data-act="deliver-event" data-id="${esc(order.id)}"><strong>${esc(name)}</strong><span class="coinb">爪印 +${order.petals ?? 0}</span></button>`;
    })
    .join("");
  return `<h3>連登 ${state.streak.count} 天</h3><div class="streak">${streak}</div>
    <button type="button" class="primary" data-act="claim-streak">${state.streak.claimed ? "今天領過了" : "領取今天的連登"}</button>
    <h3>每日任務</h3>${tasks}
    <h3>${esc(EVENT_INFO.name)}</h3>
    <p>${active ? esc(EVENT_INFO.blurb) : "這次嘉年華結束了，下一趟旅行還會再遇到。"}　爪印 ${state.event.petals}</p>
    <div class="event-orders">${eventOrders}</div>
    <div class="stack">${milestones}</div>
    <button type="button" class="texty" data-act="open-help">怎麼玩</button>`;
}

function soundHTML(): string {
  return `<div class="stack">
      <button type="button" class="sound-toggle ${game.state.sound ? "is-on" : ""}" data-act="toggle-sfx"><b>音效</b><span>${game.state.sound ? "開著" : "關了"}</span></button>
      <button type="button" class="sound-toggle ${game.state.music ? "is-on" : ""}" data-act="toggle-music"><b>音樂</b><span>${game.state.music ? "開著" : "關了"}</span></button>
      <button type="button" class="act" data-act="mute-all">全部靜音</button>
      <p class="sound-note">聽不到聲音？請關閉靜音模式，再點一下畫面。</p>
    </div>`;
}

function cellHTML(index: number): string {
  const price = lockPrice(game.state.cellsOpened);
  return `<div class="backdrop" data-act="close"><div class="dialog" role="dialog" aria-modal="true" data-act="noop">
    <h2 id="dlg-title">打開這一格</h2>
    <p class="lead">棋盤會一格一格變大。這一格要 ${price} 金幣。</p>
    <button type="button" class="primary" data-act="clear-cell" data-i="${index}">花 ${price} 金幣打開</button>
  </div></div>`;
}

function render(): void {
  try {
    sheetPiece();
    app.dataset.loc = game.state.locationId;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME[game.state.locationId] ?? "#1f8a96");
    document.title = `毛孩日記 · ${getLocation(game.state.locationId).name}`;
    renderTop();
    renderEvents();
    renderOrders();
    renderBoard();
    renderStorage();
    flash = null;
    renderDock();
    renderSheet();
    renderModal();
  } catch (err) {
    console.error(err);
    modalEl.innerHTML = `<div class="backdrop is-center" data-act="noop"><div class="dialog" data-act="noop"><h2>攤子暫時打不開</h2><p>進度還在，可以重新整理，或清除後重來。</p><button type="button" class="primary" data-act="reset-yes">重新開始</button></div></div>`;
  }
}

function closeModal(): void {
  if (uiModal?.type === "story") game.state.pendingStory = null;
  uiModal = queue.shift() ?? null;
  save();
  render();
}

function openSheet(ref: Ref): void {
  const piece = pieceAt(game.state, ref);
  if (!piece) return;
  sheet = { where: ref.where, index: ref.index, uid: piece.uid };
  armSell = false;
  render();
}

function showModal(modal: Modal): void {
  uiModal = modal;
  render();
}

function burst(el: Element, color: string): void {
  const rect = el.getBoundingClientRect();
  const node = document.createElement("div");
  node.className = "burst";
  node.style.left = `${rect.left + rect.width / 2}px`;
  node.style.top = `${rect.top + rect.height / 2}px`;
  for (let i = 0; i < 14; i++) {
    const bit = document.createElement("i");
    const angle = (Math.PI * 2 * i) / 14 + (i % 2) * 0.2;
    const dist = 22 + (i % 4) * 10;
    const kind = i % 3 === 0 ? "star" : i % 3 === 1 ? "heart" : "spark";
    bit.className = kind;
    if (kind === "spark") bit.style.background = "#fff";
    else if (kind === "heart") bit.style.background = "#ff5d93";
    else bit.style.background = i % 2 ? color : "#ffe56a";
    bit.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    bit.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    node.appendChild(bit);
  }
  fxEl.appendChild(node);
  window.setTimeout(() => node.remove(), 700);
}

function flyTo(from: DOMRect | null | undefined, selector: string, color: string, count: number): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    app.querySelector(selector)?.classList.add("pop");
    return;
  }
  const target = app.querySelector(selector);
  if (!target) return;
  const end = target.getBoundingClientRect();
  const sx = from ? from.left + from.width / 2 : window.innerWidth / 2;
  const sy = from ? from.top : window.innerHeight * 0.42;
  const ex = end.left + end.width * 0.35;
  const ey = end.top + end.height / 2;
  const n = Math.min(8, Math.max(3, count));
  for (let i = 0; i < n; i++) {
    const node = document.createElement("i");
    node.className = "flyer";
    node.style.background = color;
    fxEl.appendChild(node);
    const cx = (sx + ex) / 2 + (i - n / 2) * 26;
    const cy = Math.min(sy, ey) - 70 - (i % 3) * 16;
    const start = performance.now() + i * 36;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 520);
      if (t < 0) {
        window.requestAnimationFrame(step);
        return;
      }
      const u = 1 - t;
      const x = u * u * sx + 2 * u * t * cx + t * t * ex;
      const y = u * u * sy + 2 * u * t * cy + t * t * ey;
      node.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1.15 - t * 0.35})`;
      if (t < 1) window.requestAnimationFrame(step);
      else {
        node.remove();
        target.classList.remove("pop");
        void (target as HTMLElement).offsetWidth;
        target.classList.add("pop");
      }
    };
    window.requestAnimationFrame(step);
  }
}

function showChest(origin: DOMRect | null | undefined, gems: boolean): void {
  playChest(game.state.sound);
  buzz(12);
  const node = document.createElement("div");
  node.className = "chest-pop";
  node.innerHTML = toolIcon("energy", 2);
  const x = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
  const y = origin ? origin.top + origin.height / 2 : window.innerHeight * 0.55;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  fxEl.appendChild(node);
  window.setTimeout(() => node.remove(), 760);
  window.setTimeout(() => {
    flyTo(origin, gems ? "[data-hud='gems']" : ".pill.energy", gems ? "#8b7cf7" : "#7ad7f0", gems ? 6 : 5);
    burstAt(x, y, gems ? "#b7a8ff" : "#7ad7f0");
  }, 420);
}

function burstAt(x: number, y: number, color: string): void {
  const node = document.createElement("div");
  node.className = "burst";
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  for (let i = 0; i < 10; i++) {
    const bit = document.createElement("i");
    const angle = (Math.PI * 2 * i) / 10;
    bit.className = i % 2 ? "heart" : "spark";
    bit.style.background = i % 2 ? "#ff5d93" : color;
    bit.style.setProperty("--dx", `${Math.cos(angle) * (18 + i * 3)}px`);
    bit.style.setProperty("--dy", `${Math.sin(angle) * (18 + i * 3)}px`);
    node.appendChild(bit);
  }
  fxEl.appendChild(node);
  window.setTimeout(() => node.remove(), 700);
}

function floatText(origin: DOMRect | null | undefined, text: string): void {
  const node = document.createElement("div");
  node.className = "floater";
  node.textContent = text;
  const x = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
  const y = origin ? origin.top : 140;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  fxEl.appendChild(node);
  window.setTimeout(() => node.remove(), 800);
}

function shake(big = false): void {
  app.classList.remove("shake", "shake-big");
  void app.offsetWidth;
  app.classList.add(big ? "shake-big" : "shake");
}

function buzz(ms: number): void {
  if (!("vibrate" in navigator)) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* Safari often ignores this. */
  }
}

let cheerFace = "";
let mascotTimer = 0;
const MASCOT_LINES = ["奶芙和豆豆在這裡！", "再合成一個嘛", "汪，好香", "喵～"];
let mascotLine = 0;

function pokeMascot(mood: MascotMood, line: string): void {
  const btn = document.getElementById("mascot");
  const body = document.getElementById("mascot-body");
  const say = document.getElementById("mascot-say");
  if (!btn || !body || !say) return;
  body.innerHTML = mascotIcon(mood);
  say.textContent = line;
  say.hidden = false;
  btn.classList.remove("is-happy", "is-cheer", "is-wow");
  if (mood !== "idle") btn.classList.add(`is-${mood}`);
  window.clearTimeout(mascotTimer);
  mascotTimer = window.setTimeout(() => {
    body.innerHTML = mascotIcon("idle");
    say.hidden = true;
    btn.classList.remove("is-happy", "is-cheer", "is-wow");
  }, 1600);
}

function showMuteHint(show: boolean): void {
  const hint = document.getElementById("mute-hint");
  if (!hint) return;
  const want = show && isIOSAudio() && (game.state.sound || game.state.music);
  hint.hidden = !want;
}

function cheer(coins?: number): void {
  const node = document.createElement("div");
  node.className = "cheer";
  node.innerHTML = `${cheerFace ? `<span class="cheer-face">${cheerFace}</span>` : ""}<b>謝謝！</b>${coins ? `<small>+${coins} 金幣</small>` : "<small>毛孩好開心</small>"}`;
  fxEl.appendChild(node);
  window.setTimeout(() => node.remove(), 1100);
  buzz(18);
}

function applyResult(result: Result, origin?: DOMRect | null, closeOnSuccess = false): void {
  if (!result.ok) {
    if (result.code === "no-energy") uiModal = { type: "energy" };
    toast(result.message);
    playDeny(game.state.sound);
    render();
    return;
  }
  sheet = null;
  armSell = false;
  if (result.fx) flash = result.fx;
  if (result.levelUps.length || result.story) {
    queue.length = 0;
    if (result.levelUps.length) {
      uiModal = { type: "level", level: result.levelUps[result.levelUps.length - 1] };
      if (result.story) queue.push({ type: "story", id: result.story });
    } else if (result.story) uiModal = { type: "story", id: result.story };
  } else if (closeOnSuccess) uiModal = null;
  save();
  const fx = result.fx;
  render();
  if (result.message) toast(result.message);
  if (result.float?.coins) {
    floatText(origin, `+${result.float.coins}`);
    playCoin(game.state.sound);
    flyTo(origin, "[data-hud='coins']", "#f0b429", Math.min(7, 3 + Math.floor(result.float.coins / 20)));
  }
  if (result.levelUps.length) {
    playCheer(game.state.sound);
    shake(true);
    flyTo(null, "[data-hud='gems']", "#8b7cf7", 5);
    buzz(28);
  }
  if (fx?.kind === "cheer") {
    playCheer(game.state.sound);
    burstAt(window.innerWidth / 2, window.innerHeight * 0.38, "#ff8ac4");
    if (!result.levelUps.length) cheer(result.float?.coins);
    pokeMascot("cheer", "毛孩笑了～");
  }
  if (fx?.kind === "chest") {
    const gems = (result.message ?? "").includes("寶石");
    showChest(origin, gems);
    pokeMascot("wow", "哇，打開了！");
  }
  if (result.levelUps.length) pokeMascot("cheer", "升級囉！");
  if (fx && (fx.kind === "merge" || fx.kind === "spawn")) {
    if (fx.kind === "merge") {
      const now = Date.now();
      combo = now - comboAt < 2400 ? combo + 1 : 1;
      comboAt = now;
      playMerge(game.state.sound, fx.tier ?? 1, combo);
      shake((fx.tier ?? 1) >= 4 || combo >= 3);
      buzz((fx.tier ?? 1) >= 6 || combo >= 3 ? 18 : 10);
      if (combo >= 2) floatText(origin, `連擊 ×${combo}`);
      pokeMascot(combo >= 3 ? "cheer" : "happy", combo >= 3 ? "連擊好厲害！" : "合在一起啦！");
    } else playSpawn(game.state.sound);
    window.requestAnimationFrame(() => {
      const el = app.querySelector(`[data-where="${fx.where}"][data-i="${fx.index}"]`);
      if (!el) return;
      const piece = pieceAt(game.state, { where: fx.where, index: fx.index });
      burst(el, piece && piece.kind !== "tool" ? chainColor(piece.chainId) : "#ffd56a");
    });
  }
}

function doAct(el: HTMLElement, origin?: DOMRect): void {
  const act = el.dataset.act ?? "";
  if (!act || act === "noop") return;
  if (act !== "sell") armSell = false;
  if (act === "close" || act === "close-story") {
    closeModal();
    return;
  }
  if (act === "intro-start") {
    game.state.introSeen = true;
    uiModal = null;
    save();
    render();
    return;
  }
  if (act === "open-map") {
    game.state.sawMap = true;
    save();
    return showModal({ type: "map" });
  }
  if (act === "open-codex") return showModal({ type: "codex" });
  if (act === "open-decor") return showModal({ type: "decor" });
  if (act === "open-journey") return showModal({ type: "journey" });
  if (act === "open-sound") return showModal({ type: "sound" });
  if (act === "open-help") return showModal({ type: "help" });
  if (act === "skip-guide") {
    game.state.guideDone = true;
    save();
    render();
    return;
  }
  if (act === "dismiss-hint") {
    localStorage.setItem("sweet-journey-mute-hint", "1");
    const hint = document.getElementById("mute-hint");
    if (hint) hint.hidden = true;
    return;
  }
  if (act === "mascot") {
    pokeMascot("happy", MASCOT_LINES[mascotLine % MASCOT_LINES.length]);
    mascotLine += 1;
    playSpawn(game.state.sound);
    return;
  }
  if (act === "toggle-bag") {
    bagOpen = !bagOpen;
    render();
    return;
  }
  if (act === "open-energy") return showModal({ type: "energy" });
  if (act === "reset-ask") return showModal({ type: "reset" });
  if (act === "sheet-close") {
    sheet = null;
    armSell = false;
    render();
    return;
  }
  if (act === "toggle-sfx") {
    game.state.sound = !game.state.sound;
    save();
    render();
    if (game.state.sound) playSpawn(true);
    return;
  }
  if (act === "toggle-music") {
    game.state.music = !game.state.music;
    save();
    syncMusic(game.state.music);
    render();
    return;
  }
  if (act === "mute-all") {
    game.state.sound = false;
    game.state.music = false;
    syncMusic(false);
    save();
    render();
    return;
  }
  if (act === "last-gen") {
    toast("最後一台不能賣，不然這條用品就做不出來了");
    return;
  }
  if (act === "open-chain") {
    const raw = el.dataset.chain;
    if (raw && isChainId(raw)) {
      uiModal = { type: "chain", chainId: raw, focus: 1, gen: false };
      render();
      return;
    }
    const piece = sheetPiece();
    if (!piece || piece.kind === "tool") return;
    uiModal = {
      type: "chain",
      chainId: piece.chainId,
      focus: piece.kind === "item" ? piece.tier : piece.level,
      gen: piece.kind === "generator",
    };
    render();
    return;
  }
  if (act === "sell") {
    if (!sheet) return;
    if (!armSell) {
      armSell = true;
      render();
      return;
    }
    applyResult(game.sell(sheet), origin);
    return;
  }
  if (act === "store" && sheet && sheet.where === "board") {
    applyResult(game.toStorage(sheet.index));
    return;
  }
  if (act === "place" && sheet && sheet.where === "storage") {
    applyResult(game.fromStorage(sheet.index));
    return;
  }
  if (act === "bubble") {
    applyResult(game.popBubble());
    return;
  }
  if (act === "use-tool" && sheet) {
    applyResult(game.openTool(sheet, Date.now()), origin, true);
    return;
  }
  if (act === "clear-cell") {
    applyResult(game.clearLock(Number(el.dataset.i)), null, true);
    return;
  }
  if (act === "expand-storage") {
    applyResult(game.expandStorage());
    return;
  }
  if (act === "restore" && el.dataset.id) {
    applyResult(game.restoreDecor(el.dataset.id, Number(el.dataset.i)));
    return;
  }
  if (act === "claim-task" && el.dataset.id) {
    applyResult(game.claimTask(el.dataset.id));
    return;
  }
  if (act === "claim-streak") {
    applyResult(game.claimStreak(Date.now()));
    return;
  }
  if (act === "claim-milestone") {
    applyResult(game.claimMilestone(Number(el.dataset.i)));
    return;
  }
  if (act === "claim-album" && el.dataset.chain && isChainId(el.dataset.chain)) {
    applyResult(game.claimAlbum(el.dataset.chain));
    return;
  }
  if (act === "deliver-event" && el.dataset.id) {
    applyResult(game.deliverEvent(el.dataset.id, Date.now()), origin);
    return;
  }
  if (act === "deliver" && el.dataset.id) {
    const order = game.state.orders.find((item) => item.id === el.dataset.id);
    if (order) {
      const customer = findCustomer(order.customerId);
      cheerFace = faceIcon(customer.species, customer.skin, customer.hair, customer.look);
    }
    applyResult(game.deliver(el.dataset.id, Date.now()), origin);
    return;
  }
  if (act === "unlock" && el.dataset.id) {
    applyResult(game.unlock(el.dataset.id, Date.now()));
    return;
  }
  if (act === "travel" && el.dataset.id) {
    applyResult(game.travel(el.dataset.id), null, true);
    return;
  }
  if (act === "buy-gen" && el.dataset.chain && isChainId(el.dataset.chain)) {
    applyResult(game.buyGenerator(el.dataset.chain));
    return;
  }
  if (act === "refill-full") {
    applyResult(game.refill("full", Date.now()), null, true);
    return;
  }
  if (act === "refill-part") {
    applyResult(game.refill("part", Date.now()), null, true);
    return;
  }
  if (act === "reset-yes") {
    game.reset(Date.now());
    sheet = null;
    armSell = false;
    queue.length = 0;
    uiModal = { type: "intro" };
    seenCoins = -1;
    seenGems = -1;
    save();
    render();
  }
}

function handleTap(target: Element | null): void {
  if (!target) return;
  const actEl = target.closest<HTMLElement>("[data-act]");
  if (actEl) {
    doAct(actEl, actEl.getBoundingClientRect());
    return;
  }
  const cell = target.closest<HTMLElement>("[data-where]");
  if (!cell) return;
  const ref = refFrom(cell);
  if (!ref) return;
  const piece = pieceAt(game.state, ref);
  if (!piece) {
    if (ref.where === "board" && game.state.locked[ref.index]) {
      showModal({ type: "cell", index: ref.index });
      return;
    }
    if (sheet) {
      sheet = null;
      armSell = false;
      render();
    }
    return;
  }
  if (piece.kind === "tool" && (piece.tool === "energy" || piece.tool === "gems")) {
    applyResult(game.openTool(ref, Date.now()), cell.getBoundingClientRect());
    return;
  }
  if (piece.kind === "generator" && ref.where === "board") {
    applyResult(game.tap(ref.index, Date.now()));
    return;
  }
  openSheet(ref);
}

function clearDrag(): void {
  dragGhost?.remove();
  dragGhost = null;
  app.querySelectorAll(".is-dragging,.can-merge,.can-receive,.can-swap").forEach((el) => {
    el.classList.remove("is-dragging", "can-merge", "can-receive", "can-swap");
  });
}

function startDrag(from: Ref, x: number, y: number, pointerId: number): void {
  const piece = pieceAt(game.state, from);
  const cell = app.querySelector<HTMLElement>(`[data-where="${from.where}"][data-i="${from.index}"]`);
  if (!piece || !cell) return;
  cell.classList.add("is-dragging");
  const ghost = document.createElement("div");
  ghost.className = "ghost";
  ghost.innerHTML = pieceHTML(piece);
  const rect = cell.getBoundingClientRect();
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  ghost.style.left = `${x}px`;
  ghost.style.top = `${y}px`;
  fxEl.appendChild(ghost);
  dragGhost = ghost;
  try {
    app.setPointerCapture(pointerId);
  } catch {
    /* ignore */
  }
}

function highlight(x: number, y: number, from: Ref): void {
  app.querySelectorAll(".can-merge,.can-receive,.can-swap").forEach((el) => {
    el.classList.remove("can-merge", "can-receive", "can-swap");
  });
  const under = document.elementFromPoint(x, y);
  const cell = under instanceof Element ? under.closest<HTMLElement>("[data-where]") : null;
  if (!cell) return;
  const to = refFrom(cell);
  if (!to || (to.where === from.where && to.index === from.index)) return;
  const a = pieceAt(game.state, from);
  const b = to ? pieceAt(game.state, to) : null;
  if (!a) return;
  if (to.where === "board" && game.state.locked[to.index] && !b) return;
  if (!b) cell.classList.add("can-receive");
  else if (canMerge(a, b)) cell.classList.add("can-merge");
  else cell.classList.add("can-swap");
}

function finishDrag(from: Ref, x: number, y: number): void {
  const under = document.elementFromPoint(x, y);
  const cell = under instanceof Element ? under.closest<HTMLElement>("[data-where]") : null;
  clearDrag();
  if (!cell) return;
  const to = refFrom(cell);
  if (!to || (to.where === from.where && to.index === from.index)) return;
  applyResult(game.move(from, to, Date.now()));
}

function onDown(event: PointerEvent): void {
  if (event.button !== 0 || pointer) return;
  prepAudio();
  syncMusic(game.state.music);
  const target = event.target instanceof Element ? event.target : null;
  const inOverlay = !!target?.closest("#modal, #sheet");
  let from: Ref | null = null;
  if (!inOverlay && target) {
    const cell = target.closest<HTMLElement>("[data-where]");
    if (cell) {
      const ref = refFrom(cell);
      if (ref && pieceAt(game.state, ref)) {
        from = ref;
        event.preventDefault();
      }
    }
  }
  const next: PointerState = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, from, wantInfo: false, timer: 0 };
  if (from) {
    const piece = pieceAt(game.state, from);
    if (piece?.kind === "generator" && from.where === "board") {
      const fromRef = from;
      next.timer = window.setTimeout(() => {
        if (!pointer || pointer.id !== next.id || pointer.moved) return;
        pointer.wantInfo = true;
        app.querySelector(`[data-where="${fromRef.where}"][data-i="${fromRef.index}"]`)?.classList.add("is-selected");
      }, 460);
    }
  }
  pointer = next;
}

function onMove(event: PointerEvent): void {
  if (!pointer || event.pointerId !== pointer.id) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  if (!pointer.moved && dx * dx + dy * dy > 81) {
    pointer.moved = true;
    window.clearTimeout(pointer.timer);
    pointer.wantInfo = false;
    if (pointer.from) startDrag(pointer.from, event.clientX, event.clientY, event.pointerId);
  }
  if (pointer.moved && pointer.from && dragGhost) {
    event.preventDefault();
    dragGhost.style.left = `${event.clientX}px`;
    dragGhost.style.top = `${event.clientY}px`;
    highlight(event.clientX, event.clientY, pointer.from);
  }
}

function onUp(event: PointerEvent): void {
  if (!pointer || event.pointerId !== pointer.id) return;
  const snap = pointer;
  pointer = null;
  window.clearTimeout(snap.timer);
  if (app.hasPointerCapture(event.pointerId)) {
    try {
      app.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  }
  if (event.type === "pointercancel") {
    clearDrag();
    return;
  }
  if (snap.moved && snap.from && dragGhost) {
    finishDrag(snap.from, event.clientX, event.clientY);
    return;
  }
  clearDrag();
  if (snap.wantInfo && snap.from && !snap.moved) {
    openSheet(snap.from);
    return;
  }
  if (snap.moved) return;
  const under = document.elementFromPoint(event.clientX, event.clientY);
  handleTap(under instanceof Element ? under : null);
}

export function mount(root: HTMLElement): void {
  app = root;
  root.classList.add("app");
  game = loadGame();
  if (!game.state.introSeen) uiModal = { type: "intro" };
  else if (game.state.pendingStory) uiModal = { type: "story", id: game.state.pendingStory };
  root.innerHTML = `
    <div class="shell">
      <h1 class="sr-only">毛孩日記</h1>
      <header id="top" class="top"></header>
      <div id="stage-art" class="events"></div>
      <section class="stage">
        <div id="orders" class="orders"></div>
      </section>
      <button type="button" id="mute-hint" class="mute-hint" data-act="dismiss-hint" hidden>聽不到聲音？請關閉靜音模式</button>
      <div class="board-wrap">
        <div id="board" class="board"></div>
        <button type="button" id="mascot" class="mascot" data-act="mascot" aria-label="奶芙和豆豆">
          <span id="mascot-say" class="mascot-bubble" hidden>奶芙和豆豆在這裡！</span>
          <span id="mascot-body" class="mascot-body">${mascotIcon("idle")}</span>
        </button>
      </div>
      <div id="storage" class="storage"></div>
      <footer id="dock" class="dock"></footer>
    </div>
    <div id="sheet"></div>
    <div id="toast" class="toast" role="status" aria-live="polite"></div>
    <div id="modal"></div>
    <div id="fx"></div>`;
  topEl = root.querySelector("#top") as HTMLElement;
  artEl = root.querySelector("#stage-art") as HTMLElement;
  ordersEl = root.querySelector("#orders") as HTMLElement;
  boardEl = root.querySelector("#board") as HTMLElement;
  storageEl = root.querySelector("#storage") as HTMLElement;
  dockEl = root.querySelector("#dock") as HTMLElement;
  sheetEl = root.querySelector("#sheet") as HTMLElement;
  modalEl = root.querySelector("#modal") as HTMLElement;
  toastEl = root.querySelector("#toast") as HTMLElement;
  fxEl = root.querySelector("#fx") as HTMLElement;
  installAudio((blocked) => showMuteHint(blocked));
  root.addEventListener("pointerdown", (event) => {
    onDown(event);
    const hint = document.getElementById("mute-hint");
    if (hint && isIOSAudio() && localStorage.getItem("sweet-journey-mute-hint") !== "1") hint.hidden = false;
  });
  root.addEventListener("pointermove", onMove, { passive: false });
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("contextmenu", (event) => event.preventDefault());
  render();
  window.setInterval(paintClock, 1000);
  document.addEventListener("visibilitychange", () => {
    const hidden = document.visibilityState === "hidden";
    noteVisibility(hidden);
    if (hidden) save();
    else {
      const changed = game.tick(Date.now());
      if (changed) save();
      render();
    }
  });
  window.addEventListener("pagehide", () => save());
}
