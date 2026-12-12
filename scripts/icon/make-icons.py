"""Writes the sparkle bone icon artwork as SVGs, then renders the PNGs the app needs.

Run from the project root:  python3 scripts/icon/make-icons.py
Rendering uses render.swift (macOS only, no extra installs).
Keep the artwork in sync with src/components/SparkleBone.tsx.
"""
import os
import subprocess
import tempfile

PURPLE, CREAM, PEACH = "#7a67b8", "#fdf1de", "#f4a77a"
SPARKLE = "M0,-13 C0,-3 3,0 13,0 C3,0 0,3 0,13 C0,3 -3,0 -13,0 C-3,0 0,-3 0,-13Z"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
IMAGES = os.path.join(ROOT, "assets", "images")


def art(scale, bone, sparkle):
    return f"""<g transform="translate(60 60) scale({scale}) translate(-61 -56)">
<g transform="rotate(-30 56 66)" fill="{bone}"><rect x="32" y="58" width="48" height="16"/>
<circle cx="30" cy="57" r="11"/><circle cx="30" cy="75" r="11"/><circle cx="82" cy="57" r="11"/><circle cx="82" cy="75" r="11"/></g>
<path transform="translate(94 26)" d="{SPARKLE}" fill="{sparkle}"/>
<path transform="translate(76 18) scale(0.45)" d="{SPARKLE}" fill="{sparkle}"/></g>"""


def svg(body, size=1024):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 120 120">{body}</svg>'


# name: (svg, pixel size)
PNGS = {
    "icon.png": (svg(f'<rect width="120" height="120" fill="{PURPLE}"/>' + art(0.86, CREAM, PEACH)), 1024),
    "android-icon-background.png": (svg(f'<rect width="120" height="120" fill="{PURPLE}"/>'), 512),
    "android-icon-foreground.png": (svg(art(0.64, CREAM, PEACH)), 512),
    "android-icon-monochrome.png": (svg(art(0.64, "#ffffff", "#ffffff")), 432),
    "favicon.png": (svg(f'<rect width="120" height="120" rx="27" fill="{PURPLE}"/>' + art(0.86, CREAM, PEACH)), 48),
    "splash-icon.png": (svg(art(1.0, PURPLE, PEACH)), 512),
}

# iOS Icon Composer layer: the mark alone; the purple comes from icon.json's fill.
IOS_LAYER = os.path.join(ROOT, "assets", "expo.icon", "Assets", "sparkle-bone.svg")

if __name__ == "__main__":
    with open(IOS_LAYER, "w") as f:
        f.write(svg(art(0.86, CREAM, PEACH)))
    with tempfile.TemporaryDirectory() as tmp:
        for name, (doc, px) in PNGS.items():
            src = os.path.join(tmp, name + ".svg")
            with open(src, "w") as f:
                f.write(doc)
            subprocess.run(["swift", os.path.join(HERE, "render.swift"), src, os.path.join(IMAGES, name), str(px)], check=True)
            print("wrote", name, px)
    print("wrote", os.path.relpath(IOS_LAYER, ROOT))
