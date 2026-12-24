import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import recitation from "@/assets/rabbana-03.mp3";
import { Star } from "@/components/Star";
import { duaById } from "@/lib/library";

/** How much of the verse is covered: every how-many-th word. Same levels as the app's Memorize screen. */
const LEVELS = [
  { label: "None", every: 0 },
  { label: "Some", every: 4 },
  { label: "Half", every: 2 },
  { label: "All", every: 1 },
];

/** Rabbana 3, Qurʾān 2:201. */
const VERSE = duaById(29);
const WORDS = VERSE.arabicText.trim().split(/\s+/);

const PLAY_R = 34;
const PLAY_LENGTH = 2 * Math.PI * PLAY_R;

export function Memorize() {
  const [level, setLevel] = useState(2);
  const [shift, setShift] = useState(1);
  const [seen, setSeen] = useState<Record<number, boolean>>({});
  const every = LEVELS[level].every;
  const covered = useMemo(
    () => WORDS.map((_, i) => every > 0 && (i + shift) % every === 0),
    [every, shift]
  );
  const hidden = covered.filter((isCovered, i) => isCovered && !seen[i]).length;

  function reset(nextLevel: number, nextShift: number) {
    setLevel(nextLevel);
    setShift(nextShift);
    setSeen({});
  }

  let order = 0;

  return (
    <section id="memorize" className="on-green relative isolate overflow-clip bg-rabbana text-rabbana-ink">
      <Star
        petals={24}
        className="absolute -left-[34%] top-1/2 -z-10 w-[130%] -translate-y-1/2 text-gold/[0.13] md:-left-[16%] md:w-[72%]"
      />
      <div className="wrap grid gap-x-16 gap-y-12 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div>
          <h2 className="heading max-w-[13ch]">Learn a Rabbana by heart.</h2>
          <p className="mt-5 max-w-[44ch] text-[1.0625rem] leading-[1.7] text-rabbana-soft">
            All 40 Rabbana duas have a recitation. Listen to one, cover some of its words, and recite. If you get stuck,
            lift a cover to check.
          </p>
          <Listen />
        </div>

        <div>
          <p lang="ar" className="arabic text-[clamp(2.3rem,1.2rem+4vw,4.35rem)] leading-[1.85]">
            {WORDS.map((word, i) => {
              if (!covered[i])
                return (
                  <span key={i}>
                    <span className="word">{word}</span>{" "}
                  </span>
                );
              const open = Boolean(seen[i]);
              return (
                <span key={`${i}-${level}-${shift}`}>
                  <button
                    type="button"
                    className="word"
                    style={{ "--i": order++ } as CSSProperties}
                    aria-pressed={open}
                    aria-label={open ? `${word}. Cover again` : `Covered word ${i + 1}. Lift the cover`}
                    onClick={() => setSeen((prev) => ({ ...prev, [i]: !prev[i] }))}
                  >
                    <span aria-hidden="true">{word}</span>
                    <span className="lid" aria-hidden="true" />
                  </button>{" "}
                </span>
              );
            })}
          </p>
          <p className="mt-6 max-w-[58ch] leading-relaxed text-rabbana-soft">
            {VERSE.translation} <span className="whitespace-nowrap text-gold">{VERSE.virtueOrSource}</span>
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div
              className="levels w-full sm:w-[340px]"
              role="group"
              aria-label="How many words are covered"
              style={{ "--at": level } as CSSProperties}
            >
              {LEVELS.map((item, i) => (
                <button key={item.label} type="button" aria-pressed={level === i} onClick={() => reset(i, shift)}>
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={every < 2}
              onClick={() => reset(level, shift + 1)}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full px-5 text-[0.9375rem] font-semibold ring-1 ring-inset ring-rabbana-ink/30 transition-colors hover:ring-rabbana-ink/70 disabled:opacity-40"
            >
              <Shuffle size={17} aria-hidden="true" />
              Shuffle
            </button>
            <span className="text-[0.9375rem] tabular-nums text-rabbana-soft" aria-live="polite">
              {every === 0 ? "Read it aloud first" : `${hidden} covered`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Listen() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const el = audio.current;
      if (el?.duration) setProgress(el.currentTime / el.duration);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => setPlaying(false));
    else el.pause();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="group mt-8 inline-flex items-center gap-4 rounded-full pr-4 text-left"
      aria-label={playing ? "Pause the recitation" : "Play the recitation of Rabbana 3"}
    >
      <span className="relative grid size-[76px] place-items-center">
        <svg viewBox="0 0 76 76" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="38" cy="38" r={PLAY_R} fill="none" stroke="currentColor" strokeWidth="3" opacity=".22" />
          <circle
            cx="38"
            cy="38"
            r={PLAY_R}
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={PLAY_LENGTH}
            strokeDashoffset={PLAY_LENGTH * (1 - progress)}
            opacity={progress > 0 ? 1 : 0}
          />
        </svg>
        <span className="grid size-[56px] place-items-center rounded-full bg-rabbana-ink text-[#14362a] transition-transform group-hover:scale-105 group-active:scale-95">
          {playing ? (
            <Pause size={22} fill="currentColor" strokeWidth={0} />
          ) : (
            <Play size={22} fill="currentColor" strokeWidth={0} className="translate-x-[2px]" />
          )}
        </span>
      </span>
      <span>
        <span className="block font-serif text-lg font-medium">{VERSE.title.split(" · ")[1]}</span>
        <span className="block text-[0.9375rem] text-rabbana-soft">{VERSE.title.split(" · ")[0]} of 40</span>
      </span>
      <audio
        ref={audio}
        src={recitation}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
      />
    </button>
  );
}
