import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Tile } from "@/components/Tile";
import { DuaCard, EmptyState, RabbanaArt, Scroll } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { TILE_ICONS } from "@/lib/assets";
import { sceneRef } from "@/lib/depth";
import {
  COLLECTIONS,
  collectionAccent,
  filterDuas,
  formatTime,
  isDone,
  reminderMinutes,
} from "@/lib/logic";
import type { CollectionKey, DuaView } from "@/lib/types";

const FIRST_BATCH = 9;

/**
 * A long list appears in two steps: the cards that fit on the screen straight away, the rest once
 * the page has finished moving in. This keeps opening a collection, and typing a search, instant.
 * `name` identifies the list; `whole` skips the first step (needed to return to a place in it).
 */
function FlatList({ list, name, whole }: { list: DuaView[]; name: string; whole: boolean }) {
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
      {shown.map((dua, index) => (
        <DuaCard key={dua.id} dua={dua} number={index + 1} grouped={false} queue={queue} />
      ))}
    </>
  );
}

/** Library hub, full-text search, and collection detail. */
export default function LibraryScreen() {
  const api = useApp();
  const { duas, ui, search, dark } = api;
  const inputRef = useRef<HTMLInputElement>(null);
  const searching = search.trim().length > 0;

  function clearSearch() {
    api.setSearch("");
    inputRef.current?.focus();
  }

  const collection: CollectionKey | null = searching ? null : ui.collection;
  const collectionEntries = collection ? filterDuas(duas, "", collection) : [];
  const collectionDone = collectionEntries.filter(isDone).length;

  const place = searching ? "library/search" : `library/${collection ?? "hub"}`;

  let body: ReactNode;

  if (searching) {
    const results = filterDuas(duas, search, null);
    body = (
      <>
        <p className="results-count" role="status">
          {results.length} result{results.length === 1 ? "" : "s"} for "{search.trim()}"
        </p>
        {results.length ? (
          <FlatList list={results} name={search} whole={ui.motion === "pop"} />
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
              {collectionEntries.length
                ? `${collectionDone} of ${collectionEntries.length} read today`
                : "0 duas"}
            </span>
          </span>
          {collectionEntries.length ? (
            <button
              type="button"
              className="btn-read"
              onClick={() => {
                const first = collectionEntries.find((d) => !isDone(d)) ?? collectionEntries[0];
                api.openReader(
                  first.id,
                  collectionEntries.map((d) => d.id)
                );
              }}
            >
              <Icon name="play" size={18} />
              Read
            </button>
          ) : null}
        </div>
        {collectionEntries.length ? (
          <FlatList list={collectionEntries} name={place} whole={ui.motion === "pop"} />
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
          {tile("NIGHT_SLEEP", 2)}
          {tile("DAILY", 3)}
          {tile("HOME", 4)}
          {tile("PROTECTION", 5)}
          {tile("CLOTHING", 6)}
          {tile("PRAISE", 7)}
          {tile("FAVORITES", 8, "wide")}
          {tile("ALL", 9, "wide")}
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
