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
