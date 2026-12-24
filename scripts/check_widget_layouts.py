#!/usr/bin/env python3
"""Fail the build if a widget layout uses a view class RemoteViews cannot inflate.

A plain <View> spacer is not on Android's RemoteViews allowlist and produces
"An error occurred when loading widget" on the home screen.
"""
import glob
import sys
import xml.etree.ElementTree as ET

ALLOWED = {
    "FrameLayout",
    "LinearLayout",
    "RelativeLayout",
    "GridLayout",
    "TextView",
    "ImageView",
    "ImageButton",
    "Button",
    "Chronometer",
    "ProgressBar",
    "ProgressBar",
    "AnalogClock",
    "ViewFlipper",
    "ViewStub",
    "ListView",
    "GridView",
    "StackView",
    "AdapterViewFlipper",
    "CheckBox",
    "RadioButton",
    "RadioGroup",
    "Switch",
    "TextClock",
}

paths = sorted(glob.glob("android/app/src/main/res/layout/dua_widget*.xml"))
assert paths, "No widget layouts found"
errors = []
for path in paths:
    root = ET.parse(path).getroot()
    for elem in root.iter():
        tag = elem.tag.rsplit("}", 1)[-1]
        if tag not in ALLOWED:
            errors.append(f"{path}: <{tag}> is not allowed in RemoteViews")

if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"Widget layouts OK ({len(paths)} files, RemoteViews allowlist enforced)")
