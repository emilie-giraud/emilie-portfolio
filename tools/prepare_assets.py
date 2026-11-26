"""
Rebuild the hero image assets from the original files in C:\\Projects\\Emilie_Revamp.

What it produces (into --out, default ./site/assets/hero):
  bg-gaming-{1280,1920,2560}.webp    gaming background (HA3), 16:9
  bg-wildlife-{1280,1920,2560}.webp  wildlife background (v4-wallabies), flipped + cropped (~2.2:1)
  fig-gaming-{700,1374}.webp         Emilie cut-out, colour-matched to the gaming scene, papercut border
  fig-wildlife-{700,1374}.webp       same, colour-matched to the wildlife scene
(the number is the width for backgrounds, the height for figures)
And into --brand-out (default ./site/assets/brand):
  sticker-bear.webp                  nav logo sticker: trimmed to its alpha bbox, 240px long side
And into --exp-out (default ./site/assets/experience):
  cafe-{1280,1672,2560}.webp         gaming café picture, only the widths the source is wide enough for
  logo-{playstation,gameloft,scopely,bluetile}.webp
                                     trimmed to the alpha bbox, fit into 480x160; prints sqrt(aspect) for the CSS
  work-{community,comms,leadership,ai}.webp
                                     the four work-card pictures, cropped from the 2x2 grid at native size
  stamp-{playstation,gameloft,scopely,bluetile}.webp
                                     card stamp marks from ../stamps, copied losslessly
And into --wl-out (default ./site/assets/wildlife):
  eg-{wallaby,cram-turtle}.webp      Emilie's own photos for the wildlife cards (Sprint 6), from ../image_old,
                                     never upscaled, at most 1200px; the wallaby is cropped to the v9 mock's framing
And into --work-out (default ./site/assets/work):
  eg-{loggerhead-beach,loggerhead-at-sea,console-mobile}.webp
                                     the nav's work highlights, longest side 640px, q82
  sw-{beach-encounter-1,beach-encounter-4,release-illustration}.webp
                                     Selected work prints (Sprint 6) from ../image_old, longest side 1000px, q84
  sw-{destiny-launch,tmnt-pizza-party,stumble-creator-program}.webp
                                     Selected work polaroids: not in image_old, so copied losslessly from the v9 mock
                                     (reference/prototype-v9/work, pulled from her live site)

And into --work-out/<page>/ (Sprint 7, the case pages; what Sprint 6 already ships is reused, not copied):
  sea-turtles/beach-encounter-{2,3}.webp     carousel slides 2 and 3 from ../image_old, longest side 1000px (as sw-beach-encounter-1/4)
  sea-turtles/{loggerhead,green-turtle,leatherback}.webp
                                     species illustrations from ../image_old, as is (480px)
  back-to-the-sea/release-illustration-{700,1200}.webp, back-to-the-sea/cram-tracker-{700,1175}.webp
                                     shown wider than 700px, so two widths (never upscaled)
  communications-in-games/{gameloft-worlds,player-experience-office,reputation-health-check-cover,
                           translation-agent-cover,stumble-workshop-clean}.webp
                                     case prints: not in image_old, so from the interior prototype
                                     (reference/prototype-interior/g, pulled from her live site), longest side 1000px

These are the same treatments used in the approved prototype (reference/prototype). Emilie's face
is never redrawn: only a light colour shift towards the scene, a light wrap on her edge, and a
white cut-paper border. The border's padding is cropped at the bottom so she sits flush on the
hero's bottom edge (no gap).

Usage (from C:\\Projects\\Emilie_Revamp\\website):
  pip install pillow numpy opencv-python-headless
  python tools/prepare_assets.py
  python tools/prepare_assets.py --case-only     only the Sprint 7 case-page pictures
"""
import argparse
import shutil
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]  # C:\Projects\Emilie_Revamp

p = argparse.ArgumentParser()
p.add_argument("--cutout", default=ROOT / "emilie_transparent.png")
p.add_argument("--gaming", default=ROOT / "backgrounds" / "v3-paper-gamer-hub-HA3.png")
p.add_argument("--wildlife", default=ROOT / "backgrounds" / "v4-wallabies.png")
p.add_argument("--bear", default=ROOT / "sticker_bear.png")
p.add_argument("--out", default=Path(__file__).resolve().parents[1] / "site" / "assets" / "hero")
p.add_argument("--brand-out", default=Path(__file__).resolve().parents[1] / "site" / "assets" / "brand")
p.add_argument("--cafe", default=ROOT / "backgrounds" / "v5 - Cozy Paper-Craft Gaming Café.png")
p.add_argument("--exp-out", default=Path(__file__).resolve().parents[1] / "site" / "assets" / "experience")
p.add_argument("--cards", default=ROOT / "card_chatgpt_rework.png")
p.add_argument("--stamps", default=ROOT / "stamps")
p.add_argument("--wl-out", default=Path(__file__).resolve().parents[1] / "site" / "assets" / "wildlife")
p.add_argument("--work-out", default=Path(__file__).resolve().parents[1] / "site" / "assets" / "work")
p.add_argument("--case-only", action="store_true", help="only write the Sprint 7 case-page pictures")
args = p.parse_args()


