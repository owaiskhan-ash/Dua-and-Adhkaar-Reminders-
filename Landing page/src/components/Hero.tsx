import type { CSSProperties } from "react";
import { Download } from "lucide-react";
import dunesEvening from "@/assets/art/dunes-evening.webp";
import dunesMorning from "@/assets/art/dunes-morning.webp";
import hillsEvening from "@/assets/art/hills-evening.webp";
import hillsMorning from "@/assets/art/hills-morning.webp";
import moon from "@/assets/art/moon.webp";
import skyEvening from "@/assets/art/sky-evening.webp";
import skyMorning from "@/assets/art/sky-morning.webp";
import homeEvening from "@/assets/screens/home-evening.webp";
import homeMorning from "@/assets/screens/home-morning.webp";
import { Phone } from "@/components/Phone";
import { LINKS, RELEASE } from "@/config";
import { TOTAL } from "@/lib/library";
import { useTime } from "@/lib/time";

const drift = (distance: string) => ({ "--drift": distance }) as CSSProperties;

/** The app's banner at full size: one landscape, two times of day, with the phone standing in the sand. */
export function Hero() {
  const time = useTime();

  return (
    <section id="top" className="hero">
      <div className="layer sky drift" style={drift("110px")} aria-hidden="true">
        <img src={skyEvening} alt="" className="only-evening" />
        <img src={skyMorning} alt="" className="only-morning" />
      </div>
      <div className="layer sun orb-rise" aria-hidden="true">
        <i />
      </div>
      <div className="layer moon orb-rise" aria-hidden="true">
        <img src={moon} alt="" />
      </div>
      <div className="layer hills drift" style={drift("54px")} aria-hidden="true">
        <img src={hillsEvening} alt="" className="swap only-evening" />
        <img src={hillsMorning} alt="" className="swap only-morning" />
        <span className="lamp only-evening" style={{ left: "90.6%", top: "61%" }} />
        <span className="lamp only-evening" style={{ left: "93.9%", top: "60.5%" }} />
      </div>

      <div className="wrap grid justify-items-center gap-x-10 pt-[112px] lg:min-h-[max(720px,min(100svh,1120px))] lg:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)] lg:pt-[72px]">
        <div className="relative z-[3] w-full self-center lg:pb-[11vw]">
          <h1 className="font-serif text-[clamp(2.4rem,1.05rem+6vw,3.7rem)] font-medium leading-[1.1] lg:text-[min(4.7vw,4.3rem)] tracking-[-0.025em]">
            <span className="swap-word" key={time}>
              {time === "morning" ? "Begin" : "End"}
            </span>{" "}
            your day with <br className="max-lg:hidden" />
            the remembrance <br className="max-lg:hidden" />
            of&nbsp;Allah.
          </h1>
          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-[1.7] text-ink/85 sm:text-lg sm:leading-[1.7]">
            {TOTAL} duas in Arabic with transliteration, meaning and source. Read the morning and evening adhkaar, count
            them on a tasbih, and learn them by heart, online or off.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={LINKS.apk} className="btn btn-fill max-sm:w-full">
              <Download size={19} strokeWidth={2.2} aria-hidden="true" />
              Download for Android
            </a>
            <a href={LINKS.webApp} className="btn btn-glass max-sm:w-full">
              Use it in your browser
            </a>
          </div>
          <p className="mt-4 text-[0.9375rem] text-ink/90">
            Free, {RELEASE.size}, no account needed.
          </p>
        </div>

        <div className="relative z-[1] mb-[110px] mt-12 self-end lg:m-0">
          <Phone
            className="hero-phone"
            morning={homeMorning}
            evening={homeEvening}
            alt={
              time === "morning"
                ? "The Morning Adhkaar screen: 6 of 27 read, a 5-day streak, and Āyat al-Kursī at the top of the list"
                : "The Evening Adhkaar screen in the dark theme: 4 of 12 read, a 5-day streak, and the first evening dua"
            }
          />
        </div>
      </div>

      <div className="layer dunes" aria-hidden="true">
        <img src={dunesEvening} alt="" className="swap only-evening" />
        <img src={dunesMorning} alt="" className="swap only-morning" />
      </div>
    </section>
  );
}
