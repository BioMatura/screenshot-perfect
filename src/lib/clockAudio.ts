import recording from "@/assets/wall-clock.wav?inline";

let audio: AudioContext | undefined;
let player: HTMLAudioElement | undefined;
let timer: number | undefined;
let generation = 0;
let cachedSound = "";
let fixedVolume = false;
let rainData: Float32Array | undefined;
const header = Uint8Array.from(atob(recording.slice(recording.indexOf(",") + 1)), (c) =>
  c.charCodeAt(0),
);

// The bundled mono PCM16 WAV contains two short ticks. Read it synchronously so
// the first tap needs neither a fetch nor a browser-specific audio decoder.
function clock() {
  const wav = new DataView(header.buffer);
  const hz = wav.getUint32(24, true);
  const frames = wav.getUint32(40, true) / 4;
  const data = new Float32Array(2 * hz);
  for (let tick = 0; tick < 2; tick++) {
    // Round off the sharp attack without flattening the natural tick/tock contrast.
    const blend = 1 - Math.exp((-2 * Math.PI * 2200) / hz);
    let warm = 0;
    for (let i = 0; i < frames; i++) {
      const value = wav.getInt16(44 + 2 * (tick * frames + i), true);
      warm += blend * (value / 32768 - warm);
      const fade = Math.min(1, i / (hz * 0.003), (frames - 1 - i) / (hz * 0.01));
      data[tick * hz + i] = 0.85 * Math.tanh(6 * warm) * fade;
    }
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
function wavUrl(samples: Float32Array, gain: number) {
  const size = samples.length * 2;
  const bytes = new Uint8Array(44 + size);
  bytes.set(header.subarray(0, 44));
  const wav = new DataView(bytes.buffer);
  wav.setUint32(4, size + 36, true);
  wav.setUint32(40, size, true);
  for (let i = 0; i < samples.length; i++) {
    wav.setInt16(
      44 + 2 * i,
      Math.round(32767 * Math.max(-1, Math.min(1, samples[i]! * gain))),
      true,
    );
  }
  let raw = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return "data:audio/wav;base64," + btoa(raw);
}

export function setVolume(value: number) {
  if (!player) return;
  player.muted = value === 0;
  if (!fixedVolume) player.volume = value / 100;
}

export function stopClock() {
  generation++;
  window.clearTimeout(timer);
  if (player) {
    player.pause();
  }
}

export function playing() {
  return !!player && !player.paused && !player.error && player.readyState >= 2;
}

// Call play directly in the tap handler, before any await or React effect.
export async function playClock(sound: "rain" | "clock", volume: number, end?: number) {
  stopClock();
  const id = generation;
  try {
    if (!player) {
      player = new Audio();
      player.loop = true;
      // Safari may ignore volume assignments. Apply gain to the PCM on those devices.
      try {
        player.volume = 0.5;
      } catch {
        /* Hardware volume only. */
      }
      // Some mobile browsers reflect the assigned value but keep hardware gain.
      fixedVolume = player.volume !== 0.5 || navigator.maxTouchPoints > 0;
      if (fixedVolume && player.volume !== 1) player.volume = 1;
    }
    const gain = fixedVolume ? volume / 100 : 1;
    const key = sound + gain;
    if (cachedSound !== key || player.error) {
      player.src = wavUrl(sound === "rain" ? (rainData ??= rain()) : clock(), gain);
      cachedSound = key;
    } else player.currentTime = 0;
    setVolume(volume);
    const started = player.play();
    timer = window.setTimeout(stopClock, end === undefined ? 4100 : Math.max(0, end - Date.now()));
    // A mobile browser can leave play() pending instead of rejecting it.
    let timeout = 0;
    try {
      await Promise.race([
        started,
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

export function needsVolumeUpdate() {
  return fixedVolume || !playing();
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
