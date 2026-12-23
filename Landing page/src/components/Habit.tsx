import { useState } from "react";
import addEvening from "@/assets/screens/add-evening.webp";
import addMorning from "@/assets/screens/add-morning.webp";
import calendarEvening from "@/assets/screens/calendar-evening.webp";
import calendarMorning from "@/assets/screens/calendar-morning.webp";
import readingEvening from "@/assets/screens/reading-evening.webp";
import readingMorning from "@/assets/screens/reading-morning.webp";
import { Phone } from "@/components/Phone";
import { cn } from "@/utils/cn";

const SCREENS = [
  {
    title: "See the days you kept",
    text: "A calendar marks each day you read, lists what you finished, and keeps your streak.",
    morning: calendarMorning,
    evening: calendarEvening,
    alt: "The reading calendar for December 2026 with the duas completed that day",
  },
  {
    title: "Add your own duas",
    text: "Write in the Arabic, meaning, source and count. Your duas sit in the same lists as the rest.",
    morning: addMorning,
    evening: addEvening,
    alt: "The form for adding a dua",
  },
  {
    title: "Set the page for your eyes",
    text: "Change the size of the Arabic, hide the transliteration or the meaning, and pick light or true black.",
    morning: readingMorning,
    evening: readingEvening,
    alt: "Reading settings with Arabic text size, transliteration and translation switches",
  },
];

export function Habit() {
  const [active, setActive] = useState(0);

  return (
    <section className="overflow-clip bg-sunk">
      <div className="wrap grid gap-x-20 gap-y-12 pt-20 md:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="lg:pb-28">
          <h2 className="heading max-w-[14ch]">Made to be opened twice a day.</h2>
          <div className="mt-8 md:mt-10">
            {SCREENS.map((screen, i) => (
              <button
                key={screen.title}
                type="button"
                aria-pressed={active === i}
                onClick={() => setActive(i)}
                className="group block w-full border-t border-line py-5 text-left last:border-b"
              >
                <span
                  className={cn(
                    "block font-serif text-xl font-medium transition-colors duration-300 sm:text-2xl",
                    active === i ? "text-primary" : "text-ink/80 group-hover:text-ink"
                  )}
                >
                  {screen.title}
                </span>
                <span className="mt-1.5 block max-w-[48ch] leading-relaxed text-muted">{screen.text}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto h-[500px] w-[290px] sm:h-[560px] sm:w-[330px] lg:h-auto lg:min-h-[620px] lg:w-[360px]">
          {SCREENS.map((screen, i) => (
            <div
              key={screen.title}
              aria-hidden={active !== i}
              className="absolute inset-x-0 top-0 transition-[opacity,transform] duration-500 ease-(--ease)"
              style={{ opacity: active === i ? 1 : 0, transform: active === i ? "none" : "translateY(28px)" }}
            >
              <Phone morning={screen.morning} evening={screen.evening} alt={screen.alt} className="w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
