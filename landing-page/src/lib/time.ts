import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type TimeOfDay = "morning" | "evening";

/** The page opens on the adhkaar the visitor would be reading now. index.html applies the same rule before first paint. */
export function timeNow(): TimeOfDay {
  const hour = new Date().getHours();
  return hour >= 4 && hour < 15 ? "morning" : "evening";
}

export function useTimeOfDayState() {
  const [time, setTime] = useState<TimeOfDay>(
    () => (document.documentElement.dataset.time as TimeOfDay | undefined) ?? timeNow()
  );

  useEffect(() => {
    document.documentElement.dataset.time = time;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", time === "morning" ? "#FAF8F4" : "#000000");
  }, [time]);

  const choose = useCallback((next: TimeOfDay) => setTime(next), []);
  return { time, choose };
}

export const TimeContext = createContext<TimeOfDay>("morning");
export const useTime = () => useContext(TimeContext);
