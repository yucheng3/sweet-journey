import { getLocation, LOCATIONS } from "./content";
import type { ChainId, ToolId } from "./types";
import type { Look } from "./content";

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

function cup(liquid: string, deep: string, foam: string, tier: number, extra = ""): string {
  const g = gid(liquid, deep);
  const gold = tier >= 10 ? `<path d="M17 22 h26" stroke="#f2c14e" stroke-width="2.4" stroke-linecap="round"/>` : "";
  const star = tier >= 11 ? `<path d="M46 12 l1.2 3 h3 l-2.4 1.8.9 3-2.7-1.8-2.7 1.8.9-3-2.4-1.8h3z" fill="#ffe56a"/>` : "";
  return glossy(
    `<path d="M16 22 h26 l-3 26 a9 9 0 0 1-8.6 7 h-2.8 a9 9 0 0 1-8.6-7 z" fill="#fffdf8" stroke="#6b4636" stroke-width="2.3"/>
    <path d="M19 32 h20 l-2 14 a6 6 0 0 1-6 5 h-4 a6 6 0 0 1-6-5 z" fill="url(#${g.id})"/>
    <path d="M18 26 c5 4 9 1 13-1 c4 3 9 5 13 1 v5 c-4 4-9 1-13-1 c-4 2-8 5-13 1 z" fill="${foam}" stroke="#fff" stroke-width="1"/>
    <path d="M42 29 h6 a6 6 0 0 1 0 12 h-5" fill="none" stroke="#6b4636" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="26" cy="30" rx="4" ry="2.2" fill="#fff" opacity=".7"/>
    ${gold}${star}${extra}`,
    g.def,
  );
}

