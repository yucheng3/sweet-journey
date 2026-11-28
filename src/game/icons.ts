import { getLocation, LOCATIONS } from "./content";
import type { ChainId, ToolId } from "./types";
import type { Look, Species } from "./content";

function svg(body: string, viewBox = "0 0 64 64", extra = ""): string {
  return `<svg viewBox="${viewBox}" ${extra} aria-hidden="true">${body}</svg>`;
}

let seq = 0;
function gid(light: string, deep: string): { id: string; def: string } {
  const id = `sj${++seq}`;
  return {
    id,
    def: `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient>`,
  };
}

function face(x = 32, y = 40, s = 0.8): string {
  const eye = 1.7 * s;
  return `<g>
    <ellipse cx="${x - 4.6 * s}" cy="${y}" rx="${eye}" ry="${eye * 1.15}" fill="#4a342c"/>
    <ellipse cx="${x + 4.6 * s}" cy="${y}" rx="${eye}" ry="${eye * 1.15}" fill="#4a342c"/>
    <ellipse cx="${x - 5.1 * s}" cy="${y - 0.55 * s}" rx="${0.5 * s}" ry="${0.65 * s}" fill="#fff"/>
    <ellipse cx="${x + 4.1 * s}" cy="${y - 0.55 * s}" rx="${0.5 * s}" ry="${0.65 * s}" fill="#fff"/>
    <ellipse cx="${x - 7.6 * s}" cy="${y + 2.1 * s}" rx="${2.1 * s}" ry="${1.15 * s}" fill="#ff7aa2" opacity=".8"/>
    <ellipse cx="${x + 7.6 * s}" cy="${y + 2.1 * s}" rx="${2.1 * s}" ry="${1.15 * s}" fill="#ff7aa2" opacity=".8"/>
    <path d="M${x - 2.1 * s} ${y + 3.1 * s} q${2.1 * s} ${2.3 * s} ${4.2 * s} 0" stroke="#e46878" stroke-width="${1.15 * s}" fill="none" stroke-linecap="round"/>
  </g>`;
}

function glossy(body: string, defs = "", at?: [number, number, number] | false): string {
  const mark = at === false ? "" : face(at?.[0] ?? 32, at?.[1] ?? 40, at?.[2] ?? 0.78);
  return `<defs>${defs}</defs><ellipse cx="32" cy="56" rx="16" ry="3.6" fill="#e89ab8" opacity="0.28"/>${body}${mark}`;
}

function paw(x: number, y: number, color = "#fff"): string {
  return `<g><ellipse cx="${x}" cy="${y + 2.4}" rx="3.6" ry="2.8" fill="${color}"/>
    <circle cx="${x - 3.5}" cy="${y - 2}" r="1.45" fill="${color}"/>
    <circle cx="${x - 0.2}" cy="${y - 3.5}" r="1.55" fill="${color}"/>
    <circle cx="${x + 3.3}" cy="${y - 2}" r="1.4" fill="${color}"/></g>`;
}

function ribbon(tier: number): string {
  if (tier < 10) return "";
  return `<path d="M22 11 l9 7 -9 2 z M42 11 l-9 7 9 2 z" fill="#ff7aa8"/><circle cx="32" cy="17" r="2.5" fill="#ffe56a"/>`;
}

function cans(fill: string, deep: string, tier: number, fishy: boolean): string {
  const grad = gid(fill, deep);
  const count = tier >= 9 ? 3 : tier >= 5 ? 2 : 1;
  let body = ribbon(tier);
  for (let i = 0; i < count; i++) {
    const wide = count === 1;
    const w = wide ? 30 : 16;
    const x = wide ? 17 : 11 + i * 15;
    const y = 20 + (count - 1 - i) * 2;
    body += `<rect x="${x}" y="${y}" width="${w}" height="30" rx="8" fill="url(#${grad.id})" stroke="#7a4a3a" stroke-width="2.1"/>
      <rect x="${x}" y="${y + 9}" width="${w}" height="7" fill="#fffdf8"/>
      <ellipse cx="${x + w * 0.32}" cy="${y + 5}" rx="4" ry="1.8" fill="#fff" opacity=".75"/>`;
    const mx = x + w / 2;
    const my = y + 22;
    body += fishy
      ? `<ellipse cx="${mx}" cy="${my}" rx="${wide ? 6 : 4}" ry="2.5" fill="#fff"/><path d="M${mx + 4} ${my} l4 -2.5 v5 z" fill="#fff"/>`
      : paw(mx, my - 2, "#fff7ea");
  }
  return svg(glossy(body, grad.def, [32, 40, 0.58]));
}

function kibble(tier: number): string {
  const grad = gid("#ff8aa8", "#e24b6a");
  if (tier <= 2) {
    return svg(glossy(
      `<circle cx="24" cy="36" r="6" fill="url(#${grad.id})" stroke="#a8324c" stroke-width="1.8"/>
       <circle cx="38" cy="34" r="7" fill="url(#${grad.id})" stroke="#a8324c" stroke-width="1.8"/>
       <circle cx="32" cy="46" r="5" fill="#ffd0dc" stroke="#a8324c" stroke-width="1.6"/>`,
      grad.def,
      [32, 38, 0.55],
    ));
  }
  const bowl = tier >= 7;
  const body = bowl
    ? `<path d="M14 34 h36 l-4 16 h-28 z" fill="#fff6ee" stroke="#7a4a3a" stroke-width="2.2"/>
       <ellipse cx="32" cy="34" rx="18" ry="6" fill="#ffe4d4" stroke="#7a4a3a" stroke-width="2"/>
       <circle cx="24" cy="32" r="4" fill="url(#${grad.id})"/><circle cx="34" cy="30" r="4.5" fill="url(#${grad.id})"/><circle cx="40" cy="34" r="3.4" fill="#ffd0dc"/>
       ${ribbon(tier)}`
    : `<path d="M18 24 h28 l4 8 v16 a8 8 0 0 1-8 8 h-20 a8 8 0 0 1-8-8 V32 z" fill="url(#${grad.id})" stroke="#a8324c" stroke-width="2.2"/>
       <rect x="22" y="30" width="20" height="10" rx="3" fill="#fff"/>
       ${paw(32, 33, "#e24b6a")}${ribbon(tier)}`;
  return svg(glossy(body, grad.def, [32, bowl ? 44 : 46, 0.55]));
}

