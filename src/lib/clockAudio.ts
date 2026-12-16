import recording from "@/assets/wall-clock.wav?inline";

let audio: AudioContext | undefined;
let sample: AudioBuffer | undefined;
let rainSample: AudioBuffer | undefined;
let gainNode: GainNode | undefined;
let source: AudioBufferSourceNode | undefined;

// The bundled mono PCM16 WAV contains two short ticks. Read it synchronously so
// the first tap needs neither a fetch nor a browser-specific audio decoder.
function clock(context: AudioContext) {
  const raw = atob(recording.slice(recording.indexOf(",") + 1));
  const wav = new DataView(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer);
  const hz = wav.getUint32(24, true);
  const frames = wav.getUint32(40, true) / 4;
  const buffer = context.createBuffer(1, 2 * hz, hz);
  const data = buffer.getChannelData(0);
  for (let tick = 0; tick < 2; tick++) {
    // Round off the sharp attack without flattening the natural tick/tock contrast.
    const blend = 1 - Math.exp((-2 * Math.PI * 1550) / hz);
    let warm = 0;
    for (let i = 0; i < frames; i++) {
      const value = wav.getInt16(44 + 2 * (tick * frames + i), true);
      warm += blend * (value / 32768 - warm);
      const fade = Math.min(1, i / (hz * 0.003), (frames - 1 - i) / (hz * 0.01));
      data[tick * hz + i] = Math.tanh(2.4 * warm) * fade;
    }
  }
  return buffer;
}

// Build once, then let the audio thread loop the buffer without JS timers.
function rain(context: AudioContext) {
  const hz = 24000;
  const buffer = context.createBuffer(1, hz * 18, hz);
  const data = buffer.getChannelData(0);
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
  return buffer;
}

export function setVolume(value: number) {
  if (!audio || !gainNode) return;
  const level = Math.max(0, Math.min(1, value / 100)) ** 1.35;
  if (!source || level === 0) gainNode.gain.setValueAtTime(level, audio.currentTime);
  else gainNode.gain.setTargetAtTime(level, audio.currentTime, 0.008);
}

export function stopClock() {
  source?.stop();
  source?.disconnect();
  source = undefined;
}

export function playClock(sound: "rain" | "clock" = "clock", end?: number) {
  const ctx = audio;
  if (!ctx || !gainNode || !sample || ctx.state !== "running") return;
  stopClock();
  const seconds = end === undefined ? (sound === "rain" ? 4 : 2) : (end - Date.now()) / 1000;
  if (seconds <= 0) return;
  const node = ctx.createBufferSource();
  node.buffer = sound === "rain" ? (rainSample ??= rain(ctx)) : sample;
  node.loop = end !== undefined;
  const start = ctx.currentTime;
  if (sound === "rain") {
    const envelope = ctx.createGain();
    const fade = Math.min(0.35, seconds / 2);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(1, start + fade);
    envelope.gain.setValueAtTime(1, start + seconds - fade);
    envelope.gain.linearRampToValueAtTime(0, start + seconds);
    node.connect(envelope).connect(gainNode);
  } else node.connect(gainNode);
  node.onended = () => {
    if (source === node) source = undefined;
  };
  // Always start at a complete tick, even after a slow unlock or a pause.
  node.start(start, 0, seconds);
  source = node;
  return () => {
    if (source === node) stopClock();
  };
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
      gainNode = audio.createGain();
      gainNode.connect(audio.destination);
      sample = undefined;
    }
    const resume = audio.state !== "running" ? audio.resume() : undefined;
    sample ??= clock(audio);
    await resume;
    return soundReady();
  } catch {
    return false;
  }
}
export function soundReady() {
  return !!sample && audio?.state === "running";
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