def fit_save(src: Path, dst: Path, longest: int, quality: int = 84):
    """Resize so the longest side is at most `longest` (never upscaled) and save as WebP."""
    img = Image.open(src).convert("RGB")
    k = min(1, longest / max(img.size))
    if k < 1:
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "WEBP", quality=quality)
    print(f"Case page {dst.parent.name}/{dst.name}: {img.width}x{img.height}, {dst.stat().st_size // 1024} KB")


def case_pages():
    """Sprint 7: the pictures of the three case pages (site/assets/work/<page>/)."""
    work = Path(args.work_out)
    mock = Path(__file__).resolve().parents[1] / "reference" / "prototype-interior"
    for n in ("beach-encounter-2", "beach-encounter-3"):
        fit_save(ROOT / "image_old" / f"eg-{n}.webp", work / "sea-turtles" / f"{n}.webp", 1000)
    for n in ("loggerhead", "green-turtle", "leatherback"):
        fit_save(ROOT / "image_old" / f"eg-{n}.webp", work / "sea-turtles" / f"{n}.webp", 480, 86)
    for n, widths in (("release-illustration", (700, 1200)), ("cram-tracker", (700, 1175))):
        for w in widths:
            fit_save(ROOT / "image_old" / f"eg-{n}.webp", work / "back-to-the-sea" / f"{n}-{w}.webp", w)
    for n in ("gameloft-worlds", "player-experience-office", "reputation-health-check-cover",
              "translation-agent-cover", "stumble-workshop-clean"):
        fit_save(mock / "g" / f"{n}.webp", work / "communications-in-games" / f"{n}.webp", 1000)


if args.case_only:
    case_pages()
    sys.exit()

# Wildlife cards (Sprint 6): Emilie's photos. Wallaby crop = the v9 mock's (y 215 -> 1160 of the 630x1400 source):
# face and ears, eyes at about 40% of the height. Boxes are stored relative to the source size.
WILDLIFE_PHOTOS = {"wallaby": ("eg-wallaby.jpg", (0, 215 / 1400, 1, 1160 / 1400)), "cram-turtle": ("eg-cram-turtle.png", None)}
WORK_HIGHLIGHTS = ("eg-loggerhead-beach", "eg-loggerhead-at-sea", "eg-console-mobile")
SW_ORIGINALS = ("beach-encounter-1", "beach-encounter-4", "release-illustration")      # ../image_old/eg-<name>.webp
SW_FROM_MOCK = ("destiny-launch", "tmnt-pizza-party", "stumble-creator-program")       # reference/prototype-v9/work/<name>.webp

CARDS_GRID = 1254                  # width of the grid the crop boxes were measured on
WORK_CARDS = {                     # (x0, y0, x1, y1) on that grid
    "community": (21, 20, 614, 614),
    "comms": (639, 20, 1232, 614),
    "leadership": (21, 639, 614, 1231),
    "ai": (639, 639, 1232, 1231),
}

CAFE_WIDTHS = (1280, 1672, 2560)   # only the ones the source is wide enough for (never upscaled)
LOGOS = {                          # sources in C:\Projects\Emilie_Revamp
    "playstation": "Playstation_logo_colour.svg.webp",
    "gameloft": "Gameloft-Logo.png",
    "scopely": "Scopely_logo.png",
    "bluetile": "logo-bluetile_640.png",
}
out = Path(args.out)
out.mkdir(parents=True, exist_ok=True)

BG_W = 2560
FIG_H = 1350          # exported figure height before the papercut border
FIG_STAGE_H = 0.88    # figure height as a share of the scene height used for colour sampling
PAPER_PAD = 24        # border padding added around the figure
WILDLIFE_CROP = (0.04, 0.24, 0.98, 1.00)  # x0, y0, x1, y1 as fractions, applied AFTER the flip

cut = Image.open(args.cutout).convert("RGBA")
cut = cut.crop(cut.getbbox())
fig = cut.resize((int(cut.width * FIG_H / cut.height), FIG_H), Image.LANCZOS)


