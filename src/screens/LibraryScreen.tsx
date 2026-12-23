import { Fragment, startTransition, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Tile } from "@/components/Tile";
import { DuaCard, EmptyState, RabbanaArt, Scroll } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { TILE_ICONS } from "@/lib/assets";
import { sceneRef } from "@/lib/depth";
import {
  CATEGORY_LABEL,
  COLLECTIONS,
  collectionAccent,
  filterDuas,
  formatTime,
  isDone,
  reminderMinutes,
} from "@/lib/logic";
import type { CollectionKey, DuaView } from "@/lib/types";

const FIRST_BATCH = 9;

/** Chapter heading for a dua inside a collection view (empty when headings aren't helpful). */
function chapterOf(dua: DuaView, collection: CollectionKey | null): string {
  if (!collection || collection === "RABBANAS") return "";
  if (collection === "ALL") {
    if (dua.category === "MORNING") return "Morning Adhkaar";
    if (dua.category === "EVENING") return "Evening Adhkaar";
    if (dua.category === "RABBANA") return "40 Rabbana Duas";
    return dua.subTag || "Daily";
  }
  return dua.subTag || CATEGORY_LABEL[dua.category];
}

/**
 * A long list appears in two steps: the cards that fit on the screen straight away, the rest once
 * the page has finished moving in. This keeps opening a collection, and typing a search, instant.
 * `name` identifies the list; `whole` skips the first step (needed to return to a place in it).
 */
function OrganizedList({
  list,
  name,
  whole,
  collection,
  showHeaders,
}: {
  list: DuaView[];
  name: string;
  whole: boolean;
  collection: CollectionKey | null;
  showHeaders: boolean;
}) {
  const [finished, setFinished] = useState(whole ? name : "");
  const complete = finished === name || list.length <= FIRST_BATCH;

  useEffect(() => {
    if (complete) return;
    const timer = window.setTimeout(() => startTransition(() => setFinished(name)), 400);
    return () => window.clearTimeout(timer);
  }, [complete, name]);

  const queue = list.map((d) => d.id);
  const shown = complete ? list : list.slice(0, FIRST_BATCH);

  return (
    <>
      {shown.map((dua, index) => {
        const chapter = showHeaders ? chapterOf(dua, collection) : "";
        const prevChapter =
          showHeaders && index > 0 ? chapterOf(shown[index - 1], collection) : "";
        const needsHeader = Boolean(chapter) && (index === 0 || chapter !== prevChapter);
        return (
          <Fragment key={dua.id}>
            {needsHeader ? (
              <div className="group-head">
                <span className="glabel">{chapter.toUpperCase()}</span>
                <span className="gline" />
              </div>
            ) : null}
            <DuaCard dua={dua} number={index + 1} grouped={false} queue={queue} />
          </Fragment>
        );
      })}
    </>
  );
}

