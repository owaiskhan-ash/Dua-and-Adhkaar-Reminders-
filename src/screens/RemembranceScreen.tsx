import { Fragment } from "react";
import { Icon } from "@/components/Icon";
import { DuaCard, EmptyState, HeroBanner, Scroll, StreakCard } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { CATEGORY_LABEL } from "@/lib/logic";
import type { Category, DuaView } from "@/lib/types";

function GroupedList({ list, category }: { list: DuaView[]; category: Category }) {
  const api = useApp();
  const queue = list.map((d) => d.id);
  const anyStarted = list.some((d) => d.currentCount > 0);

  return (
    <>
      {list.map((dua, index) => {
        const showHeader = index === 0 || dua.subTag !== list[index - 1].subTag;
        return (
          <Fragment key={dua.id}>
            {showHeader ? (
              <div className="group-head rise">
                <span className="glabel">
                  {(dua.subTag || CATEGORY_LABEL[dua.category]).toUpperCase()}
                </span>
                <span className="gline" />
                {index === 0 && anyStarted ? (
                  <button
                    type="button"
                    className="reset-all"
                    onClick={() => api.resetCategory(category)}
                    aria-label={`Reset today's ${CATEGORY_LABEL[category].toLowerCase()} counters`}
                  >
                    <Icon name="refresh" size={16} />
                    Reset
                  </button>
                ) : null}
              </div>
            ) : null}
            <DuaCard dua={dua} number={index + 1} grouped queue={queue} />
          </Fragment>
        );
      })}
    </>
  );
}

/** Morning / Evening tab: hero, streak card, then the remembrances grouped by tag. */
export default function RemembranceScreen() {
  const api = useApp();
  const isMorning = api.ui.tab === "MORNING";
  const category: Category = isMorning ? "MORNING" : "EVENING";
  const list = api.duas.filter((d) => d.category === category);

  return (
    <Scroll resetKey={category}>
      <div className="content-pad">
        <div className="rise">
          <HeroBanner isMorning={isMorning} />
        </div>
        <div className="rise">
          <StreakCard />
        </div>
        {list.length ? (
          <GroupedList list={list} category={category} />
        ) : (
          <EmptyState
            icon="book-open"
            title={isMorning ? "No morning duas yet" : "No evening duas yet"}
            sub="Tap Add Dua to cache your first remembrance offline."
            actionLabel="Add Dua"
            onAction={() => api.openModal({ kind: "addEdit", id: null })}
          />
        )}
      </div>
    </Scroll>
  );
}
