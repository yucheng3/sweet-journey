import {
  EVENT_MS,
  GEN_MAX,
  MAX_TIER,
  STORAGE_MAX,
  lockPrice,
  maxRequestTier,
  storagePrice,
  xpToNext,
  decorCoinCost,
  decorStarCost,
} from "./balance";
import {
  CHAIN_LIST,
  EVENT_INFO,
  LOCATIONS,
  STREAK_REWARDS,
  albumReward,
  getLocation,
  isChainId,
  locationIndex,
  sellValue,
} from "./content";
import type {
  ChainId,
  DailyTask,
  FailCode,
  Fx,
  GameState,
  Order,
  OrderLine,
  Piece,
  PieceGen,
  PieceItem,
  PieceTool,
  Ref,
  Result,
  ToolId,
} from "./types";

export const COLS = 7;
export const ROWS = 9;
export const BOARD_SIZE = COLS * ROWS;
export const STORAGE_SLOTS = 6;
export const MAX_BUBBLES = 16;
export const REGEN_MS = 2 * 60 * 1000;
export const MAX_ENERGY = 100;
export const SAVE_KEY = "sweet-journey-v1";
export const FULL_REFILL_COST = 6;
export const PART_REFILL_COST = 3;
export const PART_REFILL_AMOUNT = 25;
export { MAX_TIER, xpToNext, lockPrice, storagePrice };

export function idx(col: number, row: number): number {
  return row * COLS + col;
}

