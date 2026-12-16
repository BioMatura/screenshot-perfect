import recording from "@/assets/wall-clock.wav?inline";

let audio: AudioContext | undefined;
let player: HTMLAudioElement | undefined;
let timer: number | undefined;
let generation = 0;
let cachedSound: "rain" | "clock" | undefined;
let volumeNode: GainNode | undefined;
let preview = false;
let rainData: Float32Array | undefined;
const header = Uint8Array.from(atob(recording.slice(recording.indexOf(",") + 1)), (c) =>
  c.charCodeAt(0),
);

const previewMs = { clock: 1250, rain: 4100 } as const;

// Lower the pitch of one recorded tap and soften its attack. Repeat the
// identical sample at one-second intervals, independent of UI timers.
function clock() {
  const wav = new DataView(header.buffer);
  const hz = wav.getUint32(24, true);
  const frames = wav.getUint32(40, true) / 4;
  const data = new Float32Array(8 * hz);
  const speed = 0.8;
  const length = Math.floor((frames - 1) / speed);
  const blend = 1 - Math.exp((-2 * Math.PI * 1450) / hz);
  let warm = 0;
  for (let i = 0; i < length; i++) {
    const pos = i * speed;
    const index = Math.floor(pos);
    const a = wav.getInt16(44 + 2 * index, true);
    const b = wav.getInt16(46 + 2 * index, true);
    const sample = (a + (b - a) * (pos - index)) / 32768;
    warm += blend * (sample - warm);
    const fade = Math.min(1, i / (hz * 0.005), (length - 1 - i) / (hz * 0.025));
    data[i] = 0.78 * Math.tanh(6 * warm) * fade;
  }
  for (let offset = hz; offset < data.length; offset += hz) {
    data.copyWithin(offset, 0, length);
  }
  return data;
}

// Build once, then let the audio thread loop the buffer without JS timers.
function rain() {
  const hz = 24000;
  const data = new Float32Array(hz * 18);
  let soft = 0,
    low = 0,
    rumble = 0;
  for (let i = 0; i < data.length; i++) {
    soft += 0.43 * (Math.random() * 2 - 1 - soft);
    low += 0.09 * (soft - low);
    rumble += 0.018 * (low - rumble);
    data[i] = 0.066 * (soft + 2 * low - 3 * rumble);
  }
  // Diffuse, overlapping drops with short, irregular decays across the loop seam.
  for (let n = 0; n < 3600; n++) {
    const start = Math.floor(Math.random() * data.length);
    const step = (2 * Math.PI * (400 + Math.random() ** 2 * 2700)) / hz;
    const amplitude = 0.008 + Math.random() ** 3 * 0.035;
    const length = Math.floor(hz * (0.012 + Math.random() * 0.032));
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const index = (start + i) % data.length;
      data[index] =
        data[index]! + amplitude * Math.sin(step * i) * Math.min(1, t * 24) * (1 - t) ** 4;
    }
  }
  return data;
}

// Both sources are mono 24 kHz. Reuse the bundled PCM header for offline playback.
function wavUrl(samples: Float32Array) {
  const size = samples.length * 2;
  const bytes = new Uint8Array(44 + size);
  bytes.set(header.subarray(0, 44));
  const wav = new DataView(bytes.buffer);
  wav.setUint32(4, size + 36, true);
  wav.setUint32(40, size, true);
  for (let i = 0; i < samples.length; i++) {
    wav.setInt16(44 + 2 * i, Math.round(32767 * Math.max(-1, Math.min(1, samples[i]!))), true);
  }
  let raw = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return "data:audio/wav;base64," + btoa(raw);
}

// Keep the media element and its playback position intact throughout a gesture.
export function setVolume(value: number) {
  if (!player) return;
  const level = Math.max(0, Math.min(1, value / 100));
  if (volumeNode) {
    const param = volumeNode.gain;
    const now = volumeNode.context.currentTime;
    if (player.paused) {
      param.cancelScheduledValues(now);
      param.setValueAtTime(level, now);
    } else {
      param.setTargetAtTime(level, now, 0.015);
    }
  } else {
    player.muted = level === 0;
    try {
      player.volume = level;
    } catch {
      /* Hardware volume only. */
    }
  }
}

export function adjustVolume(value: number) {
  setVolume(value);
  if (preview && cachedSound) {
    window.clearTimeout(timer);
    timer = window.setTimeout(stopClock, previewMs[cachedSound]);
  }
}

export function stopClock() {
  generation++;
  preview = false;
  window.clearTimeout(timer);
  if (player) {
    player.pause();
  }
}

export function playing() {
  return (
    !!player &&
    !player.paused &&
    !player.error &&
    player.readyState >= 2 &&
    (!volumeNode || soundReady())
  );
}

// Call play directly in the tap handler, before any await or React effect.
export async function playClock(sound: "rain" | "clock", volume: number, end?: number) {
  stopClock();
  const id = generation;
  try {
    const ready = enableSound();
    if (!player || volumeNode?.context.state === "closed") {
      player = new Audio();
      player.loop = true;
      cachedSound = undefined;
      volumeNode = undefined;
      if (audio) {
        try {
          const gain = audio.createGain();
          gain.connect(audio.destination);
          audio.createMediaElementSource(player).connect(gain);
          volumeNode = gain;
        } catch {
          // Native volume remains available without Web Audio routing.
        }
      }
    }
    if (cachedSound !== sound || player.error) {
      player.src = wavUrl(sound === "rain" ? (rainData ??= rain()) : clock());
      cachedSound = sound;
    } else player.currentTime = 0;
    preview = end === undefined;
    setVolume(volume);
    const started = player.play();
    timer = window.setTimeout(
      stopClock,
      end === undefined ? previewMs[sound] : Math.max(0, end - Date.now()),
    );
    // A mobile browser can leave play() pending instead of rejecting it.
    let timeout = 0;
    try {
      await Promise.race([
        volumeNode ? Promise.all([started, ready]) : started,
        new Promise((_, reject) => {
          timeout = window.setTimeout(reject, 2500);
        }),
      ]);
    } finally {
      window.clearTimeout(timeout);
    }
    if (id !== generation) return;
    return playing();
  } catch {
    if (id !== generation) return;
    stopClock();
    return false;
  }
}

export function hasPlayback() {
  return !!player && !player.paused && !player.error;
}

export async function enableSound() {
  try {
    try {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session && session.type === "auto") session.type = "playback";
    } catch {
      /* Optional on Safari. */
    }
    if (!audio || audio.state === "closed") {
      audio = new AudioContext();
    }
    const resume = audio.state !== "running" ? audio.resume() : undefined;

    await resume;
    return soundReady();
  } catch {
    return false;
  }
}
export function soundReady() {
  return audio?.state === "running";
}
function tone(hz: number, length: number, volume: number, delay = 0) {
  if (!audio || audio.state !== "running") return;
  const source = audio.createOscillator(),
    gain = audio.createGain(),
    start = audio.currentTime + delay;
  source.frequency.value = hz;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(gain).connect(audio.destination);
  source.start(start);
  source.stop(start + length);
}
export function ring() {
  [523, 659, 784].forEach((hz, i) => tone(hz, 1.1, 0.14, i * 0.18));
}