/** Library hub, full-text search, and chapter-organized collection detail. */
export default function LibraryScreen() {
  const api = useApp();
  const { duas, ui, search, dark } = api;
  const inputRef = useRef<HTMLInputElement>(null);
  const searching = search.trim().length > 0;
  const [topicState, setTopicState] = useState<{
    collection: CollectionKey | null;
    topic: string | null;
  }>({ collection: ui.collection, topic: null });

  // Automatically clear topic filter whenever the user opens a different collection.
  const activeTopic = topicState.collection === ui.collection ? topicState.topic : null;

  function selectTopic(topic: string | null) {
    setTopicState({ collection: ui.collection, topic });
  }

  function clearSearch() {
    api.setSearch("");
    inputRef.current?.focus();
  }

  const collection: CollectionKey | null = searching ? null : ui.collection;
  const collectionEntries = useMemo(
    () => (collection ? filterDuas(duas, "", collection) : []),
    [duas, collection]
  );

  // Distinct chapters in display order, with counts, for multi-topic collections.
  const chapters = useMemo(() => {
    if (!collection || collection === "RABBANAS" || collectionEntries.length <= 4) return [];
    const counts = new Map<string, number>();
    for (const dua of collectionEntries) {
      const ch = chapterOf(dua, collection);
      if (ch) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
    return counts.size >= 2
      ? Array.from(counts.entries()).map(([label, count]) => ({ label, count }))
      : [];
  }, [collection, collectionEntries]);

  const validTopic =
    activeTopic && chapters.some((c) => c.label === activeTopic) ? activeTopic : null;

  const visibleEntries = useMemo(
    () =>
      validTopic
        ? collectionEntries.filter((d) => chapterOf(d, collection) === validTopic)
        : collectionEntries,
    [collectionEntries, validTopic, collection]
  );

  const visibleDone = visibleEntries.filter(isDone).length;
  const place = searching
    ? "library/search"
    : `library/${collection ?? "hub"}${validTopic ? `/${validTopic}` : ""}`;

  let body: ReactNode;

  if (searching) {
    const results = filterDuas(duas, search, null);
    body = (
      <>
        <p className="results-count" role="status">
          {results.length} result{results.length === 1 ? "" : "s"} for "{search.trim()}"
        </p>
        {results.length ? (
          <OrganizedList
            list={results}
            name={search}
            whole={ui.motion === "pop"}
            collection={null}
            showHeaders={false}
          />
        ) : (
          <EmptyState
            icon="search"
            title="No matching duas"
            sub="Try searching by title, theme, Arabic phrase, or Surah reference."
            actionLabel="Clear search"
            onAction={clearSearch}
          />
        )}
      </>
    );
  } else if (ui.collection) {
    const def = COLLECTIONS[ui.collection];
    const isFavorites = ui.collection === "FAVORITES";
    body = (
      <>
        <button type="button" className="back-row" onClick={api.closeCollection}>
          <Icon name="arrowL" size={20} />
          Collections
        </button>
        <div className="detail-head">
          <span>
            <h2>{def.title}</h2>
            <span className="sub" style={{ display: "block" }}>
              {visibleEntries.length
                ? `${visibleDone} of ${visibleEntries.length} read today`
                : "0 duas"}
            </span>
          </span>
          {visibleEntries.length ? (
            <button
              type="button"
              className="btn-read"
              onClick={() => {
                const first = visibleEntries.find((d) => !isDone(d)) ?? visibleEntries[0];
                api.openReader(
                  first.id,
                  visibleEntries.map((d) => d.id)
                );
              }}
            >
              <Icon name="play" size={18} />
              Read
            </button>
          ) : null}
        </div>
        {chapters.length > 0 ? (
          <div className="topic-strip" role="tablist" aria-label="Filter by topic">
            <button
              type="button"
              role="tab"
              aria-selected={validTopic === null}
              className={validTopic === null ? "topic-chip on" : "topic-chip"}
              onClick={() => selectTopic(null)}
            >
              All <span>{collectionEntries.length}</span>
            </button>
            {chapters.map((ch) => (
              <button
                key={ch.label}
                type="button"
                role="tab"
                aria-selected={validTopic === ch.label}
                className={validTopic === ch.label ? "topic-chip on" : "topic-chip"}
                onClick={() => selectTopic(validTopic === ch.label ? null : ch.label)}
              >
                {ch.label} <span>{ch.count}</span>
              </button>
            ))}
          </div>
        ) : null}
        {visibleEntries.length ? (
          <OrganizedList
            list={visibleEntries}
            name={place}
            whole={ui.motion === "pop"}
            collection={ui.collection}
            showHeaders={chapters.length > 0 && validTopic === null}
          />
        ) : (
          <EmptyState
            icon={isFavorites ? "heart" : "book-open"}
            title={isFavorites ? "No favorites saved yet" : "No duas in this collection"}
            sub={
              isFavorites
                ? "Tap the heart icon on any dua to keep it close here."
                : "Add your own remembrance to store it offline on this device."
            }
            actionLabel={isFavorites ? null : "Add Dua"}
            onAction={() => api.openModal({ kind: "addEdit", id: null })}
          />
        )}
      </>
    );
  } else {
    const morning = duas.filter((d) => d.category === "MORNING");
    const evening = duas.filter((d) => d.category === "EVENING");
    const rabbana = duas.filter((d) => d.category === "RABBANA");
    const rabbanaDone = rabbana.filter(isDone).length;

    const tile = (
      key: Exclude<CollectionKey, "RABBANAS">,
      order: number,
      variant?: "wide"
    ) => (
      <Tile
        key={key}
        title={COLLECTIONS[key].title}
        picture={TILE_ICONS[key]}
        accent={collectionAccent(key, dark)}
        entries={duas.filter(COLLECTIONS[key].match)}
        variant={variant}
        order={order}
        onClick={() => api.openCollection(key)}
      />
    );
    const reminder = (isMorning: boolean) =>
      (isMorning ? api.prefs.morningEnabled : api.prefs.eveningEnabled)
        ? formatTime(reminderMinutes(api.prefs, isMorning))
        : "Reminder off";

    body = (
      <>
        <button
          type="button"
          className="rabbana-hero"
          ref={sceneRef}
          data-tilt="6"
          onClick={() => api.openCollection("RABBANAS")}
        >
          <span className="rh-in">
            <span className="rh-eyebrow">FROM THE QUR’AN</span>
            <span className="rh-title">{rabbana.length} Rabbana Duas</span>
            <span className="rh-sub">
              {rabbanaDone > 0 ? `${rabbanaDone} of ${rabbana.length} read` : "Explore collection"}
              <Icon name="arrowR" size={17} />
            </span>
          </span>
          <RabbanaArt />
          {rabbanaDone > 0 ? (
            <span className="rh-track" aria-hidden="true">
              <i style={{ scale: `${rabbanaDone / rabbana.length} 1` }} />
            </span>
          ) : null}
        </button>
        <div className="lib-head">
          <h2>Collections</h2>
          <span>{duas.length} duas offline</span>
        </div>
        <div className="tiles">
          <Tile
            title="Morning"
            picture={TILE_ICONS.morning}
            accent="var(--morning-accent)"
            entries={morning}
            variant="feature"
            order={0}
            note={reminder(true)}
            onClick={() => api.setTab("MORNING")}
          />
          <Tile
            title="Evening"
            picture={TILE_ICONS.evening}
            accent="var(--evening-accent)"
            entries={evening}
            variant="feature"
            order={1}
            note={reminder(false)}
            onClick={() => api.setTab("EVENING")}
          />
          {tile("PRAYER", 2)}
          {tile("FOOD", 3)}
          {tile("HEALING", 4)}
          {tile("TRAVEL", 5)}
          {tile("NIGHT_SLEEP", 6)}
          {tile("DAILY", 7)}
          {tile("HOME", 8)}
          {tile("PROTECTION", 9)}
          {tile("CLOTHING", 10)}
          {tile("PRAISE", 11)}
          {tile("FAVORITES", 12, "wide")}
          {tile("ALL", 13, "wide")}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="searchbar" role="search">
        <Icon name="search" size={20} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search duas, meanings, or ayahs…"
          value={search}
          onChange={(event) => api.setSearch(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-label="Search duas"
        />
        {search ? (
          <button
            type="button"
            className="search-clear"
            onClick={clearSearch}
            aria-label="Clear search"
          >
            <Icon name="x" size={18} />
          </button>
        ) : null}
      </div>
      <Scroll key={place} resetKey={place} enter={searching ? "fade" : undefined}>
        <div className="content-pad">{body}</div>
      </Scroll>
    </>
  );
}
