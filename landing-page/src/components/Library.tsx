import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { Star } from "@/components/Star";
import { COLLECTIONS, searchDuas, TOTAL, type Dua } from "@/lib/library";
import { useTime } from "@/lib/time";
import { cn } from "@/utils/cn";

/** A working slice of the app's Library: the same collections, the same search, the same duas. */
export function Library() {
  const time = useTime();
  /** Until something is picked, the open collection follows the time of day. */
  const [picked, setPicked] = useState<string | null>(null);
  const key = picked ?? time;
  const [query, setQuery] = useState("");
  const needle = useDeferredValue(query.trim());
  const collection = COLLECTIONS.find((item) => item.key === key) ?? COLLECTIONS[0];
  const results = useMemo(() => (needle ? searchDuas(needle) : collection.duas), [needle, collection]);

  return (
    <section id="library" className="wrap py-24 md:py-36">
      <h2 className="heading max-w-[18ch]">Find the dua for the moment you are in.</h2>
      <p className="lede">
        {TOTAL} duas are grouped by when they are said. Search works in English, Arabic or transliteration, with or
        without the marks.
      </p>

      <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        <div className="shelf -mx-5 flex snap-x gap-1 overflow-x-auto px-5 pt-2 md:mx-0 md:grid md:grid-cols-4 md:content-between md:gap-x-2 md:gap-y-3 md:overflow-visible md:px-0 md:pt-0">
          {COLLECTIONS.map((item) => (
            <button
              key={item.key}
              type="button"
              className="object w-[114px] shrink-0 snap-start md:w-auto"
              aria-pressed={!needle && key === item.key}
              onClick={() => {
                setPicked(item.key);
                setQuery("");
              }}
            >
              <span className="art grid size-[88px] place-items-center md:size-[112px]">
                {item.icon ? (
                  <img src={item.icon} alt="" width={112} height={112} className="size-full object-contain" />
                ) : (
                  <span className="grid size-[82%] place-items-center rounded-[26%] bg-rabbana text-gold shadow-[0_16px_20px_-12px_rgba(10,40,32,.7)]">
                    <Star word petals={16} className="size-[86%]" />
                  </span>
                )}
              </span>
              <span className="mt-2 text-[0.9375rem] font-semibold leading-snug">{item.title}</span>
              <span className="mt-0.5 text-sm tabular-nums text-muted">{item.duas.length} duas</span>
            </button>
          ))}
        </div>

        <div className="flex h-[560px] flex-col overflow-hidden rounded-[28px] border border-line bg-surface shadow-(--panel-shadow) lg:h-[600px]">
          <label className="flex items-center gap-3 border-b border-line px-5">
            <Search size={19} className="shrink-0 text-muted" aria-hidden="true" />
            <span className="sr-only">Search all {TOTAL} duas</span>
            <input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try hamd, knowledge or نور"
              className="h-[60px] min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="grid size-11 place-items-center rounded-full text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            )}
          </label>
          <div className="flex items-baseline justify-between px-5 pb-2 pt-4" aria-live="polite">
            <h3 className="font-serif text-xl font-medium">{needle ? "Search results" : collection.title}</h3>
            <span className="text-sm tabular-nums text-muted">
              {results.length} {results.length === 1 ? "dua" : "duas"}
            </span>
          </div>
          <DuaList key={needle || key} duas={results} query={needle} />
        </div>
      </div>
    </section>
  );
}

function DuaList({ duas, query }: { duas: Dua[]; query: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, []);

  if (!duas.length)
    return (
      <p className="px-5 py-6 leading-relaxed text-muted">
        No dua contains “{query}”. Try a shorter word, or one from its meaning, such as “forgive”.
      </p>
    );

  return (
    <ul ref={list} className="dua-list min-h-0 flex-1 overflow-y-auto px-2 pb-3">
      {duas.map((dua) => {
        const isOpen = open === dua.id;
        return (
          <li key={dua.id} className="border-b border-line/70 last:border-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : dua.id)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-semibold leading-snug">{dua.title}</span>
                <span
                  lang="ar"
                  className={cn("arabic mt-1 block truncate text-[1.35rem] leading-[1.9] text-ink/85", isOpen && "hidden")}
                >
                  {dua.arabicText}
                </span>
              </span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className={cn("shrink-0 text-muted transition-transform duration-300", isOpen && "rotate-180")}
              />
            </button>
            <div className="fold" data-open={isOpen}>
              <div className="px-3">
                <p lang="ar" className="arabic text-[1.65rem] leading-[1.95]">
                  {dua.arabicText}
                </p>
                <p className="mt-3 text-[0.9375rem] leading-relaxed">{dua.translation}</p>
                <p className="mt-2 pb-5 text-sm leading-relaxed text-accent">{dua.virtueOrSource}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