function milk(tier: number): string {
  const grad = gid("#fff", "#d7f6c8");
  const count = tier >= 8 ? 3 : tier >= 4 ? 2 : 1;
  let body = ribbon(tier);
  for (let i = 0; i < count; i++) {
    const x = count === 1 ? 24 : 12 + i * 14;
    body += `<rect x="${x}" y="18" width="14" height="8" rx="3" fill="#7ecb6a" stroke="#3d8f45" stroke-width="1.4"/>
      <path d="M${x + 1} 26 h12 v16 a6 6 0 0 1-6 6 h0 a6 6 0 0 1-6-6 z" fill="url(#${grad.id})" stroke="#7a4a3a" stroke-width="1.8"/>
      <rect x="${x + 3}" y="32" width="8" height="6" rx="2" fill="#fff"/>`;
  }
  return svg(glossy(body, grad.def, [32, 42, 0.55]));
}

function tubes(tier: number): string {
  const grad = gid("#ffb08a", "#f08a6a");
  const count = tier >= 8 ? 3 : tier >= 4 ? 2 : 1;
  let body = ribbon(tier);
  for (let i = 0; i < count; i++) {
    const x = 16 + i * (count === 1 ? 0 : 12) + (count === 1 ? 8 : 0);
    body += `<rect x="${x}" y="16" width="16" height="28" rx="8" fill="url(#${grad.id})" stroke="#c45a3a" stroke-width="2"/>
      <rect x="${x + 4}" y="12" width="8" height="8" rx="2" fill="#fff6ea" stroke="#c45a3a" stroke-width="1.4"/>
      <circle cx="${x + 8}" cy="30" r="3" fill="#fff"/>`;
  }
  return svg(glossy(body, grad.def, [32, 40, 0.55]));
}

function bones(tier: number): string {
  const count = tier >= 8 ? 3 : tier >= 4 ? 2 : 1;
  let body = ribbon(tier);
  for (let i = 0; i < count; i++) {
    const x = 22 + i * 10;
    const y = 36 - i * 6;
    body += `<g transform="translate(${x} ${y}) rotate(${-20 + i * 18})">
      <rect x="-9" y="-3" width="18" height="6" rx="3" fill="#fff6ea" stroke="#c4844a" stroke-width="1.6"/>
      <circle cx="-9" cy="-3" r="3.3" fill="#fff6ea" stroke="#c4844a" stroke-width="1.4"/>
      <circle cx="-9" cy="3" r="3.3" fill="#fff6ea" stroke="#c4844a" stroke-width="1.4"/>
      <circle cx="9" cy="-3" r="3.3" fill="#fff6ea" stroke="#c4844a" stroke-width="1.4"/>
      <circle cx="9" cy="3" r="3.3" fill="#fff6ea" stroke="#c4844a" stroke-width="1.4"/>
    </g>`;
  }
  return svg(glossy(body, "", [32, 42, 0.55]));
}

function driedFish(tier: number): string {
  const count = tier >= 8 ? 4 : tier >= 4 ? 2 : 1;
  let body = ribbon(tier);
  if (tier >= 6) body += `<ellipse cx="32" cy="44" rx="16" ry="6" fill="#fff6ea" stroke="#7a4a3a" stroke-width="1.8"/>`;
  for (let i = 0; i < count; i++) {
    const x = 20 + (i % 3) * 10;
    const y = 30 + Math.floor(i / 3) * 8;
    body += `<g transform="rotate(${-18 + i * 12} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="8" ry="3.2" fill="#f0a202" stroke="#c47a12" stroke-width="1.5"/>
      <path d="M${x + 6} ${y} l6 -3.2 v6.4 z" fill="#ffd56a" stroke="#c47a12" stroke-width="1.2"/>
      <circle cx="${x - 3}" cy="${y - 0.6}" r="0.7" fill="#5a3a18"/></g>`;
  }
  return svg(glossy(body, "", [32, 40, 0.5]));
}

function jerky(tier: number): string {
  const grad = gid("#ffb06a", "#e07a32");
  const count = tier >= 8 ? 4 : tier >= 4 ? 3 : tier >= 2 ? 2 : 1;
  let body = ribbon(tier);
  if (tier >= 5) body += `<path d="M16 22 h32 l3 8 v18 a8 8 0 0 1-8 8 h-22 a8 8 0 0 1-8-8 v-18 z" fill="#fff3e4" stroke="#c4844a" stroke-width="2"/>`;
  for (let i = 0; i < count; i++) {
    body += `<rect x="${20 + (i % 2) * 12}" y="${28 + Math.floor(i / 2) * 8}" width="14" height="5" rx="2.5" fill="url(#${grad.id})" stroke="#a85a28" stroke-width="1.3" transform="rotate(${i % 2 ? 8 : -8} ${27 + i * 4} ${30 + i * 4})"/>`;
  }
  return svg(glossy(body, grad.def, [32, 44, 0.5]));
}

