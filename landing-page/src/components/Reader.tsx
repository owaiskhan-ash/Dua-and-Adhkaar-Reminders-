import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { duaById } from "@/lib/library";
import { useTime, type TimeOfDay } from "@/lib/time";

/** Three short duas per time of day, chosen to show different counts and source notes. */
const SETS: Record<TimeOfDay, number[]> = {
  morning: [112, 110, 113],
  evening: [131, 124, 13],
};

const R = 82;
const LENGTH = 2 * Math.PI * R;

export function Reader() {
  const time = useTime();
  return (
    <section id="read" className="wrap pb-24 pt-20 md:pb-36 md:pt-28">
      <h2 className="heading max-w-[17ch]">Read the Arabic. Count on one bead.</h2>
      <p className="lede">
        Every dua comes with its transliteration, its meaning and the source it was taken from. Where scholars grade a
        narration differently, the note says so.
      </p>
      <ReaderPanel key={time} ids={SETS[time]} />
    </section>
  );
}

function ReaderPanel({ ids }: { ids: number[] }) {
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const dua = duaById(ids[index]);
  const count = counts[dua.id] ?? 0;
  const done = count >= dua.targetCount;
  const left = dua.targetCount - count;

  function press() {
    navigator.vibrate?.(8);
    setCounts((prev) => ({ ...prev, [dua.id]: done ? 0 : count + 1 }));
  }

  return (
    <div className="mt-10 grid overflow-hidden rounded-[32px] border border-line bg-surface shadow-(--panel-shadow) md:mt-14 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col p-6 sm:p-10 lg:min-h-[500px] lg:p-12">
        <h3 className="font-serif text-xl font-medium sm:text-[1.375rem]">{dua.title.replace(/ \(\d+×\)$/, "")}</h3>
        <p
          lang="ar"
          className="arabic mt-6 text-[clamp(1.85rem,1.2rem+2.4vw,3.15rem)] leading-[1.95] [text-wrap:pretty]"
        >
          {dua.arabicText}
        </p>
        <p className="mt-6 max-w-[62ch] font-serif text-lg italic leading-relaxed text-muted">{dua.transliteration}</p>
        <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed">{dua.translation}</p>
        <p className="mt-auto pt-8 text-[0.9375rem] leading-relaxed text-accent">{dua.virtueOrSource}</p>
      </div>

      <div className="flex flex-col items-center justify-between gap-6 border-t border-line bg-sunk p-6 sm:p-8 lg:border-l lg:border-t-0">
        <p className="self-start text-[0.9375rem] text-muted" aria-live="polite">
          <span className="block font-serif text-2xl font-medium text-ink">
            {done ? "Read" : `${left} left`}
          </span>
          {count === 0 ? "Press the bead to count" : dua.targetCount === 1 ? "Said once" : `Said ${dua.targetCount} times`}
        </p>

        <button
          type="button"
          className="bead-btn"
          data-done={done}
          onClick={press}
          aria-label={done ? `${dua.title}: read. Start again` : `Count ${dua.title}: ${count} of ${dua.targetCount}`}
        >
          <svg className="count-ring" viewBox="0 0 176 176" aria-hidden="true">
            <circle cx="88" cy="88" r={R} fill="none" stroke="var(--line)" strokeWidth="6" />
            <circle
              cx="88"
              cy="88"
              r={R}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - count / dua.targetCount)}
              opacity={count ? 1 : 0}
            />
          </svg>
          <span className="bead" aria-hidden="true">
            {done ? (
              <Check size={48} strokeWidth={2} />
            ) : (
              <>
                <span className="font-serif text-[2.6rem] font-medium leading-none tabular-nums">{count}</span>
                <span className="mt-1.5 text-sm text-muted">of {dua.targetCount}</span>
              </>
            )}
          </span>
        </button>

        <div className="flex w-full items-center justify-between">
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1 rounded-full pr-3 text-[0.9375rem] font-semibold text-primary disabled:opacity-40"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            Previous
          </button>
          <span className="text-sm tabular-nums text-muted">
            {index + 1} / {ids.length}
          </span>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1 rounded-full pl-3 text-[0.9375rem] font-semibold text-primary disabled:opacity-40"
            disabled={index === ids.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            Next
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