function cake(color: string, deep: string, cream: string, tier: number): string {
  const g = gid(cream, color);
  const layers = Math.min(5, 2 + Math.floor(tier / 3));
  let y = 50;
  let body = "";
  for (let i = 0; i < layers; i++) {
    const width = 34 - i * 3;
    y -= 9;
    body += `<rect x="${32 - width / 2}" y="${y}" width="${width}" height="10" rx="5" fill="${i % 2 ? cream : `url(#${g.id})`}" stroke="#7a4a3a" stroke-width="1.8"/>`;
  }
  if (tier >= 4) body += `<ellipse cx="32" cy="${y + 2}" rx="6" ry="2.4" fill="#fff" opacity=".65"/>`;
  if (tier >= 7) body += `<circle cx="24" cy="${y + 10}" r="2.2" fill="#ff5d7a"/><circle cx="40" cy="${y + 8}" r="2" fill="#ffe56a"/>`;
  if (tier >= 11) body += `<path d="M32 ${y - 10} l1.4 3.4 h3.6 l-2.9 2.1 1.1 3.4L32 ${y - 1.2} l-2.9 2.1 1.1-3.4-2.9-2.1h3.6z" fill="#ffe56a"/>`;
  return glossy(body, g.def + `<linearGradient id="${g.id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${deep}"/></linearGradient>`);
}

function fruit(color: string, deep: string, leaf: string, tier: number): string {
  if (tier <= 2) {
    const g = gid(color, deep);
    return glossy(
      `<ellipse cx="32" cy="37" rx="18" ry="18" fill="url(#${g.id})" stroke="#7a4a3a" stroke-width="2.4"/>
      <path d="M24 24 c7-12 16-8 16 2 c-6 2-12 1-16-2z" fill="${leaf}" stroke="#2f6b3a" stroke-width="1.4"/>
      <ellipse cx="26" cy="34" rx="4" ry="6" fill="#fff" opacity=".45"/>`,
      g.def,
    );
  }
  if (tier <= 5) {
    return glossy(
      `<path d="M14 38 h36 l-5 14 h-26 z" fill="#f6d7a2" stroke="#6b4636" stroke-width="2"/>
      <ellipse cx="32" cy="36" rx="15" ry="6" fill="#fff8ee" stroke="#6b4636" stroke-width="1.6"/>
      <ellipse cx="32" cy="31" rx="8" ry="6" fill="${color}" stroke="#6b4636" stroke-width="1.5"/>
      <ellipse cx="29" cy="29" rx="2" ry="1.2" fill="#fff" opacity=".7"/>`,
    );
  }
  return cake(color, deep, "#fff6ea", tier);
}

function cold(color: string, deep: string, tier: number): string {
  const g = gid("#ffffff", color);
  if (tier <= 2) {
    const ice = gid(color, deep);
    return glossy(
      `<path d="M20 22 h18 l-4 24 h-10 z" fill="url(#${ice.id})" stroke="#2a6f8a" stroke-width="2.2"/>
      <path d="M18 20 h12 l-2 7 h-12 z" fill="#fff" stroke="#2a6f8a" stroke-width="1.6" opacity=".9"/>
      <path d="M24 28 l6 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
      ice.def,
    );
  }
  return glossy(
    `<path d="M18 16 h24 v32 a12 12 0 0 1-24 0 z" fill="url(#${g.id})" stroke="#2a6f8a" stroke-width="2.2"/>
    <path d="M22 34 h16 v10 h-16 z" fill="${deep}" opacity=".55"/>
    <circle cx="28" cy="24" r="4" fill="#fff" opacity=".75"/>
    ${tier >= 8 ? `<circle cx="40" cy="20" r="3" fill="#ffe56a"/>` : ""}`,
    g.def,
  );
}

function jar(color: string, deep: string, tier: number): string {
  const g = gid(color, deep);
  return glossy(
    `<rect x="20" y="22" width="24" height="28" rx="7" fill="#fffdf8" stroke="#6b4636" stroke-width="2.2"/>
    <path d="M23 34 h18 v12 a5 5 0 0 1-5 5 h-8 a5 5 0 0 1-5-5 z" fill="url(#${g.id})"/>
    <rect x="26" y="14" width="12" height="10" rx="3" fill="${tier >= 8 ? "#f2c14e" : "#f6e7d0"}" stroke="#6b4636" stroke-width="1.6"/>
    <ellipse cx="28" cy="30" rx="3" ry="1.5" fill="#fff" opacity=".65"/>
    ${tier >= 10 ? `<circle cx="46" cy="16" r="3" fill="#ffe56a"/>` : ""}`,
    g.def,
  );
}

const LOOK: Record<ChainId, { a: string; deep: string; b: string; family: "cup" | "cake" | "fruit" | "cold" | "jar"; leaf?: string }> = {
  coffee: { a: "#f0a56a", deep: "#c46a32", b: "#fff6ee", family: "cup" },
  berry: { a: "#ff4f86", deep: "#e21858", b: "#fff", family: "fruit", leaf: "#5ee07a" },
  bake: { a: "#ffc43a", deep: "#ff8a1e", b: "#fff8ee", family: "cake" },
  tea: { a: "#9eec6a", deep: "#3cb85a", b: "#f4ffe8", family: "cup" },
  ice: { a: "#c8f4ff", deep: "#3ec4ea", b: "#fff", family: "cold" },
  cocoa: { a: "#d4895c", deep: "#8a4030", b: "#ffd8c0", family: "cake" },
  citrus: { a: "#ffe14a", deep: "#ffb703", b: "#fff8c8", family: "fruit", leaf: "#7eef62" },
  nut: { a: "#ffb46a", deep: "#e07a32", b: "#fff3e4", family: "jar" },
  bloom: { a: "#ff7ec8", deep: "#f04498", b: "#ffe8f4", family: "fruit", leaf: "#6ee08a" },
  cream: { a: "#ffe08a", deep: "#ffc14a", b: "#fffaf0", family: "cake" },
  honey: { a: "#ffd15a", deep: "#ffb020", b: "#fff6d2", family: "jar" },
};

export function itemIcon(chain: ChainId, tier: number): string {
  const look = LOOK[chain];
  const step = Math.min(12, Math.max(1, tier));
  if (chain === "coffee" && step === 1) {
    const bean = gid("#a86b45", "#4a2818");
    return svg(glossy(
      `<ellipse cx="26" cy="36" rx="9" ry="13" fill="url(#${bean.id})" stroke="#6b3a28" stroke-width="2.2" transform="rotate(-28 26 36)"/>
      <ellipse cx="40" cy="34" rx="9" ry="13" fill="url(#${bean.id})" stroke="#6b3a28" stroke-width="2.2" transform="rotate(22 40 34)"/>
      <path d="M24 30 q2 8 0 14" stroke="#f6d2b0" stroke-width="1.4" fill="none"/>
      ${face(24, 36, 0.62)}${face(40, 34, 0.62)}`,
      bean.def,
      false,
    ));
  }
  if (chain === "coffee" && step === 2) return svg(jar("#d7b08a", "#8a5a32", 2));
  if (chain === "bake" && step === 1) {
    const sack = gid("#fff6e4", "#e7c99a");
    return svg(glossy(
      `<path d="M20 30 h24 l4 6 v12 a9 9 0 0 1-9 8 h-14 a9 9 0 0 1-9-8 V36 z" fill="url(#${sack.id})" stroke="#6b4636" stroke-width="2.2"/>
      <ellipse cx="32" cy="30" rx="10" ry="4" fill="#f3ddb4" stroke="#6b4636" stroke-width="1.6"/>
      <path d="M28 40 h8" stroke="#c9843a" stroke-width="2" stroke-linecap="round"/>`,
      sack.def,
    ));
  }
  if (chain === "bake" && step === 2) {
    return svg(glossy(`<ellipse cx="32" cy="40" rx="16" ry="12" fill="#f6d7a4" stroke="#6b4636" stroke-width="2.2"/><ellipse cx="32" cy="36" rx="11" ry="7" fill="#fff1d4"/><ellipse cx="28" cy="34" rx="3" ry="2" fill="#fff" opacity=".7"/>`));
  }
  if (chain === "tea" && step === 1) {
    return svg(glossy(
      `<path d="M32 48 C16 36 14 20 28 14 C30 28 32 36 32 48 Z" fill="#3ecf6e" stroke="#1f6b38" stroke-width="2"/>
      <path d="M32 48 C48 34 52 18 36 12 C34 26 32 36 32 48 Z" fill="#7ed957" stroke="#1f6b38" stroke-width="2"/>
      <path d="M32 14 v30" stroke="#146b32" stroke-width="1.8"/>
      <ellipse cx="28" cy="24" rx="3" ry="5" fill="#fff" opacity=".35"/>`,
      "",
      [32, 36, 0.55],
    ));
  }
  if ((chain === "nut" || chain === "honey") && step === 1) return svg(jar(look.a, look.deep, 1));
  if (look.family === "cup") {
    const foam = step >= 5 ? "#fff" : look.b;
    return svg(cup(look.a, look.deep, foam, step, step >= 7 ? `<circle cx="30" cy="40" r="2.4" fill="#fff" opacity=".8"/>` : ""));
  }
  if (look.family === "fruit") return svg(fruit(look.a, look.deep, look.leaf ?? "#3ecf6e", step));
  if (look.family === "cold") return svg(cold(look.a, look.deep, step));
  if (look.family === "jar") return svg(step >= 6 ? cake(look.a, look.deep, look.b, step) : jar(look.a, look.deep, step));
  return svg(cake(look.a, look.deep, look.b, step));
}

export function generatorIcon(chain: ChainId): string {
  const look = LOOK[chain];
  const g = gid("#fff8ee", "#f0d8bc");
  const hopper = gid(look.a, look.deep);
  return svg(glossy(
    `<rect x="10" y="26" width="40" height="24" rx="12" fill="url(#${g.id})" stroke="#7a4a3a" stroke-width="2.4"/>
    <rect x="20" y="10" width="20" height="18" rx="8" fill="url(#${hopper.id})" stroke="#7a4a3a" stroke-width="2"/>
    <circle cx="42" cy="38" r="6" fill="#fff" stroke="#6b4636" stroke-width="1.8"/>
    <path d="M18 38 h14" stroke="${look.deep}" stroke-width="3" stroke-linecap="round"/>
    <path d="M46 10 l2 5 h5 l-4 3 1.5 5-4.5-3-4.5 3 1.5-5-4-3h5z" fill="#7ecbff" stroke="#1d6f9a" stroke-width="1"/>`,
    g.def + hopper.def,
    [30, 40, 0.7],
  ));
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

export function faceIcon(look: Look, skin: string, hairColor: string): string {
  const accessory =
    look === "straw"
      ? `<ellipse cx="32" cy="24" rx="18" ry="5" fill="#f0c14e"/><rect x="24" y="16" width="16" height="8" fill="#f0c14e"/>`
      : look === "cap"
        ? `<path d="M16 28 h26 a10 10 0 0 0 10-8 h-8 a12 12 0 0 0-20 0 z" fill="#3a6ea5"/>`
        : look === "beret"
          ? `<ellipse cx="34" cy="22" rx="16" ry="8" fill="#8d3d4a"/>`
          : look === "ribbon"
            ? `<path d="M40 20 l8-6 l-2 10 z M40 20 l8 8 l-10-2 z" fill="#ef6d88"/>`
            : look === "beanie"
              ? `<path d="M18 30 a14 14 0 0 1 28 0 z" fill="#4e86ab"/><rect x="18" y="28" width="28" height="5" fill="#f7f1e4"/>`
              : look === "hood"
                ? `<path d="M14 40 v-8 a18 18 0 0 1 36 0 v8" fill="#6d8f72"/>`
                : "";
  const hairShape =
    look === "bun"
      ? `<circle cx="46" cy="30" r="7" fill="${hairColor}"/><path d="M18 36 a14 12 0 0 1 28 0 v6 h-28 z" fill="${hairColor}"/>`
      : look === "bob"
        ? `<path d="M16 36 a16 16 0 0 1 32 0 v12 h-6 v-8 h-20 v8 h-6 z" fill="${hairColor}"/>`
        : `<path d="M18 34 a14 14 0 0 1 28 0 v8 h-28 z" fill="${hairColor}"/>`;
  return svg(`
    <circle cx="32" cy="36" r="14" fill="${skin}"/>
    ${hairShape}
    ${accessory}
    <circle cx="27" cy="36" r="1.4" fill="#3a2a24"/>
    <circle cx="37" cy="36" r="1.4" fill="#3a2a24"/>
    <path d="M28 42 q4 3 8 0" stroke="#c46a5a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="40" r="2" fill="#f2a0a0" opacity=".7"/>
    <circle cx="40" cy="40" r="2" fill="#f2a0a0" opacity=".7"/>
  `);
}

export type MascotMood = "idle" | "happy" | "cheer" | "wow";

export function mascotIcon(mood: MascotMood = "idle"): string {
  const happy = mood === "happy" || mood === "cheer";
  const eyes = happy
    ? `<path d="M30 40 q4 4 8 0" stroke="#4a342c" stroke-width="1.7" fill="none" stroke-linecap="round"/>
       <path d="M46 40 q4 4 8 0" stroke="#4a342c" stroke-width="1.7" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="34" cy="40" rx="2.1" ry="2.5" fill="#4a342c"/>
       <ellipse cx="50" cy="40" rx="2.1" ry="2.5" fill="#4a342c"/>
       <ellipse cx="33.3" cy="39.2" rx="0.7" ry="0.8" fill="#fff"/>
       <ellipse cx="49.3" cy="39.2" rx="0.7" ry="0.8" fill="#fff"/>`;
  const mouth =
    mood === "wow"
      ? `<ellipse cx="42" cy="48" rx="3" ry="3.4" fill="#e46878"/>`
      : mood === "cheer"
        ? `<path d="M34 46 q8 8 16 0" stroke="#e46878" stroke-width="1.8" fill="#ffb0c4" stroke-linecap="round"/>`
        : `<path d="M36 47 q6 5 12 0" stroke="#e46878" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const spark = mood === "cheer" ? `<path d="M64 18 l1.2 3 h3 l-2.4 1.8.9 3-2.7-1.8-2.7 1.8.9-3L63 21h3z" fill="#ffe56a"/>` : "";
  return svg(
    `<ellipse cx="42" cy="74" rx="18" ry="4" fill="#e89ab8" opacity=".35"/>
    <path d="M24 34 l-6-12 12 6 z" fill="#f6c27a" stroke="#c4844a" stroke-width="1.6"/>
    <path d="M60 34 l6-12 -12 6 z" fill="#f6c27a" stroke="#c4844a" stroke-width="1.6"/>
    <ellipse cx="22" cy="28" rx="3" ry="2" fill="#ff8ab0"/>
    <ellipse cx="62" cy="28" rx="3" ry="2" fill="#ff8ab0"/>
    <ellipse cx="42" cy="46" rx="20" ry="18" fill="#f6c56a" stroke="#e09a3a" stroke-width="2"/>
    <ellipse cx="42" cy="30" rx="16" ry="8" fill="#fff6ea" stroke="#f0d2b0" stroke-width="1"/>
    <ellipse cx="34" cy="28" rx="4" ry="2" fill="#fff" opacity=".8"/>
    ${eyes}
    <ellipse cx="28" cy="44" rx="3.2" ry="1.8" fill="#ff7aa2" opacity=".85"/>
    <ellipse cx="56" cy="44" rx="3.2" ry="1.8" fill="#ff7aa2" opacity=".85"/>
    ${mouth}
    <path d="M30 58 h24 v8 a6 6 0 0 1-6 6 h-12 a6 6 0 0 1-6-6 z" fill="#ff8ab8"/>
    <circle cx="42" cy="62" r="1.6" fill="#fff"/>
    ${spark}`,
    "0 0 84 84",
  );
}

export function heroIcon(): string {
  return svg(
    `
    <circle cx="40" cy="40" r="38" fill="#ffe1c4"/>
    <path d="M18 78 c6-20 38-24 48-4 v10 h-52 z" fill="#7eb7d8"/>
    <path d="M24 70 h36 v16 h-36 z" fill="#fff8f1"/>
    <circle cx="40" cy="40" r="16" fill="#f3c2a0"/>
    <path d="M22 42 c2-18 34-20 38 0 c-4-8-10-10-19-8 c-8-4-16-2-19 8 z" fill="#4a342c"/>
    <circle cx="58" cy="30" r="7" fill="#4a342c"/>
    <circle cx="34" cy="40" r="5" fill="none" stroke="#5a463c" stroke-width="1.4"/>
    <circle cx="48" cy="40" r="5" fill="none" stroke="#5a463c" stroke-width="1.4"/>
    <path d="M39 40 h4" stroke="#5a463c" stroke-width="1.4"/>
    <circle cx="34" cy="40" r="1.2" fill="#3a2a24"/>
    <circle cx="48" cy="40" r="1.2" fill="#3a2a24"/>
    <path d="M35 48 q5 4 10 0" stroke="#c46a5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="46" r="2" fill="#f2a0a0" opacity=".8"/>
    <circle cx="52" cy="46" r="2" fill="#f2a0a0" opacity=".75"/>
    <circle cx="52" cy="66" r="3" fill="#ef3d55"/>
    `,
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
