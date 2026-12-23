// Bundled image assets. Vite inlines these into the single-file build.
import eveningCloud from "@/assets/art/evening-cloud.webp";
import eveningCloudDark from "@/assets/art/evening-cloud-dark.webp";
import eveningGround from "@/assets/art/evening-ground.webp";
import eveningGroundDark from "@/assets/art/evening-ground-dark.webp";
import eveningSky from "@/assets/art/evening-sky.webp";
import eveningSkyDark from "@/assets/art/evening-sky-dark.webp";
import moon from "@/assets/art/moon.webp";
import morningDune from "@/assets/art/morning-dune.webp";
import morningDuneDark from "@/assets/art/morning-dune-dark.webp";
import morningLand from "@/assets/art/morning-land.webp";
import morningLandDark from "@/assets/art/morning-land-dark.webp";
import morningSky from "@/assets/art/morning-sky.webp";
import morningSkyDark from "@/assets/art/morning-sky-dark.webp";
import olive from "@/assets/art/olive.webp";
import oliveDark from "@/assets/art/olive-dark.webp";

import allDuasTile from "@/assets/icons/all_duas.webp";
import clothingTile from "@/assets/icons/clothing.webp";
import dailyTile from "@/assets/icons/daily.webp";
import eveningTile from "@/assets/icons/evening.webp";
import favoritesTile from "@/assets/icons/favorites.webp";
import foodTile from "@/assets/icons/food.webp";
import healingTile from "@/assets/icons/healing.webp";
import homeTile from "@/assets/icons/home.webp";
import morningTile from "@/assets/icons/morning.webp";
import nightSleepTile from "@/assets/icons/night_sleep.webp";
import praiseTile from "@/assets/icons/praise.webp";
import prayerTile from "@/assets/icons/prayer.webp";
import protectionTile from "@/assets/icons/protection.webp";
import travelTile from "@/assets/icons/travel.webp";
import type { CollectionKey } from "./types";

/** The banner paintings, cut into depth layers. `dark` is relit for a pure black screen. */
export const ART = {
  moon,
  light: { morningSky, morningLand, morningDune, olive, eveningSky, eveningCloud, eveningGround },
  dark: {
    morningSky: morningSkyDark,
    morningLand: morningLandDark,
    morningDune: morningDuneDark,
    olive: oliveDark,
    eveningSky: eveningSkyDark,
    eveningCloud: eveningCloudDark,
    eveningGround: eveningGroundDark,
  },
};

/** Soft 3D studio illustrations for the Library collection cards. */
export const TILE_ICONS: Record<Exclude<CollectionKey, "RABBANAS"> | "morning" | "evening", string> = {
  morning: morningTile,
  evening: eveningTile,
  PRAYER: prayerTile,
  FOOD: foodTile,
  HEALING: healingTile,
  TRAVEL: travelTile,
  NIGHT_SLEEP: nightSleepTile,
  DAILY: dailyTile,
  HOME: homeTile,
  PROTECTION: protectionTile,
  CLOTHING: clothingTile,
  PRAISE: praiseTile,
  FAVORITES: favoritesTile,
  ALL: allDuasTile,
};
