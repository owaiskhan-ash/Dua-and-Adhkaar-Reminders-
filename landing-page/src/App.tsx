import { useEffect, useLayoutEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Habit } from "@/components/Habit";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Install } from "@/components/Install";
import { Legal } from "@/components/Legal";
import { Library } from "@/components/Library";
import { Memorize } from "@/components/Memorize";
import { Reader } from "@/components/Reader";
import { TimeContext, useTimeOfDayState } from "@/lib/time";

type Page = "home" | "privacy" | "terms";

function pageFromHash(): Page {
  const hash = window.location.hash.slice(1);
  return hash === "privacy" || hash === "terms" ? hash : "home";
}

/** The site is one file, so the two legal pages are shown from the address hash (#privacy, #terms). */
function usePage(): Page {
  const [page, setPage] = useState<Page>(pageFromHash);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useLayoutEffect(() => {
    if (page !== "home") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
  }, [page]);

  return page;
}

export default function App() {
  const { time, choose } = useTimeOfDayState();
  const page = usePage();

  return (
    <TimeContext value={time}>
      <Header time={time} onChoose={choose} bare={page !== "home"} />
      {page === "home" ? (
        <main>
          <Hero />
          <Reader />
          <Memorize />
          <Library />
          <Habit />
          <Install />
        </main>
      ) : (
        <Legal page={page} />
      )}
      <Footer />
    </TimeContext>
  );
}
