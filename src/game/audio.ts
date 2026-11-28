let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let channel: HTMLAudioElement | null = null;
let gestured = false;
let blocked = false;
let onBlocked: ((blocked: boolean) => void) | null = null;
let musicTimer = 0;
let musicOn = false;
let musicStep = 0;
let nextAt = 0;

const MELODY = [523, 659, 784, 880, 784, 659, 587, 523, 659, 784, 988, 880, 784, 659, 523, 392];

function repeat(count: number, text: string): string {
  let out = text;
  for (let i = 1; i < count; i++) out += text;
  return out;
}

// Short high-quality silent MPEG. Playing it from an <audio> element during a
// tap moves iOS Safari onto the media (playback) channel, so Web Audio is not
// silenced by the ring switch. A tiny or low-bitrate clip would also pull
// Web Audio down to that quality while they play together.
const SILENCE =
  "data:audio/mpeg;base64,//uQx" +
  repeat(23, "A") +
  "WGluZwAAAA8AAAACAAACcQCA" +
  repeat(16, "gICA") +
  repeat(66, "/") +
  "8AAABhTEFNRTMuMTAwA8MAAAAAAAAAABQgJAUHQQAB9AAAAnGMHkkI" +
  repeat(320, "A") +
  "//sQxAADgnABGiAAQBCqgCRMAAgEAH" +
  repeat(15, "/") +
  "7+n/9FTuQsQH//////2NG0jWUGlio5gLQTOtIoeR2WX////X4s9Atb/JRVCbBUpeRUq" +
  repeat(18, "/") +
  "9RUi0f2jn/+xDECgPCjAEQAABN4AAANIAAAAQVTEFNRTMuMTAw" +
  repeat(97, "V") +
  "Q==";

export function isIOSAudio(): boolean {
  const ua = navigator.userAgent;
  const touchMac = /Mac/.test(ua) && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/.test(ua) || touchMac;
}

function setBlocked(next: boolean): void {
  if (blocked === next) return;
  blocked = next;
  onBlocked?.(next);
}

function context(): AudioContext | null {
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      ctx.addEventListener("statechange", () => {
        if (!ctx) return;
        if (ctx.state === "running") {
          setBlocked(false);
          pumpMusic();
        } else if (gestured && ctx.state !== "closed") {
          setBlocked(true);
        }
      });
    }
    return ctx;
  } catch {
    return null;
  }
}

function silentBuffer(): void {
  const audio = ctx;
  if (!audio) return;
  const buffer = audio.createBuffer(1, 1, audio.sampleRate);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  try {
    source.start(0);
  } catch {
    /* already started */
  }
}

function ensureChannel(): void {
  if (!isIOSAudio()) return;
  if (!channel) {
    const audio = document.createElement("audio");
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.preload = "auto";
    audio.loop = true;
    audio.controls = false;
    audio.disableRemotePlayback = true;
    audio.src = SILENCE;
    channel = audio;
  }
  if (channel.paused) {
    void channel.play().catch(() => setBlocked(true));
  }
}

function dropChannel(): void {
  if (!channel) return;
  channel.pause();
  channel.src = "";
  channel.load();
  channel = null;
}

function running(): boolean {
  return !!ctx && ctx.state === "running";
}

export function unlockAudio(): void {
  gestured = true;
  const audio = context();
  if (!audio) {
    setBlocked(true);
    return;
  }
  silentBuffer();
  ensureChannel();
  if (audio.state !== "running") {
    void audio.resume().then(
      () => {
        if (audio.state === "running") {
          setBlocked(false);
          pumpMusic();
        } else setBlocked(true);
      },
      () => setBlocked(true),
    );
  } else {
    setBlocked(false);
    pumpMusic();
  }
}

export function prepAudio(): void {
  unlockAudio();
}

export function installAudio(notify: (blocked: boolean) => void): void {
  onBlocked = notify;
  const kick = () => unlockAudio();
  window.addEventListener("touchstart", kick, { capture: true, passive: true });
  window.addEventListener("pointerdown", kick, { capture: true, passive: true });
}