function toys(tier: number): string {
  const ball = `<circle cx="26" cy="40" r="10" fill="#ff7ec8" stroke="#d43b86" stroke-width="2"/><path d="M18 38 h16 M26 30 v16" stroke="#fff" stroke-width="1.6"/>`;
  const yarn = `<circle cx="40" cy="42" r="11" fill="#c9b6ff" stroke="#7a62d6" stroke-width="2"/><path d="M32 40 q8 4 12 -2 M34 46 q10 -2 12 4" stroke="#fff" stroke-width="1.4" fill="none"/>`;
  const wand = `<path d="M18 50 l22 -28" stroke="#e0a050" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="20" r="6" fill="#ffe56a" stroke="#e09a12" stroke-width="1.6"/><path d="M42 12 l1 4 h4 l-3 2 1 4 -3-2 -3 2 1-4 -3-2 h4 z" fill="#ff8ab8"/>`;
  let body = ribbon(tier);
  if (tier <= 3) body += ball;
  else if (tier <= 6) body += ball + yarn;
  else body += wand + (tier >= 8 ? yarn : "");
  return svg(glossy(body, "", [32, 44, 0.5]));
}

function outfit(tier: number): string {
  const bell = `<circle cx="32" cy="28" r="5" fill="#ffe56a" stroke="#e09a12" stroke-width="1.6"/><rect x="30" y="32" width="4" height="4" rx="1" fill="#e09a12"/>`;
  const collar = `<path d="M16 36 h32 a8 8 0 0 1-8 10 h-16 a8 8 0 0 1-8-10 z" fill="#ff8ab8" stroke="#d43b86" stroke-width="2"/>${bell}`;
  const shirt = `<path d="M18 28 l8 -6 h12 l8 6 v18 a8 8 0 0 1-8 8 h-12 a8 8 0 0 1-8-8 z" fill="#7ecbff" stroke="#2a6f8a" stroke-width="2"/>
    <circle cx="32" cy="40" r="3" fill="#fff"/>`;
  const body = tier <= 2 ? bell : tier <= 6 ? collar : shirt + ribbon(tier);
  return svg(glossy(body + (tier > 6 ? "" : ribbon(tier)), "", [32, 46, 0.55]));
}

function nest(tier: number): string {
  const pad = `<ellipse cx="32" cy="42" rx="18" ry="10" fill="#ffd98a" stroke="#e09a12" stroke-width="2"/>
    <ellipse cx="32" cy="40" rx="12" ry="6" fill="#fff6ea"/>`;
  const scratch = `<rect x="18" y="22" width="28" height="22" rx="4" fill="#f6d7a2" stroke="#c4844a" stroke-width="2"/>
    <path d="M24 26 v14 M32 26 v14 M40 26 v14" stroke="#e0b070" stroke-width="2"/>`;
  const house = `<path d="M16 40 h32 v14 a6 6 0 0 1-6 6 h-20 a6 6 0 0 1-6-6 z" fill="#fff6ea" stroke="#7a4a3a" stroke-width="2"/>
    <path d="M14 40 l18 -16 l18 16 z" fill="#ffb06a" stroke="#c47a32" stroke-width="2"/>
    <ellipse cx="32" cy="48" rx="6" ry="5" fill="#ffd0a8"/>`;
  const body = tier <= 3 ? pad : tier <= 7 ? scratch + pad : house;
  return svg(glossy(body + ribbon(tier), "", [32, 48, 0.5]));
}

export function itemIcon(chain: ChainId, tier: number): string {
  const step = Math.min(12, Math.max(1, tier));
  if (chain === "coffee") return cans("#f0a56a", "#e07a32", step, false);
  if (chain === "berry") return kibble(step);
  if (chain === "bake") return cans("#8fd4f2", "#3aa0c8", step, true);
  if (chain === "tea") return milk(step);
  if (chain === "ice") return tubes(step);
  if (chain === "cocoa") return bones(step);
  if (chain === "citrus") return driedFish(step);
  if (chain === "nut") return jerky(step);
  if (chain === "bloom") return toys(step);
  if (chain === "cream") return outfit(step);
  return nest(step);
}

export function generatorIcon(chain: ChainId): string {
  const tones: Record<ChainId, [string, string]> = {
    coffee: ["#ffb06a", "#e07a32"],
    berry: ["#ff8aa8", "#e24b6a"],
    bake: ["#8fd4f2", "#3aa0c8"],
    tea: ["#b6f0a0", "#3cb85a"],
    ice: ["#ffb08a", "#f08a6a"],
    cocoa: ["#f0c49a", "#c4844a"],
    citrus: ["#ffe14a", "#f0a202"],
    nut: ["#ffc48a", "#e07a32"],
    bloom: ["#ff9ed0", "#e86aab"],
    cream: ["#ffe08a", "#f2b84a"],
    honey: ["#ffd98a", "#e2a325"],
  };
  const [light, deep] = tones[chain];
  const shell = gid("#fff8ee", "#f3d7bc");
  const hop = gid(light, deep);
  const mark =
    chain === "bake" || chain === "citrus"
      ? `<ellipse cx="29" cy="40" rx="6" ry="3" fill="#fff"/><path d="M34 40 l5 -2.5 v5 z" fill="#fff"/>`
      : chain === "cocoa"
        ? `<rect x="22" y="38" width="14" height="4" rx="2" fill="#fff6ea" stroke="#c4844a" stroke-width="1"/>`
        : chain === "bloom"
          ? `<circle cx="28" cy="40" r="5" fill="#fff"/><path d="M24 40 h8 M28 36 v8" stroke="${deep}" stroke-width="1.3"/>`
          : paw(28, 36, "#fff");
  return svg(
    glossy(
      `<rect x="8" y="24" width="46" height="26" rx="13" fill="url(#${shell.id})" stroke="#7a4a3a" stroke-width="2.3"/>
       <rect x="18" y="8" width="22" height="18" rx="8" fill="url(#${hop.id})" stroke="#7a4a3a" stroke-width="2"/>
       ${mark}
       <path d="M50 6 l1.6 4 h4 l-3.2 2.4 1.2 4 -3.6-2.4 -3.6 2.4 1.2-4 -3.2-2.4 h4 z" fill="#7ecbff" stroke="#1d6f9a" stroke-width="0.8"/>`,
      shell.def + hop.def,
      [30, 42, 0.55],
    ),
  );
}

