#!/usr/bin/env python3
"""Generate all 21 crisp high-res PNG textures and smooth unit_sphere_uv.obj
for the `geeked-dentist` ("Lead Vest Hero") Pure Bob v1.3.1 episode.

Outputs:
  episodes/geeked-dentist/assets/textures/*.png  (21 textures)
  episodes/geeked-dentist/assets/meshes/unit_sphere_uv.obj
"""
from __future__ import annotations

import math
import pathlib
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEX_DIR = ROOT / "episodes" / "geeked-dentist" / "assets" / "textures"
MESH_DIR = ROOT / "episodes" / "geeked-dentist" / "assets" / "meshes"

FONT_SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SANS_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_LIB_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def fnt(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.truetype(FONT_SANS_BOLD, size)


def draw_centered_lines(
    draw: ImageDraw.ImageDraw,
    lines: list[str],
    cx: float,
    cy: float,
    font: ImageFont.FreeTypeFont,
    fill,
    line_gap: float = 1.12,
    stroke_width: int = 0,
    stroke_fill=None,
    shadow_offset: tuple[int, int] | None = None,
    shadow_fill=(0, 0, 0, 180),
):
    sizes = []
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font, stroke_width=stroke_width)
        sizes.append((bbox[2] - bbox[0], bbox[3] - bbox[1], bbox[1]))
    step = font.size * line_gap
    total_h = step * (len(lines) - 1) + (sizes[0][1] if sizes else 0)
    y = cy - total_h / 2.0
    for i, line in enumerate(lines):
        w, h, top_off = sizes[i]
        x = cx - w / 2.0
        ty = y - top_off
        if shadow_offset is not None:
            draw.text(
                (x + shadow_offset[0], ty + shadow_offset[1]),
                line,
                font=font,
                fill=shadow_fill,
                stroke_width=stroke_width,
                stroke_fill=shadow_fill,
            )
        draw.text(
            (x, ty),
            line,
            font=font,
            fill=fill,
            stroke_width=stroke_width,
            stroke_fill=stroke_fill,
        )
        y += step


def draw_stripe_pattern(img: Image.Image, stripe_w: int, c1, c2, vertical_area=None):
    draw = ImageDraw.Draw(img)
    w, h = img.size
    x0, y0, x1, y1 = vertical_area if vertical_area else (0, 0, w, h)
    for offset in range(-h, w + h, stripe_w * 2):
        pts = [
            (x0 + offset, y0),
            (x0 + offset + stripe_w, y0),
            (x0 + offset + stripe_w - (y1 - y0) * 0.55, y1),
            (x0 + offset - (y1 - y0) * 0.55, y1),
        ]
        draw.polygon(pts, fill=c1)


def make_sign_bright_bite():
    w, h = 1536, 512
    img = Image.new("RGBA", (w, h), (186, 28, 36, 255))
    draw = ImageDraw.Draw(img)
    # Retro barber/clinic diagonal stripe border band top & bottom
    band = 58
    top_img = Image.new("RGBA", (w, band), (252, 248, 240, 255))
    draw_stripe_pattern(top_img, 42, (206, 30, 38, 255), (252, 248, 240, 255))
    img.paste(top_img, (0, 0))
    img.paste(top_img, (0, h - band))

    # Crisp dark trim bars & inner cream bevel
    draw.rectangle((0, band, w, band + 10), fill=(48, 12, 16, 255))
    draw.rectangle((0, h - band - 10, w, h - band), fill=(48, 12, 16, 255))
    draw.rounded_rectangle((28, band + 24, w - 28, h - band - 24), radius=26, fill=(168, 22, 30, 255), outline=(255, 244, 224, 255), width=10)

    # Tiny sparkling tooth icon left & right
    for tx in (135, w - 135):
        cy = h // 2
        draw.rounded_rectangle((tx - 46, cy - 52, tx + 46, cy + 16), radius=24, fill=(255, 255, 255, 255), outline=(42, 18, 22, 255), width=6)
        draw.polygon([(tx - 40, cy - 2), (tx - 24, cy + 62), (tx - 6, cy + 12)], fill=(255, 255, 255, 255))
        draw.polygon([(tx + 40, cy - 2), (tx + 24, cy + 62), (tx + 6, cy + 12)], fill=(255, 255, 255, 255))
        draw.line([(tx - 40, cy - 2), (tx - 24, cy + 62), (tx - 6, cy + 12)], fill=(42, 18, 22, 255), width=5)
        draw.line([(tx + 40, cy - 2), (tx + 24, cy + 62), (tx + 6, cy + 12)], fill=(42, 18, 22, 255), width=5)
        # sparkle star
        draw.line([(tx + 20, cy - 30), (tx + 20, cy - 10)], fill=(120, 228, 255, 255), width=5)
        draw.line([(tx + 10, cy - 20), (tx + 30, cy - 20)], fill=(120, 228, 255, 255), width=5)

    draw_centered_lines(
        draw,
        ["BRIGHT BITE", "DENTAL"],
        w / 2,
        h / 2 - 4,
        fnt(FONT_LIB_BOLD, 126),
        (255, 252, 245, 255),
        line_gap=1.04,
        stroke_width=5,
        stroke_fill=(64, 12, 18, 255),
        shadow_offset=(0, 8),
        shadow_fill=(60, 8, 12, 190),
    )
    img.save(TEX_DIR / "sign_bright_bite.png")


