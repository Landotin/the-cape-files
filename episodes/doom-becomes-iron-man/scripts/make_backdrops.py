#!/usr/bin/env python3
"""Generate crisp atmospheric backdrops & chalkboard texture for `episodes/doom-becomes-iron-man/`.

Outputs (under `episodes/doom-becomes-iron-man/assets/backdrops/`):
  - stark_skyline_dusk.png (1080x1920)
  - alley_rain_night.png (1080x1920)
  - brooklyn_sunset.png (1080x1920)
  - pegasus_hellfire_sky.png (1080x1920)
  - pub_chalkboard.png (1024x640)
"""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "backdrops"


def multi_stop_gradient(stops, height=H, width=W):
    """Build smooth RGB float32 gradient array (H, W, 3) from [(t, (r,g,b)), ...]."""
    ts = np.array([s[0] for s in stops], dtype=np.float32)
    cols = np.array([s[1] for s in stops], dtype=np.float32)
    y = np.linspace(0.0, 1.0, height, dtype=np.float32)
    row = np.empty((height, 3), dtype=np.float32)
    for c in range(3):
        row[:, c] = np.interp(y, ts, cols[:, c])
    return np.broadcast_to(row[:, None, :], (height, width, 3)).copy()


def fbm_noise(h, w, rng, octaves=(12, 24, 48, 96)):
    """Fast smooth tileable-like 2D fBM noise in [0, 1] using bicubic upsampling."""
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for freq in octaves:
        gh = max(2, int(freq * h / w))
        gw = max(2, int(freq))
        grid = rng.random((gh, gw), dtype=np.float32)
        up = Image.fromarray((grid * 255).astype(np.uint8), mode="L").resize(
            (w, h), resample=Image.Resampling.BICUBIC
        )
        acc += (np.asarray(up, dtype=np.float32) / 255.0) * amp
        total += amp
        amp *= 0.52
    out = acc / max(total, 1e-6)
    out = (out - out.min()) / max(out.max() - out.min(), 1e-6)
    return out


def dither_and_save(arr, path, rng):
    """Add tiny +-0.6 LSB anti-banding dither and write crisp PNG."""
    noise = (rng.random(arr.shape, dtype=np.float32) - 0.5) * 1.2
    img = Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8), mode="RGB")
    img.save(path, format="PNG", optimize=True)
    print(f"Wrote {path} ({img.size[0]}x{img.size[1]})")


def draw_building_windows(draw, x0, y0, x1, y1, rng, density=0.35, palette=None, win_w=8, win_h=12, gx=18, gy=24, pad_x=10, pad_y=18):
    if palette is None:
        palette = [(255, 224, 152, 220), (255, 198, 108, 195), (206, 236, 255, 165)]
    for yy in range(int(y0 + pad_y), int(y1 - pad_y), gy):
        # Occasional lit office strip floor
        strip = rng.random() < 0.08
        for xx in range(int(x0 + pad_x), int(x1 - pad_x - win_w), gx):
            if strip or rng.random() < density:
                col = palette[int(rng.integers(0, len(palette)))]
                draw.rectangle([xx, yy, xx + win_w, yy + win_h], fill=col)


