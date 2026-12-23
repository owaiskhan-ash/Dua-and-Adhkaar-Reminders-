import { useEffect, useState } from "react";
import eveningIcon from "@/assets/icons/evening.webp";
import morningIcon from "@/assets/icons/morning.webp";
import logo from "@/assets/logo.png";
import { LINKS } from "@/config";
import type { TimeOfDay } from "@/lib/time";
import { cn } from "@/utils/cn";

const TIMES: { value: TimeOfDay; label: string; icon: string }[] = [
  { value: "morning", label: "Morning", icon: morningIcon },
  { value: "evening", label: "Evening", icon: eveningIcon },
];

const SECTIONS = [
  { href: "#read", label: "Read" },
  { href: "#memorize", label: "Memorize" },
  { href: "#library", label: "Library" },
];

export function Header({ time, onChoose, bare = false }: { time: TimeOfDay; onChoose: (time: TimeOfDay) => void; bare?: boolean }) {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("site-header fixed inset-x-0 top-0 z-50", stuck && "stuck")}>
      <div className="wrap flex h-[72px] items-center gap-4">
        <a href="#top" className="flex items-center gap-2.5 rounded-lg">
          <img src={logo} alt="" width={36} height={36} className="size-9" />
          <span className="whitespace-nowrap font-serif text-[1.2rem] font-medium tracking-[-0.01em]">
            Dua &amp; Adhkaar
          </span>
        </a>

        {!bare && (
          <nav aria-label="Sections" className="ml-6 hidden items-center gap-1 lg:flex">
            {SECTIONS.map((section) => (
              <a
                key={section.href}
                href={section.href}
                className="rounded-full px-3.5 py-2.5 text-[0.9375rem] font-medium text-ink/80 transition-colors hover:text-ink"
              >
                {section.label}
              </a>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-3">
          <div className="dock" role="group" aria-label="Show the page for">
            {TIMES.map(({ value, label, icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={time === value}
                aria-label={label}
                onClick={() => onChoose(value)}
              >
                <img src={icon} alt="" width={27} height={27} />
                <span className="dock-name" aria-hidden="true">
                  <span>
                    <i>{label}</i>
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="hidden md:block">
            <a href={LINKS.apk} className="btn btn-fill !min-h-[46px] !px-5 !text-[0.9375rem]">
              Download
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
