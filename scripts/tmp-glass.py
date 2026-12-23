def patch(path, edits):
    s = open(path).read()
    for a, b, *n in edits:
        want = n[0] if n else 1
        got = s.count(a)
        assert got == want, (path, got, want, a[:90])
        s = s.replace(a, b)
    open(path, "w").write(s)
    print("ok", path)


# ---------------------------------------------------------------- glass.css
patch("src/styles/glass.css", [
    # tokens: light tray glass, same family as the dock
    ("  --lift-dock: inset 0 0 14px rgba(255, 255, 255, .42), 0 1px 3px rgba(var(--shade), .14), 0 22px 34px -16px rgba(var(--shade), .55);\n",
     "  --lift-dock: inset 0 0 14px rgba(255, 255, 255, .42), 0 1px 3px rgba(var(--shade), .14), 0 22px 34px -16px rgba(var(--shade), .55);\n"
     "  /* trays: the floating control bars in the reader and memorize (same family as the dock) */\n"
     "  --tray: linear-gradient(rgba(255, 255, 255, .6), rgba(255, 255, 255, .3) 46%, rgba(255, 255, 255, .46));\n"
     "  --lift-tray: inset 0 0 16px rgba(255, 255, 255, .5), 0 2px 4px rgba(var(--shade), .08), 0 24px 38px -18px rgba(var(--shade), .55);\n"),
    # the toast keeps the old frosted panel; the reader bar is now a liquid tray
    (".reader-bottom, .toast { border: 1px solid var(--rim); background: var(--float) border-box no-repeat; box-shadow: var(--lift-float); -webkit-backdrop-filter: var(--frost); backdrop-filter: var(--frost); }",
     ".toast { border: 1px solid var(--rim); background: var(--float) border-box no-repeat; box-shadow: var(--lift-float); -webkit-backdrop-filter: var(--frost); backdrop-filter: var(--frost); }"),
    # new section before the dock
    ("/* ---------- 4. the dock ---------- */",
     """/* ---------- 3b. liquid trays: the floating control bars ----------
   The reader controls and the memorize dock use the same material as the bottom dock: clear,
   edge-lit glass that bends what scrolls behind it. The glass is its own layer, so the content
   of the bar is never distorted; only what is behind it is. Each tray writes its own backdrop
   filter sized to its measured box (see LiquidTray.tsx); the CSS rule below is the fallback. */
.liquid-tray { isolation: isolate; }
.liquid-tray > .tray-glass { position: absolute; inset: 0; z-index: 0; border-radius: inherit; pointer-events: none;
  background: var(--tray) border-box no-repeat; box-shadow: var(--lift-tray);
  -webkit-backdrop-filter: blur(14px) saturate(1.8); backdrop-filter: blur(14px) saturate(1.8); }
.liquid-tray > .tray-glass::before { content: ""; position: absolute; inset: 0; padding: 1.25px; border-radius: inherit;
  background: var(--dock-edge); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
.liquid-tray > :not(.tray-glass):not(.glass-defs) { position: relative; z-index: 1; }

/* the page number in the reader is a little lens, like the dock's selected tab */
.rb-count { padding: 5px 14px; border-radius: 999px; color: var(--on-bg);
  background: var(--lens); box-shadow: var(--lift-lens), inset 0 1px 0 rgba(255, 255, 255, .65); will-change: transform; }

/* larger lenses that slide inside a tray (the memorize level thumb) */
.liquid-lens { position: relative; display: block; }
.liquid-lens > .lens-glass { position: absolute; inset: 0; z-index: 0; border-radius: inherit; pointer-events: none;
  background: var(--lens); box-shadow: var(--lift-lens), inset 0 1px 0 rgba(255, 255, 255, .65);
  -webkit-backdrop-filter: blur(3px) saturate(1.3); backdrop-filter: blur(3px) saturate(1.3); }
.liquid-lens > .lens-glass::before { content: ""; position: absolute; inset: 0; padding: 1px; border-radius: inherit;
  background: var(--dock-edge); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
.liquid-lens > .lens-content { position: relative; z-index: 1; }

/* ---------- 4. the dock ---------- */"""),
    # lite / off fallbacks
    ("""[data-fx="lite"][data-liquid] .dock-glass { -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
[data-fx="lite"] .screen::before, [data-fx="lite"][data-liquid] .dock .dock-lens { -webkit-backdrop-filter: none; backdrop-filter: none; }""",
     """[data-fx="lite"][data-liquid] .dock-glass,
[data-fx="off"][data-liquid] .dock-glass { -webkit-backdrop-filter: blur(6px) saturate(1.8); backdrop-filter: blur(6px) saturate(1.8); }
[data-fx="lite"] .screen::before,
[data-fx="lite"][data-liquid] .dock .dock-lens,
[data-fx="off"][data-liquid] .dock .dock-lens { -webkit-backdrop-filter: none; backdrop-filter: none; }
[data-fx="lite"] .tray-glass,
[data-fx="off"] .tray-glass { -webkit-backdrop-filter: blur(14px) saturate(1.8) !important; backdrop-filter: blur(14px) saturate(1.8) !important; }
[data-fx="lite"] .lens-glass,
[data-fx="off"] .lens-glass { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }"""),
])