# ---------------------------------------------------------------------------
# 1. stark_skyline_dusk.png
# ---------------------------------------------------------------------------
def make_stark_skyline_dusk():
    rng = np.random.default_rng(101)
    bg = multi_stop_gradient([
        (0.00, (10, 14, 34)),
        (0.28, (20, 30, 68)),
        (0.55, (42, 48, 104)),
        (0.72, (98, 66, 128)),
        (0.84, (194, 106, 118)),
        (0.93, (238, 152, 108)),
        (1.00, (92, 62, 78)),
    ])

    # Subtle high-altitude twilight stars
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    for _ in range(120):
        sx = int(rng.integers(12, W - 12))
        sy = int(rng.integers(16, int(H * 0.48)))
        sr = float(rng.uniform(0.8, 2.2))
        bright = float(rng.uniform(150, 245)) * (1.0 - sy / (H * 0.56))
        y0, y1 = max(0, sy - 3), min(H, sy + 4)
        x0, x1 = max(0, sx - 3), min(W, sx + 4)
        gy, gx = np.ogrid[y0:y1, x0:x1]
        d = np.sqrt((gx - sx) ** 2 + (gy - sy) ** 2)
        m = np.clip(1.0 - d / (sr + 1.2), 0.0, 1.0) ** 1.6
        for c, wgt in enumerate((0.92, 0.95, 1.0)):
            bg[y0:y1, x0:x1, c] = np.clip(bg[y0:y1, x0:x1, c] + m * bright * wgt, 0, 255)

    # Wispy twilight cloud bands lit coral on underside
    clouds = fbm_noise(H, W, rng, octaves=(5, 10, 22, 44))
    band_mask = np.exp(-((yy - 0.56) / 0.22) ** 2)
    c_alpha = np.clip((clouds - 0.50) * 2.2, 0.0, 1.0) * band_mask * 0.36
    cloud_col = np.array([[[218, 128, 146]]], dtype=np.float32) * (0.65 + 0.35 * yy[..., None])
    bg = bg * (1.0 - c_alpha[..., None]) + cloud_col * c_alpha[..., None]

    # Soft horizon dusk sun bloom center-right
    gx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    glow = np.exp(-(((gx - 0.54) / 0.42) ** 2 + ((yy - 0.78) / 0.14) ** 2))
    bg += glow[..., None] * np.array([[[72, 42, 32]]], dtype=np.float32)

    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Tier 1: far misty indigo silhouettes
    far = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(far)
    far_x = -20
    while far_x < W + 40:
        bw = int(rng.integers(72, 132))
        bh = int(rng.integers(520, 960))
        top = H - bh
        fd.rectangle([far_x, top, far_x + bw, H], fill=(32, 38, 76, 215))
        if rng.random() < 0.45:
            # Stepped art-deco setback spire
            sw = int(bw * 0.58)
            sx0 = far_x + (bw - sw) // 2
            fd.rectangle([sx0, top - 64, sx0 + sw, top], fill=(32, 38, 76, 215))
            if rng.random() < 0.65:
                mx = far_x + bw // 2
                fd.rectangle([mx - 3, top - 165, mx + 3, top - 64], fill=(42, 46, 86, 215))
        far_x += int(bw * rng.uniform(0.68, 0.92))
    img = Image.alpha_composite(img, far.filter(ImageFilter.GaussianBlur(1.4)))

    # Tier 2: mid-ground Manhattan towers with warm glowing windows
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(mid)
    mid_specs = [
        (-10, 145, 760, "flat"),
        (115, 118, 920, "deco"),
        (210, 160, 810, "flat"),
        (355, 128, 1080, "spire"),  # Empire-like iconic tower left-center
        (465, 152, 740, "flat"),
        (595, 142, 990, "slant"),   # Sleek modern Stark-esque angled tower
        (722, 124, 860, "deco"),
        (830, 158, 780, "flat"),
        (962, 140, 910, "spire"),
    ]
    for bx, bw, bh, kind in mid_specs:
        top = H - bh
        col = (19, 26, 52, 248)
        if kind == "slant":
            md.polygon([(bx, H), (bx, top), (bx + bw, top + 68), (bx + bw, H)], fill=col)
            # Subtle glowing cyan penthouse glass edge on Stark tower!
            md.line([(bx + 4, top + 6), (bx + bw - 4, top + 72)], fill=(120, 238, 255, 180), width=4)
            draw_building_windows(
                md, bx, top + 82, bx + bw, H - 140, rng, density=0.42,
                palette=[(255, 224, 152, 225), (146, 238, 255, 215), (255, 198, 112, 190)],
                win_w=10, win_h=10, gx=20, gy=22,
            )
        else:
            md.rectangle([bx, top, bx + bw, H], fill=col)
            if kind == "deco":
                md.rectangle([bx + 18, top - 48, bx + bw - 18, top], fill=col)
                md.rectangle([bx + 36, top - 82, bx + bw - 36, top - 48], fill=col)
            elif kind == "spire":
                md.rectangle([bx + 22, top - 56, bx + bw - 22, top], fill=col)
                md.rectangle([bx + 40, top - 110, bx + bw - 40, top - 56], fill=col)
                mx = bx + bw // 2
                md.polygon([(mx - 12, top - 110), (mx, top - 235), (mx + 12, top - 110)], fill=col)
                md.ellipse([mx - 5, top - 240, mx + 5, top - 230], fill=(255, 76, 82, 255))
            draw_building_windows(md, bx, top, bx + bw, H - 120, rng, density=0.34, win_w=8, win_h=12, gx=18, gy=24)

    img = Image.alpha_composite(img, mid)

    # Tier 3: foreground edge skyscrapers + warm lit street-level haze
    fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fgd = ImageDraw.Draw(fg)
    for bx, bw, bh in [(-24, 165, 640), (138, 130, 490), (812, 146, 540), (945, 170, 690)]:
        top = H - bh
        fgd.rectangle([bx, top, bx + bw, H], fill=(11, 15, 32, 255))
        draw_building_windows(
            fgd, bx, top, bx + bw, H - 60, rng, density=0.40,
            palette=[(255, 226, 154, 240), (255, 192, 102, 210), (210, 240, 255, 170)],
            win_w=10, win_h=14, gx=22, gy=28,
        )
    # Soft rim-haze strip along lower street canyon
    haze = np.zeros((H, W, 4), dtype=np.float32)
    haze_band = np.clip((yy - 0.72) / 0.28, 0.0, 1.0) ** 2.0
    haze[..., 0] = 28
    haze[..., 1] = 24
    haze[..., 2] = 56
    haze[..., 3] = haze_band * 110
    img = Image.alpha_composite(img, fg)
    img = Image.alpha_composite(img, Image.fromarray(haze.astype(np.uint8), mode="RGBA"))

    dither_and_save(np.asarray(img.convert("RGB"), dtype=np.float32), OUT_DIR / "stark_skyline_dusk.png", rng)