def scene_behind_figure(bg: Image.Image) -> np.ndarray:
    """The part of the background Emilie stands in front of (centred, bottom-anchored)."""
    W, H = bg.size
    fw, fh = fig.size
    sc = (H * FIG_STAGE_H) / fh
    box = (int(W / 2 - fw * sc / 2), int(H - fh * sc), int(W / 2 + fw * sc / 2), H)
    return np.asarray(bg.crop(box).resize((fw, fh), Image.LANCZOS)).astype(np.float32) / 255


def blend_figure(bg: Image.Image, amount: float = 0.22) -> Image.Image:
    B = scene_behind_figure(bg)
    A = np.asarray(fig.getchannel("A")).astype(np.float32) / 255
    F = np.asarray(fig.convert("RGB")).astype(np.float32) / 255
    a8 = (A * 255).astype(np.uint8)
    body = A > 0.5
    ring = cv2.dilate(a8, np.ones((81, 81), np.uint8)) > 127
    around = ring & ~body
    bmean = B[around].mean(0) if around.any() else B.mean((0, 1))
    fmean = F[body].mean(0)
    # 1. gentle colour shift towards the scene + soft-light tint
    F = F + (bmean - fmean) * amount * 0.6
    t = bmean
    soft = np.where(t < 0.5, F - (1 - 2 * t) * F * (1 - F), F + (2 * t - 1) * (np.sqrt(np.clip(F, 0, 1)) - F))
    F = F * (1 - amount) + soft * amount
    # 2. light wrap: blurred scene screened onto a thin edge band
    Bb = cv2.GaussianBlur(B, (0, 0), 28)
    inner = cv2.GaussianBlur(cv2.erode(a8, np.ones((9, 9), np.uint8)), (0, 0), 5).astype(np.float32) / 255
    edge = np.clip(A - inner, 0, 1)[..., None] * 0.55
    F = np.clip(1 - (1 - F) * (1 - Bb * edge), 0, 1)
    # 3. papercut white border
    Fp = np.pad(F, ((PAPER_PAD, PAPER_PAD), (PAPER_PAD, PAPER_PAD), (0, 0)))
    Ap = np.pad(A, PAPER_PAD)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
    border = cv2.GaussianBlur(cv2.dilate((Ap * 255).astype(np.uint8), k), (0, 0), 1.1).astype(np.float32) / 255
    paper = np.array([0.98, 0.97, 0.94])
    C = Fp * Ap[..., None] + paper * (1 - Ap[..., None])
    img = Image.fromarray((np.dstack([C, np.maximum(border, Ap)]) * 255).astype(np.uint8), "RGBA")
    # 4. crop the bottom padding so she sits flush on the hero's bottom edge
    return img.crop((0, 0, img.width, PAPER_PAD + FIG_H))


BG_WIDTHS = (1280, 1920, BG_W)
FIG_HEIGHTS = (700,)  # plus the full size (PAPER_PAD + FIG_H)


def save_bg(img: Image.Image, name: str):
    for w in BG_WIDTHS:
        img.resize((w, round(w * img.height / img.width)), Image.LANCZOS).save(out / f"{name}-{w}.webp", "WEBP", quality=88 if w == BG_W else 84)


def save_fig(img: Image.Image, name: str):
    img.save(out / f"{name}-{img.height}.webp", "WEBP", quality=90)
    for h in FIG_HEIGHTS:
        img.resize((round(h * img.width / img.height), h), Image.LANCZOS).save(out / f"{name}-{h}.webp", "WEBP", quality=88)


# Gaming: as generated
gaming = Image.open(args.gaming).convert("RGB")
save_bg(gaming, "bg-gaming")
fg = blend_figure(gaming)
save_fig(fg, "fig-gaming")

# Wildlife: flip so the wallabies sit on the wildlife (right) side, then crop out canopy
wild = ImageOps.mirror(Image.open(args.wildlife).convert("RGB"))
W, H = wild.size
x0, y0, x1, y1 = WILDLIFE_CROP
wild = wild.crop((int(W * x0), int(H * y0), int(W * x1), int(H * y1)))
save_bg(wild, "bg-wildlife")
save_fig(blend_figure(wild), "fig-wildlife")

# Nav logo sticker: trim the transparent margin, 240px on the long side
brand = Path(args.brand_out)
brand.mkdir(parents=True, exist_ok=True)
bear = Image.open(args.bear).convert("RGBA")
bear = bear.crop(bear.getchannel("A").getbbox())
k = 240 / max(bear.size)
bear = bear.resize((round(bear.width * k), round(bear.height * k)), Image.LANCZOS)
bear.save(brand / "sticker-bear.webp", "WEBP", quality=90)
print(f"Sticker: sticker-bear.webp {bear.width}x{bear.height}")

