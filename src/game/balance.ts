import { LOCATIONS } from "./content";
import type { ChainId } from "./types";

export const MAX_TIER = 12;
export const GEN_MAX = 4;
export const STORAGE_MAX = 12;
export const EVENT_DAYS = 5;
export const EVENT_MS = EVENT_DAYS * 24 * 60 * 60 * 1000;

/** Casual day used for the play-time estimate: one sitting plus a refill check. */
export const CASUAL_ENERGY = 160;
export const CASUAL_ORDER_CAP = 16;

export function xpToNext(level: number): number {
  if (level < 2) return 28;
  return 36 + (level - 1) * 20;
}

export function maxRequestTier(level: number): number {
  if (level <= 2) return 2;
  if (level <= 5) return 3;
  if (level <= 9) return 4;
  if (level <= 14) return 5;
  if (level <= 20) return 6;
  if (level <= 28) return 7;
  return 8;
}

export function orderReward(tier: number, locationIndex: number, lines = 1): { coins: number; xp: number } {
  const mul = 1 + Math.max(0, locationIndex) * 0.06;
  let coins = 8;
  let xp = 0;
  for (let i = 0; i < lines; i++) {
    coins += 6 + tier * 12;
    xp += 6 + tier * 5;
  }
  return { coins: Math.round(coins * mul), xp };
}

export function lockPrice(opened: number): number {
  return 20 + opened * 10;
}

export function storagePrice(slots: number): number {
  return 30 + Math.max(0, slots - 6) * 15;
}

export function decorCoinCost(cityIndex: number, decorIndex: number): number {
  const base = [0, 150, 0, 500][decorIndex] ?? 0;
  return Math.round(base * Math.pow(1.22, cityIndex));
}

export function decorStarCost(decorIndex: number): number {
  return [2, 0, 6, 0][decorIndex] ?? 0;
}

/** Average tier-1 equivalents produced by one generator tap. */
export function spawnValue(generatorLevel: number): number {
  const table: Record<number, number[]> = {
    1: [1, 1, 1, 1, 1],
    2: [1, 1, 1, 1, 2],
    3: [1, 1, 1, 2, 2, 4],
    4: [1, 1, 2, 2, 4, 4, 8],
  };
  const list = table[Math.min(4, Math.max(1, generatorLevel))] ?? table[1];
  return list.reduce((sum, value) => sum + value, 0) / list.length;
}

function averageRequest(level: number): number {
  const max = maxRequestTier(level);
  const weights: number[] = [];
  for (let tier = 1; tier <= max; tier++) weights.push(max - tier + 1);
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.reduce((total, weight, index) => total + weight * (index + 1), 0) / sum;
}

export interface ProgressSnapshot {
  day: number;
  level: number;
  coins: number;
  stars: number;
  cities: number;
  decors: number;
  orders: number;
}

/**
 * One casual day: spend a fixed energy budget on the highest city unlocked,
 * complete as many orders as that energy allows, then buy the next city and
 * any decoration that is affordable. Generator quality rises slowly with level.
 */
export function simulateCasual(days: number): ProgressSnapshot {
  let level = 1;
  let xp = 0;
  let coins = 20;
  let stars = 0;
  let cities = 1;
  let decors = 0;
  let orders = 0;
  const decorProgress = LOCATIONS.map(() => 0);

  for (let day = 1; day <= days; day++) {
    let energy = CASUAL_ENERGY;
    const genLevel = Math.min(4, 1 + Math.floor((level - 1) / 8));
    const value = spawnValue(genLevel);
    let made = 0;
    while (made < CASUAL_ORDER_CAP && energy > 0) {
      const tier = Math.max(1, Math.round(averageRequest(level)));
      const need = Math.max(1, Math.ceil(Math.pow(2, tier - 1) / value));
      if (need > energy) break;
      energy -= need;
      const reward = orderReward(tier, cities - 1);
      coins += reward.coins;
      xp += reward.xp;
      stars += 1;
      orders += 1;
      made += 1;
      while (xp >= xpToNext(level) && level < 60) {
        xp -= xpToNext(level);
        level += 1;
        stars += 2;
      }
    }
    let bought = true;
    while (bought) {
      bought = false;
      if (cities < LOCATIONS.length && coins >= LOCATIONS[cities].cost) {
        coins -= LOCATIONS[cities].cost;
        cities += 1;
        bought = true;
      }
      for (let city = 0; city < cities; city++) {
        const next = decorProgress[city];
        if (next >= 4) continue;
        const coinCost = decorCoinCost(city, next);
        const starCost = decorStarCost(next);
        if (coins >= coinCost && stars >= starCost) {
          coins -= coinCost;
          stars -= starCost;
          decorProgress[city] = next + 1;
          decors += 1;
          bought = true;
          break;
        }
      }
    }
  }

  return { day: days, level, coins, stars, cities, decors, orders };
}

export function playTimeReport(): {
  cityDay: number;
  decorDay: number;
  levelDay: number;
  albumNote: string;
} {
  let cityDay = 0;
  let decorDay = 0;
  let levelDay = 0;
  for (let day = 1; day <= 80; day++) {
    const snap = simulateCasual(day);
    if (!cityDay && snap.cities >= LOCATIONS.length) cityDay = day;
    if (!decorDay && snap.decors >= LOCATIONS.length * 4) decorDay = day;
    if (!levelDay && snap.level >= 30) levelDay = day;
  }
  return {
    cityDay,
    decorDay,
    levelDay,
    albumNote:
      "最高階（第 9–12 階）不會出現在日常點單裡，要用升級後的生產器慢慢做出來，算完成收藏的長線。",
  };
}

export function specialtyOf(index: number): ChainId {
  return LOCATIONS[index]?.specialty ?? "coffee";
}
