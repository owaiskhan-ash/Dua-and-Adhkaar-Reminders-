import hillsEvening from "@/assets/art/hills-evening.webp";
import hillsMorning from "@/assets/art/hills-morning.webp";
import logo from "@/assets/logo.png";
import { LINKS } from "@/config";

const ITEMS = [
  { href: LINKS.webApp, label: "Web version" },
  { href: LINKS.repo, label: "Source on GitHub" },
  { href: "#privacy", label: "Privacy policy" },
  { href: "#terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="relative isolate overflow-clip">
      <div className="wrap flex flex-col gap-6 pb-[max(170px,17vw)] md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2.5">
          <img src={logo} alt="" width={36} height={36} className="size-9" />
          <span className="font-serif text-[1.2rem] font-medium">Dua &amp; Adhkaar</span>
        </span>
        <nav aria-label="Footer" className="-mx-3 flex flex-wrap">
          {ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-[0.9375rem] text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="layer bottom-0 left-1/2 -z-10 aspect-[1668/270] w-[max(100%,900px)] -translate-x-1/2" aria-hidden="true">
        <img src={hillsEvening} alt="" className="swap only-evening" />
        <img src={hillsMorning} alt="" className="swap only-morning" />
      </div>
    </footer>
  );
}