# ---------------------------------------------------------------------------
# 2. alley_rain_night.png
# ---------------------------------------------------------------------------
def make_alley_rain_night():
    rng = np.random.default_rng(202)
    bg = multi_stop_gradient([
        (0.00, (5, 9, 20)),
        (0.32, (12, 22, 42)),
        (0.60, (24, 38, 62)),
        (0.78, (34, 46, 66)),
        (0.88, (18, 25, 38)),
        (1.00, (7, 10, 18)),
    ])

    # Heavy midnight storm clouds
    clouds = fbm_noise(H, W, rng, octaves=(6, 12, 26, 52))
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    gx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    cloud_zone = np.exp(-((yy - 0.34) / 0.32) ** 2)
    c_val = np.clip((clouds - 0.42) * 2.1, 0.0, 1.0) * cloud_zone
    bg = bg * (1.0 - c_val[..., None] * 0.48) + np.array([[[48, 66, 94]]], dtype=np.float32) * (c_val[..., None] * 0.48)

    # Subtle overcast moonlight glow piercing storm deck
    moon = np.exp(-(((gx - 0.72) / 0.22) ** 2 + ((yy - 0.24) / 0.14) ** 2))
    bg += moon[..., None] * np.array([[[62, 86, 124]]], dtype=np.float32)

    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Distant misty bridge tower & Manhattan dock skyline
    dist = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dist)
    # Suspension bridge silhouette faintly across harbor
    dd.line([(0, 1270), (260, 1210), (760, 1210), (W, 1270)], fill=(28, 42, 62, 165), width=6)
    dd.rectangle([235, 1010, 275, 1340], fill=(22, 34, 52, 180))
    dd.rectangle([740, 1010, 780, 1340], fill=(22, 34, 52, 180))
    for bx, bw, bh in [(0, 130, 560), (120, 110, 620), (290, 160, 510), (470, 145, 580), (620, 110, 530), (805, 145, 610), (940, 160, 555)]:
        dd.rectangle([bx, H - bh, bx + bw, H], fill=(16, 26, 42, 225))
    # Harbor dock crane trusses
    for cx in (180, 890):
        dd.line([(cx, 1380), (cx + 12, 1050)], fill=(22, 34, 50, 210), width=7)
        dd.line([(cx + 38, 1380), (cx + 26, 1050)], fill=(22, 34, 50, 210), width=7)
        dd.line([(cx - 55, 1090), (cx + 145, 1030)], fill=(22, 34, 50, 220), width=8)
    img = Image.alpha_composite(img, dist.filter(ImageFilter.GaussianBlur(1.5)))

    # Closer gritty warehouse brick silhouettes & shipping containers
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(mid)
    for bx, bw, bh in [(-20, 260, 540), (230, 220, 410), (435, 250, 385), (675, 210, 445), (865, 240, 560)]:
        top = H - bh
        md.rectangle([bx, top, bx + bw, H], fill=(10, 15, 25, 255))
        draw_building_windows(
            md, bx, top, bx + bw, H - 140, rng, density=0.16,
            palette=[(255, 184, 86, 200), (232, 146, 62, 165), (120, 178, 218, 130)],
            win_w=12, win_h=14, gx=36, gy=44, pad_x=18, pad_y=28,
        )
    # Dark wet harbor / alley horizon strip
    md.rectangle([0, H - 230, W, H], fill=(8, 11, 18, 255))
    img = Image.alpha_composite(img, mid)

    # Hazy warm amber streetlamp cones & buttery smooth radial glow (zero concentric rings!)
    lamps = np.zeros((H, W, 4), dtype=np.float32)
    ld_posts = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(ld_posts)
    yy_px = np.arange(H, dtype=np.float32)[:, None]
    xx_px = np.arange(W, dtype=np.float32)[None, :]
    lamp_positions = [(228, 1265, 215), (856, 1295, 200)]
    for lx, ly, cone_r in lamp_positions:
        ld.rectangle([lx - 6, ly, lx + 6, H], fill=(6, 9, 15, 255))
        arm_dx = 46 if lx < W // 2 else -46
        ld.line([(lx, ly + 8), (lx + arm_dx, ly - 10)], fill=(6, 9, 15, 255), width=8)
        ox = float(lx + arm_dx)
        oy = float(ly - 6)
        # Smooth volumetric cone fading smoothly downward & laterally
        dy_cone = np.maximum(0.0, yy_px - oy)
        below = (yy_px >= oy).astype(np.float32)
        half_w = 18.0 + dy_cone * (cone_r * 0.72 / max(1.0, H - oy))
        lat = np.clip(1.0 - (np.abs(xx_px - ox) / half_w) ** 1.7, 0.0, 1.0)
        vert = np.exp(-dy_cone / 520.0)
        cone_a = below * lat * vert * 0.24
        # Smooth continuous radial bloom around bulb
        r_d = np.sqrt((xx_px - ox) ** 2 + (yy_px - oy) ** 2)
        halo_a = np.exp(-(r_d / 165.0) ** 1.6) * 0.24 + np.exp(-(r_d / 64.0) ** 1.7) * 0.34 + np.exp(-(r_d / 18.0) ** 2.0) * 0.90
        a = np.clip(cone_a + halo_a, 0.0, 1.0)
        core_mix = np.exp(-(r_d / 28.0) ** 2.0)
        lamps[..., 0] = np.maximum(lamps[..., 0], a * (255.0 * (1.0 - core_mix) + 255.0 * core_mix))
        lamps[..., 1] = np.maximum(lamps[..., 1], a * (182.0 * (1.0 - core_mix) + 245.0 * core_mix))
        lamps[..., 2] = np.maximum(lamps[..., 2], a * (82.0 * (1.0 - core_mix) + 214.0 * core_mix))
        lamps[..., 3] = np.clip(lamps[..., 3] + a * 255.0, 0.0, 255.0)
    img = Image.alpha_composite(img, ld_posts)
    img = Image.alpha_composite(img, Image.fromarray(np.clip(lamps, 0, 255).astype(np.uint8), mode="RGBA"))

    # Subtle glowing horizontal wet-pavement amber reflections
    refl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rd = ImageDraw.Draw(refl)
    for lx, _ in [(274, 1260), (810, 1290)]:
        for i in range(18):
            ry = H - 210 + i * 11
            rw = int(rng.uniform(22, 95))
            rd.line([(lx - rw, ry), (lx + rw, ry)], fill=(255, 178, 76, int(rng.integers(24, 64))), width=3)
    img = Image.alpha_composite(img, refl.filter(ImageFilter.GaussianBlur(3.2)))

    # Crisp diagonal rain streaks (2 parallax depth passes)
    rain = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rnd = ImageDraw.Draw(rain)
    for count, min_l, max_l, alpha_range, width in (
        (300, 38, 92, (42, 86), 1),
        (110, 78, 155, (72, 128), 2),
    ):
        for _ in range(count):
            rx = int(rng.integers(-60, W + 60))
            ry = int(rng.integers(-120, H))
            ln = float(rng.uniform(min_l, max_l))
            dx = -ln * 0.22
            dy = ln * 0.975
            rnd.line([(rx, ry), (rx + dx, ry + dy)], fill=(192, 222, 252, int(rng.integers(*alpha_range))), width=width)
    img = Image.alpha_composite(img, rain)

    dither_and_save(np.asarray(img.convert("RGB"), dtype=np.float32), OUT_DIR / "alley_rain_night.png", rng)