def make_poster_pain_scale():
    w, h = 768, 1024
    img = Image.new("RGBA", (w, h), (255, 214, 48, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((18, 18, w - 18, h - 18), outline=(22, 22, 24, 255), width=22)
    draw.rectangle((48, 48, w - 48, 230), fill=(22, 22, 24, 255))
    draw_centered_lines(
        draw,
        ["PAIN SCALE:"],
        w / 2,
        138,
        fnt(FONT_LIB_BOLD, 92),
        (255, 224, 66, 255),
    )
    rows = [
        ("1. FINE", (28, 146, 62, 255)),
        ("2. OUCH", (222, 112, 12, 255)),
        ("3. YOUR", (198, 24, 30, 255)),
        ("FAULT", (198, 24, 30, 255)),
    ]
    ys = [360, 520, 710, 825]
    for (txt, col), y in zip(rows, ys):
        draw_centered_lines(
            draw,
            [txt],
            w / 2,
            y,
            fnt(FONT_LIB_BOLD, 96 if txt != "FAULT" else 104),
            col,
            stroke_width=3,
            stroke_fill=(20, 20, 22, 255),
        )
    # Divider bars
    draw.line((80, 440, w - 80, 440), fill=(28, 28, 28, 255), width=8)
    draw.line((80, 608, w - 80, 608), fill=(28, 28, 28, 255), width=8)
    img.save(TEX_DIR / "poster_pain_scale.png")


def make_poster_no_refunds():
    w, h = 768, 1024
    img = Image.new("RGBA", (w, h), (210, 32, 36, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((22, 22, w - 22, h - 22), outline=(255, 248, 232, 255), width=18)
    draw.rounded_rectangle((70, 76, w - 70, 210), radius=24, fill=(255, 224, 52, 255), outline=(24, 16, 16, 255), width=8)
    draw_centered_lines(draw, ["WARNING"], w / 2, 144, fnt(FONT_LIB_BOLD, 88), (20, 14, 14, 255))
    draw_centered_lines(
        draw,
        ["NO", "REFUNDS", "NO", "BITING"],
        w / 2,
        596,
        fnt(FONT_LIB_BOLD, 124),
        (255, 252, 246, 255),
        line_gap=1.18,
        stroke_width=5,
        stroke_fill=(54, 10, 12, 255),
        shadow_offset=(0, 8),
        shadow_fill=(50, 8, 10, 190),
    )
    img.save(TEX_DIR / "poster_no_refunds.png")


def make_sign_taco_bout_it():
    w, h = 1280, 384
    img = Image.new("RGBA", (w, h), (242, 114, 26, 255))
    draw = ImageDraw.Draw(img)
    # Festive top & bottom trim
    draw.rectangle((0, 0, w, 34), fill=(46, 176, 86, 255))
    draw.rectangle((0, h - 34, w, h), fill=(214, 38, 42, 255))
    draw.rounded_rectangle((28, 52, w - 28, h - 52), radius=26, fill=(250, 134, 34, 255), outline=(255, 242, 190, 255), width=10)
    # Simple taco icon left
    draw.pieslice((72, 130, 222, 286), start=180, end=360, fill=(255, 212, 82, 255), outline=(72, 36, 12, 255), width=8)
    draw.arc((84, 150, 210, 260), start=195, end=345, fill=(68, 184, 66, 255), width=12)
    draw_centered_lines(
        draw,
        ["TACO BOUT IT"],
        w / 2 + 54,
        h / 2 + 2,
        fnt(FONT_LIB_BOLD, 124),
        (255, 250, 228, 255),
        stroke_width=6,
        stroke_fill=(92, 32, 8, 255),
        shadow_offset=(0, 8),
        shadow_fill=(84, 24, 6, 180),
    )
    img.save(TEX_DIR / "sign_taco_bout_it.png")


def make_sign_gym_closed():
    w, h = 1280, 384
    img = Image.new("RGBA", (w, h), (44, 54, 68, 255))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((22, 22, w - 22, h - 22), radius=20, fill=(54, 66, 82, 255), outline=(146, 166, 188, 255), width=10)
    draw_centered_lines(
        draw,
        ["GYM (CLOSED)"],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 136),
        (232, 238, 246, 255),
        stroke_width=5,
        stroke_fill=(18, 22, 28, 255),
        shadow_offset=(0, 7),
        shadow_fill=(12, 16, 22, 200),
    )
    # Red diagonal tape strip on corner
    draw.polygon([(w - 260, 0), (w - 110, 0), (w, 110), (w, 260)], fill=(212, 42, 46, 255))
    draw.line((w - 260, 0, w, 260), fill=(255, 232, 232, 255), width=5)
    img.save(TEX_DIR / "sign_gym_closed.png")


def make_sign_very_tall():
    w, h = 1280, 640
    img = Image.new("RGBA", (w, h), (250, 248, 242, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((18, 18, w - 18, h - 18), outline=(204, 26, 36, 255), width=28)
    draw.rectangle((56, 56, w - 56, h - 56), outline=(28, 28, 34, 255), width=8)
    # Red top ribbon
    draw.rectangle((56, 56, w - 56, 138), fill=(204, 26, 36, 255))
    draw_centered_lines(draw, ["WARNING: HIGH ALTITUDE"], w / 2, 96, fnt(FONT_LIB_BOLD, 50), (255, 252, 245, 255))
    draw_centered_lines(
        draw,
        ["VERY TALL", "BUILDING"],
        w / 2,
        388,
        fnt(FONT_LIB_BOLD, 168),
        (204, 26, 36, 255),
        line_gap=1.08,
        stroke_width=4,
        stroke_fill=(24, 18, 20, 255),
        shadow_offset=(0, 8),
        shadow_fill=(120, 14, 18, 120),
    )
    img.save(TEX_DIR / "sign_very_tall.png")


def make_sign_bus_9nowhere():
    w, h = 1024, 256
    img = Image.new("RGBA", (w, h), (16, 18, 22, 255))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((12, 12, w - 12, h - 12), radius=18, fill=(10, 12, 14, 255), outline=(62, 68, 76, 255), width=8)
    # Subtle LED dot-grid glow layer
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    draw_centered_lines(
        gd,
        ["9 NOWHERE"],
        w / 2,
        h / 2 + 2,
        fnt(FONT_MONO_BOLD, 136),
        (255, 178, 32, 255),
    )
    glow_blur = glow.filter(ImageFilter.GaussianBlur(10))
    img = Image.alpha_composite(img, glow_blur)
    img = Image.alpha_composite(img, glow)
    # Scan dot overlay
    d2 = ImageDraw.Draw(img)
    for y in range(28, h - 24, 12):
        d2.line((24, y, w - 24, y), fill=(0, 0, 0, 75), width=2)
    img.save(TEX_DIR / "sign_bus_9nowhere.png")


def make_poster_live_laugh():
    w, h = 768, 1024
    img = Image.new("RGBA", (w, h), (104, 58, 26, 255))  # rich wood frame
    draw = ImageDraw.Draw(img)
    draw.rectangle((42, 42, w - 42, h - 42), fill=(255, 248, 232, 255), outline=(56, 30, 14, 255), width=18)
    draw.rectangle((76, 76, w - 76, h - 76), outline=(182, 138, 86, 255), width=9)
    # Cute little leaf/crumb sprigs
    for cy in (185, h - 185):
        draw.ellipse((w / 2 - 22, cy - 10, w / 2 + 22, cy + 10), fill=(176, 114, 42, 255))
        draw.ellipse((w / 2 - 76, cy - 6, w / 2 - 44, cy + 6), fill=(112, 152, 74, 255))
        draw.ellipse((w / 2 + 44, cy - 6, w / 2 + 76, cy + 6), fill=(112, 152, 74, 255))
    draw_centered_lines(
        draw,
        ["LIVE", "LAUGH", "CRUMB"],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 138),
        (38, 20, 9, 255),
        line_gap=1.22,
        stroke_width=2,
        stroke_fill=(38, 20, 9, 255),
    )
    img.save(TEX_DIR / "poster_live_laugh.png")


def make_mat_wipe_paws():
    w, h = 1024, 512
    img = Image.new("RGBA", (w, h), (64, 132, 72, 255))
    rng = random.Random(42)
    draw = ImageDraw.Draw(img)
    # Subtle coir fiber specks
    for _ in range(3200):
        x = rng.randint(0, w - 1)
        y = rng.randint(0, h - 1)
        c = rng.randint(48, 92)
        draw.point((x, y), fill=(c, c + 56, c + 6, 120))
    draw.rounded_rectangle((28, 28, w - 28, h - 28), radius=24, outline=(228, 214, 168, 255), width=16)
    draw_centered_lines(
        draw,
        ["WIPE PAWS"],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 108),
        (246, 236, 200, 255),
        stroke_width=4,
        stroke_fill=(32, 68, 36, 255),
    )
    # Two cute paw prints
    for px in (106, w - 106):
        py = h // 2 + 12
        draw.ellipse((px - 24, py - 12, px + 24, py + 32), fill=(246, 236, 200, 255))
        for ox, oy in [(-24, -22), (-8, -36), (10, -36), (24, -22)]:
            draw.ellipse((px + ox - 8, py + oy - 10, px + ox + 8, py + oy + 10), fill=(246, 236, 200, 255))
    img.save(TEX_DIR / "mat_wipe_paws.png")


def make_mug_no1_dad():
    w, h = 1024, 512
    img = Image.new("RGBA", (w, h), (250, 249, 244, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, w, 34), fill=(52, 112, 198, 255))
    draw.rectangle((0, h - 34, w, h), fill=(52, 112, 198, 255))
    # Star accent above text
    draw_centered_lines(
        draw,
        ["NO. 1 DAD"],
        w / 2,
        h / 2 + 8,
        fnt(FONT_LIB_BOLD, 152),
        (30, 68, 138, 255),
        stroke_width=3,
        stroke_fill=(255, 255, 255, 255),
    )
    # Gold ribbon line underneath
    draw.rectangle((180, h - 115, w - 180, h - 95), fill=(238, 184, 42, 255))
    img.save(TEX_DIR / "mug_no1_dad.png")


def make_screen_bob_editor():
    """Vertical editor monitor mimicking panel 10 of ref_style_board.jpg."""
    w, h = 768, 1365
    img = Image.new("RGBA", (w, h), (18, 20, 28, 255))
    draw = ImageDraw.Draw(img)

    # Top title bar
    draw.rectangle((0, 0, w, 72), fill=(30, 34, 46, 255))
    for i, col in enumerate([(255, 84, 84), (255, 198, 56), (72, 212, 102)]):
        draw.ellipse((24 + i * 32, 24, 44 + i * 32, 44), fill=col)
    draw.text((138, 19), "geeked_FINAL_v27.pipe", font=fnt(FONT_MONO_BOLD, 30), fill=(224, 236, 255, 255))
    draw.rounded_rectangle((w - 146, 16, w - 20, 56), radius=10, fill=(214, 52, 62, 255))
    draw_centered_lines(draw, ["RENDER"], w - 83, 36, fnt(FONT_LIB_BOLD, 24), (255, 255, 255, 255))

    # Stylized 3D Viewport preview of hero + dentist flying past grid skyscraper (strictly clipped!)
    vx0, vy0, vx1, vy1 = 84, 100, w - 84, 920
    vw, vh = vx1 - vx0, vy1 - vy0
    vp = Image.new("RGBA", (vw, vh), (104, 178, 238, 255))
    vd = ImageDraw.Draw(vp)
    # Sky gradient bands
    for yy in range(vh):
        t = yy / max(1, vh - 1)
        col = (int(90 + 96 * t), int(164 + 62 * t), int(236 + 14 * t), 255)
        vd.line((0, yy, vw, yy), fill=col)
    # Diagonal grid skyscraper (local viewport coords)
    bldg = [(0, 500), (vw, 340), (vw, vh), (0, vh)]
    vd.polygon(bldg, fill=(196, 152, 112, 255))
    for k in range(1, 9):
        rx = k * vw / 9
        ry_top = 500 - (rx / vw) * 160
        vd.line((rx, ry_top, rx - 40, vh), fill=(92, 118, 146, 255), width=5)
    for k in range(1, 7):
        yy = 440 + k * 64
        vd.line((0, yy + 36, vw, yy - 62), fill=(86, 154, 212, 255), width=16)

    # Tiny flying Hero (teal hoodie + grey lead vest + red/white bib cape)
    hx, hy = 310 - vx0, 470 - vy0
    vd.polygon([(hx - 14, hy - 10), (hx - 116, hy + 48), (hx - 98, hy + 84), (hx - 4, hy + 18)], fill=(218, 42, 48, 255))
    vd.line((hx - 20, hy + 4, hx - 104, hy + 66), fill=(255, 255, 255, 255), width=10)
    vd.rounded_rectangle((hx - 28, hy - 18, hx + 46, hy + 26), radius=14, fill=(42, 168, 136, 255))
    vd.rounded_rectangle((hx - 6, hy - 22, hx + 34, hy + 28), radius=10, fill=(116, 130, 146, 255))  # lead vest
    vd.ellipse((hx + 34, hy - 44, hx + 104, hy + 24), fill=(138, 86, 54, 255))  # head
    vd.rounded_rectangle((hx + 64, hy - 24, hx + 106, hy - 6), radius=5, fill=(22, 24, 30, 255))  # shades

    # Tiny flying Dr. Rinse (white coat + glasses)
    dx, dy = 490 - vx0, 340 - vy0
    vd.rounded_rectangle((dx - 46, dy - 16, dx + 22, dy + 22), radius=12, fill=(246, 248, 252, 255))
    vd.ellipse((dx + 16, dy - 42, dx + 78, dy + 18), fill=(242, 206, 178, 255))
    vd.pieslice((dx + 14, dy - 46, dx + 80, dy + 2), start=180, end=360, fill=(44, 36, 34, 255))
    vd.ellipse((dx + 34, dy - 22, dx + 56, dy - 2), outline=(22, 22, 26, 255), width=4)
    vd.ellipse((dx + 54, dy - 22, dx + 76, dy - 2), outline=(22, 22, 26, 255), width=4)

    # Startled pigeon left
    px, py = 180 - vx0, 315 - vy0
    vd.ellipse((px - 34, py - 18, px + 34, py + 24), fill=(182, 192, 204, 255))
    vd.ellipse((px + 18, py - 34, px + 54, py + 2), fill=(162, 176, 192, 255))
    vd.ellipse((px + 34, py - 24, px + 46, py - 12), fill=(255, 255, 255, 255))
    vd.ellipse((px + 38, py - 21, px + 44, py - 15), fill=(18, 18, 22, 255))

    # Paste clipped via rounded-rect mask, then crisp outer border
    vp_mask = Image.new("L", (vw, vh), 0)
    ImageDraw.Draw(vp_mask).rounded_rectangle((0, 0, vw - 1, vh - 1), radius=16, fill=255)
    img.paste(vp, (vx0, vy0), vp_mask)
    draw.rounded_rectangle((vx0, vy0, vx1, vy1), radius=16, outline=(74, 86, 112, 255), width=6)

    # Timeline panel bottom
    tx0, ty0, tx1, ty1 = 36, 956, w - 36, h - 38
    draw.rounded_rectangle((tx0, ty0, tx1, ty1), radius=16, fill=(24, 28, 38, 255), outline=(66, 76, 98, 255), width=4)
    draw.text((tx0 + 22, ty0 + 16), "TIMELINE  24fps  f0948 / f1800", font=fnt(FONT_MONO_BOLD, 24), fill=(166, 182, 212, 255))

    tracks = [
        ("CAM", [(0.0, 0.32, (238, 114, 48)), (0.33, 0.68, (242, 176, 42)), (0.69, 1.0, (226, 68, 72))]),
        ("BOB", [(0.0, 0.24, (52, 186, 224)), (0.25, 0.56, (68, 134, 242)), (0.57, 1.0, (132, 96, 242))]),
        ("ACT", [(0.0, 0.40, (66, 206, 128)), (0.41, 0.74, (44, 178, 152)), (0.75, 1.0, (98, 222, 108))]),
        ("SFX", [(0.04, 0.22, (244, 92, 168)), (0.30, 0.46, (244, 92, 168)), (0.54, 0.88, (244, 92, 168))]),
        ("VO ", [(0.02, 0.48, (246, 216, 64)), (0.51, 0.96, (246, 216, 64))]),
    ]
    bar_x0, bar_x1 = tx0 + 96, tx1 - 24
    bar_w = bar_x1 - bar_x0
    for idx, (label, segs) in enumerate(tracks):
        ry = ty0 + 68 + idx * 60
        draw.text((tx0 + 22, ry + 10), label, font=fnt(FONT_MONO_BOLD, 24), fill=(210, 220, 236, 255))
        draw.rounded_rectangle((bar_x0, ry, bar_x1, ry + 44), radius=8, fill=(38, 44, 58, 255))
        for s0, s1, col in segs:
            draw.rounded_rectangle((bar_x0 + s0 * bar_w, ry + 4, bar_x0 + s1 * bar_w, ry + 40), radius=6, fill=col)

    # Playhead line
    px_head = int(bar_x0 + 0.53 * bar_w)
    draw.line((px_head, ty0 + 54, px_head, ty1 - 14), fill=(255, 68, 68, 255), width=5)
    draw.polygon([(px_head - 12, ty0 + 48), (px_head + 12, ty0 + 48), (px_head, ty0 + 66)], fill=(255, 68, 68, 255))
    img.save(TEX_DIR / "screen_bob_editor.png")


def make_poster_sleep_render():
    w, h = 768, 1024
    img = Image.new("RGBA", (w, h), (255, 222, 54, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((22, 22, w - 22, h - 22), outline=(22, 22, 26, 255), width=20)
    draw_centered_lines(
        draw,
        ["SLEEP IS", "FOR AFTER", "THE", "RENDER"],
        w / 2,
        h / 2 - 12,
        fnt(FONT_LIB_BOLD, 114),
        (22, 22, 26, 255),
        line_gap=1.22,
    )
    # Little loading bar bottom
    draw.rounded_rectangle((96, h - 148, w - 96, h - 98), radius=12, fill=(22, 22, 26, 255))
    draw.rounded_rectangle((106, h - 138, 106 + int((w - 212) * 0.94), h - 108), radius=8, fill=(236, 58, 52, 255))
    img.save(TEX_DIR / "poster_sleep_render.png")


def make_poster_dnd_3pct():
    w, h = 768, 1024
    img = Image.new("RGBA", (w, h), (210, 34, 42, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((22, 22, w - 22, h - 22), outline=(255, 248, 240, 255), width=18)
    draw_centered_lines(
        draw,
        ["DO NOT", "DISTURB"],
        w / 2,
        290,
        fnt(FONT_LIB_BOLD, 128),
        (255, 250, 242, 255),
        line_gap=1.18,
    )
    draw.rounded_rectangle((110, 500, w - 110, 860), radius=32, fill=(28, 16, 18, 255), outline=(255, 224, 62, 255), width=12)
    draw_centered_lines(
        draw,
        ["3%"],
        w / 2,
        680,
        fnt(FONT_LIB_BOLD, 210),
        (255, 224, 62, 255),
    )
    img.save(TEX_DIR / "poster_dnd_3pct.png")


def make_sign_bounce_mike():
    w, h = 1536, 512
    img = Image.new("RGBA", (w, h), (24, 118, 206, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, w, 46), fill=(255, 218, 52, 255))
    draw.rectangle((0, h - 46, w, h), fill=(255, 218, 52, 255))
    draw.rounded_rectangle((28, 66, w - 28, h - 66), radius=28, fill=(18, 96, 178, 255), outline=(255, 255, 255, 255), width=10)
    draw_centered_lines(
        draw,
        ["BOUNCE MIKE"],
        w / 2,
        204,
        fnt(FONT_LIB_BOLD, 148),
        (255, 232, 66, 255),
        stroke_width=6,
        stroke_fill=(10, 34, 68, 255),
        shadow_offset=(0, 8),
        shadow_fill=(8, 26, 52, 190),
    )
    draw_centered_lines(
        draw,
        ["— WE CATCH FEELINGS —"],
        w / 2,
        356,
        fnt(FONT_LIB_BOLD, 70),
        (255, 255, 255, 255),
        stroke_width=3,
        stroke_fill=(12, 36, 72, 255),
    )
    img.save(TEX_DIR / "sign_bounce_mike.png")


def make_sign_space_motto():
    w, h = 1536, 384
    img = Image.new("RGBA", (w, h), (16, 8, 28, 255))
    # Pink/magenta neon outer glow
    glow_big = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gb = ImageDraw.Draw(glow_big)
    draw_centered_lines(
        gb,
        ["MY ENAMEL. MY RULES."],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 108),
        (255, 42, 168, 255),
        stroke_width=8,
        stroke_fill=(255, 42, 168, 255),
    )
    glow_big = glow_big.filter(ImageFilter.GaussianBlur(24))

    glow_mid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gm = ImageDraw.Draw(glow_mid)
    draw_centered_lines(
        gm,
        ["MY ENAMEL. MY RULES."],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 108),
        (255, 118, 214, 255),
        stroke_width=3,
        stroke_fill=(255, 86, 196, 255),
    )
    glow_mid = glow_mid.filter(ImageFilter.GaussianBlur(7))

    core = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gc = ImageDraw.Draw(core)
    draw_centered_lines(
        gc,
        ["MY ENAMEL. MY RULES."],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 108),
        (255, 242, 252, 255),
    )
    img = Image.alpha_composite(img, glow_big)
    img = Image.alpha_composite(img, glow_mid)
    img = Image.alpha_composite(img, core)
    # Neon tube border bar bottom
    d2 = ImageDraw.Draw(img)
    d2.rounded_rectangle((110, h - 52, w - 110, h - 38), radius=7, fill=(255, 120, 218, 255))
    img.save(TEX_DIR / "sign_space_motto.png")


def make_sign_exit_space():
    w, h = 1024, 512
    img = Image.new("RGBA", (w, h), (28, 12, 16, 255))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((18, 18, w - 18, h - 18), radius=28, fill=(58, 10, 14, 255), outline=(255, 62, 62, 255), width=14)
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    draw_centered_lines(
        gd,
        ["EXIT", "(TO SPACE)"],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 136),
        (255, 62, 62, 255),
        line_gap=1.1,
    )
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(14)))
    core = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gc = ImageDraw.Draw(core)
    draw_centered_lines(
        gc,
        ["EXIT", "(TO SPACE)"],
        w / 2,
        h / 2,
        fnt(FONT_LIB_BOLD, 136),
        (255, 224, 224, 255),
        line_gap=1.1,
    )
    img = Image.alpha_composite(img, core)
    img.save(TEX_DIR / "sign_exit_space.png")


def make_photo_no_cavities():
    w, h = 1024, 1024
    # Gold frame background
    img = Image.new("RGBA", (w, h), (218, 174, 58, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((18, 18, w - 18, h - 18), outline=(146, 106, 22, 255), width=22)
    draw.rectangle((56, 56, w - 56, h - 56), fill=(252, 246, 232, 255), outline=(122, 86, 18, 255), width=10)

    # Polaroid photo interior
    px0, py0, px1, py1 = 96, 96, w - 96, 760
    draw.rectangle((px0, py0, px1, py1), fill=(154, 214, 236, 255), outline=(196, 186, 166, 255), width=6)
    # Soft studio burst behind chibi pair
    cx, cy = (px0 + px1) // 2, (py0 + py1) // 2 + 40
    draw.ellipse((cx - 260, cy - 260, cx + 260, cy + 260), fill=(192, 232, 246, 255))

    # Cute chibi silhouette 1 (older dentist, left)
    d_x, d_y = 370, 470
    draw.rounded_rectangle((d_x - 102, d_y + 10, d_x + 102, py1), radius=72, fill=(242, 244, 248, 255), outline=(62, 66, 76, 255), width=8)
    draw.ellipse((d_x - 108, d_y - 196, d_x + 108, d_y + 24), fill=(238, 200, 172, 255), outline=(62, 66, 76, 255), width=8)
    draw.pieslice((d_x - 110, d_y - 204, d_x + 110, d_y - 40), start=180, end=360, fill=(224, 224, 228, 255))
    draw.ellipse((d_x - 56, d_y - 110, d_x - 18, d_y - 72), fill=(28, 28, 32, 255))
    draw.ellipse((d_x + 18, d_y - 110, d_x + 56, d_y - 72), fill=(28, 28, 32, 255))
    draw.arc((d_x - 44, d_y - 68, d_x + 44, d_y - 10), start=15, end=165, fill=(48, 32, 28, 255), width=10)

    # Cute chibi silhouette 2 (young Hero, right)
    h_x, h_y = 650, 540
    draw.rounded_rectangle((h_x - 86, h_y + 10, h_x + 86, py1), radius=62, fill=(46, 178, 134, 255), outline=(28, 68, 52, 255), width=8)
    draw.ellipse((h_x - 92, h_y - 166, h_x + 92, h_y + 18), fill=(138, 86, 54, 255), outline=(58, 34, 20, 255), width=8)
    draw.pieslice((h_x - 96, h_y - 178, h_x + 96, h_y - 32), start=180, end=360, fill=(32, 24, 22, 255))
    draw.ellipse((h_x - 48, h_y - 92, h_x - 16, h_y - 60), fill=(22, 18, 18, 255))
    draw.ellipse((h_x + 16, h_y - 92, h_x + 48, h_y - 60), fill=(22, 18, 18, 255))
    # Big proud smile with shiny tooth
    draw.pieslice((h_x - 36, h_y - 54, h_x + 36, h_y - 8), start=0, end=180, fill=(255, 255, 255, 255), outline=(38, 22, 18, 255), width=5)

    # Gold star sticker corner
    draw.ellipse((px1 - 150, py0 + 24, px1 - 24, py0 + 150), fill=(255, 212, 42, 255), outline=(182, 118, 12, 255), width=8)
    draw_centered_lines(draw, ["A+"], px1 - 87, py0 + 86, fnt(FONT_LIB_BOLD, 66), (132, 42, 10, 255))

    draw_centered_lines(
        draw,
        ["NO CAVITIES 2014"],
        w / 2,
        856,
        fnt(FONT_LIB_BOLD, 78),
        (78, 48, 14, 255),
    )
    img.save(TEX_DIR / "photo_no_cavities.png")


def make_mirror_no_refunds():
    """Glossy red circular mirror back matching panel 17 of ref_style_board.jpg."""
    w, h = 1024, 1024
    img = Image.new("RGBA", (w, h), (192, 26, 28, 255))
    draw = ImageDraw.Draw(img)
    # Outer metallic rim
    draw.ellipse((14, 14, w - 14, h - 14), fill=(228, 186, 98, 255))
    draw.ellipse((54, 54, w - 54, h - 54), fill=(204, 30, 32, 255))
    # Subtle glossy radial sheen top-left
    sheen = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sheen)
    sd.ellipse((120, 96, 620, 420), fill=(255, 160, 150, 96))
    sheen = sheen.filter(ImageFilter.GaussianBlur(42))
    img = Image.alpha_composite(img, sheen)
    draw = ImageDraw.Draw(img)
    draw_centered_lines(
        draw,
        ["NO", "REFUNDS"],
        w / 2,
        h / 2 + 6,
        fnt(FONT_LIB_BOLD, 162),
        (255, 252, 248, 255),
        line_gap=1.18,
        stroke_width=4,
        stroke_fill=(96, 12, 14, 255),
        shadow_offset=(0, 10),
        shadow_fill=(110, 14, 16, 160),
    )
    img.save(TEX_DIR / "mirror_no_refunds.png")


def make_cash_480():
    w, h = 1024, 480
    img = Image.new("RGBA", (w, h), (196, 228, 178, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle((14, 14, w - 14, h - 14), fill=(116, 178, 104, 255))
    draw.rectangle((42, 42, w - 42, h - 42), fill=(214, 238, 198, 255), outline=(44, 96, 48, 255), width=12)
    draw.ellipse((w / 2 - 196, 62, w / 2 + 196, h - 62), fill=(182, 220, 166, 255), outline=(44, 96, 48, 255), width=10)
    # Corner values
    cf = fnt(FONT_LIB_BOLD, 66)
    for x, y in [(112, 92), (w - 112, 92), (112, h - 92), (w - 112, h - 92)]:
        draw_centered_lines(draw, ["480"], x, y, cf, (32, 78, 38, 255))
    draw_centered_lines(
        draw,
        ["$480"],
        w / 2,
        h / 2 - 14,
        fnt(FONT_LIB_BOLD, 158),
        (28, 72, 34, 255),
        stroke_width=4,
        stroke_fill=(232, 248, 220, 255),
    )
    draw_centered_lines(
        draw,
        ["DENTAL REPUBLIC"],
        w / 2,
        h / 2 + 88,
        fnt(FONT_LIB_BOLD, 28),
        (36, 82, 42, 255),
    )
    img.save(TEX_DIR / "cash_480.png")


def make_earth_map():
    """Vibrant stylized cartoon Earth equirectangular map."""
    w, h = 1024, 512
    img = Image.new("RGBA", (w, h), (42, 134, 234, 255))
    draw = ImageDraw.Draw(img)
    # Gentle ocean latitude shading
    for y in range(h):
        lat = abs((y / h) - 0.5) * 2.0
        r = int(34 + 34 * (1 - lat))
        g = int(124 + 54 * (1 - lat))
        b = int(226 + 18 * (1 - lat))
        draw.line((0, y, w, y), fill=(r, g, b, 255))

    # Stylized rounded cartoon continents (North/South America, Europe/Africa, Asia, Australia)
    blobs = [
        # Americas
        (180, 120, 320, 260),
        (140, 160, 250, 280),
        (240, 250, 340, 330),
        (265, 290, 395, 455),
        # Europe / Africa
        (460, 96, 600, 200),
        (465, 190, 620, 390),
        (515, 290, 595, 430),
        # Asia
        (590, 92, 870, 280),
        (690, 190, 860, 300),
        # Australia
        (780, 328, 900, 412),
    ]
    for box in blobs:
        draw.ellipse(box, fill=(84, 192, 74, 255))
    # Lush inner continent highlights
    for box in blobs:
        x0, y0, x1, y1 = box
        draw.ellipse((x0 + 18, y0 + 18, x1 - 18, y1 - 24), fill=(116, 214, 92, 255))

    # Soft polar ice caps
    draw.rectangle((0, 0, w, 34), fill=(240, 248, 255, 255))
    draw.rectangle((0, h - 34, w, h), fill=(240, 248, 255, 255))

    # Fluffy white cloud wisps
    rng = random.Random(7)
    clouds = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cd = ImageDraw.Draw(clouds)
    for _ in range(28):
        cx = rng.randint(0, w)
        cy = rng.randint(48, h - 48)
        rw = rng.randint(46, 120)
        rh = rng.randint(14, 30)
        cd.ellipse((cx - rw, cy - rh, cx + rw, cy + rh), fill=(255, 255, 255, 165))
    clouds = clouds.filter(ImageFilter.GaussianBlur(5))
    img = Image.alpha_composite(img, clouds)
    img.save(TEX_DIR / "earth_map.png")


def make_switch_clean_unclean():
    w, h = 512, 1024
    img = Image.new("RGBA", (w, h), (52, 56, 68, 255))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((22, 22, w - 22, h - 22), radius=34, fill=(68, 74, 88, 255), outline=(188, 198, 216, 255), width=14)
    # Top GREEN "CLEAN" zone
    draw.rounded_rectangle((56, 66, w - 56, 240), radius=24, fill=(42, 194, 98, 255), outline=(224, 255, 234, 255), width=8)
    draw_centered_lines(draw, ["CLEAN"], w / 2, 152, fnt(FONT_LIB_BOLD, 96), (255, 255, 255, 255), stroke_width=4, stroke_fill=(16, 76, 36, 255))
    # Center switch slot track
    draw.rounded_rectangle((176, 290, w - 176, h - 290), radius=32, fill=(24, 26, 32, 255), outline=(136, 146, 166, 255), width=8)
    # Divider tick marks
    draw.line((100, h // 2, 158, h // 2), fill=(224, 228, 236, 255), width=8)
    draw.line((w - 158, h // 2, w - 100, h // 2), fill=(224, 228, 236, 255), width=8)
    # Bottom RED "UN-CLEAN" zone
    draw.rounded_rectangle((56, h - 240, w - 56, h - 66), radius=24, fill=(220, 38, 46, 255), outline=(255, 224, 226, 255), width=8)
    draw_centered_lines(draw, ["UN-CLEAN"], w / 2, h - 152, fnt(FONT_LIB_BOLD, 74), (255, 255, 255, 255), stroke_width=4, stroke_fill=(88, 12, 16, 255))
    img.save(TEX_DIR / "switch_clean_unclean.png")


def make_unit_sphere_uv(stacks: int = 24, slices: int = 48):
    """Write smooth UV-mapped unit sphere (radius=1.0, diameter=2.0, Z-up poles)."""
    lines = [
        "# Smooth UV-mapped unit sphere (radius=1.0, diameter=2.0, Z-up poles)",
        f"# stacks={stacks}, slices={slices}",
    ]
    verts = []
    uvs = []
    norms = []
    for i in range(stacks + 1):
        v = i / stacks  # 0 at south pole (-Z), 1 at north pole (+Z)
        phi = (v - 0.5) * math.pi  # -pi/2 .. +pi/2
        cp = math.cos(phi)
        sp = math.sin(phi)
        for j in range(slices + 1):
            u = j / slices  # 0 .. 1 around longitude
            theta = u * 2.0 * math.pi
            x = cp * math.cos(theta)
            y = cp * math.sin(theta)
            z = sp
            verts.append((x, y, z))
            norms.append((x, y, z))
            uvs.append((u, v))

    for x, y, z in verts:
        lines.append(f"v {x:.6f} {y:.6f} {z:.6f}")
    for u, v in uvs:
        lines.append(f"vt {u:.6f} {v:.6f}")
    for nx, ny, nz in norms:
        lines.append(f"vn {nx:.6f} {ny:.6f} {nz:.6f}")

    stride = slices + 1
    for i in range(stacks):
        for j in range(slices):
            a = i * stride + j + 1
            b = a + 1
            c = a + stride + 1
            d = a + stride
            lines.append(f"f {a}/{a}/{a} {b}/{b}/{b} {c}/{c}/{c}")
            lines.append(f"f {a}/{a}/{a} {c}/{c}/{c} {d}/{d}/{d}")

    (MESH_DIR / "unit_sphere_uv.obj").write_text("\n".join(lines) + "\n")


def main():
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    MESH_DIR.mkdir(parents=True, exist_ok=True)

    generators = [
        make_sign_bright_bite,
        make_poster_pain_scale,
        make_poster_no_refunds,
        make_sign_taco_bout_it,
        make_sign_gym_closed,
        make_sign_very_tall,
        make_sign_bus_9nowhere,
        make_poster_live_laugh,
        make_mat_wipe_paws,
        make_mug_no1_dad,
        make_screen_bob_editor,
        make_poster_sleep_render,
        make_poster_dnd_3pct,
        make_sign_bounce_mike,
        make_sign_space_motto,
        make_sign_exit_space,
        make_photo_no_cavities,
        make_mirror_no_refunds,
        make_cash_480,
        make_earth_map,
        make_switch_clean_unclean,
        make_unit_sphere_uv,
    ]
    for fn in generators:
        fn()
        print(f"OK {fn.__name__}")

    pngs = sorted(TEX_DIR.glob("*.png"))
    print(f"\nGenerated {len(pngs)} PNG textures in {TEX_DIR}")
    for p in pngs:
        with Image.open(p) as im:
            print(f"  {p.name:28s} {im.size[0]:4d}x{im.size[1]:<4d} {p.stat().st_size // 1024:4d} KB")


if __name__ == "__main__":
    main()