export function toolIcon(tool: ToolId, tier = 1): string {
  if (tool === "scissors") {
    return svg(glossy(
      `<circle cx="22" cy="42" r="7" fill="#dff4ff" stroke="#2a6f8a" stroke-width="2.4"/>
      <circle cx="42" cy="42" r="7" fill="#dff4ff" stroke="#2a6f8a" stroke-width="2.4"/>
      <path d="M27 38 L50 14 M37 38 L14 14" stroke="#f7fbff" stroke-width="4" stroke-linecap="round"/>
      <path d="M27 38 L50 14 M37 38 L14 14" stroke="#3aa0c8" stroke-width="2" stroke-linecap="round"/>`,
    ));
  }
  if (tool === "wild") {
    const fill = tier >= 2 ? "#ffe14a" : "#fffdf8";
    return svg(glossy(
      `<rect x="14" y="16" width="26" height="34" rx="4" fill="${fill}" stroke="#6b4636" stroke-width="2" transform="rotate(-10 27 33)"/>
      <rect x="24" y="12" width="28" height="38" rx="5" fill="#ffe9f6" stroke="#d43b86" stroke-width="2.3"/>
      <path d="M38 22 l1.6 4.2 h4.4 l-3.5 2.6 1.3 4.2-3.8-2.6-3.8 2.6 1.3-4.2-3.5-2.6h4.4z" fill="#ffe56a" stroke="#e09a12" stroke-width="1"/>
      <circle cx="32" cy="40" r="3.2" fill="#ff8ac4"/>
      <circle cx="50" cy="14" r="2.2" fill="#fff" opacity=".9"/>
      <circle cx="18" cy="18" r="1.6" fill="#fff"/>`,
    ));
  }
  if (tool === "gems") {
    const g = gid("#e4dcff", "#7a6cf0");
    return svg(glossy(
      `<path d="M16 30 h32 l-6 20 h-20 z" fill="url(#${g.id})" stroke="#3a2e8a" stroke-width="2.2"/>
      <path d="M20 30 l12-14 12 14" fill="#b7a8ff" stroke="#3a2e8a" stroke-width="2"/>
      <path d="M24 30 l8 16 8-16" stroke="#fff" stroke-width="1.6" fill="none"/>`,
      g.def,
    ));
  }
  const g = gid("#fff", "#7ad7f0");
  return svg(glossy(
    `<rect x="14" y="26" width="36" height="24" rx="5" fill="url(#${g.id})" stroke="#1d6f8a" stroke-width="2.3"/>
    <path d="M14 34 h36" stroke="#1d6f8a" stroke-width="2"/>
    <rect x="22" y="16" width="20" height="12" rx="3" fill="#f4c14e" stroke="#8a5a12" stroke-width="1.8"/>
    <circle cx="32" cy="42" r="3" fill="#fff"/>`,
    g.def,
  ));
}

export function faceIcon(species: Species, coat: string, accent: string, look: Look): string {
  const cat = species === "cat";
  const floppy = !cat && (look === "hood" || look === "bun" || look === "bob");
  const ears = cat
    ? `<path d="M16 32 L22 10 L32 28 Z" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>
       <path d="M48 28 L58 10 L64 32 Z" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>
       <path d="M20 28 L24 16 L30 28 Z" fill="#ffb7c8"/>
       <path d="M50 28 L54 16 L60 28 Z" fill="#ffb7c8"/>`
    : floppy
      ? `<ellipse cx="14" cy="40" rx="8" ry="12" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>
         <ellipse cx="50" cy="40" rx="8" ry="12" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>`
      : `<path d="M14 34 L20 14 L30 32 Z" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>
         <path d="M34 32 L44 14 L50 34 Z" fill="${coat}" stroke="${accent}" stroke-width="1.4"/>`;
  const stripes = look === "straw" ? `<path d="M24 30 q8 4 16 0 M22 36 q10 5 20 0 M24 42 q8 3 14 0" stroke="${accent}" stroke-width="1.3" fill="none" opacity=".7"/>` : "";
  const bow = look === "ribbon" ? `<path d="M40 18 l8-6 -2 10 z M40 18 l8 6 -10-1 z" fill="#ff7aa8"/>` : "";
  const mask = look === "beanie" ? `<path d="M20 34 h24 v8 h-24 z" fill="${accent}" opacity=".35"/>` : "";
  const nose = cat ? `<path d="M30 42 l2 2 2-2 z" fill="#ff8aa8"/>` : `<ellipse cx="32" cy="43" rx="2.2" ry="1.6" fill="#5a3a32"/>`;
  const whiskers = cat ? `<path d="M12 42 h10 M42 42 h10 M14 46 h8 M42 46 h8" stroke="#7a5a4a" stroke-width="1" stroke-linecap="round"/>` : "";
  return svg(`
    ${ears}
    <circle cx="32" cy="38" r="16" fill="${coat}" stroke="${accent}" stroke-width="1.6"/>
    ${stripes}${mask}${bow}
    <ellipse cx="26" cy="38" rx="2" ry="2.4" fill="#3a2a24"/>
    <ellipse cx="38" cy="38" rx="2" ry="2.4" fill="#3a2a24"/>
    <ellipse cx="25.4" cy="37.2" rx="0.6" ry="0.7" fill="#fff"/>
    <ellipse cx="37.4" cy="37.2" rx="0.6" ry="0.7" fill="#fff"/>
    <ellipse cx="22" cy="42" rx="2.4" ry="1.3" fill="#ff8aa8" opacity=".75"/>
    <ellipse cx="42" cy="42" rx="2.4" ry="1.3" fill="#ff8aa8" opacity=".75"/>
    ${nose}
    <path d="M28 46 q4 3 8 0" stroke="#e46878" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    ${whiskers}
  `);
}