export function dayKey(now: number): string {
  const date = new Date(now);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function formatLong(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h} 小時 ${m} 分`;
  if (m > 0) return `${m} 分`;
  return "不到 1 分";
}

function ok(partial: {
  fx?: Fx;
  levelUps?: number[];
  story?: string;
  message?: string;
  float?: { coins?: number; xp?: number; stars?: number; petals?: number };
}): Result {
  return { ok: true, levelUps: partial.levelUps ?? [], ...partial };
}

function fail(code: FailCode, message: string): Result {
  return { ok: false, code, message };
}

function discoverItem(state: GameState, chainId: ChainId, tier: number): void {
  state.discovered[`${chainId}:${tier}`] = true;
}

function discoverGen(state: GameState, chainId: ChainId, level: number): void {
  state.discovered[`g:${chainId}:${level}`] = true;
}

export function createItem(state: GameState, chainId: ChainId, tier: number): PieceItem {
  state.nextUid += 1;
  const piece: PieceItem = { uid: `p${state.nextUid}`, kind: "item", chainId, tier };
  discoverItem(state, chainId, tier);
  return piece;
}

export function createGenerator(state: GameState, chainId: ChainId, level: number): PieceGen {
  state.nextUid += 1;
  const piece: PieceGen = { uid: `p${state.nextUid}`, kind: "generator", chainId, level };
  discoverGen(state, chainId, level);
  return piece;
}

export function createTool(state: GameState, tool: ToolId, tier = 1): PieceTool {
  state.nextUid += 1;
  return { uid: `p${state.nextUid}`, kind: "tool", tool, tier };
}

function emptyBoard(): (Piece | null)[] {
  return Array.from({ length: BOARD_SIZE }, () => null);
}

function starterLocks(): boolean[] {
  return Array.from({ length: BOARD_SIZE }, (_, index) => index < 14);
}

function makeDaily(day: string): GameState["daily"] {
  const tasks: DailyTask[] = [
    { id: "merge", kind: "merge", goal: 6, progress: 0, claimed: false },
    { id: "deliver", kind: "deliver", goal: 2, progress: 0, claimed: false },
    { id: "energy", kind: "energy", goal: 15, progress: 0, claimed: false },
  ];
  return { day, tasks };
}

function bump(state: GameState, kind: DailyTask["kind"], amount = 1): void {
  for (const task of state.daily.tasks) {
    if (task.kind === kind && !task.claimed) task.progress = Math.min(task.goal, task.progress + amount);
  }
}

export function eventActive(state: GameState, now: number): boolean {
  return now >= state.event.startAt && now < state.event.startAt + EVENT_MS;
}

export function freshState(now = Date.now()): GameState {
  const day = dayKey(now);
  const state: GameState = {
    v: 2,
    level: 1,
    xp: 0,
    coins: 20,
    gems: 8,
    stars: 0,
    energy: MAX_ENERGY,
    maxEnergy: MAX_ENERGY,
    energyAt: now,
    board: emptyBoard(),
    locked: starterLocks(),
    cellsOpened: 0,
    storage: Array.from({ length: STORAGE_SLOTS }, () => null),
    bubbles: [],
    orders: [],
    locationId: "beach",
    unlocked: ["beach"],
    discovered: {},
    merges: 0,
    ordersDone: 0,
    spawns: 0,
    introSeen: false,
    guideDone: false,
    sawMap: false,
    sound: true,
    music: true,
    pendingStory: null,
    nextUid: 0,
    decor: {},
    albumClaimed: {},
    daily: makeDaily(day),
    streak: { count: 1, last: day, claimed: false },
    event: { id: EVENT_INFO.id, startAt: now, petals: 0, claimed: [], orders: [] },
  };
  const put = (col: number, row: number, piece: Piece) => {
    state.board[idx(col, row)] = piece;
  };
  put(1, 2, createItem(state, "coffee", 1));
  put(2, 2, createItem(state, "coffee", 1));
  put(4, 2, createItem(state, "berry", 1));
  put(5, 2, createItem(state, "berry", 1));
  put(2, 3, createItem(state, "bake", 1));
  put(3, 3, createItem(state, "bake", 1));
  put(5, 3, createItem(state, "tea", 1));
  put(0, 4, createItem(state, "ice", 1));
  put(1, 4, createItem(state, "ice", 1));
  put(0, 8, createGenerator(state, "coffee", 1));
  put(1, 8, createGenerator(state, "berry", 1));
  put(2, 8, createGenerator(state, "bake", 1));
  put(3, 8, createGenerator(state, "tea", 1));
  put(4, 8, createGenerator(state, "ice", 1));
  state.orders = [
    { id: "tutorial-coffee", customerId: "yoru", lines: [{ chainId: "coffee", tier: 2 }], coins: 55, xp: 16 },
    { id: "tutorial-berry", customerId: "guo", lines: [{ chainId: "berry", tier: 2 }], coins: 55, xp: 16 },
    { id: "tutorial-ice", customerId: "lena", lines: [{ chainId: "ice", tier: 1 }], coins: 36, xp: 12 },
  ];
  state.event.orders = [
    { id: "ev-berry", customerId: "hana", lines: [{ chainId: "berry", tier: 2 }], coins: 12, xp: 4, petals: 12 },
    { id: "ev-ice", customerId: "yoru", lines: [{ chainId: "ice", tier: 1 }], coins: 8, xp: 3, petals: 8 },
  ];
  return state;
}

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  const value = typeof n === "number" && Number.isFinite(n) ? Math.floor(n) : fallback;
  return Math.min(max, Math.max(min, value));
}

function readPiece(raw: unknown): Piece | null {
  if (!raw || typeof raw !== "object") return null;
  const piece = raw as { uid?: string; kind?: string; chainId?: string; tier?: number; level?: number; tool?: string };
  if (typeof piece.uid !== "string" || !piece.uid) return null;
  if (piece.kind === "tool" && (piece.tool === "scissors" || piece.tool === "wild" || piece.tool === "energy" || piece.tool === "gems")) {
    const tier = clamp(piece.tier, 1, 3, 1);
    return { uid: piece.uid, kind: "tool", tool: piece.tool, tier };
  }
  if (typeof piece.chainId !== "string" || !isChainId(piece.chainId)) return null;
  if (piece.kind === "item" && Number.isInteger(piece.tier) && (piece.tier as number) >= 1 && (piece.tier as number) <= MAX_TIER) {
    return { uid: piece.uid, kind: "item", chainId: piece.chainId, tier: piece.tier as number };
  }
  if (piece.kind === "generator" && Number.isInteger(piece.level) && (piece.level as number) >= 1 && (piece.level as number) <= GEN_MAX) {
    return { uid: piece.uid, kind: "generator", chainId: piece.chainId, level: piece.level as number };
  }
  return null;
}

function readOrder(raw: unknown): Order | null {
  if (!raw || typeof raw !== "object") return null;
  const order = raw as Partial<Order>;
  if (typeof order.id !== "string" || !Array.isArray(order.lines) || order.lines.length < 1 || order.lines.length > 3) return null;
  const lines: OrderLine[] = [];
  for (const line of order.lines) {
    if (!line || typeof line !== "object") return null;
    const item = line as Partial<OrderLine>;
    if (typeof item.chainId !== "string" || !isChainId(item.chainId)) return null;
    if (!Number.isInteger(item.tier) || (item.tier as number) < 1 || (item.tier as number) > MAX_TIER) return null;
    lines.push({ chainId: item.chainId, tier: item.tier as number });
  }
  return {
    id: order.id,
    customerId: typeof order.customerId === "string" ? order.customerId : "yoru",
    lines,
    coins: clamp(order.coins, 0, 99999, 10),
    xp: clamp(order.xp, 0, 99999, 5),
    petals: order.petals != null ? clamp(order.petals, 0, 999, 0) : undefined,
  };
}

function readTasks(raw: unknown, day: string): GameState["daily"] {
  if (!raw || typeof raw !== "object") return makeDaily(day);
  const daily = raw as Partial<GameState["daily"]>;
  if (typeof daily.day !== "string" || !Array.isArray(daily.tasks) || daily.tasks.length !== 3) return makeDaily(day);
  const tasks: DailyTask[] = [];
  for (const task of daily.tasks) {
    if (!task || typeof task !== "object") return makeDaily(day);
    const item = task as Partial<DailyTask>;
    if (item.kind !== "merge" && item.kind !== "deliver" && item.kind !== "energy") return makeDaily(day);
    tasks.push({
      id: typeof item.id === "string" ? item.id : item.kind,
      kind: item.kind,
      goal: clamp(item.goal, 1, 99, 1),
      progress: clamp(item.progress, 0, 99, 0),
      claimed: item.claimed === true,
    });
  }
  return { day: daily.day, tasks };
}

export function normalize(raw: unknown): GameState | null {
  if (!raw || typeof raw !== "object") return null;
  const version = (raw as { v?: unknown }).v;
  const saved = raw as Partial<GameState>;
  if ((version !== 1 && version !== 2) || !Array.isArray(saved.board) || saved.board.length !== BOARD_SIZE) return null;
  const known = new Set(LOCATIONS.map((loc) => loc.id));
  const unlocked = Array.isArray(saved.unlocked)
    ? saved.unlocked.filter((id): id is string => typeof id === "string" && known.has(id))
    : [];
  if (!unlocked.includes("beach")) unlocked.unshift("beach");
  const locationId = typeof saved.locationId === "string" && unlocked.includes(saved.locationId) ? saved.locationId : "beach";
  const discovered: Record<string, true> = {};
  if (saved.discovered && typeof saved.discovered === "object") {
    for (const key of Object.keys(saved.discovered)) discovered[key] = true;
  }
  const board = saved.board.map(readPiece);
  const locked = starterLocks().map((lock, index) => {
    if (board[index]) return false;
    if (Array.isArray(saved.locked) && typeof saved.locked[index] === "boolean") return saved.locked[index] as boolean;
    return lock;
  });
  const storageRaw = Array.isArray(saved.storage) ? saved.storage : [];
  const storageLength = clamp(storageRaw.length || STORAGE_SLOTS, STORAGE_SLOTS, STORAGE_MAX, STORAGE_SLOTS);
  const now = Date.now();
  const day = dayKey(now);
  const decor: Record<string, number> = {};
  if (saved.decor && typeof saved.decor === "object") {
    for (const loc of LOCATIONS) {
      const value = (saved.decor as Record<string, unknown>)[loc.id];
      if (typeof value === "number") decor[loc.id] = clamp(value, 0, 4, 0);
    }
  }
  const albumClaimed: Record<string, true> = {};
  if (saved.albumClaimed && typeof saved.albumClaimed === "object") {
    for (const key of Object.keys(saved.albumClaimed)) albumClaimed[key] = true;
  }
  const eventRaw = saved.event;
  const event: GameState["event"] =
    eventRaw && typeof eventRaw === "object" && eventRaw.id === EVENT_INFO.id
      ? {
          id: EVENT_INFO.id,
          startAt: typeof eventRaw.startAt === "number" ? eventRaw.startAt : now,
          petals: clamp(eventRaw.petals, 0, 99999, 0),
          claimed: Array.isArray(eventRaw.claimed) ? eventRaw.claimed.filter((n) => Number.isInteger(n)) as number[] : [],
          orders: Array.isArray(eventRaw.orders) ? eventRaw.orders.map(readOrder).filter((order): order is Order => !!order).slice(0, 2) : [],
        }
      : { id: EVENT_INFO.id, startAt: now, petals: 0, claimed: [], orders: [] };
  return {
    v: 2,
    level: clamp(saved.level, 1, 60, 1),
    xp: clamp(saved.xp, 0, 1_000_000, 0),
    coins: clamp(saved.coins, 0, 9_999_999, 0),
    gems: clamp(saved.gems, 0, 99999, 0),
    stars: clamp(saved.stars, 0, 99999, 0),
    energy: clamp(saved.energy, 0, MAX_ENERGY, MAX_ENERGY),
    maxEnergy: MAX_ENERGY,
    energyAt: typeof saved.energyAt === "number" && Number.isFinite(saved.energyAt) ? saved.energyAt : now,
    board,
    locked,
    cellsOpened: clamp(saved.cellsOpened, 0, BOARD_SIZE, locked.slice(0, 14).filter((lock) => !lock).length),
    storage: Array.from({ length: storageLength }, (_, index) => readPiece(storageRaw[index])),
    bubbles: Array.isArray(saved.bubbles) ? saved.bubbles.map(readPiece).filter((piece): piece is Piece => !!piece).slice(0, MAX_BUBBLES) : [],
    orders: Array.isArray(saved.orders) ? saved.orders.map(readOrder).filter((order): order is Order => !!order).slice(0, 3) : [],
    locationId,
    unlocked,
    discovered,
    merges: clamp(saved.merges, 0, 999999, 0),
    ordersDone: clamp(saved.ordersDone, 0, 999999, 0),
    spawns: clamp(saved.spawns, 0, 999999, 0),
    introSeen: saved.introSeen === true,
    guideDone: saved.guideDone === true,
    sawMap: saved.sawMap === true,
    sound: saved.sound !== false,
    music: saved.music !== false,
    pendingStory: typeof saved.pendingStory === "string" && known.has(saved.pendingStory) ? saved.pendingStory : null,
    nextUid: clamp(saved.nextUid, 1, 1_000_000_000, 100),
    decor,
    albumClaimed,
    daily: readTasks(saved.daily, day),
    streak: {
      count: clamp(saved.streak?.count, 1, 9999, 1),
      last: typeof saved.streak?.last === "string" ? saved.streak.last : day,
      claimed: saved.streak?.claimed === true,
    },
    event,
  };
}

export function settle(state: GameState, now: number): boolean {
  if (!Number.isFinite(now)) return false;
  if (state.energy >= state.maxEnergy) return false;
  if (now < state.energyAt) {
    state.energyAt = now;
    return false;
  }
  const gain = Math.floor((now - state.energyAt) / REGEN_MS);
  if (gain <= 0) return false;
  const before = state.energy;
  state.energy = Math.min(state.maxEnergy, state.energy + gain);
  if (state.energy >= state.maxEnergy) state.energyAt = now;
  else state.energyAt += gain * REGEN_MS;
  return state.energy !== before;
}

export function refreshCalendar(state: GameState, now: number): boolean {
  const day = dayKey(now);
  let changed = false;
  if (state.daily.day !== day) {
    state.daily = makeDaily(day);
    changed = true;
  }
  if (state.streak.last !== day) {
    const yesterday = dayKey(now - 24 * 60 * 60 * 1000);
    state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
    state.streak.last = day;
    state.streak.claimed = false;
    changed = true;
  }
  return changed;
}

export function msUntilNext(state: GameState, now: number): number {
  if (state.energy >= state.maxEnergy) return 0;
  return Math.max(0, Math.min(REGEN_MS, state.energyAt + REGEN_MS - now));
}

export function msUntilFull(state: GameState, now: number): number {
  if (state.energy >= state.maxEnergy) return 0;
  const missing = state.maxEnergy - state.energy;
  return msUntilNext(state, now) + (missing - 1) * REGEN_MS;
}

export function nearestEmpty(board: (Piece | null)[], origin: number, locked?: boolean[]): number {
  const oc = origin % COLS;
  const or = Math.floor(origin / COLS);
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < board.length; i++) {
    if (board[i] || locked?.[i]) continue;
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    const d = Math.abs(c - oc) + Math.abs(r - or);
    if (d < bestD || (d === bestD && (best < 0 || i < best))) {
      best = i;
      bestD = d;
    }
  }
  return best;
}

export function canMerge(a: Piece, b: Piece): boolean {
  if (a.kind === "tool" || b.kind === "tool") return false;
  if (a.kind !== b.kind || a.chainId !== b.chainId) return false;
  if (a.kind === "item" && b.kind === "item") return a.tier === b.tier && a.tier < MAX_TIER;
  if (a.kind === "generator" && b.kind === "generator") return a.level === b.level && a.level < GEN_MAX;
  return false;
}

function isMaxPair(a: Piece, b: Piece): boolean {
  if (a.kind === "tool" || b.kind === "tool") return false;
  if (a.kind !== b.kind || a.chainId !== b.chainId) return false;
  if (a.kind === "item" && b.kind === "item") return a.tier === b.tier && a.tier >= MAX_TIER;
  if (a.kind === "generator" && b.kind === "generator") return a.level === b.level && a.level >= GEN_MAX;
  return false;
}

function zone(state: GameState, where: Ref["where"]): (Piece | null)[] {
  return where === "board" ? state.board : state.storage;
}

function sameRef(a: Ref, b: Ref): boolean {
  return a.where === b.where && a.index === b.index;
}

export function pieceAt(state: GameState, ref: Ref): Piece | null {
  const arr = zone(state, ref.where);
  if (ref.index < 0 || ref.index >= arr.length) return null;
  return arr[ref.index];
}

function setPiece(state: GameState, ref: Ref, piece: Piece | null): void {
  zone(state, ref.where)[ref.index] = piece;
}

function blocked(state: GameState, ref: Ref): boolean {
  return ref.where === "board" && !!state.locked[ref.index];
}

export function countGenerators(state: GameState, chainId: ChainId): number {
  let count = 0;
  for (const piece of [...state.board, ...state.storage, ...state.bubbles]) {
    if (piece && piece.kind === "generator" && piece.chainId === chainId) count += 1;
  }
  return count;
}

export function ownedChains(state: GameState): ChainId[] {
  return CHAIN_LIST.map((chain) => chain.id).filter((id) => countGenerators(state, id) > 0);
}

export function generatorPrice(state: GameState, chainId: ChainId): number {
  return 50 * Math.max(1, countGenerators(state, chainId));
}

export function isLastGenerator(state: GameState, piece: Piece): boolean {
  return piece.kind === "generator" && countGenerators(state, piece.chainId) <= 1;
}

function rollSpawnTier(level: number, rng: () => number): number {
  const table: Record<number, number[]> = {
    1: [1, 1, 1, 1, 1],
    2: [1, 1, 1, 1, 2],
    3: [1, 1, 1, 2, 2, 3],
    4: [1, 1, 2, 2, 3, 3, 4],
  };
  const list = table[level] ?? table[1];
  const index = Math.min(list.length - 1, Math.max(0, Math.floor(rng() * list.length)));
  return list[index];
}

function rollTier(max: number, rng: () => number): number {
  const weights: number[] = [];
  for (let tier = 1; tier <= max; tier++) weights.push(max - tier + 1);
  const sum = weights.reduce((total, weight) => total + weight, 0);
  let roll = rng() * sum;
  for (let tier = 1; tier <= max; tier++) {
    roll -= weights[tier - 1];
    if (roll < 0) return tier;
  }
  return 1;
}

function rewardFor(lines: OrderLine[], locationId: string): { coins: number; xp: number } {
  const mul = 1 + locationIndex(locationId) * 0.06;
  let coins = 8;
  let xp = 0;
  for (const line of lines) {
    coins += 6 + line.tier * 12;
    xp += 6 + line.tier * 5;
  }
  return { coins: Math.round(coins * mul), xp };
}

export function createOrder(state: GameState, rng: () => number = Math.random): Order {
  const loc = getLocation(state.locationId);
  const owned = ownedChains(state);
  const pool = owned.length ? owned : (["coffee"] as ChainId[]);
  const favorites = loc.favorites.filter((id) => pool.includes(id));
  const maxTier = maxRequestTier(state.level);
  let count = 1;
  if (state.level >= 3 && rng() < 0.55) count = 2;
  if (state.level >= 12 && rng() < 0.22) count = 3;
  const lines: OrderLine[] = [];
  for (let i = 0; i < count; i++) {
    const chain = rng() < 0.7 && favorites.length ? favorites[Math.floor(rng() * favorites.length)] : pool[Math.floor(rng() * pool.length)];
    lines.push({ chainId: chain, tier: rollTier(maxTier, rng) });
  }
  const customer = loc.customers[Math.floor(rng() * loc.customers.length)];
  const reward = rewardFor(lines, state.locationId);
  state.nextUid += 1;
  return { id: `o${state.nextUid}`, customerId: customer.id, lines, coins: reward.coins, xp: reward.xp };
}

function createEventOrder(state: GameState, rng: () => number): Order {
  const owned = ownedChains(state);
  const pool = owned.length ? owned : (["berry"] as ChainId[]);
  const chain = pool[Math.floor(rng() * pool.length)];
  const tier = rollTier(Math.min(4, maxRequestTier(Math.max(2, state.level))), rng);
  const loc = getLocation(state.locationId);
  const customer = loc.customers[Math.floor(rng() * loc.customers.length)];
  state.nextUid += 1;
  return {
    id: `ev${state.nextUid}`,
    customerId: customer.id,
    lines: [{ chainId: chain, tier }],
    coins: 8 + tier * 4,
    xp: 4 + tier * 2,
    petals: 6 + tier * 3,
  };
}

export function ensureOrders(state: GameState, rng: () => number = Math.random): void {
  const seen = new Set(state.orders.map((order) => order.id));
  while (state.orders.length < 3) {
    const order = createOrder(state, rng);
    if (seen.has(order.id)) order.id = `${order.id}-${state.orders.length}`;
    seen.add(order.id);
    state.orders.push(order);
  }
  if (state.orders.length > 3) state.orders.length = 3;
  while (state.event.orders.length < 2) state.event.orders.push(createEventOrder(state, rng));
}

function matches(piece: Piece | null, line: OrderLine): piece is PieceItem {
  return !!piece && piece.kind === "item" && piece.chainId === line.chainId && piece.tier === line.tier;
}

function findLine(state: GameState, line: OrderLine, used: Set<string>): Ref | null {
  for (let i = 0; i < state.board.length; i++) {
    if (state.locked[i]) continue;
    const key = `b${i}`;
    if (used.has(key) || !matches(state.board[i], line)) continue;
    return { where: "board", index: i };
  }
  for (let i = 0; i < state.storage.length; i++) {
    const key = `s${i}`;
    if (used.has(key) || !matches(state.storage[i], line)) continue;
    return { where: "storage", index: i };
  }
  return null;
}

export function lineFlags(state: GameState, order: Order): boolean[] {
  const used = new Set<string>();
  return order.lines.map((line) => {
    const ref = findLine(state, line, used);
    if (!ref) return false;
    used.add(ref.where === "board" ? `b${ref.index}` : `s${ref.index}`);
    return true;
  });
}

export function orderReady(state: GameState, order: Order): boolean {
  return lineFlags(state, order).every(Boolean);
}

function pushBubble(state: GameState, piece: Piece): boolean {
  if (state.bubbles.length >= MAX_BUBBLES) return false;
  state.bubbles.push(piece);
  return true;
}

function gainXp(state: GameState, amount: number, now: number): number[] {
  if (amount <= 0) return [];
  state.xp += amount;
  const levels: number[] = [];
  let guard = 0;
  while (state.xp >= xpToNext(state.level) && state.level < 60 && guard < 60) {
    guard += 1;
    state.xp -= xpToNext(state.level);
    state.level += 1;
    state.gems += 3;
    state.stars += 2;
    const wasFull = state.energy >= state.maxEnergy;
    state.energy = Math.min(state.maxEnergy, state.energy + 12);
    if (state.energy >= state.maxEnergy || wasFull) state.energyAt = now;
    const loc = getLocation(state.locationId);
    const chain = loc.favorites[(state.level - 1) % loc.favorites.length];
    const tier = Math.min(4, 1 + Math.floor(state.level / 3));
    const gift = state.level % 4 === 0 ? createTool(state, "energy", 1) : createItem(state, chain, tier);
    if (!pushBubble(state, gift)) state.coins += 8;
    levels.push(state.level);
  }
  return levels;
}

function takeOrder(state: GameState, order: Order): boolean {
  const used = new Set<string>();
  const refs: Ref[] = [];
  for (const line of order.lines) {
    const ref = findLine(state, line, used);
    if (!ref) return false;
    used.add(ref.where === "board" ? `b${ref.index}` : `s${ref.index}`);
    refs.push(ref);
  }
  for (const ref of refs) setPiece(state, ref, null);
  return true;
}

export class Game {
  state: GameState;

  constructor(state: GameState) {
    this.state = state;
  }

  static create(now = Date.now()): Game {
    return new Game(freshState(now));
  }

  static load(raw: unknown): Game | null {
    const state = normalize(raw);
    if (!state) return null;
    ensureOrders(state);
    return new Game(state);
  }

  tick(now = Date.now()): boolean {
    const energy = settle(this.state, now);
    const calendar = refreshCalendar(this.state, now);
    return energy || calendar;
  }

  tap(index: number, now = Date.now(), rng: () => number = Math.random): Result {
    settle(this.state, now);
    if (this.state.locked[index]) return fail("locked", "這格還鎖著");
    const piece = this.state.board[index];
    if (!piece || piece.kind !== "generator") return fail("invalid", "這格不能產出");
    if (this.state.energy < 1) return fail("no-energy", "體力用完了");
    const spot = nearestEmpty(this.state.board, index, this.state.locked);
    if (spot < 0) return fail("board-full", "棋盤滿了，先合成或收納吧");
    if (this.state.energy >= this.state.maxEnergy) this.state.energyAt = now;
    this.state.energy -= 1;
    this.state.spawns += 1;
    bump(this.state, "energy", 1);
    const tier = rollSpawnTier(piece.level, rng);
    this.state.board[spot] = createItem(this.state, piece.chainId, tier);
    return ok({ fx: { kind: "spawn", where: "board", index: spot, tier } });
  }

  move(from: Ref, to: Ref, now = Date.now()): Result {
    if (sameRef(from, to)) return ok({});
    const source = pieceAt(this.state, from);
    if (!source) return fail("invalid", "那裡是空的");
    if (to.index < 0 || to.index >= zone(this.state, to.where).length) return fail("invalid", "不能放在那裡");
    if (blocked(this.state, to) && !pieceAt(this.state, to)) return fail("locked", "這格還鎖著，先打開再放東西");
    if (blocked(this.state, from)) return fail("locked", "先把這格打開");
    const target = pieceAt(this.state, to);
    if (source.kind === "tool" && source.tool === "scissors" && target?.kind === "item" && target.tier > 1) {
      const lower = target.tier - 1;
      setPiece(this.state, to, createItem(this.state, target.chainId, lower));
      setPiece(this.state, from, createItem(this.state, target.chainId, lower));
      return ok({ message: "剪成兩份了", fx: { kind: "merge", where: to.where, index: to.index, tier: lower } });
    }
    if (source.kind === "tool" && source.tool === "wild" && target?.kind === "item" && target.tier < MAX_TIER) {
      const next = createItem(this.state, target.chainId, target.tier + 1);
      setPiece(this.state, to, next);
      setPiece(this.state, from, null);
      this.state.merges += 1;
      bump(this.state, "merge");
      const levelUps = gainXp(this.state, next.tier, now);
      return ok({ message: "糖霜幫它們合上了", fx: { kind: "merge", where: to.where, index: to.index, tier: next.tier }, levelUps });
    }
    if (!target) {
      setPiece(this.state, to, source);
      setPiece(this.state, from, null);
      return ok({ fx: { kind: "swap", where: to.where, index: to.index } });
    }
    if (canMerge(source, target) && source.kind === "item" && target.kind === "item") {
      const merged = createItem(this.state, source.chainId, source.tier + 1);
      setPiece(this.state, to, merged);
      setPiece(this.state, from, null);
      const levelUps = gainXp(this.state, merged.tier, now);
      this.state.merges += 1;
      bump(this.state, "merge");
      return ok({ fx: { kind: "merge", where: to.where, index: to.index, tier: merged.tier }, levelUps });
    }
    if (canMerge(source, target) && source.kind === "generator" && target.kind === "generator") {
      const merged = createGenerator(this.state, source.chainId, source.level + 1);
      setPiece(this.state, to, merged);
      setPiece(this.state, from, null);
      const levelUps = gainXp(this.state, merged.level * 3, now);
      this.state.merges += 1;
      bump(this.state, "merge");
      return ok({ fx: { kind: "merge", where: to.where, index: to.index, tier: merged.level }, levelUps });
    }
    if (isMaxPair(source, target)) return fail("max-tier", "已經是最高階了");
    setPiece(this.state, from, target);
    setPiece(this.state, to, source);
    return ok({ fx: { kind: "swap", where: to.where, index: to.index } });
  }

  deliver(orderId: string, now = Date.now(), rng: () => number = Math.random): Result {
    return this.finishOrder(orderId, false, now, rng);
  }

  deliverEvent(orderId: string, now = Date.now(), rng: () => number = Math.random): Result {
    if (!eventActive(this.state, now)) return fail("invalid", "這次祭典已經結束了");
    return this.finishOrder(orderId, true, now, rng);
  }

  private finishOrder(orderId: string, festival: boolean, now: number, rng: () => number): Result {
    settle(this.state, now);
    const list = festival ? this.state.event.orders : this.state.orders;
    const order = list.find((item) => item.id === orderId);
    if (!order) return fail("invalid", "這張點單已經不在了");
    if (!takeOrder(this.state, order)) return fail("not-ready", "材料還不齊");
    this.state.coins += order.coins;
    this.state.stars += 1;
    if (festival) {
      this.state.event.petals += order.petals ?? 0;
      this.state.event.orders = this.state.event.orders.filter((item) => item.id !== orderId);
      this.state.event.orders.push(createEventOrder(this.state, rng));
    } else {
      this.state.orders = this.state.orders.filter((item) => item.id !== orderId);
      this.state.ordersDone += 1;
      bump(this.state, "deliver");
      ensureOrders(this.state, rng);
    }
    let message: string | undefined;
    if (!festival && this.state.ordersDone % 5 === 0) {
      this.state.gems += 1;
      message = "有旅人留下一顆寶石";
    }
    if (!festival && rng() < 0.12) {
      const bonus = rng() < 0.5 ? createTool(this.state, "scissors", 1) : createItem(this.state, order.lines[0].chainId, 1);
      if (!pushBubble(this.state, bonus)) {
        this.state.coins += 5;
        if (!message) message = "氣泡滿了，多了 5 金幣";
      }
    }
    const levelUps = gainXp(this.state, order.xp, now);
    return ok({
      levelUps,
      message,
      fx: { kind: "cheer", where: "board", index: 0 },
      float: { coins: order.coins, xp: order.xp, stars: 1, petals: order.petals },
    });
  }

  sell(ref: Ref): Result {
    const piece = pieceAt(this.state, ref);
    if (!piece) return fail("empty", "那裡是空的");
    if (blocked(this.state, ref)) return fail("locked", "先把這格打開");
    if (isLastGenerator(this.state, piece)) return fail("last-generator", "最後一台不能賣，不然這條甜點就做不出來了");
    const value = sellValue(piece);
    setPiece(this.state, ref, null);
    this.state.coins += value;
    return ok({ message: `售出了，+${value} 金幣`, float: { coins: value } });
  }

  toStorage(index: number): Result {
    if (this.state.locked[index]) return fail("locked", "這格還鎖著");
    const piece = this.state.board[index];
    if (!piece) return fail("empty", "那裡是空的");
    const slot = this.state.storage.findIndex((item) => !item);
    if (slot < 0) return fail("storage-full", "收納滿了");
    this.state.storage[slot] = piece;
    this.state.board[index] = null;
    return ok({});
  }

  fromStorage(slot: number): Result {
    const piece = this.state.storage[slot];
    if (!piece) return fail("empty", "這個收納格是空的");
    const spot = nearestEmpty(this.state.board, idx(3, 8), this.state.locked);
    if (spot < 0) return fail("board-full", "棋盤滿了，先騰一個空位");
    this.state.board[spot] = piece;
    this.state.storage[slot] = null;
    return ok({ fx: { kind: "spawn", where: "board", index: spot } });
  }

  expandStorage(): Result {
    if (this.state.storage.length >= STORAGE_MAX) return fail("invalid", "收納已經最大了");
    const price = storagePrice(this.state.storage.length);
    if (this.state.coins < price) return fail("need-coins", `還差 ${price - this.state.coins} 金幣`);
    this.state.coins -= price;
    this.state.storage.push(null);
    return ok({ message: "收納多了一格" });
  }

  popBubble(): Result {
    const piece = this.state.bubbles[0];
    if (!piece) return fail("empty", "現在沒有禮物");
    const spot = nearestEmpty(this.state.board, idx(3, 4), this.state.locked);
    if (spot < 0) return fail("board-full", "棋盤滿了，先騰一個空位");
    this.state.bubbles.shift();
    this.state.board[spot] = piece;
    return ok({ fx: { kind: "spawn", where: "board", index: spot } });
  }

  openTool(ref: Ref, now = Date.now()): Result {
    const piece = pieceAt(this.state, ref);
    if (!piece || piece.kind !== "tool") return fail("invalid", "這不是箱子");
    if (piece.tool !== "energy" && piece.tool !== "gems") return fail("invalid", "把道具拖到甜點上使用");
    setPiece(this.state, ref, null);
    if (piece.tool === "energy") {
      const gain = 20 * piece.tier;
      const wasFull = this.state.energy >= this.state.maxEnergy;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + gain);
      if (this.state.energy >= this.state.maxEnergy || wasFull) this.state.energyAt = now;
      return ok({ message: `恢復了 ${gain} 點體力`, fx: { kind: "chest", where: ref.where, index: ref.index } });
    }
    const gems = 2 * piece.tier;
    this.state.gems += gems;
    return ok({ message: `打開了，+${gems} 寶石`, fx: { kind: "chest", where: ref.where, index: ref.index } });
  }

  clearLock(index: number): Result {
    if (!this.state.locked[index]) return fail("invalid", "這格已經打開了");
    const price = lockPrice(this.state.cellsOpened);
    if (this.state.coins < price) return fail("need-coins", `還差 ${price - this.state.coins} 金幣`);
    this.state.coins -= price;
    this.state.locked[index] = false;
    this.state.cellsOpened += 1;
    return ok({ message: "多了一格可以擺甜點" });
  }

  unlock(locationId: string, now = Date.now()): Result {
    const loc = LOCATIONS.find((item) => item.id === locationId);
    if (!loc) return fail("invalid", "沒有這座城市");
    if (this.state.unlocked.includes(locationId)) return fail("invalid", "已經解鎖了");
    if (this.state.coins < loc.cost) return fail("need-coins", `還差 ${loc.cost - this.state.coins} 金幣`);
    this.state.coins -= loc.cost;
    this.state.unlocked.push(locationId);
    this.state.locationId = locationId;
    this.state.gems += 2;
    this.state.pendingStory = locationId;
    if (countGenerators(this.state, loc.specialty) === 0) pushBubble(this.state, createGenerator(this.state, loc.specialty, 1));
    const gift = createItem(this.state, loc.favorites[0], 3);
    if (!pushBubble(this.state, gift)) {
      const spot = nearestEmpty(this.state.board, idx(3, 4), this.state.locked);
      if (spot >= 0) this.state.board[spot] = gift;
      else this.state.coins += 15;
    }
    if (this.state.energy < this.state.maxEnergy) {
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 10);
      if (this.state.energy >= this.state.maxEnergy) this.state.energyAt = now;
    }
    return ok({ story: locationId });
  }

  travel(locationId: string): Result {
    if (!this.state.unlocked.includes(locationId)) return fail("locked", "這個城市還沒解鎖");
    const loc = getLocation(locationId);
    if (this.state.locationId === locationId) return ok({ message: "攤子就在這裡" });
    this.state.locationId = locationId;
    return ok({ message: `抵達${loc.name}` });
  }

  restoreDecor(locationId: string, index: number): Result {
    if (!this.state.unlocked.includes(locationId)) return fail("locked", "先解鎖這座城市");
    const city = LOCATIONS.findIndex((loc) => loc.id === locationId);
    if (city < 0 || index < 0 || index > 3) return fail("invalid", "沒有這件佈置");
    const have = this.state.decor[locationId] ?? 0;
    if (index !== have) return fail("invalid", "先完成上一件佈置");
    const coins = decorCoinCost(city, index);
    const stars = decorStarCost(index);
    if (this.state.coins < coins) return fail("need-coins", `還差 ${coins - this.state.coins} 金幣`);
    if (this.state.stars < stars) return fail("need-stars", `還差 ${stars - this.state.stars} 顆星`);
    this.state.coins -= coins;
    this.state.stars -= stars;
    this.state.decor[locationId] = have + 1;
    return ok({ message: `${getLocation(locationId).decors[index].name}放好了` });
  }

  buyGenerator(chainId: ChainId): Result {
    if (!isChainId(chainId)) return fail("invalid", "沒有這種器材");
    const price = generatorPrice(this.state, chainId);
    if (this.state.coins < price) return fail("need-coins", `還差 ${price - this.state.coins} 金幣`);
    this.state.coins -= price;
    const gen = createGenerator(this.state, chainId, 1);
    if (pushBubble(this.state, gen)) return ok({ message: "買好了，點氣泡就能放到棋盤" });
    const spot = nearestEmpty(this.state.board, idx(3, 8), this.state.locked);
    if (spot < 0) {
      this.state.coins += price;
      return fail("board-full", "沒有空位放新的生產器");
    }
    this.state.board[spot] = gen;
    return ok({ message: "新的生產器放到棋盤了", fx: { kind: "spawn", where: "board", index: spot } });
  }

  claimTask(taskId: string): Result {
    const task = this.state.daily.tasks.find((item) => item.id === taskId);
    if (!task) return fail("invalid", "沒有這個任務");
    if (task.claimed) return fail("invalid", "已經領過了");
    if (task.progress < task.goal) return fail("not-ready", "還沒完成");
    task.claimed = true;
    if (task.kind === "merge") this.state.coins += 40;
    if (task.kind === "deliver") this.state.gems += 1;
    if (task.kind === "energy") pushBubble(this.state, createTool(this.state, "energy", 1));
    return ok({ message: "每日任務領好了", float: task.kind === "merge" ? { coins: 40 } : undefined });
  }

  claimStreak(now = Date.now()): Result {
    refreshCalendar(this.state, now);
    if (this.state.streak.claimed) return fail("invalid", "今天的連登已經領過了");
    const reward = STREAK_REWARDS[(this.state.streak.count - 1) % STREAK_REWARDS.length];
    this.state.streak.claimed = true;
    this.state.coins += reward.coins;
    this.state.gems += reward.gems;
    if (reward.energy) {
      const wasFull = this.state.energy >= this.state.maxEnergy;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + reward.energy);
      if (this.state.energy >= this.state.maxEnergy || wasFull) this.state.energyAt = now;
    }
    return ok({ message: `連登第 ${this.state.streak.count} 天：${reward.label}`, float: { coins: reward.coins } });
  }

  claimMilestone(index: number): Result {
    const milestone = EVENT_INFO.milestones[index];
    if (!milestone) return fail("invalid", "沒有這個獎勵");
    if (this.state.event.claimed.includes(index)) return fail("invalid", "已經領過了");
    if (this.state.event.petals < milestone.petals) return fail("not-ready", "花瓣還不夠");
    this.state.event.claimed.push(index);
    this.state.coins += milestone.coins;
    this.state.gems += milestone.gems;
    if (milestone.tool) pushBubble(this.state, createTool(this.state, milestone.tool, 1));
    return ok({ message: `領到${milestone.label}`, float: { coins: milestone.coins } });
  }

  claimAlbum(chainId: ChainId): Result {
    if (!isChainId(chainId)) return fail("invalid", "沒有這條甜點");
    if (this.state.albumClaimed[chainId]) return fail("invalid", "這本圖鑑已經領過了");
    if (discoveredCount(this.state, chainId) < MAX_TIER) return fail("not-ready", "還沒集滿這一條");
    const reward = albumReward(chainId);
    this.state.albumClaimed[chainId] = true;
    this.state.coins += reward.coins;
    this.state.gems += reward.gems;
    return ok({ message: "圖鑑獎勵放進口袋了", float: { coins: reward.coins } });
  }

  refill(mode: "full" | "part", now = Date.now()): Result {
    settle(this.state, now);
    if (this.state.energy >= this.state.maxEnergy) return fail("full-energy", "體力已經是滿的");
    if (mode === "full") {
      if (this.state.gems < FULL_REFILL_COST) return fail("need-gems", "寶石不夠");
      this.state.gems -= FULL_REFILL_COST;
      this.state.energy = this.state.maxEnergy;
      this.state.energyAt = now;
      return ok({ message: "體力補好了" });
    }
    if (this.state.gems < PART_REFILL_COST) return fail("need-gems", "寶石不夠");
    this.state.gems -= PART_REFILL_COST;
    this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + PART_REFILL_AMOUNT);
    if (this.state.energy >= this.state.maxEnergy) this.state.energyAt = now;
    return ok({ message: `恢復了 ${PART_REFILL_AMOUNT} 點體力` });
  }

  reset(now = Date.now()): void {
    this.state = freshState(now);
  }
}

export function discoveredCount(state: GameState, chainId: ChainId): number {
  let count = 0;
  for (let tier = 1; tier <= MAX_TIER; tier++) if (state.discovered[`${chainId}:${tier}`]) count += 1;
  return count;
}

export function generatorLevelSeen(state: GameState, chainId: ChainId): number {
  let level = 0;
  for (let i = 1; i <= GEN_MAX; i++) if (state.discovered[`g:${chainId}:${i}`]) level = i;
  return level;
}
