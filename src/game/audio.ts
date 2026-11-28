let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function prepAudio(): void {
  context();
}

function tone(freq: number, delay: number, duration: number, type: OscillatorType, gain: number): void {
  const audio = ctx;
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = audio.currentTime + delay;
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSpawn(enabled: boolean): void {
  if (!enabled) return;
  context();
  tone(520, 0, 0.09, "sine", 0.035);
}

export function playMerge(enabled: boolean, tier: number, combo = 1): void {
  if (!enabled) return;
  context();
  const lift = Math.max(0, combo - 1) * 58;
  tone(360 + tier * 28 + lift, 0, 0.1, "triangle", 0.05);
  tone(540 + tier * 30 + lift, 0.07, 0.16, "sine", 0.045);
  if (combo >= 3) tone(820 + lift, 0.14, 0.2, "triangle", 0.03);
}

export function playChest(enabled: boolean): void {
  if (!enabled) return;
  context();
  tone(180, 0, 0.08, "square", 0.025);
  tone(280, 0.1, 0.08, "square", 0.03);
  tone(520, 0.26, 0.12, "triangle", 0.05);
  tone(780, 0.36, 0.2, "sine", 0.045);
}

export function playCoin(enabled: boolean): void {
  if (!enabled) return;
  context();
  tone(660, 0, 0.08, "sine", 0.04);
  tone(880, 0.07, 0.12, "sine", 0.035);
  tone(1180, 0.14, 0.14, "triangle", 0.03);
}

export function playDeny(enabled: boolean): void {
  if (!enabled) return;
  context();
  tone(180, 0, 0.12, "sine", 0.03);
}

export function playCheer(enabled: boolean): void {
  if (!enabled) return;
  context();
  tone(523, 0, 0.12, "sine", 0.04);
  tone(659, 0.08, 0.14, "sine", 0.035);
  tone(784, 0.16, 0.2, "triangle", 0.03);
}

const NOTES = [262, 294, 330, 392, 440, 392, 330, 294];
let musicTimer = 0;
let musicStep = 0;

export function syncMusic(enabled: boolean): void {
  if (!enabled) {
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = 0;
    return;
  }
  if (musicTimer || !context()) return;
  musicTimer = window.setInterval(() => {
    tone(NOTES[musicStep % NOTES.length], 0, 0.7, "sine", 0.012);
    if (musicStep % 2 === 0) tone(NOTES[(musicStep + 2) % NOTES.length] / 2, 0, 0.9, "triangle", 0.008);
    musicStep += 1;
  }, 760);
}
