export type ChainId =
  | "coffee"
  | "berry"
  | "bake"
  | "tea"
  | "ice"
  | "cocoa"
  | "citrus"
  | "nut"
  | "bloom"
  | "cream"
  | "honey";

export type ToolId = "scissors" | "wild" | "energy" | "gems";

export interface PieceItem {
  uid: string;
  kind: "item";
  chainId: ChainId;
  tier: number;
}

export interface PieceGen {
  uid: string;
  kind: "generator";
  chainId: ChainId;
  level: number;
}

export interface PieceTool {
  uid: string;
  kind: "tool";
  tool: ToolId;
  tier: number;
}

export type Piece = PieceItem | PieceGen | PieceTool;

export interface OrderLine {
  chainId: ChainId;
  tier: number;
}

export interface Order {
  id: string;
  customerId: string;
  lines: OrderLine[];
  coins: number;
  xp: number;
  petals?: number;
}

export type TaskKind = "merge" | "deliver" | "energy";

export interface DailyTask {
  id: string;
  kind: TaskKind;
  goal: number;
  progress: number;
  claimed: boolean;
}

export interface GameState {
  v: 2;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  stars: number;
  energy: number;
  maxEnergy: number;
  energyAt: number;
  board: (Piece | null)[];
  locked: boolean[];
  cellsOpened: number;
  storage: (Piece | null)[];
  bubbles: Piece[];
  orders: Order[];
  locationId: string;
  unlocked: string[];
  discovered: Record<string, true>;
  merges: number;
  ordersDone: number;
  spawns: number;
  introSeen: boolean;
  guideDone: boolean;
  sawMap: boolean;
  sound: boolean;
  music: boolean;
  pendingStory: string | null;
  nextUid: number;
  decor: Record<string, number>;
  albumClaimed: Record<string, true>;
  daily: { day: string; tasks: DailyTask[] };
  streak: { count: number; last: string; claimed: boolean };
  event: { id: string; startAt: number; petals: number; claimed: number[]; orders: Order[] };
}

export interface Ref {
  where: "board" | "storage";
  index: number;
}

export type Fx = {
  kind: "spawn" | "merge" | "swap" | "cheer" | "chest";
  where: "board" | "storage";
  index: number;
  tier?: number;
};

export type FailCode =
  | "no-energy"
  | "board-full"
  | "storage-full"
  | "not-ready"
  | "max-tier"
  | "last-generator"
  | "need-coins"
  | "need-gems"
  | "need-stars"
  | "locked"
  | "empty"
  | "full-energy"
  | "invalid";

export type Result =
  | {
      ok: true;
      fx?: Fx;
      levelUps: number[];
      story?: string;
      message?: string;
      float?: { coins?: number; xp?: number; stars?: number; petals?: number };
    }
  | { ok: false; code: FailCode; message: string };