export type MascotMood = "idle" | "happy" | "cheer" | "wow";

function duoFace(x: number, y: number, mood: MascotMood, cat: boolean): string {
  const eyes =
    mood === "happy" || mood === "cheer"
      ? `<path d="M${x - 6} ${y} q3 3 6 0" stroke="#4a342c" stroke-width="1.5" fill="none" stroke-linecap="round"/>
         <path d="M${x + 2} ${y} q3 3 6 0" stroke="#4a342c" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="${x - 3}" cy="${y}" rx="1.5" ry="1.9" fill="#3a2a24"/>
         <ellipse cx="${x + 5}" cy="${y}" rx="1.5" ry="1.9" fill="#3a2a24"/>`;
  const mouth =
    mood === "wow"
      ? `<ellipse cx="${x + 1}" cy="${y + 6}" rx="2" ry="2.2" fill="#e46878"/>`
      : `<path d="M${x - 2} ${y + 5} q3 3 6 0" stroke="#e46878" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  return `${eyes}
    <ellipse cx="${x - 7}" cy="${y + 3}" rx="2" ry="1.1" fill="#ff8aa8" opacity=".8"/>
    <ellipse cx="${x + 8}" cy="${y + 3}" rx="2" ry="1.1" fill="#ff8aa8" opacity=".8"/>
    ${cat ? `<path d="M${x} ${y + 4} l1.4 1.4 1.4-1.4 z" fill="#ff8aa8"/>` : `<ellipse cx="${x + 1}" cy="${y + 4}" rx="1.5" ry="1.1" fill="#6a4030"/>`}
    ${mouth}`;
}

export function mascotIcon(mood: MascotMood = "idle"): string {
  const spark = mood === "cheer" ? `<path d="M70 12 l1.2 3 h3 l-2.4 1.8.9 3-2.7-1.8-2.7 1.8.9-3-2.4-1.8h3z" fill="#ffe56a"/>` : "";
  return svg(
    `<ellipse cx="42" cy="74" rx="24" ry="4" fill="#e89ab8" opacity=".35"/>
    <path d="M10 40 L16 18 L26 38 Z" fill="#fff1d2" stroke="#e0b070" stroke-width="1.4"/>
    <path d="M34 38 L44 18 L50 40 Z" fill="#fff1d2" stroke="#e0b070" stroke-width="1.4"/>
    <path d="M14 36 L18 24 L24 36 Z" fill="#ffb7c8"/>
    <path d="M38 36 L42 24 L48 36 Z" fill="#ffb7c8"/>
    <ellipse cx="30" cy="48" rx="16" ry="15" fill="#fff3d8" stroke="#e0b070" stroke-width="1.8"/>
    ${duoFace(28, 46, mood, true)}
    <ellipse cx="8" cy="52" rx="6" ry="9" fill="#f0b06a" stroke="#c4844a" stroke-width="1.3"/>
    <ellipse cx="62" cy="52" rx="6" ry="9" fill="#f0b06a" stroke="#c4844a" stroke-width="1.3"/>
    <ellipse cx="58" cy="50" rx="15" ry="14" fill="#f6c27a" stroke="#c4844a" stroke-width="1.8"/>
    ${duoFace(56, 48, mood, false)}
    ${spark}`,
    "0 0 84 84",
  );
}

export function heroIcon(): string {
  return svg(
    `<circle cx="40" cy="42" r="36" fill="#ffe8d2"/>
    <path d="M16 78 c8-22 40-26 50-4 v8 h-54 z" fill="#ffb6d2"/>
    <path d="M24 66 h32 v12 h-32 z" fill="#fff8f4"/>
    <circle cx="40" cy="40" r="15" fill="#f6c7a4"/>
    <path d="M22 40 c2-16 34-18 36 2 c-6-8-12-8-18-6 c-6-3-14-2-18 4 z" fill="#6a4038"/>
    <circle cx="56" cy="30" r="6" fill="#6a4038"/>
    <ellipse cx="34" cy="40" rx="1.6" ry="1.9" fill="#3a2a24"/>
    <ellipse cx="46" cy="40" rx="1.6" ry="1.9" fill="#3a2a24"/>
    <path d="M36 46 q4 3 8 0" stroke="#e46878" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="44" r="2" fill="#ff9ab4" opacity=".8"/>
    <circle cx="50" cy="44" r="2" fill="#ff9ab4" opacity=".8"/>
    <circle cx="18" cy="62" r="7" fill="#fff3d8" stroke="#e0b070" stroke-width="1.2"/>
    <path d="M14 60 l2-6 4 5 z M22 60 l-2-6 -3 5 z" fill="#fff3d8"/>
    <circle cx="62" cy="64" r="7" fill="#f6c27a" stroke="#c4844a" stroke-width="1.2"/>
    <ellipse cx="56" cy="66" rx="3" ry="4" fill="#f6c27a"/>`,
    "0 0 80 80",
  );
}

const slice = 'preserveAspectRatio="xMidYMid slice"';

function sceneLayers(id: string, decor: number): string {
  const base: Record<string, string> = {
    beach: `<circle cx="328" cy="54" r="26" fill="#ffd56a"/><ellipse cx="90" cy="40" rx="28" ry="10" fill="#fff" opacity=".9"/><path d="M0 104 Q120 82 220 108 T400 100 V150 H0 Z" fill="#3ec6d4"/><path d="M0 126 Q140 112 400 120 V150 H0 Z" fill="#f6d7a2"/><path d="M58 150 C60 96 48 78 64 54" stroke="#8a5a32" stroke-width="6" fill="none"/><path d="M64 58 C36 40 18 24 12 8 C40 22 56 40 64 58 Z" fill="#2f9e62"/><path d="M64 60 C100 36 140 28 160 18 C120 40 88 52 64 60 Z" fill="#3cb371"/>`,
    oldtown: `<circle cx="330" cy="46" r="22" fill="#ffd59a"/><rect x="250" y="40" width="34" height="96" fill="#c4785a"/><circle cx="267" cy="28" r="10" fill="#f6e2b8"/><rect x="258" y="62" width="8" height="12" fill="#ffe1a8"/><path d="M20 132 h86 l-10-36 h-66 z" fill="#a85a48"/><path d="M120 138 h96 l-12-40 h-72 z" fill="#8d4e42"/>`,
    japan: `<circle cx="64" cy="46" r="20" fill="#f7e7c3"/><path d="M250 84 h78 v46 h-78 z" fill="#f7f1e6"/><path d="M242 84 h94 l-8-16 h-78 z" fill="#c4473a"/><rect x="150" y="40" width="14" height="34" rx="3" fill="#f2a0b0"/><rect x="186" y="28" width="14" height="42" rx="3" fill="#ffd59a"/>`,
    alpine: `<path d="M0 130 L80 46 L150 100 L220 36 L310 120 L400 70 V150 H0 Z" fill="#fff"/><path d="M30 146 L78 78 L120 146 Z" fill="#2f6b4f"/><rect x="250" y="86" width="60" height="44" fill="#8d5a3c"/><path d="M240 86 h80 l-40-28 z" fill="#6e3b34"/>`,
    citrus: `<circle cx="300" cy="48" r="24" fill="#ffe38a"/><path d="M0 120 Q160 96 400 112 V150 H0 Z" fill="#7ec8e3"/><rect x="40" y="96" width="36" height="28" rx="4" fill="#f0a202"/><rect x="90" y="104" width="28" height="22" rx="4" fill="#f6c453"/>`,
    cocoa: `<circle cx="80" cy="50" r="20" fill="#f6d2b0"/><path d="M0 120 L80 70 L140 120 L220 60 L300 120 L400 80 V150 H0 Z" fill="#c4844a"/><rect x="240" y="88" width="70" height="40" rx="6" fill="#7a4a32"/>`,
    bloom: `<circle cx="300" cy="42" r="18" fill="#fff"/><circle cx="70" cy="70" r="10" fill="#e56aa8"/><circle cx="96" cy="60" r="8" fill="#f2a0c8"/><circle cx="120" cy="74" r="9" fill="#d96cab"/><path d="M180 90 h90 v36 h-90 z" fill="#fff6fa"/><path d="M176 90 h98 l-8-14 h-82 z" fill="#e56aa8"/>`,
    nut: `<rect x="40" y="96" width="80" height="30" rx="4" fill="#c4844a"/><circle cx="70" cy="90" r="8" fill="#e7c49a"/><circle cx="92" cy="96" r="7" fill="#a86b3c"/><rect x="220" y="70" width="90" height="56" rx="8" fill="#8d5a3c"/><rect x="236" y="82" width="24" height="16" fill="#ffd59a"/>`,
    cream: `<circle cx="310" cy="46" r="20" fill="#fff6d0"/><ellipse cx="80" cy="110" rx="36" ry="16" fill="#fff"/><ellipse cx="150" cy="116" rx="28" ry="12" fill="#f7f7f7"/><path d="M240 100 h70 v30 h-70 z" fill="#f2d48a"/><path d="M250 88 h20 v12 h-20 z" fill="#fff"/>`,
    honey: `<circle cx="300" cy="48" r="22" fill="#ffe38a"/><rect x="48" y="86" width="22" height="30" rx="4" fill="#e2a325"/><rect x="76" y="90" width="22" height="26" rx="4" fill="#f0b429"/><path d="M200 96 h100 v34 h-100 z" fill="#f6e2a8"/><path d="M230 80 h30 v16 h-30 z" fill="#c4842a"/>`,
    harbor: `<circle cx="70" cy="40" r="8" fill="#fff"/><circle cx="120" cy="28" r="3" fill="#fff"/><circle cx="180" cy="36" r="2" fill="#fff"/><path d="M0 118 Q200 96 400 112 V150 H0 Z" fill="#35507a"/><rect x="250" y="78" width="80" height="40" fill="#243056"/><rect x="266" y="90" width="12" height="16" fill="#ffd59a"/>`,
    cloud: `<ellipse cx="80" cy="90" rx="50" ry="16" fill="#fff" opacity=".85"/><ellipse cx="200" cy="100" rx="70" ry="18" fill="#fff"/><ellipse cx="320" cy="92" rx="46" ry="14" fill="#fff" opacity=".9"/><path d="M230 70 h70 v28 h-70 z" fill="#f7f1e8"/><path d="M220 70 h90 l-10-16 h-70 z" fill="#d7e4f4"/>`,
  };
  const extras: Record<string, string[]> = {
    beach: [
      `<rect x="200" y="96" width="36" height="18" rx="3" fill="#fff"/><path d="M208 102 h20" stroke="#ef6d88" stroke-width="2"/>`,
      `<rect x="150" y="112" width="28" height="8" rx="2" fill="#e7c49a"/><rect x="190" y="112" width="28" height="8" rx="2" fill="#e7c49a"/>`,
      `<path d="M20 70 h80" stroke="#ffd56a" stroke-width="2"/><circle cx="30" cy="70" r="2" fill="#fff"/><circle cx="50" cy="70" r="2" fill="#ff8b7b"/><circle cx="70" cy="70" r="2" fill="#fff"/>`,
      `<path d="M250 108 l24-18 l24 18 z" fill="#ff7b7b"/><path d="M274 90 V124" stroke="#fff" stroke-width="3"/>`,
    ],
    oldtown: [
      `<rect x="300" y="100" width="28" height="16" rx="2" fill="#fff6e8"/>`,
      `<rect x="40" y="124" width="30" height="8" fill="#6e3b34"/>`,
      `<circle cx="267" cy="50" r="4" fill="#ffe1a8"/>`,
      `<rect x="150" y="108" width="40" height="16" rx="2" fill="#f3e2c8"/>`,
    ],
    japan: [
      `<rect x="300" y="78" width="30" height="12" fill="#fff"/>`,
      `<rect x="210" y="110" width="36" height="8" fill="#8d5a3c"/>`,
      `<rect x="120" y="36" width="12" height="28" rx="2" fill="#ffd59a"/>`,
      `<rect x="268" y="96" width="28" height="14" fill="#f2c14e"/>`,
    ],
    alpine: [
      `<rect x="300" y="96" width="24" height="12" fill="#f7f1e4"/>`,
      `<rect x="180" y="120" width="30" height="8" fill="#6e3b34"/>`,
      `<rect x="274" y="100" width="12" height="12" fill="#ffd59a"/>`,
      `<rect x="200" y="104" width="36" height="12" rx="2" fill="#f6e2c4"/>`,
    ],
    citrus: [
      `<rect x="160" y="100" width="26" height="14" fill="#fff"/>`,
      `<rect x="200" y="118" width="24" height="8" fill="#e7c49a"/>`,
      `<circle cx="40" cy="80" r="4" fill="#ffe38a"/>`,
      `<rect x="240" y="96" width="40" height="16" rx="3" fill="#fff6d8"/>`,
    ],
    cocoa: [
      `<rect x="40" y="100" width="24" height="12" fill="#f6e2c4"/>`,
      `<rect x="120" y="118" width="28" height="8" fill="#6b3d2c"/>`,
      `<rect x="260" y="96" width="16" height="12" fill="#ffd59a"/>`,
      `<rect x="180" y="104" width="36" height="14" rx="3" fill="#f3d7bc"/>`,
    ],
    bloom: [
      `<circle cx="40" cy="50" r="6" fill="#fff"/>`,
      `<rect x="200" y="116" width="24" height="8" fill="#e7c4d4"/>`,
      `<circle cx="150" cy="48" r="3" fill="#ffd56a"/><circle cx="170" cy="56" r="3" fill="#fff"/>`,
      `<rect x="220" y="100" width="36" height="14" rx="3" fill="#fff"/>`,
    ],
    nut: [
      `<rect x="140" y="100" width="22" height="12" fill="#fff6e8"/>`,
      `<rect x="160" y="120" width="26" height="8" fill="#6e3b34"/>`,
      `<rect x="250" y="86" width="14" height="10" fill="#ffb15a"/>`,
      `<rect x="300" y="108" width="40" height="14" rx="3" fill="#f6e2c4"/>`,
    ],
    cream: [
      `<rect x="40" y="96" width="24" height="12" fill="#fff"/>`,
      `<rect x="180" y="120" width="30" height="8" fill="#e7c49a"/>`,
      `<circle cx="40" cy="70" r="4" fill="#fff"/>`,
      `<rect x="200" y="100" width="36" height="12" rx="3" fill="#fff"/>`,
    ],
    honey: [
      `<rect x="140" y="100" width="22" height="12" fill="#fff6d0"/>`,
      `<rect x="170" y="120" width="26" height="8" fill="#c4842a"/>`,
      `<circle cx="40" cy="70" r="3" fill="#ffe38a"/>`,
      `<rect x="250" y="104" width="40" height="14" rx="3" fill="#fff1c4"/>`,
    ],
    harbor: [
      `<rect x="40" y="100" width="26" height="12" fill="#fff"/>`,
      `<rect x="160" y="122" width="40" height="8" fill="#1d2a44"/>`,
      `<circle cx="300" cy="30" r="2" fill="#fff"/><circle cx="330" cy="24" r="2" fill="#ffd56a"/>`,
      `<rect x="200" y="100" width="36" height="14" rx="2" fill="#f7f1e8"/>`,
    ],
    cloud: [
      `<rect x="40" y="70" width="24" height="12" fill="#fff"/>`,
      `<rect x="120" y="118" width="30" height="8" fill="#d7e4f4"/>`,
      `<circle cx="300" cy="40" r="3" fill="#fff"/>`,
      `<rect x="248" y="86" width="34" height="12" rx="2" fill="#fff"/>`,
    ],
  };
  const layers = extras[id] ?? extras.beach;
  return (base[id] ?? base.beach) + layers.slice(0, decor).join("");
}

export function sceneArt(locationId: string, decor = 0): string {
  const known = LOCATIONS.some((loc) => loc.id === locationId);
  const id = known ? locationId : "beach";
  return svg(sceneLayers(id, Math.max(0, Math.min(4, decor))), "0 0 400 150", slice);
}

export function landmarkIcon(locationId: string): string {
  return svg(sceneLayers(locationId, getLocation(locationId) ? 1 : 0), "0 0 400 150", slice);
}

export function iconCoin(): string {
  return svg(
    `<ellipse cx="12" cy="16" rx="7" ry="2.2" fill="#c98412"/>
    <ellipse cx="12" cy="13.5" rx="7" ry="2.4" fill="#e7a023"/>
    <ellipse cx="12" cy="11" rx="7" ry="2.4" fill="#f0b429"/>
    <ellipse cx="12" cy="9" rx="7" ry="3" fill="#ffd56a" stroke="#c98412" stroke-width="1"/>
    <ellipse cx="10" cy="8.2" rx="2.2" ry="1" fill="#fff" opacity=".75"/>`,
    "0 0 24 24",
  );
}

export function iconStar(): string {
  return svg(`<path d="M12 3 l2.2 6.2 H21 l-5 3.8 1.9 6.2 L12 16.2 6.1 19.2 8 13 3 9.2 h6.8 z" fill="#f2c14e"/>`, "0 0 24 24");
}

export function iconGem(): string {
  return svg(
    `<path d="M6 9 h12 l3 4-9 9-9-9 z" fill="#6d5ce6"/>
    <path d="M6 9 l6-6 6 6" fill="#b7a8ff"/>
    <path d="M9 9 l3 11 3-11" fill="#efeaff" opacity=".85"/>
    <path d="M8 8 l3-4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,
    "0 0 24 24",
  );
}

