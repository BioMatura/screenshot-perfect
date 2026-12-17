const hz = 24000;

let audio: AudioContext | undefined;
let player: HTMLAudioElement | undefined;
let timer: number | undefined;
let generation = 0;
let cachedSound: "rain" | "clock" | undefined;
let volumeNode: GainNode | undefined;
let tickGain: GainNode | undefined;
let tickBuffer: AudioBuffer | undefined;
let ticking = false;
let rhythm: AudioBufferSourceNode | undefined;
let audioDeadline = 0;
let preview = false;
let rainData: Float32Array | undefined;
const previewMs = { clock: 1250, rain: 4100 } as const;

// Two slightly different contacts of the escapement, one second apart.
// A short burst of filtered noise avoids a sustained musical pitch.
export function clockTicks() {
  const data = new Float32Array(2 * hz);
  let seed = 127;
  for (const beat of [0, 1]) {
    const start = beat * hz;
    const length = Math.round(0.038 * hz);
    let fast = 0,
      slow = 0,
      smooth = 0,
      peak = 0;
    for (let i = 0; i < length; i++) {
      const t = i / hz;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      fast += (beat ? 0.53 : 0.61) * (noise - fast);
      slow += 0.19 * (fast - slow);
      smooth += 0.58 * (fast - slow - smooth);
      // The pawl settles just after the initial click.
      const rebound = t - (beat ? 0.005 : 0.004);
      const envelope =
        Math.exp(-t / 0.0032) + (rebound > 0 ? 0.42 * Math.exp(-rebound / 0.004) : 0);
      const sample = smooth * envelope * Math.min(1, i / 5, (length - i - 1) / 48);
      data[start + i] = sample;
      peak = Math.max(peak, Math.abs(sample));
    }
    const gain = 0.44 / peak;
    for (let i = start; i < start + length; i++) data[i] = data[i]! * gain;
  }
  return data;
}

// Loop on the audio thread, without media seeks or JS timers.
export function syncTick(end: number, audition = false) {
  if (
    !ticking ||
    (preview && !audition) ||
    !audio ||
    !tickGain ||
    !tickBuffer ||
    audio.state !== "running"
  )
    return;
  const now = audio.currentTime;
  const deadline = now + (end - Date.now()) / 1000 - (audio.outputLatency || 0);
  // Only re-anchor after a clock interruption or measurable drift.
  if (rhythm && Math.abs(deadline - audioDeadline) < 0.035) return;
  audioDeadline = deadline;
  rhythm?.stop();
  rhythm = audio.createBufferSource();
  rhythm.buffer = tickBuffer;
  rhythm.loop = true;
  rhythm.connect(tickGain);
  const phase = now - deadline;
  rhythm.start(now, phase - Math.floor(phase / tickBuffer.duration) * tickBuffer.duration);
  if (!audition) rhythm.stop(Math.max(now, deadline));
}

// Build once, then let the audio thread loop the buffer without JS timers.
function rain() {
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

// Both sources are mono 24 kHz. Write the PCM header for offline playback.
function wavUrl(samples: Float32Array) {
  const size = samples.length * 2;
  const bytes = new Uint8Array(44 + size);
  const ascii = new TextEncoder();
  bytes.set(ascii.encode("RIFF"));
  bytes.set(ascii.encode("WAVEfmt "), 8);
  bytes.set(ascii.encode("data"), 36);
  const wav = new DataView(bytes.buffer);
  wav.setUint32(4, size + 36, true);
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true);
  wav.setUint32(24, hz, true);
  wav.setUint32(28, hz * 2, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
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
  const level = Math.max(0, Math.min(1, value / 100));
  const gain = ticking ? tickGain : volumeNode;
  if (gain) {
    const param = gain.gain;
    const now = gain.context.currentTime;
    if (ticking ? !rhythm : player?.paused) {
      param.cancelScheduledValues(now);
      param.setValueAtTime(level, now);
    } else {
      param.setTargetAtTime(level, now, 0.015);
    }
  } else if (player) {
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
  if (preview && (ticking || cachedSound)) {
    window.clearTimeout(timer);
    timer = window.setTimeout(stopClock, ticking ? previewMs.clock : previewMs.rain);
  }
}

export function stopClock() {
  rhythm?.stop();
  rhythm = undefined;
  ticking = false;
  generation++;
  preview = false;
  window.clearTimeout(timer);
  if (player) {
    player.pause();
  }
}

export function playing() {
  if (ticking) return !!rhythm && soundReady();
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
    if (sound === "clock" && audio) {
      if (!tickGain || tickGain.context !== audio) {
        tickGain = audio.createGain();
        tickGain.connect(audio.destination);
        const ticks = clockTicks();
        tickBuffer = audio.createBuffer(1, ticks.length, hz);
        tickBuffer.getChannelData(0).set(ticks);
      }
      ticking = true;
      preview = end === undefined;
      setVolume(volume);
      if (!(await ready) || id !== generation) {
        if (id !== generation) return;
        stopClock();
        return false;
      }
      syncTick(end ?? Date.now() + 1100, preview);
      if (preview) timer = window.setTimeout(stopClock, previewMs.clock);
      return playing();
    }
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
      player.src = wavUrl(sound === "rain" ? (rainData ??= rain()) : clockTicks());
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
  if (ticking) return true;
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
