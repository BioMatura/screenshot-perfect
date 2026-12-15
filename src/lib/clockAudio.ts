import recording from "@/assets/wall-clock.wav?inline";
let sample: Promise<AudioBuffer> | undefined;
let gainNode: GainNode | undefined;
function clock(context: AudioContext) {
  // Two 400 ms samples padded to one second each, scheduled by the audio clock.
  return (sample ??= fetch(recording)
    .then((res) => res.arrayBuffer())
    .then((raw) => context.decodeAudioData(raw))
    .then((input) => {
      const hz = input.sampleRate;
      const buffer = context.createBuffer(1, 2 * hz, hz);
      const data = input.getChannelData(0);
      const half = Math.floor(data.length / 2);
      buffer.copyToChannel(data.subarray(0, half), 0);
      buffer.copyToChannel(data.subarray(half), 0, hz);
      return buffer;
    }));
}
export function setVolume(value: number) {
  if (!audio) return;
  if (!gainNode) {
    gainNode = audio.createGain();
    gainNode.connect(audio.destination);
  }
  gainNode.gain.setTargetAtTime((value / 100) ** 1.5, audio.currentTime, 0.015);
}
export function playClock(end?: number) {
  const ctx = audio;
  if (!ctx || ctx.state !== "running") return;
  let cancelled = false;
  let source: AudioBufferSourceNode | undefined;
  void clock(ctx)
    .then((buffer) => {
      if (cancelled || !gainNode) return;
      const seconds = end === undefined ? 1 : (end - Date.now()) / 1000;
      if (seconds <= 0) return;
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = end !== undefined;
      source.connect(gainNode);
      source.start(ctx.currentTime, end === undefined ? 0 : (2 - (seconds % 2)) % 2, seconds);
    })
    .catch(() => {
      sample = undefined;
    });
  return () => {
    cancelled = true;
    source?.stop();
  };
}
let audio: AudioContext | undefined;
export async function enableSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") await audio.resume();
    return audio.state === "running";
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