export function iconBolt(): string {
  return svg(`<path d="M13 2 L6 14 h5 l-1 8 8-14 h-5 z" fill="#f0a04a"/>`, "0 0 24 24");
}

export function iconSound(on: boolean): string {
  const wave = on
    ? `<path d="M15 9 a4 4 0 0 1 0 6 M17.5 7 a7 7 0 0 1 0 10" stroke="#6b4636" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    : `<path d="M16 9 l5 6 M21 9 l-5 6" stroke="#a89890" stroke-width="1.6" stroke-linecap="round"/>`;
  return svg(`<path d="M4 9 h3 l5-4 v14 l-5-4 H4 z" fill="#6b4636"/>${wave}`, "0 0 24 24");
}

export function iconMap(): string {
  return svg(`<path d="M4 6 l5-2 6 2 5-2 v14 l-5 2-6-2-5 2 z" fill="#fff" stroke="#6b4636" stroke-width="1.4"/><path d="M9 4 v14 M15 6 v14" stroke="#e7a23a" stroke-width="1.4"/>`, "0 0 24 24");
}

export function iconBook(): string {
  return svg(`<path d="M5 4 h6 a4 4 0 0 1 4 4 v12 h-6 a4 4 0 0 0-4 4 z" fill="#fff" stroke="#6b4636" stroke-width="1.4"/><path d="M19 4 h-6 a4 4 0 0 0-4 4 v12 h6 a4 4 0 0 1 4 4 z" fill="#fff7ee" stroke="#6b4636" stroke-width="1.4"/>`, "0 0 24 24");
}

export function iconHelp(): string {
  return svg(`<circle cx="12" cy="12" r="8" fill="#fff" stroke="#6b4636" stroke-width="1.6"/><path d="M9.5 10 a2.5 2.5 0 1 1 3.2 2.4 c-.7.3-1.2.8-1.2 1.6" stroke="#6b4636" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.5" r="0.9" fill="#6b4636"/>`, "0 0 24 24");
}

export function iconBubble(): string {
  return svg(`<circle cx="32" cy="32" r="16" fill="#fff" stroke="#9ad7ee" stroke-width="3"/><circle cx="26" cy="26" r="3" fill="#e7f7ff"/>`);
}

export function iconBag(): string {
  return svg(
    `<rect x="6" y="8" width="12" height="12" rx="3" fill="#fff" stroke="#8a4b12" stroke-width="1.6"/>
    <path d="M9 8 V6 a3 3 0 0 1 6 0 V8" fill="none" stroke="#8a4b12" stroke-width="1.6"/>
    <path d="M6 13 h12" stroke="#f0b429" stroke-width="1.6"/>`,
    "0 0 24 24",
  );
}

export function iconHome(): string {
  return svg(`<path d="M4 11 L12 4 l8 7 v8 H4 z" fill="#fff" stroke="#6b4636" stroke-width="1.4"/><rect x="10" y="13" width="4" height="6" fill="#e7a23a"/>`, "0 0 24 24");
}