export function noteVisibility(hidden: boolean): void {
  if (hidden) {
    dropChannel();
    if (ctx && ctx.state === "running") void ctx.suspend();
    return;
  }
  if (!gestured) return;
  const audio = context();
  if (!audio) return;
  if (audio.state !== "running") {
    setBlocked(true);
    void audio.resume().then(
      () => setBlocked(audio.state !== "running"),
      () => setBlocked(true),
    );
  }
  ensureChannel();
}

export function audioBlocked(): boolean {
  return blocked;
}

function chime(freq: number, when: number, duration: number, gain: number, type: OscillatorType = "sine"): void {
  const audio = ctx;
  if (!audio || !master) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 1.35), when + duration * 0.45);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.exponentialRampToValueAtTime(gain, when + 0.018);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(amp);
  amp.connect(master);
  osc.start(when);
  osc.stop(when + duration + 0.02);
}

function blip(freq: number, delay: number, duration: number, gain: number, type: OscillatorType = "sine"): void {
  const audio = context();
  if (!audio || !running()) {
    if (gestured) setBlocked(true);
    return;
  }
  chime(freq, audio.currentTime + delay, duration, gain, type);
}

export function playSpawn(enabled: boolean): void {
  if (!enabled) return;
  unlockAudio();
  blip(620, 0, 0.09, 0.16);
  blip(880, 0.05, 0.12, 0.1);
}

export function playMerge(enabled: boolean, tier: number, combo = 1): void {
  if (!enabled) return;
  unlockAudio();
  const lift = Math.max(0, combo - 1) * 50;
  blip(392 + tier * 24 + lift, 0, 0.1, 0.16, "triangle");
  blip(523 + tier * 28 + lift, 0.06, 0.16, 0.14);
  blip(784 + lift, 0.12, 0.18, combo >= 2 ? 0.12 : 0.06);
}

export function playChest(enabled: boolean): void {
  if (!enabled) return;
  unlockAudio();
  blip(196, 0, 0.08, 0.08, "triangle");
  blip(262, 0.08, 0.08, 0.1, "triangle");
  blip(523, 0.2, 0.14, 0.16);
  blip(784, 0.3, 0.22, 0.14);
}

export function playCoin(enabled: boolean): void {
  if (!enabled) return;
  unlockAudio();
  blip(988, 0, 0.08, 0.14);
  blip(1318, 0.07, 0.1, 0.12);
  blip(1568, 0.14, 0.16, 0.1);
}

export function playDeny(enabled: boolean): void {
  if (!enabled) return;
  unlockAudio();
  blip(220, 0, 0.1, 0.1, "triangle");
  blip(160, 0.08, 0.14, 0.08, "triangle");
}

export function playCheer(enabled: boolean): void {
  if (!enabled) return;
  unlockAudio();
  blip(523, 0, 0.12, 0.14);
  blip(659, 0.08, 0.14, 0.13);
  blip(784, 0.16, 0.16, 0.12);
  blip(1046, 0.26, 0.22, 0.1);
}

function pumpMusic(): void {
  const audio = ctx;
  if (!musicOn || !audio || audio.state !== "running") return;
  if (nextAt < audio.currentTime) nextAt = audio.currentTime + 0.04;
  while (nextAt < audio.currentTime + 0.55) {
    const freq = MELODY[musicStep % MELODY.length];
    chime(freq, nextAt, 0.3, 0.045);
    if (musicStep % 4 === 0) chime(freq / 2, nextAt, 0.4, 0.028, "triangle");
    musicStep += 1;
    nextAt += 0.34;
  }
}

export function syncMusic(enabled: boolean): void {
  musicOn = enabled;
  if (!enabled) {
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = 0;
    return;
  }
  if (!context()) return;
  if (!musicTimer) musicTimer = window.setInterval(pumpMusic, 180);
  pumpMusic();
}