# ---------------------------------------------------------------------------
# 3. brooklyn_sunset.png
# ---------------------------------------------------------------------------
def make_brooklyn_sunset():
    rng = np.random.default_rng(303)
    bg = multi_stop_gradient([
        (0.00, (54, 42, 88)),
        (0.24, (118, 56, 102)),
        (0.46, (196, 86, 98)),
        (0.64, (242, 134, 86)),
        (0.77, (254, 192, 108)),
        (0.86, (255, 222, 142)),
        (1.00, (92, 48, 58)),
    ])

    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    gx = np.linspace(0, 1, W, dtype=np.float32)[None, :]

    # Warm glowing sunset sun disk sinking behind Brooklyn rooflines
    sun_x, sun_y = 0.50, 0.72
    sun_d = np.sqrt(((gx - sun_x) * (W / H)) ** 2 + (yy - sun_y) ** 2)
    halo = np.exp(-(sun_d / 0.22) ** 2)
    bg += halo[..., None] * np.array([[[66, 46, 22]]], dtype=np.float32)
    disk = np.clip((0.068 - sun_d) / 0.012, 0.0, 1.0)
    bg = bg * (1.0 - disk[..., None]) + np.array([[[255, 244, 206]]], dtype=np.float32) * disk[..., None]

    # Soft painterly backlit clouds with sunlit amber bellies
    clouds = fbm_noise(H, W, rng, octaves=(5, 10, 20, 42))
    zone = np.exp(-((yy - 0.44) / 0.28) ** 2)
    mask = np.clip((clouds - 0.48) * 2.4, 0.0, 1.0) * zone * 0.62
    c_top = np.array([[[112, 52, 92]]], dtype=np.float32)
    c_bot = np.array([[[255, 198, 122]]], dtype=np.float32)
    c_col = c_top * (1.0 - yy[..., None]) + c_bot * yy[..., None]
    bg = bg * (1.0 - mask[..., None]) + c_col * mask[..., None]

    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Distant soft purple-rose rowhouse silhouette
    far = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(far)
    x = -10
    while x < W + 20:
        bw = int(rng.integers(90, 145))
        bh = int(rng.integers(450, 560))
        fd.rectangle([x, H - bh, x + bw, H], fill=(88, 44, 68, 220))
        x += bw - 8
    img = Image.alpha_composite(img, far.filter(ImageFilter.GaussianBlur(1.2)))

    # Iconic Brooklyn brownstones, cornices, chimneys & rooftop water towers!
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(mid)
    houses = [
        (-10, 165, 520, (54, 28, 42, 255)),
        (145, 152, 480, (46, 24, 38, 255)),
        (288, 170, 545, (58, 30, 44, 255)),
        (448, 158, 455, (42, 22, 36, 255)),
        (596, 174, 518, (54, 27, 42, 255)),
        (760, 154, 492, (46, 24, 38, 255)),
        (904, 195, 558, (50, 26, 40, 255)),
    ]
    for bx, bw, bh, col in houses:
        top = H - bh
        md.rectangle([bx, top, bx + bw, H], fill=col)
        # Ornate cornice ledge + slight sunlit coral rim edge!
        md.rectangle([bx - 4, top - 12, bx + bw + 4, top + 6], fill=col)
        md.line([(bx - 4, top - 12), (bx + bw + 4, top - 12)], fill=(255, 172, 114, 145), width=3)
        # Brick chimney stack
        ch_x = bx + int(bw * 0.22)
        md.rectangle([ch_x, top - 44, ch_x + 26, top - 8], fill=col)
        # Warm glowing apartment windows
        draw_building_windows(
            md, bx, top + 16, bx + bw, H - 100, rng, density=0.44,
            palette=[(255, 224, 146, 235), (255, 184, 96, 210), (242, 146, 86, 180)],
            win_w=18, win_h=28, gx=38, gy=54, pad_x=18, pad_y=26,
        )

    # Classic iconic wooden NYC water towers on stilts!
    for tx, ty in [(215, H - 590), (835, H - 602)]:
        col = (38, 20, 32, 255)
        # Cross-braced stilts
        md.line([(tx - 24, ty + 62), (tx - 32, ty + 128)], fill=col, width=5)
        md.line([(tx + 24, ty + 62), (tx + 32, ty + 128)], fill=col, width=5)
        md.line([(tx - 27, ty + 78), (tx + 27, ty + 114)], fill=col, width=3)
        md.line([(tx + 27, ty + 78), (tx - 27, ty + 114)], fill=col, width=3)
        # Tank barrel & conical roof
        md.rectangle([tx - 34, ty, tx + 34, ty + 64], fill=col)
        md.polygon([(tx - 40, ty), (tx, ty - 34), (tx + 40, ty)], fill=col)
        md.line([(tx + 34, ty), (tx + 34, ty + 64)], fill=(255, 168, 108, 120), width=2)

    img = Image.alpha_composite(img, mid)
    dither_and_save(np.asarray(img.convert("RGB"), dtype=np.float32), OUT_DIR / "brooklyn_sunset.png", rng)


