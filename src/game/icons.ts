import { getLocation, LOCATIONS } from "./content";
import type { ChainId, ToolId } from "./types";
import type { Look } from "./content";

function svg(body: string, viewBox = "0 0 64 64", extra = ""): string {
  return `<svg viewBox="${viewBox}" ${extra} aria-hidden="true">${body}</svg>`;
}

const shade = `<ellipse cx="32" cy="56" rx="14" ry="3.2" fill="#5c4638" opacity="0.14"/>`;
const gloss = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" fill="#fff" opacity="0.55"/>`;

function cup(liquid: string, foam: string, tier: number, extra = ""): string {
  const gold = tier >= 10 ? `<path d="M18 23 h24" stroke="#e7c56a" stroke-width="2" stroke-linecap="round"/>` : "";
  const star = tier >= 11 ? `<circle cx="46" cy="14" r="3" fill="#ffd56a"/>` : "";
  return `${shade}
    <path d="M18 22 h24 l-2.4 24 a8 8 0 0 1-7.6 6 h-4 a8 8 0 0 1-7.6-6 z" fill="#fffaf6" stroke="#e7d5c6" stroke-width="2"/>
    <path d="M20 31 h18 l-1.6 13 a6 6 0 0 1-5.6 4 h-3.6 a6 6 0 0 1-5.6-4 z" fill="${liquid}"/>
    <path d="M19 26 c4 3 8 1 12-1 c4 2 8 4 12 1 v4 c-4 3-8 1-12-1 c-4 2-8 4-12 1 z" fill="${foam}"/>
    <path d="M42 28 h5.5 a5 5 0 0 1 0 10 h-4.5" fill="none" stroke="#eadccf" stroke-width="2.4"/>
    ${gold}${star}${extra}${gloss(26, 29)}`;
}

function cake(color: string, cream: string, tier: number): string {
  const layers = Math.min(5, 2 + Math.floor(tier / 3));
  let body = shade;
  let y = 48;
  for (let i = 0; i < layers; i++) {
    const width = 30 - i * 3;
    y -= 8;
    body += `<rect x="${32 - width / 2}" y="${y}" width="${width}" height="8" rx="2.5" fill="${i % 2 ? cream : color}" stroke="#f4e4d4" stroke-width="1"/>`;
  }
  if (tier >= 5) body += `<circle cx="32" cy="${y - 1}" r="3" fill="#fff"/>`;
  if (tier >= 8) body += `<circle cx="26" cy="${y + 6}" r="1.6" fill="#ef6d88"/><circle cx="38" cy="${y + 4}" r="1.4" fill="#ffd56a"/>`;
  if (tier >= 11) body += `<circle cx="32" cy="${y - 8}" r="2.4" fill="#ffd56a"/>`;
  return body;
}

function fruit(color: string, leaf: string, tier: number): string {
  if (tier <= 2) {
    return `${shade}<ellipse cx="32" cy="38" rx="14" ry="16" fill="${color}"/><path d="M24 26 c6-10 14-8 16 2" fill="${leaf}"/>${gloss(27, 32)}`;
  }
  if (tier <= 5) {
    return `${shade}<path d="M16 40 h32 l-4 12 h-24 z" fill="#f6d7a8"/><ellipse cx="32" cy="36" rx="14" ry="6" fill="#fff6ea"/><ellipse cx="32" cy="32" rx="7" ry="5" fill="${color}"/>`;
  }
  return cake(color, "#fff6ea", tier);
}

function cold(color: string, tier: number): string {
  if (tier <= 2) {
    return `${shade}<path d="M22 24 h16 l-3 22 h-10 z" fill="${color}" stroke="#fff" stroke-width="2"/><path d="M20 22 h10 l-2 6 h-10 z" fill="#fff" opacity=".8"/>${gloss(28, 30)}`;
  }
  return `${shade}<path d="M20 18 h22 v30 a10 10 0 0 1-22 0 z" fill="#f7fcff" stroke="#d5eef8" stroke-width="2"/><path d="M22 30 h18 v8 h-18 z" fill="${color}" opacity=".85"/><circle cx="30" cy="26" r="3" fill="#fff"/>${tier >= 8 ? `<circle cx="40" cy="22" r="2" fill="#ffd56a"/>` : ""}`;
}

function jar(color: string, tier: number): string {
  return `${shade}
    <rect x="22" y="24" width="20" height="26" rx="6" fill="#fffaf4" stroke="#f0e0cc" stroke-width="2"/>
    <path d="M24 34 h16 v12 a4 4 0 0 1-4 4 h-8 a4 4 0 0 1-4-4 z" fill="${color}"/>
    <rect x="27" y="16" width="10" height="8" rx="2" fill="${tier >= 8 ? "#e7c56a" : "#f3e6d2"}"/>
    ${tier >= 10 ? `<circle cx="44" cy="18" r="2.5" fill="#ffd56a"/>` : ""}`;
}

const LOOK: Record<ChainId, { a: string; b: string; family: "cup" | "cake" | "fruit" | "cold" | "jar"; leaf?: string }> = {
  coffee: { a: "#6b3e2a", b: "#f6e7da", family: "cup" },
  berry: { a: "#ef4b6a", b: "#fff", family: "fruit", leaf: "#3eac55" },
  bake: { a: "#e09a3e", b: "#fff6ea", family: "cake" },
  tea: { a: "#7aaa62", b: "#f4f8ea", family: "cup" },
  ice: { a: "#bfefff", b: "#fff", family: "cold" },
  cocoa: { a: "#6b3d2c", b: "#f3d7bc", family: "cake" },
  citrus: { a: "#f0a202", b: "#fff6d0", family: "fruit", leaf: "#7aaa45" },
  nut: { a: "#c4844a", b: "#fff1dc", family: "jar" },
  bloom: { a: "#e56aa8", b: "#fff0f6", family: "fruit", leaf: "#6aaa55" },
  cream: { a: "#f2d48a", b: "#fffaf0", family: "cake" },
  honey: { a: "#e2a325", b: "#fff6d2", family: "jar" },
};

