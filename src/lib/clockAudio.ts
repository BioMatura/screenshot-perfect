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

// A rounded attack and short decay leave silence between ticks.
function tickEnvelope(seconds: number) {
  if (seconds >= 0.1) return 0;
  const attack = 1 - Math.exp(-seconds / 0.0015);
  const tail = Math.min(1, (0.1 - seconds) / 0.015);
  return 0.62 * attack * Math.exp(-seconds / 0.015) * tail;
}

function clockTone() {
  const data = new Float32Array(hz);
  for (let i = 0; i < hz / 10; i++) {
    const phase = (2 * Math.PI * i) / hz;
    // Inharmonic resonances give the tap a soft, hollow wooden quality.
    const tone =
      0.34 * Math.sin(550 * phase) +
      0.31 * Math.sin(910 * phase) +
      0.18 * Math.sin(1470 * phase) +
      0.1 * Math.sin(2080 * phase) +
      0.06 * Math.sin(2830 * phase);
    data[i] = tickEnvelope(i / hz) * tone;
  }
  return data;
}

// A single PCM second loops on the audio thread, without media seeks or JS timers.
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
  rhythm.start(now, phase - Math.floor(phase));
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
        tickBuffer = audio.createBuffer(1, hz, hz);
        tickBuffer.getChannelData(0).set(clockTone());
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
      player.src = wavUrl(sound === "rain" ? (rainData ??= rain()) : clockTone());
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
