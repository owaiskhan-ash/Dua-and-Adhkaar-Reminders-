// Playback for the 40 Rabbana recitations, with an optional soft stereo + hall treatment.
// Uses a single HTMLAudioElement routed through Web Audio, so MP3 decoding and mobile autoplay are
// handled natively while the stereo width and hall tail still work fully offline.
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

let element: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let source: MediaElementAudioSourceNode | null = null;
let current: number | null = null;
let spatialOn = true;

function notify() {
  for (const listener of listeners) listener(current);
}

function ensureElement(): HTMLAudioElement {
  if (!element) {
    element = new Audio();
    element.preload = "auto";
    element.addEventListener("ended", () => {
      current = null;
      notify();
    });
    element.addEventListener("error", () => {
      current = null;
      notify();
    });
  }
  return element;
}

/** A short, gentle stereo room impulse — light early reflections and a ~1.2 s decay. */
function hallImpulse(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 1.2);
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
      const fade = Math.pow(1 - i / length, 1.8) * Math.exp(-t * 2.8);
      low = low * 0.68 + noise() * 0.32;
      data[i] = low * fade * 0.55;
    }
    for (const [ms, gain] of [
      [19, 0.12],
      [31, 0.09],
      [47, 0.065],
      [67, 0.045],
      [91, 0.03],
    ] as const) {
      const at = Math.floor(((ms + ch * 5) / 1000) * ctx.sampleRate);
      if (at < length) data[at] += gain;
    }
  }
  return impulse;
}

/**
 * Dry by default. When `spatial` is on, creates a clearly audible wide stereo image and a
 * warm hall tail from the mono recitation — no ChannelSplitter (which would silence the
 * right input on these mono MP3s).
 */
function buildChain(ctx: AudioContext, spatial: boolean): AudioNode {
  const input = ctx.createGain();
  const out = ctx.createGain();

  // Keep the centre intelligible while leaving headroom for the stereo taps and hall.
  const dry = ctx.createGain();
  dry.gain.value = spatial ? 0.78 : 1.0;
  input.connect(dry).connect(out);

  if (spatial) {
    // Haas-style pseudo-stereo: two decorrelated, panned taps of the mono voice.
    // ~12 ms offset fuses into a wide stereo image rather than a distinct echo.
    const taps: Array<[number, number, number]> = [
      [0.003, 5200, -0.95],
      [0.015, 4200, 0.95],
    ];
    for (const [delaySec, cutoff, pan] of taps) {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = delaySec;
      const tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = cutoff;
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      const gain = ctx.createGain();
      gain.gain.value = 0.36;
      input.connect(delay).connect(tone).connect(panner).connect(gain).connect(out);
    }

    // Hall: band-limited stereo convolution with audible early reflections and tail.
    const hallHigh = ctx.createBiquadFilter();
    hallHigh.type = "highpass";
    hallHigh.frequency.value = 180;
    const hallLow = ctx.createBiquadFilter();
    hallLow.type = "lowpass";
    hallLow.frequency.value = 4200;
    const hall = ctx.createConvolver();
    hall.buffer = hallImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    input.connect(hallHigh).connect(hallLow).connect(hall).connect(wet).connect(out);

    // Gentle safety limiter so the combined signal never clips.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 6;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    out.connect(limiter).connect(ctx.destination);
  } else {
    out.connect(ctx.destination);
  }

  return input;
}

function connectChain(spatial: boolean): void {
  const el = ensureElement();
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  if (!context) context = new Ctor();
  if (!source) source = context.createMediaElementSource(el);
  try {
    source.disconnect();
    spatialOn = spatial;
    source.connect(buildChain(context, spatial));
  } catch {
    // Never leave a media element source unconnected — that stalls playback completely.
    source.disconnect();
    spatialOn = false;
    source.connect(context.destination);
  }
}

export function hasRabbanaAudio(track: number): boolean {
  return URLS.has(track);
}

export function playingRabbana(): number | null {
  return current;
}

export function subscribeAudio(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Applies the setting live, even while a recitation is playing. */
export function setSpatialAudio(spatial: boolean): void {
  if (spatial === spatialOn) return;
  spatialOn = spatial;
  if (current === null) return;
  try {
    connectChain(spatial);
  } catch {
    // Web Audio unavailable; native playback continues.
  }
}

export function stopAudio(): void {
  if (element) {
    element.pause();
    element.currentTime = 0;
  }
  if (current !== null) {
    current = null;
    notify();
  }
}

export async function playRabbana(track: number, spatial: boolean): Promise<void> {
  const url = URLS.get(track);
  if (!url) throw new Error(`Missing Rabbana audio ${track}`);
  const el = ensureElement();

  // Build the audio graph synchronously inside the click gesture, then resume/play.
  try {
    connectChain(spatial);
    if (context && context.state === "suspended") await context.resume();
  } catch {
    // Fall back to plain native audio if Web Audio isn't available.
    spatialOn = false;
  }

  el.pause();
  el.src = url;
  el.currentTime = 0;
  current = track;
  notify();
  try {
    await el.play();
  } catch (error) {
    current = null;
    notify();
    throw error;
  }
}

/** React hook for the reader's play/stop button. */
export function useRabbanaAudio() {
  const [playing, setPlaying] = useState<number | null>(playingRabbana());
  useEffect(() => subscribeAudio(setPlaying), []);
  return {
    playing,
    toggle(track: number, spatial: boolean): Promise<void> {
      if (playing === track) {
        stopAudio();
        return Promise.resolve();
      }
      return playRabbana(track, spatial);
    },
    stop: stopAudio,
  };
}