# ---------------------------------------------------------------- dark.css
patch("src/styles/dark.css", [
    ("  --lift-dock: inset 0 0 14px rgba(255, 255, 255, .05), 0 22px 34px -16px #000;\n",
     "  --lift-dock: inset 0 0 14px rgba(255, 255, 255, .05), 0 22px 34px -16px #000;\n"
     "  /* trays: dark glass so the controls stay readable over the page on black */\n"
     "  --tray: linear-gradient(168deg, rgba(50, 64, 57, .62), rgba(10, 16, 13, .68) 52%, rgba(18, 26, 22, .62));\n"
     "  --lift-tray: inset 0 1px 0 rgba(255, 255, 255, .2), 0 22px 40px -18px #000;\n"),
])
s = open("src/styles/dark.css").read().rstrip("\n")
s += """

/* the reader page lens and the memorize lens: softer inner highlight on black */
[data-theme="dark"] .rb-count { box-shadow: var(--lift-lens), inset 0 1px 0 rgba(255, 255, 255, .24); }
[data-theme="dark"] .liquid-lens > .lens-glass { box-shadow: var(--lift-lens), inset 0 1px 0 rgba(255, 255, 255, .24); }
"""
open("src/styles/dark.css", "w").write(s)
print("ok dark.css append")

# ---------------------------------------------------------------- memorize.css
patch("src/styles/memorize.css", [
    (".mem-bar { position: absolute; inset: auto 10px calc(10px + env(safe-area-inset-bottom)); z-index: 20; display: grid; gap: 10px; padding: 12px; border: 1px solid var(--rim); border-radius: 30px; background: var(--float) border-box no-repeat; box-shadow: var(--lift-float); -webkit-backdrop-filter: var(--frost); backdrop-filter: var(--frost); }",
     "/* the shell itself is a LiquidTray (see glass.css); this only positions the content */\n.mem-bar { position: absolute; inset: auto 10px calc(10px + env(safe-area-inset-bottom)); z-index: 20; display: grid; gap: 10px; padding: 12px; border-radius: 32px; }"),
    (".mem-thumb { position: absolute; left: 3px; top: 3px; bottom: 3px; width: calc((100% - 6px) / 4); border-radius: 999px; background: var(--glass-raised); box-shadow: var(--lift-chip); translate: calc(var(--at) * 100%) 0; }",
     "/* a LiquidLens: the glass it draws is .lens-glass, the thumb only places it and carries the motion */\n.mem-thumb { position: absolute; left: 3px; top: 3px; bottom: 3px; width: calc((100% - 6px) / 4); border-radius: 999px; translate: calc(var(--at) * 100%) 0; }"),
])

# ---------------------------------------------------------------- depth.css
patch("src/styles/depth.css", [
    ("  & .reader-bottom { animation: bar-in .42s var(--out) backwards; }",
     "  & .reader-bottom { animation: bar-in .75s var(--liquid) backwards; }"),
    ("@keyframes bar-in { from { transform: translate3d(0, 56px, 0); } }",
     "@keyframes bar-in { from { translate: 0 110px; } }"),
])

# ---------------------------------------------------------------- ReaderScreen.tsx
patch("src/screens/ReaderScreen.tsx", [
    ("import {\n  useLayoutEffect,\n  useRef,\n", "import {\n  useEffect,\n  useLayoutEffect,\n  useRef,\n"),
    ('import { Emblem } from "@/components/Emblem";\n', 'import { Emblem } from "@/components/Emblem";\nimport { LiquidTray, TRAY_LOOK } from "@/components/LiquidTray";\n'),
    ("  const grown = useRef(false);\n\n  // The page grows out of the card that was tapped.",
     """  const grown = useRef(false);
  const countPill = useRef<HTMLSpanElement>(null);
  const shownIndex = useRef(api.readerIndex);

  // The page number is a small lens: each turn it nudges in the direction of travel and springs back.
  useEffect(() => {
    const previous = shownIndex.current;
    shownIndex.current = api.readerIndex;
    const pill = countPill.current;
    if (previous === api.readerIndex || !pill || document.documentElement.dataset.fx === "off") return;
    const direction = api.readerIndex > previous ? 1 : -1;
    pill.animate(
      [
        { transform: `translate3d(${direction * 10}px, 0, 0) scale(.84)`, opacity: 0.35 },
        { transform: `translate3d(${direction * -2.5}px, 0, 0) scale(1.07)`, opacity: 1, offset: 0.55 },
        { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 560, easing: "cubic-bezier(.22, 1.3, .36, 1)" }
    );
  }, [api.readerIndex]);

  // The page grows out of the card that was tapped."""),
    ('<span className="rb-count" aria-live="polite">', '<span className="rb-count" ref={countPill} aria-live="polite">'),
    ('      <div className="reader-bottom">', '      <LiquidTray look={TRAY_LOOK} className="reader-bottom">'),
    ("        </div>\n      </div>\n    </div>\n  );\n}", "        </div>\n      </LiquidTray>\n    </div>\n  );\n}"),
])

# ---------------------------------------------------------------- MemorizeScreen.tsx
patch("src/screens/MemorizeScreen.tsx", [
    ('import { Icon } from "@/components/Icon";\n', 'import { Icon } from "@/components/Icon";\nimport { LiquidLens, LiquidTray, LENS_LOOK, TRAY_LOOK } from "@/components/LiquidTray";\n'),
    ('      <div className="mem-bar">', '      <LiquidTray look={TRAY_LOOK} className="mem-bar">'),
    ('            <span className="mem-thumb" ref={thumb} aria-hidden="true" />', '            <LiquidLens look={LENS_LOOK} className="mem-thumb" rootRef={thumb} aria-hidden="true" />'),
    ("        </div>\n      </div>\n    </div>\n  );\n}", "        </div>\n      </LiquidTray>\n    </div>\n  );\n}"),
])
