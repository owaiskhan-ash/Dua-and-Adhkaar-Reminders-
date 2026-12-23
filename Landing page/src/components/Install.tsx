import { Download } from "lucide-react";
import { LINKS, RELEASE } from "@/config";
import { QR_PATH, QR_SIZE } from "@/data/qr";

const STEPS = [
  { title: "Download the APK", text: `Open this page on your Android phone and save the ${RELEASE.size} file.` },
  {
    title: "Open the file",
    text: "If Android asks, allow your browser to install apps. The app comes straight from its GitHub page, not from a store.",
  },
  { title: "Start with today’s adhkaar", text: "All the duas and recitations are inside the app, so it works without a connection." },
];

export function Install() {
  return (
    <section id="install" className="wrap py-24 md:py-36">
      <div className="grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="heading max-w-[14ch]">Put it on your phone.</h2>
          <p className="lede !max-w-[46ch]">
            There is no account, no advertising and no tracking. Your progress, favorites and own duas are stored on your
            device.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-7">
            <div className="hidden rounded-[22px] bg-white p-4 shadow-[inset_0_0_0_1px_#e3dccf] lg:block">
              <svg
                viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
                className="size-[148px]"
                shapeRendering="crispEdges"
                role="img"
                aria-label="QR code that downloads the Android app"
              >
                <path d={QR_PATH} fill="#14362a" />
              </svg>
            </div>
            <div className="max-sm:w-full">
              <a href={LINKS.apk} className="btn btn-fill max-sm:w-full">
                <Download size={19} strokeWidth={2.2} aria-hidden="true" />
                Download for Android
              </a>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
                Version {RELEASE.version}, for {RELEASE.android}.
                <span className="hidden lg:block">On a computer? Scan the code with your phone.</span>
              </p>
            </div>
          </div>
        </div>

        <div>
          <ol className="grid gap-9">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-5">
                <span
                  className="grid size-[52px] place-items-center rounded-full font-serif text-xl font-medium text-primary shadow-(--bead-shadow) [background:var(--bead)]"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-serif text-xl font-medium">{step.title}</h3>
                  <p className="mt-1.5 max-w-[48ch] leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-9 border-t border-line pt-6 leading-relaxed text-muted">
            On an iPhone, tablet or computer,{" "}
            <a href={LINKS.webApp} className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
              use the web version
            </a>{" "}
            instead.
          </p>
        </div>
      </div>
    </section>
  );
}
