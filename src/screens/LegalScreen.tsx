import type { ReactNode } from "react";
import { Scroll, SimpleTopBar } from "@/components/ui";
import { useApp } from "@/lib/app-context";

type LegalPage = "privacy" | "terms";

const issues = <span className="font-semibold">project issue tracker</span>;

const PAGES: Record<LegalPage, { title: string; intro: string; parts: [string, ReactNode][] }> = {
  privacy: {
    title: "Privacy policy",
    intro: "This policy explains how Dua & Adhkaar handles information when you use the app or visit this website.",
    parts: [
      [
        "What the app stores",
        "The app stores your reading progress, favorites, reading history, reminder times, display preferences and any duas you add. All of it is kept on your device. The app does not require an account.",
      ],
      [
        "Credits and sources",
        "Arabic adhkaar texts and references are compiled from the Qur'an and authentic hadith collections (including Bukhari, Muslim, Abu Dawud, Tirmidhi, Ahmad and the Hisn al-Muslim compilations). Automatic prayer times are calculated offline with the open-source adhan library; recitations use device speech synthesis and bundled audio. Visual design and implementation by the project maintainer.",
      ],
      [
        "Permissions",
        "Version 4.3.0 of the Android app requests internet access (only for the website link in Settings), vibration for the tasbih counter, notification and exact-alarm access for daily reminders if you enable them, approximate location if you turn on automatic Fajr and Maghrib reminder times, and optionally a home-screen widget that reads the same on-device data. Location is used on your device to calculate prayer times; it is never sent anywhere. The duas and recitations are included in the app.",
      ],
      [
        "Notifications",
        "If you enable daily reminders, the app schedules local notifications on your device using the time you set or the automatically calculated Fajr and Maghrib times. No push server or notification service is involved.",
      ],
      [
        "Backups and deletion",
        "Depending on your device and Android backup settings, app data may be included in your device backup and restored to another device. Your backup provider’s policies apply. You can remove locally stored data through your device settings or by uninstalling the app; backups may need to be deleted separately through your backup provider.",
      ],
      [
        "This website",
        "This website does not contain analytics, advertising, forms or tracking scripts, and it does not store anything in your browser beyond your app preferences and progress. The hosting provider may process technical information such as IP addresses and server logs to deliver and secure the site.",
      ],
      [
        "Other services",
        "The Android app is downloaded from GitHub, which handles your visit under its own privacy policy. The app does not include an account service or an analytics integration.",
      ],
      [
        "Changes and questions",
        <>
          We may update this policy as the app or website changes. For questions or privacy requests, contact the project
          maintainer through the {issues}. Please do not include sensitive personal information in a public issue.
        </>,
      ],
    ],
  },
  terms: {
    title: "Terms and conditions",
    intro: "These terms apply to your use of the Dua & Adhkaar app and website.",
    parts: [
      [
        "Using Dua & Adhkaar",
        "By using the app or website, you agree to use them lawfully and respectfully. The app is intended to support personal remembrance and is not a substitute for guidance from a qualified scholar.",
      ],
      [
        "Downloading the app",
        "The Android app is distributed as an APK file through GitHub. Your use of GitHub is also subject to its own terms and policies.",
      ],
      [
        "Prayer time calculations",
        "Automatic Fajr and Maghrib times are calculated on your device from approximate location using a standard prayer-time method you choose. Calculations and local mosque times can differ; please confirm with your local mosque or a qualified scholar.",
      ],
      [
        "Content and availability",
        "We aim to present content thoughtfully, but cannot guarantee that every text, translation, reference or feature is complete or free from error. Please verify religious content with trusted sources. The app and website may change or become unavailable.",
      ],
      [
        "Your data",
        <>
          Your use is also subject to our <strong>privacy policy</strong>. You are responsible for your device, its
          backups, and any data you choose to store in the app.
        </>,
      ],
      [
        "Intellectual property",
        "Please respect applicable rights in the app, website and their content. These terms do not grant permission to copy, redistribute or reuse material beyond what is allowed by applicable law or any applicable license.",
      ],
      [
        "Disclaimer and liability",
        "The app and website are provided “as is” and “as available”, without warranties to the extent permitted by law. To the extent permitted by applicable law, the project and its contributors are not liable for losses arising from use of, or inability to use, the app or website. Nothing in these terms limits rights that cannot legally be excluded.",
      ],
      [
        "Updates and contact",
        <>
          These terms may be updated as the project evolves. Continued use after an update means you accept the revised
          terms, where permitted by law. Questions can be raised with the maintainer via the {issues}; please avoid sharing
          sensitive information publicly.
        </>,
      ],
    ],
  },
};

/** Full privacy and terms text available offline inside the app. */
export default function LegalScreen({ page }: { page: LegalPage }) {
  const api = useApp();
  const { title, intro, parts } = PAGES[page];

  return (
    <div className="screen">
      <SimpleTopBar title={title} onBack={api.closeLegal} />
      <Scroll resetKey={`legal-${page}`}>
        <div className="content-pad" style={{ paddingTop: 12 }}>
          <button
            type="button"
            onClick={() => api.openLegal(page === "privacy" ? "terms" : "privacy")}
            className="btn-outline"
            style={{ marginBottom: 18 }}
          >
            Read {page === "privacy" ? "terms and conditions" : "privacy policy"}
          </button>
          <h2 className="heading">{title}</h2>
          <p className="mt-3 text-[0.9375rem] text-muted">Last updated 24 December 2026</p>
          <p className="mt-6 text-lg leading-relaxed">{intro}</p>
          {parts.map(([heading, body]) => (
            <section key={heading} className="mt-8">
              <h3 className="font-serif text-xl font-medium">{heading}</h3>
              <p className="mt-2 leading-[1.75] text-muted">{body}</p>
            </section>
          ))}
          <div className="mt-10 border-t border-line pt-6 text-[0.9375rem] text-muted">
            Dua &amp; Adhkaar · Version 4.3.0 · Stays on this device
          </div>
        </div>
      </Scroll>
    </div>
  );
}
