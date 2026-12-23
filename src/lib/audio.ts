// Playback for the 40 Rabbana recitations, with an optional soft stereo + hall treatment.
// The effect is built with the Web Audio API so it works fully offline (no audio files leave the device).
import { useEffect, useState } from "react";

const AUDIO_FILES = import.meta.glob<string>("../assets/audio/rabbana/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

const URLS = new Map<number, string>();
for (const [path, url] of Object.entries(AUDIO_FILES)) {
  const match = path.match(/(\d+)\.mp3$/);
  if (match) URLS.set(Number(match[1]), url);
}

type Listener = (playing: number | null) => void;
const listeners = new Set<Listener>();

let context: AudioContext | null = null;
const decoded = new Map<number, AudioBuffer>();
let current: { id: number; source: AudioBufferSourceNode; chain: AudioNode } | null = null;

function notify() {
  const id = current?.id ?? null;
  for (const listener of listeners) listener(id);
}

function audioContext(): AudioContext {
  if (!context) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    context = new Ctor();
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

async function bufferFor(ctx: AudioContext, id: number): Promise<AudioBuffer> {
  const cached = decoded.get(id);
  if (cached) return cached;
  const url = URLS.get(id);
  if (!url) throw new Error(`Missing Rabbana audio ${id}`);
  const bytes = await fetch(url).then((r) => r.arrayBuffer());
  const buffer = await ctx.decodeAudioData(bytes);
  decoded.set(id, buffer);
  return buffer;
}

/** A short, warm room impulse — soft early reflections and a 0.9 s decay. */
function hallImpulse(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.9);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  let seed = 20261222;
  const noise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const fade = Math.pow(1 - i / length, 2.6) * Math.exp(-t * 2.1);
      low = low * 0.74 + noise() * 0.26;
      data[i] = low * fade * 0.5;
    }
    for (const [ms, gain] of [
      [17, 0.22],
      [29, 0.16],
      [43, 0.11],
      [61, 0.07],
    ] as const) {
      const at = Math.floor(((ms + ch * 3) / 1000) * ctx.sampleRate);
      if (at < length) data[at] += gain;
    }
  }
  return impulse;
}

/** Dry by default; when `spatial` is on, adds gentle stereo spread and a very subtle hall tail. */
function buildChain(ctx: AudioContext, spatial: boolean): { input: GainNode; output: AudioNode } {
  const input = ctx.createGain();
  const master = ctx.createGain();
  master.gain.value = 0.95;

  if (!spatial) {
    input.connect(master);
    return { input, output: master };
  }

  // Dry centre stays clear and intelligible.
  const dry = ctx.createGain();
  dry.gain.value = 0.86;
  input.connect(dry).connect(master);

  // Subtle stereo width: slightly delayed cross-feed between L and R (~7–11 ms).
  const split = ctx.createChannelSplitter(2);
  const merge = ctx.createChannelMerger(2);
  const delayL = ctx.createDelay(0.05);
  const delayR = ctx.createDelay(0.05);
  delayL.delayTime.value = 0.009;
  delayR.delayTime.value = 0.005;
  const warmL = ctx.createBiquadFilter();
  const warmR = ctx.createBiquadFilter();
  warmL.type = warmR.type = "lowpass";
  warmL.frequency.value = warmR.frequency.value = 4200;
  const crossL = ctx.createGain();
  const crossR = ctx.createGain();
  crossL.gain.value = crossR.gain.value = 0.22;
  const width = ctx.createGain();
  width.gain.value = 0.2;

  input.connect(split);
  split.connect(delayL, 0);
  split.connect(delayR, 1);
  delayL.connect(warmL).connect(crossL).connect(merge, 0, 1);
  delayR.connect(warmR).connect(crossR).connect(merge, 1, 0);
  merge.connect(width).connect(master);

  // Very subtle hall: low-passed wet signal at ~9%, so the words stay crisp.
  const hallFilter = ctx.createBiquadFilter();
  hallFilter.type = "lowpass";
  hallFilter.frequency.value = 3000;
  const hall = ctx.createConvolver();
  hall.buffer = hallImpulse(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.085;
  input.connect(hallFilter).connect(hall).connect(wet).connect(master);

  return { input, output: master };
}

export function hasRabbanaAudio(track: number): boolean {
  return URLS.has(track);
}

export function playingRabbana(): number | null {
  return current?.id ?? null;
}

export function subscribeAudio(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function stopAudio(): void {
  if (!current) return;
  try {
    current.source.stop();
  } catch {
    // Already ended.
  }
  current = null;
  notify();
}

export async function playRabbana(track: number, spatial: boolean): Promise<void> {
  stopAudio();
  const ctx = audioContext();
  const buffer = await bufferFor(ctx, track);
  const { input, output } = buildChain(ctx, spatial);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(input);
  output.connect(ctx.destination);

  const thisPlay = { id: track, source, chain: output };
  current = thisPlay;
  source.onended = () => {
    if (current === thisPlay) {
      current = null;
      notify();
    }
    try {
      input.disconnect();
      output.disconnect();
    } catch {
      // Ignore disconnect after stop.
    }
  };
  notify();
  source.start();
}

/** React hook for the reader's play/stop button. */
export function useRabbanaAudio() {
  const [playing, setPlaying] = useState<number | null>(playingRabbana());
  useEffect(() => subscribeAudio(setPlaying), []);
  return {
    playing,
    toggle(track: number, spatial: boolean) {
      if (playing === track) stopAudio();
      else void playRabbana(track, spatial);
    },
    stop: stopAudio,
  };
}
