import { DUAS, type Dua } from "@/data/duas";
import clothing from "@/assets/icons/clothing.webp";
import evening from "@/assets/icons/evening.webp";
import food from "@/assets/icons/food.webp";
import healing from "@/assets/icons/healing.webp";
import home from "@/assets/icons/home.webp";
import morning from "@/assets/icons/morning.webp";
import night from "@/assets/icons/night_sleep.webp";
import praise from "@/assets/icons/praise.webp";
import prayer from "@/assets/icons/prayer.webp";
import protection from "@/assets/icons/protection.webp";
import travel from "@/assets/icons/travel.webp";

export type { Dua };

export interface Collection {
  key: string;
  title: string;
  /** Rabbana has no object icon in the app; it is drawn as its star instead. */
  icon: string | null;
  duas: Dua[];
}

const tagged = (...tags: string[]) => DUAS.filter((dua) => tags.includes(dua.subTag));
const inCategory = (category: Dua["category"]) => DUAS.filter((dua) => dua.category === category);

/** The same groups, with the same rules, as COLLECTIONS in the app's src/lib/logic.ts. */
export const COLLECTIONS: Collection[] = [
  { key: "morning", title: "Morning", icon: morning, duas: inCategory("MORNING") },
  { key: "evening", title: "Evening", icon: evening, duas: inCategory("EVENING") },
  { key: "rabbana", title: "Rabbana", icon: null, duas: inCategory("RABBANA") },
  {
    key: "prayer",
    title: "Prayer & Masjid",
    icon: prayer,
    duas: tagged("Wuḍūʾ & Masjid", "Ṣalāh & Guidance", "After Ṣalāh"),
  },
  { key: "food", title: "Food & Fasting", icon: food, duas: tagged("Food & Fasting") },
  { key: "healing", title: "Healing & Ease", icon: healing, duas: tagged("Healing & Care", "Distress & Ease") },
  { key: "travel", title: "Travel & Market", icon: travel, duas: tagged("Travel & Etiquette") },
  { key: "night", title: "Night & Sleep", icon: night, duas: tagged("Sleep", "Night") },
  { key: "home", title: "Home & Family", icon: home, duas: tagged("Entering Home", "Leaving Home", "Family") },
  { key: "protection", title: "Protection", icon: protection, duas: tagged("Leaving Home", "Lavatory", "Protection") },
  { key: "clothing", title: "Clothing", icon: clothing, duas: tagged("Clothing") },
  { key: "praise", title: "Praise", icon: praise, duas: tagged("Praise") },
];

export const TOTAL = DUAS.length;

export function duaById(id: number): Dua {
  const dua = DUAS.find((item) => item.id === id);
  if (!dua) throw new Error(`Dua ${id} is not in src/data/duas.ts`);
  return dua;
}

/** Ignores case, Latin diacritics, Arabic harakat and letter variants, exactly as the app's search does. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\u0640/g, "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

let index: { dua: Dua; text: string }[] | null = null;

export function searchDuas(query: string): Dua[] {
  const needle = normalizeText(query);
  if (!needle) return [];
  index ??= DUAS.map((dua) => ({
    dua,
    text: normalizeText(
      [dua.title, dua.subTag, dua.translation, dua.transliteration, dua.virtueOrSource, dua.arabicText].join(" ")
    ),
  }));
  return index.filter((entry) => entry.text.includes(needle)).map((entry) => entry.dua);
}