# ---------------------------------------------------------------------------
# 4. pegasus_hellfire_sky.png
# ---------------------------------------------------------------------------
def make_pegasus_hellfire_sky():
    rng = np.random.default_rng(404)
    # Dark brooding storm indigo/charcoal base sky
    bg = multi_stop_gradient([
        (0.00, (12, 6, 16)),
        (0.35, (28, 10, 22)),
        (0.68, (46, 14, 20)),
        (1.00, (24, 8, 12)),
    ])

    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    gx = np.linspace(0, 1, W, dtype=np.float32)[None, :]

    # Generate dramatic jagged vertical center rift path down the sky
    rift_pts = []
    segs = 36
    cur_x = W * 0.5
    for i in range(segs + 1):
        t = i / segs
        if i > 0 and i < segs:
            cur_x += float(rng.uniform(-42, 42))
            cur_x = float(np.clip(cur_x, W * 0.36, W * 0.64))
        rift_pts.append((cur_x, t * H))
    # Compute smooth horizontal rift center array per row
    rys = np.array([p[1] for p in rift_pts], dtype=np.float32)
    rxs = np.array([p[0] for p in rift_pts], dtype=np.float32)
    rift_x = np.interp(np.arange(H, dtype=np.float32), rys, rxs)[:, None]
    px = np.arange(W, dtype=np.float32)[None, :]
    # Width tapers top & bottom, widens dramatically near upper-middle sky (guard negative float sin(pi)!)
    taper = np.maximum(0.0, np.sin(np.clip(yy, 0.0, 1.0) * np.pi)) ** 0.65
    dist = np.abs(px - rift_x) / np.maximum(0.45, taper)

    # Billowing churning storm clouds lit fiery crimson-orange toward the center rift!
    clouds = fbm_noise(H, W, rng, octaves=(6, 14, 28, 56))
    lit_falloff = np.exp(-(dist / 360.0) ** 1.35)
    c_density = np.clip((clouds - 0.34) * 1.85, 0.0, 1.0)
    dark_cloud = np.array([[[22, 14, 24]]], dtype=np.float32)
    fire_cloud = np.array([[[240, 82, 24]]], dtype=np.float32)
    cloud_col = dark_cloud * (1.0 - lit_falloff[..., None]) + fire_cloud * lit_falloff[..., None]
    bg = bg * (1.0 - c_density[..., None] * 0.78) + cloud_col * (c_density[..., None] * 0.78)

    # Multi-pass glowing hellfire rift bloom (crimson -> blazing orange -> incandescent white-gold core)
    bloom_wide = np.exp(-(dist / 240.0) ** 1.55)
    bloom_mid = np.exp(-(dist / 98.0) ** 1.65)
    bloom_tight = np.exp(-(dist / 38.0) ** 1.9)
    core = np.clip(1.0 - dist / 24.0, 0.0, 1.0) ** 1.6
    bg += bloom_wide[..., None] * np.array([[[155, 22, 18]]], dtype=np.float32)
    bg += bloom_mid[..., None] * np.array([[[225, 86, 18]]], dtype=np.float32)
    bg += bloom_tight[..., None] * np.array([[[255, 198, 66]]], dtype=np.float32)
    bg = bg * (1.0 - core[..., None]) + np.array([[[255, 248, 220]]], dtype=np.float32) * core[..., None]

    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Sharp organic tapered branching fissures radiating outward from the rift edges
    crack_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cgd = ImageDraw.Draw(crack_glow)
    crack_core = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ccd = ImageDraw.Draw(crack_core)
    for i in range(4, segs - 4, 3):
        ox, oy = rift_pts[i]
        for side in (-1, 1):
            if rng.random() < 0.50:
                continue
            cx, cy = ox + side * float(rng.uniform(10, 26)), oy
            steps = int(rng.integers(4, 7))
            for st in range(steps):
                nx = cx + side * float(rng.uniform(22, 58))
                ny = cy + float(rng.uniform(-42, 46))
                w_g = max(2, int(9 - st * 1.4))
                w_c = max(1, int(3 - st * 0.5))
                fade = max(45, int(230 - st * 34))
                cgd.line([(cx, cy), (nx, ny)], fill=(255, 86, 20, fade), width=w_g)
                ccd.line([(cx, cy), (nx, ny)], fill=(255, 232, 162, fade), width=w_c)
                cx, cy = nx, ny
    img = Image.alpha_composite(img, crack_glow.filter(ImageFilter.GaussianBlur(4.0)))
    img = Image.alpha_composite(img, crack_core.filter(ImageFilter.GaussianBlur(0.6)))

    # Crisp glowing elongated wind-swept embers (soft additive halos, no lollipop stems!)
    sparks = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sparks)
    sparks_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sgd = ImageDraw.Draw(sparks_glow)
    for _ in range(240):
        sy = float(rng.uniform(24, H - 160))
        rx = float(np.interp(sy, rys, rxs))
        sx = rx + float(rng.normal(0, 235))
        if sx < -20 or sx > W + 20:
            continue
        sr = float(rng.uniform(1.6, 4.4))
        ang_dx = float(rng.uniform(-8, 12))
        ang_dy = float(rng.uniform(-16, -5)) if sr > 2.8 else float(rng.uniform(-6, -2))
        warm = rng.random()
        if warm < 0.34:
            scol = (255, 246, 188, int(rng.integers(205, 255)))
            gcol = (255, 166, 48, 110)
        elif warm < 0.72:
            scol = (255, 148, 36, int(rng.integers(175, 245)))
            gcol = (232, 62, 24, 96)
        else:
            scol = (238, 62, 28, int(rng.integers(150, 225)))
            gcol = (180, 24, 18, 84)
        sgd.ellipse([sx - sr * 3.0, sy - sr * 3.0, sx + sr * 3.0, sy + sr * 3.0], fill=gcol)
        sd.polygon([
            (sx + ang_dx, sy + ang_dy),
            (sx + sr * 0.7, sy),
            (sx - ang_dx * 0.4, sy - ang_dy * 0.5),
            (sx - sr * 0.7, sy),
        ], fill=scol)
    img = Image.alpha_composite(img, sparks_glow.filter(ImageFilter.GaussianBlur(4.0)))
    img = Image.alpha_composite(img, sparks)

    # Continuous dark silhouetted distant facility/treeline horizon (no center gap notch!)
    horiz = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(horiz)
    hd.polygon([
        (0, H), (0, H - 188), (165, H - 188), (165, H - 142), (310, H - 142),
        (310, H - 108), (435, H - 108), (460, H - 82), (615, H - 82),
        (650, H - 118), (760, H - 118), (760, H - 158), (915, H - 158),
        (915, H - 205), (W, H - 205), (W, H),
    ], fill=(10, 4, 8, 255))
    img = Image.alpha_composite(img, horiz)

    dither_and_save(np.asarray(img.convert("RGB"), dtype=np.float32), OUT_DIR / "pegasus_hellfire_sky.png", rng)