export function itemIcon(chain: ChainId, tier: number): string {
  const look = LOOK[chain];
  const step = Math.min(12, Math.max(1, tier));
  if (chain === "coffee" && step === 1) {
    return svg(`${shade}<ellipse cx="26" cy="36" rx="7" ry="11" fill="#6b3d28" transform="rotate(-24 26 36)"/><ellipse cx="40" cy="34" rx="7" ry="11" fill="#8a5338" transform="rotate(18 40 34)"/>${gloss(28, 32)}`);
  }
  if (chain === "coffee" && step === 2) return svg(jar("#c4a484", 2));
  if (chain === "bake" && step === 1) {
    return svg(`${shade}<path d="M22 28 h20 l3 6 v12 a8 8 0 0 1-8 8 h-10 a8 8 0 0 1-8-8 V34 z" fill="#f6e7c4" stroke="#e2c99a" stroke-width="2"/><ellipse cx="32" cy="28" rx="8" ry="3" fill="#e7d3a2"/>${gloss(30, 34)}`);
  }
  if (chain === "bake" && step === 2) return svg(`${shade}<ellipse cx="32" cy="38" rx="16" ry="12" fill="#f0d2a4"/><ellipse cx="32" cy="34" rx="11" ry="7" fill="#f8e6c8"/>`);
  if (chain === "tea" && step === 1) {
    return svg(`${shade}<path d="M32 46 C18 36 16 22 28 16 C30 28 32 36 32 46 Z" fill="#3f8f45"/><path d="M32 46 C48 34 50 20 36 14 C34 28 32 36 32 46 Z" fill="#6aaa4a"/><path d="M32 16 v28" stroke="#2f6b3a" stroke-width="1.6"/>`);
  }
  if ((chain === "nut" || chain === "honey") && step === 1) return svg(jar(LOOK[chain].a, 1));
  if (look.family === "cup") {
    const foam = step >= 5 ? "#fff" : look.b;
    return svg(cup(step >= 6 ? look.a : look.b, foam, step, step >= 7 ? `<circle cx="30" cy="36" r="2" fill="#fff" opacity=".7"/>` : ""));
  }
  if (look.family === "fruit") return svg(fruit(look.a, look.leaf ?? "#3eac55", step));
  if (look.family === "cold") return svg(cold(look.a, step));
  if (look.family === "jar") return svg(step >= 6 ? cake(look.a, look.b, step) : jar(look.a, step));
  return svg(cake(look.a, look.b, step));
}

export function generatorIcon(chain: ChainId): string {
  const color = LOOK[chain].a;
  return svg(`${shade}
    <rect x="14" y="26" width="32" height="22" rx="6" fill="#f7efe4" stroke="#e6d3c0" stroke-width="2"/>
    <rect x="20" y="14" width="16" height="14" rx="4" fill="${color}"/>
    <circle cx="40" cy="36" r="5" fill="#fff"/>
    <path d="M18 34 h12" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
    ${gloss(24, 20)}`);
}

export function toolIcon(tool: ToolId, tier = 1): string {
  if (tool === "scissors") {
    return svg(`${shade}<circle cx="24" cy="40" r="6" fill="none" stroke="#8aa0b4" stroke-width="3"/><circle cx="40" cy="40" r="6" fill="none" stroke="#8aa0b4" stroke-width="3"/><path d="M28 36 L46 16 M36 36 L18 16" stroke="#f2f6f8" stroke-width="3"/>`);
  }
  if (tool === "wild") {
    return svg(`${shade}<path d="M32 14 l4 10 h10 l-8 6 3 10-9-6-9 6 3-10-8-6 h10 z" fill="${tier >= 2 ? "#e7c56a" : "#fff"}" stroke="#f0b429" stroke-width="2"/>`);
  }
  if (tool === "gems") {
    return svg(`${shade}<path d="M20 28 h24 l-4 18 h-16 z" fill="#c9c2ff" stroke="#8b7cf7" stroke-width="2"/><path d="M24 28 l8-10 8 10" fill="#8b7cf7"/>`);
  }
  return svg(`${shade}<rect x="18" y="24" width="28" height="22" rx="4" fill="#d7f3ff" stroke="#3aaed0" stroke-width="2"/><path d="M18 30 h28" stroke="#7ec8e3" stroke-width="2"/><circle cx="32" cy="20" r="4" fill="#fff"/>`);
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
  return svg(`<circle cx="12" cy="12" r="8" fill="#f0b429"/><circle cx="12" cy="12" r="5" fill="none" stroke="#ffe7a8" stroke-width="1.5"/>`, "0 0 24 24");
}

export function iconStar(): string {
  return svg(`<path d="M12 3 l2.2 6.2 H21 l-5 3.8 1.9 6.2 L12 16.2 6.1 19.2 8 13 3 9.2 h6.8 z" fill="#f2c14e"/>`, "0 0 24 24");
}

export function iconGem(): string {
  return svg(`<path d="M7 8 h10 l3 4-8 8-8-8 z" fill="#8b7cf7"/><path d="M7 8 l5 12 5-12" stroke="#fff" stroke-width="1.2" fill="none"/>`, "0 0 24 24");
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

export function iconHome(): string {
  return svg(`<path d="M4 11 L12 4 l8 7 v8 H4 z" fill="#fff" stroke="#6b4636" stroke-width="1.4"/><rect x="10" y="13" width="4" height="6" fill="#e7a23a"/>`, "0 0 24 24");
}