# Experience section: café picture (never upscaled) + company logos (original colours, transparent)
exp = Path(args.exp_out)
exp.mkdir(parents=True, exist_ok=True)
cafe = Image.open(args.cafe).convert("RGB")
cafe_widths = [w for w in CAFE_WIDTHS if w <= cafe.width]
for w in cafe_widths:
    img = cafe if w == cafe.width else cafe.resize((w, round(w * cafe.height / cafe.width)), Image.LANCZOS)
    img.save(exp / f"cafe-{w}.webp", "WEBP", quality=86)
print(f"Cafe: source {cafe.width}x{cafe.height}, wrote widths {cafe_widths} (height at 1280: {round(1280 * cafe.height / cafe.width)})")
for name, src in LOGOS.items():
    logo = Image.open(ROOT / src).convert("RGBA")
    logo = logo.crop(logo.getchannel("A").getbbox())
    k = min(480 / logo.width, 160 / logo.height)
    logo = logo.resize((round(logo.width * k), round(logo.height * k)), Image.LANCZOS)
    logo.save(exp / f"logo-{name}.webp", "WEBP", quality=92)
    a = logo.width / logo.height
    print(f"Logo {name}: {logo.width}x{logo.height}, aspect {a:.3f} -> --ars (sqrt) {a ** .5:.3f}")

# Experience work cards: crop the 2x2 picture grid at its native size (never upscaled).
# The boxes are measured on the 1254px grid and scaled to the source, so a sharper file with the
# same grid drops in with no code change.
cards = Image.open(args.cards).convert("RGB")
k = cards.width / CARDS_GRID
for name, box in WORK_CARDS.items():
    img = cards.crop(tuple(round(v * k) for v in box))
    img.save(exp / f"work-{name}.webp", "WEBP", quality=88)
    print(f"Work card {name}: {img.width}x{img.height}")

# Card stamps: already tinted by the design track, copied losslessly with no resizing
for src in sorted(Path(args.stamps).glob("stamp-*.webp")):
    shutil.copyfile(src, exp / src.name)
    print(f"Stamp {src.name}: {'x'.join(map(str, Image.open(src).size))}")

# Wildlife cards: Emilie's photos, cropped where the mock crops, longest side at most 1200px (never upscaled)
wl = Path(args.wl_out)
wl.mkdir(parents=True, exist_ok=True)
for name, (src, box) in WILDLIFE_PHOTOS.items():
    img = Image.open(ROOT / "image_old" / src).convert("RGB")
    if box:
        img = img.crop(tuple(round(v * (img.width if i % 2 == 0 else img.height)) for i, v in enumerate(box)))
    k = min(1, 1200 / max(img.size))
    if k < 1:
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    img.save(wl / f"eg-{name}.webp", "WEBP", quality=86)
    print(f"Wildlife photo eg-{name}.webp: {img.width}x{img.height}, {(wl / f'eg-{name}.webp').stat().st_size // 1024} KB")

# Nav work highlights: longest side 640px (never upscaled)
work = Path(args.work_out)
work.mkdir(parents=True, exist_ok=True)
for name in WORK_HIGHLIGHTS:
    img = Image.open(ROOT / "image_old" / f"{name}.webp").convert("RGB")
    k = min(1, 640 / max(img.size))
    if k < 1:
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    img.save(work / f"{name}.webp", "WEBP", quality=82)
    print(f"Work highlight {name}.webp: {img.width}x{img.height}, {(work / f'{name}.webp').stat().st_size // 1024} KB")

# Selected work (Sprint 6): the originals where image_old has them, longest side 1000px (never upscaled); the rest from the mock as is
for name in SW_ORIGINALS:
    img = Image.open(ROOT / "image_old" / f"eg-{name}.webp").convert("RGB")
    k = min(1, 1000 / max(img.size))
    if k < 1:
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    img.save(work / f"sw-{name}.webp", "WEBP", quality=84)
    print(f"Selected work sw-{name}.webp: {img.width}x{img.height}, {(work / f'sw-{name}.webp').stat().st_size // 1024} KB")
for name in SW_FROM_MOCK:
    src = Path(__file__).resolve().parents[1] / "reference" / "prototype-v9" / "work" / f"{name}.webp"
    shutil.copyfile(src, work / f"sw-{name}.webp")
    print(f"Selected work sw-{name}.webp: {'x'.join(map(str, Image.open(src).size))} (copied from the mock)")

case_pages()

print("Wrote", *sorted(x.name for x in out.glob("*.webp")))
print(f"Figure: {fg.width}x{fg.height} -> CSS --fig-ratio: {fg.width / fg.height:.4f}  (width / height)")
print(f"Gaming bg ratio {gaming.width / gaming.height:.4f}, wildlife bg ratio {wild.width / wild.height:.4f}")