def _load_bold_font(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def _chalk_line(draw, p0, p1, color, width=6, rng=None, jitter=2.2, passes=2):
    """Draw a rough hand-sketched doubled chalk stroke."""
    x0, y0 = p0
    x1, y1 = p1
    dx, dy = x1 - x0, y1 - y0
    dist = max(1.0, float(np.hypot(dx, dy)))
    steps = max(2, int(dist / 26))
    for p in range(passes):
        pts = []
        for i in range(steps + 1):
            t = i / steps
            jx = float(rng.uniform(-jitter, jitter)) if (rng is not None and 0 < i < steps) else 0.0
            jy = float(rng.uniform(-jitter, jitter)) if (rng is not None and 0 < i < steps) else 0.0
            pts.append((x0 + dx * t + jx, y0 + dy * t + jy))
        a = color[3] if p == 0 else max(70, int(color[3] * 0.62))
        w = max(1, width if p == 0 else int(width * 0.68))
        draw.line(pts, fill=(color[0], color[1], color[2], a), width=w, joint="curve")


def _chalk_text(layer, pos, text, font, fill, rng, anchor="la", shadow=True):
    """Draw bold legible text with subtle chalk dust shadow."""
    d = ImageDraw.Draw(layer)
    if shadow:
        d.text((pos[0] + 2, pos[1] + 3), text, font=font, fill=(10, 20, 15, 160), anchor=anchor)
    d.text(pos, text, font=font, fill=fill, anchor=anchor)


# ---------------------------------------------------------------------------
# 5. pub_chalkboard.png (1024x640)
# ---------------------------------------------------------------------------
def make_pub_chalkboard():
    cw, ch = 1024, 640
    rng = np.random.default_rng(505)

    # Deep dusty chalkboard slate-green (#1C3429) with subtle slate shading
    base = np.zeros((ch, cw, 3), dtype=np.float32)
    base[..., 0] = 28.0
    base[..., 1] = 52.0
    base[..., 2] = 41.0

    yy = np.linspace(-1.0, 1.0, ch, dtype=np.float32)[:, None]
    xx = np.linspace(-1.0, 1.0, cw, dtype=np.float32)[None, :]
    vignette = 1.0 - 0.28 * np.clip(xx ** 2 * 0.68 + yy ** 2 * 0.85, 0.0, 1.2)
    base *= vignette[..., None]

    # Chalk smudge / eraser wipe clouds
    smudge = fbm_noise(ch, cw, rng, octaves=(6, 14, 28, 56))
    wipe_streaks = fbm_noise(ch, cw, rng, octaves=(4, 9, 18))
    wipe_band = np.sin(np.linspace(0, 14.0, ch, dtype=np.float32))[:, None] * 0.5 + 0.5
    dust = np.clip((smudge - 0.36) * 0.48 + (wipe_streaks - 0.48) * 0.24 * wipe_band, 0.0, 0.30)
    chalk_fog = np.array([[[198, 218, 206]]], dtype=np.float32)
    base = base * (1.0 - dust[..., None]) + chalk_fog * dust[..., None]

    # Fine powdery horizontal slate grain
    grain = (rng.random((ch, cw), dtype=np.float32) - 0.5) * 9.0
    base += grain[..., None]
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Subtle inner chalk-rail vignette border (leaves 3D Bob wood frame clean)
    border = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    bd.rectangle([0, 0, cw - 1, ch - 1], outline=(14, 26, 20, 210), width=18)
    bd.line([(20, ch - 26), (cw - 20, ch - 26)], fill=(215, 228, 220, 48), width=5)
    img = Image.alpha_composite(img, border.filter(ImageFilter.GaussianBlur(2.0)))

    art = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(art)

    # 1. Bold white chalk header: "DOOM = HERO?" (sized cleanly inside left column!)
    f_hdr = _load_bold_font(66)
    _chalk_text(art, (326, 40), "DOOM = HERO?", f_hdr, (246, 250, 244, 248), rng, anchor="ma")
    _chalk_line(d, (54, 124), (598, 120), (255, 228, 112, 232), width=7, rng=rng, jitter=2.4, passes=2)

    # Vertical dashed chalk divider separating doodle and threat meter
    for dy in range(44, ch - 36, 38):
        _chalk_line(d, (644, dy), (642, min(ch - 32, dy + 22)), (222, 238, 228, 130), width=4, rng=rng, jitter=1.4, passes=1)

    # 2. Funny rough white/emerald chalk doodle of hooded Iron Man!
    cx, cy = 326, 378
    # Emerald chalk cape/cloak shoulders
    cape_pts = [
        (cx - 148, cy + 162), (cx - 122, cy + 20), (cx - 72, cy - 32),
        (cx + 72, cy - 32), (cx + 122, cy + 20), (cx + 148, cy + 162),
    ]
    d.polygon(cape_pts, fill=(42, 168, 92, 128))
    for i in range(len(cape_pts) - 1):
        _chalk_line(d, cape_pts[i], cape_pts[i + 1], (76, 236, 134, 242), width=8, rng=rng, jitter=2.8)
    _chalk_line(d, (cx - 148, cy + 162), (cx + 148, cy + 162), (76, 236, 134, 210), width=6, rng=rng, jitter=2.5)

    # Chest plate rectangle + cyan triangle arc reactor doodle
    d.rectangle([cx - 64, cy + 18, cx + 64, cy + 150], fill=(224, 236, 232, 92))
    _chalk_line(d, (cx - 64, cy + 18), (cx + 64, cy + 18), (242, 248, 244, 240), width=7, rng=rng)
    _chalk_line(d, (cx + 64, cy + 18), (cx + 64, cy + 150), (242, 248, 244, 240), width=7, rng=rng)
    _chalk_line(d, (cx + 64, cy + 150), (cx - 64, cy + 150), (242, 248, 244, 240), width=7, rng=rng)
    _chalk_line(d, (cx - 64, cy + 150), (cx - 64, cy + 18), (242, 248, 244, 240), width=7, rng=rng)

    # Twin goofy gold clasps
    d.ellipse([cx - 56, cy + 20, cx - 26, cy + 50], outline=(255, 224, 102, 240), width=5)
    d.ellipse([cx + 26, cy + 20, cx + 56, cy + 50], outline=(255, 224, 102, 240), width=5)

    # Glowing cyan triangular arc reactor
    tri = [(cx - 32, cy + 68), (cx + 32, cy + 68), (cx, cy + 124)]
    d.polygon(tri, fill=(96, 238, 255, 130))
    for i in range(3):
        _chalk_line(d, tri[i], tri[(i + 1) % 3], (138, 248, 255, 252), width=7, rng=rng, jitter=1.6)

    # Emerald peaked hood framing faceplate
    hood_pts = [
        (cx - 106, cy + 26), (cx - 116, cy - 102), (cx - 64, cy - 176),
        (cx, cy - 196), (cx + 64, cy - 176), (cx + 116, cy - 102), (cx + 106, cy + 26),
    ]
    d.polygon(hood_pts, fill=(44, 178, 96, 135))
    for i in range(len(hood_pts) - 1):
        _chalk_line(d, hood_pts[i], hood_pts[i + 1], (88, 244, 146, 248), width=9, rng=rng, jitter=2.6)

    # White chalk Iron Man faceplate inside hood
    face_pts = [
        (cx - 62, cy - 134), (cx + 62, cy - 134), (cx + 72, cy - 42),
        (cx + 46, cy + 14), (cx - 46, cy + 14), (cx - 72, cy - 42),
    ]
    d.polygon(face_pts, fill=(238, 246, 242, 165))
    for i in range(len(face_pts)):
        _chalk_line(d, face_pts[i], face_pts[(i + 1) % len(face_pts)], (250, 252, 248, 250), width=7, rng=rng, jitter=2.0)

    # Goofy slanted cyan eye slits + deadpan flat mouth slit
    _chalk_line(d, (cx - 46, cy - 78), (cx - 10, cy - 66), (112, 246, 255, 255), width=11, rng=rng, jitter=1.1)
    _chalk_line(d, (cx + 10, cy - 66), (cx + 46, cy - 78), (112, 246, 255, 255), width=11, rng=rng, jitter=1.1)
    _chalk_line(d, (cx - 28, cy - 18), (cx + 28, cy - 18), (28, 52, 41, 240), width=7, rng=rng, jitter=1.0, passes=1)

    # Bold uneven chalk-red circle slashed around Doom doodle!
    red_main = (255, 62, 62, 248)
    red_alt = (255, 98, 78, 215)
    for rx, ry, rot_off, col, lw in (
        (216, 206, 0.0, red_main, 12),
        (206, 198, 0.14, red_alt, 7),
    ):
        pts = []
        n = 56
        for i in range(n + 5):
            ang = (i / n) * 2.0 * np.pi + rot_off
            wob = 1.0 + 0.04 * np.sin(ang * 3.0 + rot_off) + float(rng.uniform(-0.018, 0.018))
            pts.append((cx + np.cos(ang) * rx * wob, cy - 10 + np.sin(ang) * ry * wob))
        d.line(pts, fill=col, width=lw, joint="curve")

    # Small chalk arrows + "?!" annotation beside circle (clear margin!)
    f_note = _load_bold_font(38)
    _chalk_text(art, (34, 174), "HIM?!", f_note, (255, 86, 86, 250), rng)
    _chalk_line(d, (96, 224), (154, 272), (255, 92, 92, 242), width=7, rng=rng)
    _chalk_line(d, (154, 272), (130, 270), (255, 92, 92, 242), width=7, rng=rng)
    _chalk_line(d, (154, 272), (150, 246), (255, 92, 92, 242), width=7, rng=rng)

    # Tiny angry-sweat "panic" dashes around bottom left
    _chalk_text(art, (42, 548), "NO!!", _load_bold_font(40), (255, 224, 112, 236), rng)

    # 3. Right side: Spiking Red Chalk Meter "THREAT: 100%" (cleanly separated from header!)
    f_th_lbl = _load_bold_font(50)
    f_th_pct = _load_bold_font(74)
    _chalk_text(art, (834, 42), "THREAT:", f_th_lbl, (246, 250, 244, 248), rng, anchor="ma")
    _chalk_text(art, (834, 102), "100%", f_th_pct, (255, 68, 68, 255), rng, anchor="ma")

    # Vertical meter box & overflowing spiking red fill (clean breathing gap under "100%"!)
    mx0, my0, mx1, my1 = 740, 264, 856, 584
    # Red glowing fill blasting right past the top cap!
    d.rectangle([mx0 + 10, my0 - 22, mx1 - 10, my1 - 8], fill=(255, 58, 48, 224))
    # Horizontal chalk hatch stripes across red bar
    for hy in range(my0 + 4, my1 - 16, 28):
        _chalk_line(d, (mx0 + 14, hy), (mx1 - 14, hy - 8), (255, 198, 128, 165), width=5, rng=rng, jitter=1.0, passes=1)

    # White chalk meter outline
    _chalk_line(d, (mx0, my0), (mx0, my1), (245, 250, 245, 245), width=9, rng=rng)
    _chalk_line(d, (mx1, my0), (mx1, my1), (245, 250, 245, 245), width=9, rng=rng)
    _chalk_line(d, (mx0, my1), (mx1, my1), (245, 250, 245, 245), width=9, rng=rng)
    _chalk_line(d, (mx0 - 12, my0), (mx1 + 12, my0), (255, 228, 112, 235), width=6, rng=rng)

    # Tick marks beside gauge
    for frac in (0.25, 0.50, 0.75, 1.0):
        ty = int(my1 - (my1 - my0) * frac)
        _chalk_line(d, (mx0 - 28, ty), (mx0 - 4, ty), (242, 248, 244, 220), width=6, rng=rng, passes=1)

    # Jagged spiking explosion crown bursting out the top of the threat meter!
    spike_pts = [
        (mx0 + 6, my0 - 4),
        (mx0 + 20, my0 - 34),
        (mx0 + 42, my0 - 12),
        (mx0 + 58, my0 - 46),
        (mx0 + 78, my0 - 12),
        (mx1 - 18, my0 - 36),
        (mx1 - 6, my0 - 4),
    ]
    d.polygon(spike_pts, fill=(255, 128, 48, 230))
    d.line(spike_pts, fill=(255, 240, 148, 248), width=5, joint="curve")

    # Panicked upward red zigzag arrow on the far right of meter!
    zig = [(886, 572), (924, 510), (906, 480), (948, 404), (928, 376), (982, 268)]
    for i in range(len(zig) - 1):
        _chalk_line(d, zig[i], zig[i + 1], (255, 68, 68, 250), width=9, rng=rng, jitter=1.8)
    _chalk_line(d, (982, 268), (946, 286), (255, 68, 68, 250), width=9, rng=rng)
    _chalk_line(d, (982, 268), (984, 308), (255, 68, 68, 250), width=9, rng=rng)
    _chalk_text(art, (966, 212), "!!!", _load_bold_font(44), (255, 230, 118, 248), rng, anchor="ma")

    # Slight powdery chalk erosion mask so strokes read genuinely like chalk on slate (still crisp!)
    arr_art = np.asarray(art, dtype=np.float32)
    chalk_tex = fbm_noise(ch, cw, rng, octaves=(24, 64, 128))
    alpha_mod = 0.84 + 0.16 * np.clip(chalk_tex * 1.35, 0.0, 1.0)
    arr_art[..., 3] = np.clip(arr_art[..., 3] * alpha_mod, 0.0, 255.0)
    art_powdery = Image.fromarray(arr_art.astype(np.uint8), mode="RGBA")

    img = Image.alpha_composite(img, art_powdery)
    dither_and_save(np.asarray(img.convert("RGB"), dtype=np.float32), OUT_DIR / "pub_chalkboard.png", rng)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    make_stark_skyline_dusk()
    make_alley_rain_night()
    make_brooklyn_sunset()
    make_pegasus_hellfire_sky()
    make_pub_chalkboard()


if __name__ == "__main__":
    main()
