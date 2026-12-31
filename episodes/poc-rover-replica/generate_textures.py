"""Generate museum-grade Rover Explains Loop 4 vector textures:
  1. `vintage_map_2k.png`: Crisp authoritative angular-organic cartography matching `study_4_office_map.jpg`
     (ZERO melted-wax blobby coasts, ZERO kidney-bean islands, ZERO stray ocean blobs, compass rose tucked
     cleanly into lower-right corner so it NEVER tangents the Director's ear on head tilt!).
  2. `vapor_puff_a.png` & `vapor_puff_b.png`: Sculpted crisp-but-soft (`blur=4px`) stylized billowing vapor
     clouds with rich warm-ivory top & cool slate-blue curl shading (ZERO Gaussian fog mustache, ZERO clipart!).
  3. `eye_bloodshot.png`: Clean lineless Rover vector craft — soft-stepped blush corner tint + 3 silky smooth
     Bezier-tapered crimson capillaries per corner (ZERO airbrush smudge, ZERO MS-Paint zigzags!).
  4. `pinned_ship_photo.png`, `pinned_memo.png`, `intercom_plate.png`, `desk_nameplate.png`.
"""
from __future__ import annotations

import math
import pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

TEX_DIR = pathlib.Path(__file__).resolve().parent / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

FONT_SERIF_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
FONT_SANS_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def load_font(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def draw_dashed_line(draw: ImageDraw.ImageDraw, pts: list[tuple[float, float]], color, width=4, dash=20, gap=14):
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dist = math.hypot(x1 - x0, y1 - y0)
        if dist < 1e-3:
            continue
        dx, dy = (x1 - x0) / dist, (y1 - y0) / dist
        pos = 0.0
        while pos < dist:
            p_end = min(dist, pos + dash)
            draw.line([(x0 + dx * pos, y0 + dy * pos), (x0 + dx * p_end, y0 + dy * p_end)], fill=color, width=width)
            pos += dash + gap


def catmull_open(pts: list[tuple[float, float]], subs: int = 10) -> list[tuple[float, float]]:
    if len(pts) < 2:
        return pts
    ext = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for s in range(subs):
            t = s / subs
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    out.append(pts[-1])
    return out


def make_vintage_map():
    """Exact homage to `study_4_office_map.jpg`: crisp angular-organic mid-century Pacific cartography!
    ZERO melted-wax blobs, ZERO random ocean ovals, ZERO ear-tangent compass rose!
    """
    W, H = 2400, 2200
    img = Image.new("RGB", (W, H), "#9cb6c3")  # Exact Rover study_4 muted Pacific slate-blue!
    d = ImageDraw.Draw(img)

    # Subtle muted bathymetry shelf (`#92aebc`, matching study_4's soft ocean depth without creating a harsh diagonal split inside cast shadows!)
    deep_basin = [
        (45, 1380), (190, 1410), (340, 1510), (520, 1615), (725, 1735),
        (930, 1840), (1145, 1985), (1260, 2155), (45, 2155)
    ]
    d.polygon(deep_basin, fill="#92aebc")

    # Crisp subtle lat/lon graticule grid across Pacific Ocean (study_4!)
    grid_col = "#87a3b2"
    for gx in range(180, W, 230):
        d.line([(gx, 52), (gx, H - 52)], fill=grid_col, width=3)
    for gy in range(210, H, 230):
        d.line([(52, gy), (W - 52, gy)], fill=grid_col, width=3)

    # 1. CRISP ANGULAR-ORGANIC SIBERIAN / KAMCHATKA COASTLINE (Exact study_4 graphic drafting style!)
    siberia = [
        (45, 45), (1655, 45), (1610, 118), (1535, 165), (1490, 215), (1410, 225),
        (1345, 270), (1265, 295), (1215, 345), (1145, 355), (1110, 415), (1145, 475),
        (1180, 540), (1150, 615), (1095, 675), (1055, 730), (1010, 710), (985, 635),
        (955, 555), (900, 515), (845, 560), (805, 635), (740, 705), (665, 745),
        (615, 815), (585, 895), (535, 970), (475, 1020), (440, 1095), (370, 1145),
        (315, 1215), (275, 1285), (210, 1345), (165, 1415), (105, 1475), (45, 1525)
    ]
    d.polygon(siberia, fill="#ede0c2")
    d.line(siberia + [siberia[0]], fill="#bfa982", width=6)

    # 2. CRISP ANGULAR-ORGANIC ALASKA PENINSULA (study_4 top-right!)
    alaska = [
        (1795, 45), (2355, 45), (2355, 755), (2285, 715), (2215, 675), (2145, 615),
        (2075, 645), (2015, 595), (1965, 535), (1895, 555), (1825, 540), (1765, 495),
        (1755, 435), (1825, 385), (1870, 320), (1835, 255), (1795, 195), (1775, 120)
    ]
    d.polygon(alaska, fill="#eadcb9")
    d.line(alaska + [alaska[0]], fill="#bfa982", width=6)

    # 3. AUTHENTIC CRISP ANGULAR JAPANESE ARCHIPELAGO (Hokkaido, Honshu, Shikoku, Kyushu — ZERO kidney beans!)
    hokkaido = [
        (425, 1310), (475, 1300), (520, 1335), (555, 1365), (525, 1405),
        (475, 1425), (445, 1465), (405, 1455), (385, 1415), (365, 1390), (405, 1355)
    ]
    d.polygon(hokkaido, fill="#ede0c2")
    d.line(hokkaido + [hokkaido[0]], fill="#bfa982", width=5)

    honshu = [
        (415, 1490), (455, 1495), (475, 1555), (485, 1625), (465, 1690),
        (425, 1735), (385, 1755), (345, 1795), (285, 1825), (225, 1855),
        (165, 1885), (140, 1865), (175, 1825), (235, 1795), (295, 1755),
        (345, 1705), (385, 1640), (395, 1575), (395, 1520)
    ]
    d.polygon(honshu, fill="#ede0c2")
    d.line(honshu + [honshu[0]], fill="#bfa982", width=5)

    shikoku = [(265, 1875), (335, 1850), (355, 1880), (315, 1915), (255, 1905)]
    d.polygon(shikoku, fill="#ede0c2")
    d.line(shikoku + [shikoku[0]], fill="#bfa982", width=5)

    kyushu = [(160, 1915), (215, 1905), (228, 1955), (205, 2020), (165, 2025), (145, 1970)]
    d.polygon(kyushu, fill="#ede0c2")
    d.line(kyushu + [kyushu[0]], fill="#bfa982", width=5)

    # 4. Crisp Aleutian & Mid-Pacific Atoll Chains (exact study_4 golden island dots!)
    aleutians = [
        (1225, 695, 14), (1320, 742, 12), (1425, 765, 15), (1530, 750, 13),
        (1625, 710, 12), (1710, 650, 14), (1788, 595, 11)
    ]
    for ax, ay, ar in aleutians:
        d.ellipse([ax - ar, ay - ar, ax + ar, ay + ar], fill="#e8d6a8", outline="#bfa982", width=4)

    atolls = [
        (1715, 1320, 18), (1770, 1358, 14), (1822, 1396, 16), (1876, 1440, 20),
        (1145, 1785, 13), (1195, 1855, 12), (1260, 1900, 14),
        (980, 1940, 13), (1020, 2005, 11),
    ]
    for ax, ay, ar in atolls:
        d.ellipse([ax - ar, ay - ar, ax + ar, ay + ar], fill="#e7cfa0", outline="#bfa982", width=4)

    # 5. Subtle red dashed naval track + target crosshair in open right water
    route = [(485, 1625), (860, 1515), (1310, 1410), (1705, 1320)]
    draw_dashed_line(d, route, color="#9a423b", width=5, dash=22, gap=16)

    tx, ty = 1705, 1320
    d.ellipse([tx - 30, ty - 30, tx + 30, ty + 30], outline="#9a423b", width=5)
    d.line([(tx - 44, ty), (tx + 44, ty)], fill="#9a423b", width=4)
    d.line([(tx, ty - 44), (tx, ty + 44)], fill="#9a423b", width=4)

    # 6. Vintage Compass Rose shifted cleanly into OPEN LOWER-RIGHT CORNER (2145, 1985 -> ZERO ear tangent!)
    cx, cy = 2145, 1985
    r_out = 96
    d.ellipse([cx - r_out, cy - r_out, cx + r_out, cy + r_out], outline="#5b4938", width=4)
    d.ellipse([cx - r_out + 13, cy - r_out + 13, cx + r_out - 13, cy + r_out - 13], outline="#5b4938", width=2)
    d.polygon([(cx, cy - 84), (cx + 16, cy), (cx, cy + 84), (cx - 16, cy)], fill="#5b4938")
    d.polygon([(cx - 84, cy), (cx, cy - 16), (cx + 84, cy), (cx, cy + 16)], fill="#5b4938")
    d.polygon([(cx, cy - 84), (cx + 16, cy), (cx, cy)], fill="#d9c6a0")
    d.polygon([(cx, cy + 84), (cx - 16, cy), (cx, cy)], fill="#d9c6a0")
    f_comp = load_font(FONT_SERIF_BOLD, 34)
    d.text((cx - 12, cy - 130), "N", fill="#4a3827", font=f_comp)

    # 7. Authoritative Vintage Cartographic Labels in OPEN NEGATIVE SPACE
    f_title = load_font(FONT_SERIF_BOLD, 134)
    f_sub   = load_font(FONT_SERIF_BOLD, 54)
    f_ocean = load_font(FONT_SERIF_BOLD, 62)
    f_small = load_font(FONT_SANS_BOLD, 40)

    d.text((195, 165), "S E C T O R   0 9", fill="#593f28", font=f_title)
    d.text((210, 322), "NORTHERN COMMAND ARCHIVE", fill="#7d6246", font=f_small)
    d.text((1945, 205), "ALASKA", fill="#593f28", font=f_sub)
    d.text((1950, 278), "OUTPOST 4", fill="#7d6246", font=f_small)
    d.text((1005, 835), "N O R T H   P A C I F I C", fill="#3c5463", font=f_ocean)

    # Crisp double hairline inner map border
    d.rectangle([28, 28, W - 28, H - 28], outline="#543a22", width=10)
    d.rectangle([48, 48, W - 48, H - 48], outline="#543a22", width=4)

    out = img.resize((1600, 1466), Image.Resampling.LANCZOS)
    out.save(TEX_DIR / "vintage_map_2k.png")
    print("Saved vintage_map_2k.png (crisp study_4 cartography + tucked compass rose)")


def make_stylized_vapor_puffs():
    """Generate 3 100% CRISP-EDGED, FULLY ROUNDED, BUOYANT TWO-TONE ROVER CUTOUT VAPOR CLOUDS (`0px` blur, 4x SSAA!).
    ZERO pointed speech-bubble beaks! ZERO rigid horizontal rectangles!
    Every contour is an organic billowing union of convex rounded puffs with crisp `#f1f5f7` upper fill
    and clean flat `#d2dce3` curved underside crescent — identical in palette to `RoverBreathJet` so
    when opaque (`1.0`), jet + main cloud + budding tendrils fuse seamlessly with ZERO alpha seams!
    """
    S = 1024

    def draw_rounded_rover_cloud(fname: str, circles: list[tuple[float, float, float]], shift=(14, -28)):
        mask = Image.new("L", (S, S), 0)
        md = ImageDraw.Draw(mask)
        for cx, cy, r in circles:
            md.ellipse([cx - r, cy - r * 0.94, cx + r, cy + r * 0.94], fill=255)

        rgb = Image.new("RGB", (S, S), (210, 220, 227))  # `#d2dce3` crisp flat Rover underside mist
        rd = ImageDraw.Draw(rgb)
        sx, sy = shift
        for cx, cy, r in circles:
            rd.ellipse([cx - r * 0.95 + sx, cy - r * 0.94 + sy, cx + r * 0.95 + sx, cy + r * 0.80 + sy], fill=(241, 245, 247))

        rgba = rgb.convert("RGBA")
        rgba.putalpha(mask)
        out = rgba.resize((512, 512), Image.Resampling.LANCZOS)
        out.save(TEX_DIR / fname)
        print(f"Saved {fname} (crisp rounded two-tone Rover cutout cloud)")

    # 1. `vapor_puff_a.png`: Hero asymmetric diagonally rising billowing Rover puff cloud (plump rounded lobes all around!)
    draw_rounded_rover_cloud("vapor_puff_a.png", [
        (310, 620, 148),
        (430, 545, 178),
        (565, 455, 198),
        (705, 385, 165),
        (490, 410, 142),
        (645, 515, 132),
        (250, 665, 108),
    ], shift=(14, -30))

    # 2. `vapor_puff_b.png`: Buoyant curling upper bud cloud (soft organic 5-lobe puff that buds off Cloud 1's crest!)
    draw_rounded_rover_cloud("vapor_puff_b.png", [
        (375, 565, 142),
        (515, 495, 174),
        (660, 435, 148),
        (460, 410, 126),
        (605, 540, 118),
    ], shift=(12, -26))

    # 3. `vapor_puff_c.png`: Small plump trailing wisp puff (rounds off the mouth-detachment tail cleanly!)
    draw_rounded_rover_cloud("vapor_puff_c.png", [
        (395, 545, 138),
        (535, 490, 158),
        (645, 465, 122),
        (485, 425, 118),
    ], shift=(10, -24))


def make_bloodshot_sclera():
    """Clean, lineless Rover Explains BALANCED MEDIAL + LATERAL ASYMMETRIC bloodshot sclera (`eye_bloodshot_L/R.png`)!
    - Rich rosy blush & smooth Bezier capillaries on BOTH outer lateral AND inner medial corners (70% intensity,
      fading cleanly 45px before center nose-bridge border -> ZERO pink center line!) + subtle warm lower sclera tint!
    - Guarantees BOTH eyes read unmistakably bloodshot regardless of left, center, or right gaze darts (`loop7_f098.jpg`)!
    """
    S = 1024

    def build_one(fname: str, lateral_side: str, veins_list: list[tuple[list[tuple[float, float]], float, float]]):
        base = Image.new("RGBA", (S, S), (252, 245, 245, 255))
        flush = Image.new("RGBA", (S, S), (252, 245, 245, 0))
        fd = ImageDraw.Draw(flush)
        # Balanced outer lateral blush + rich inner medial blush (stopping gently shy of center bridge!) + lower rim tint
        if lateral_side == "right":
            fd.ellipse([690, 140, 1260, 885], fill=(234, 144, 148, 142))   # outer right
            fd.ellipse([-140, 210, 340, 835], fill=(236, 156, 160, 108))   # inner medial left
        else:
            fd.ellipse([-240, 140, 330, 885], fill=(234, 144, 148, 142))   # outer left
            fd.ellipse([684, 210, 1164, 835], fill=(236, 156, 160, 108))   # inner medial right
        # Subtle warm rosy lower-sclera rim tint visible cleanly under half-lidded gaze
        fd.ellipse([120, 720, 904, 1140], fill=(238, 164, 168, 72))
        flush = flush.filter(ImageFilter.GaussianBlur(radius=38))
        img = Image.alpha_composite(base, flush)

        veins = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        vd = ImageDraw.Draw(veins)
        col = (196, 58, 66, 220)
        for ctrl_pts, w0, w1 in veins_list:
            sm = catmull_open(ctrl_pts, subs=12)
            n = len(sm) - 1
            for i in range(n):
                t = i / max(1, n - 1)
                r = max(1.0, (w0 * (1.0 - t) + w1 * t) * 0.5)
                x0, y0 = sm[i]
                x1, y1 = sm[i + 1]
                vd.line([(x0, y0), (x1, y1)], fill=col, width=max(2, int(round(r * 2))))
                vd.ellipse([x0 - r, y0 - r, x0 + r, y0 + r], fill=col)

        img = Image.alpha_composite(img, veins).convert("RGB")
        img.save(TEX_DIR / fname)
        print(f"Saved {fname} (balanced medial + lateral bloodshot, gaze-proof)")

    # Left eye (viewer's right): rich outer-right + balanced inner-left medial capillaries!
    build_one("eye_bloodshot_L.png", "right", [
        ([(985, 502), (875, 486), (772, 516), (682, 500)], 9.6, 1.8),
        ([(855, 492), (792, 444), (728, 438)], 5.6, 1.5),
        ([(948, 646), (846, 628), (755, 648), (698, 626)], 7.8, 1.6),
        ([(928, 382), (838, 404), (766, 390)], 6.6, 1.5),
        # Balanced inner medial capillaries (clearly visible on right-gaze AND subtle at center!)
        ([(75, 515), (168, 498), (262, 522), (340, 508)], 8.2, 1.6),
        ([(182, 504), (242, 464), (296, 458)], 5.0, 1.4),
        ([(105, 632), (195, 616), (282, 632)], 6.8, 1.5),
    ])

    # Right eye (viewer's left): rich outer-left + balanced inner-right medial capillaries (visible on left eye-dart!)
    build_one("eye_bloodshot_R.png", "left", [
        ([(38, 522), (148, 502), (248, 530), (340, 512)], 9.6, 1.8),
        ([(166, 510), (226, 562), (294, 572)], 5.6, 1.5),
        ([(76, 388), (168, 410), (256, 394), (318, 412)], 7.6, 1.6),
        ([(96, 648), (184, 630), (266, 644)], 6.6, 1.5),
        # Balanced inner-right medial capillaries (guaranteed unmistakable bloodshot read during f84..f104 left eye-dart!)
        ([(948, 500), (856, 518), (762, 494), (682, 510)], 8.4, 1.7),
        ([(842, 512), (784, 558), (726, 566)], 5.2, 1.4),
        ([(922, 632), (832, 614), (744, 630)], 7.0, 1.5),
        ([(912, 396), (828, 412), (758, 400)], 5.6, 1.4),
    ])


def make_pinned_ship_photo():
    W, H = 768, 576
    img = Image.new("RGB", (W, H), "#f6f0e4")
    d = ImageDraw.Draw(img)
    px0, py0, px1, py1 = 38, 36, W - 38, H - 84
    d.rectangle([px0, py0, px1, py1], fill="#e8dad6")
    hor_y = py0 + int((py1 - py0) * 0.68)
    d.rectangle([px0, hor_y, px1, py1], fill="#756d6b")
    d.polygon([(px0, hor_y), (px0 + 180, hor_y - 26), (px0 + 420, hor_y - 12), (px1, hor_y - 20), (px1, hor_y)], fill="#c8bbb8")
    cx = (px0 + px1) // 2
    d.line([(cx, py0 + 45), (cx, hor_y - 60)], fill="#4a4240", width=7)
    d.line([(cx - 88, py0 + 96), (cx + 88, py0 + 96)], fill="#4a4240", width=6)
    d.line([(cx - 56, py0 + 135), (cx + 56, py0 + 135)], fill="#4a4240", width=5)
    d.line([(cx, py0 + 55), (cx - 110, hor_y - 62)], fill="#5c5350", width=3)
    d.line([(cx, py0 + 55), (cx + 110, hor_y - 62)], fill="#5c5350", width=3)
    d.rectangle([cx - 64, hor_y - 122, cx + 64, hor_y - 52], fill="#f3eee6", outline="#4a4240", width=5)
    d.rectangle([cx - 44, hor_y - 104, cx - 10, hor_y - 78], fill="#4a4240")
    d.rectangle([cx + 10, hor_y - 104, cx + 44, hor_y - 78], fill="#4a4240")
    hull = [(cx - 132, hor_y - 52), (cx + 132, hor_y - 52), (cx + 96, hor_y + 38), (cx, hor_y + 84), (cx - 96, hor_y + 38)]
    d.polygon(hull, fill="#f7f3ec", outline="#4a4240", width=5)
    d.line([(cx, hor_y - 52), (cx, hor_y + 84)], fill="#6c6360", width=4)
    f_cap = load_font(FONT_SERIF_BOLD, 28)
    f_bow = load_font(FONT_SANS_BOLD, 24)
    d.text((cx - 46, hor_y - 34), "UNIT-54", fill="#4a4240", font=f_bow)
    d.text((px0 + 10, py1 + 20), "EXHIBIT A  //  INCIDENT LOG 1954", fill="#54473e", font=f_cap)
    img.save(TEX_DIR / "pinned_ship_photo.png")


def make_pinned_memo():
    W, H = 512, 640
    img = Image.new("RGB", (W, H), "#efe3c6")
    d = ImageDraw.Draw(img)
    d.rectangle([16, 16, W - 16, H - 16], outline="#b8a582", width=4)
    f_stamp = load_font(FONT_SANS_BOLD, 40)
    d.rectangle([58, 52, W - 58, 126], outline="#a83232", width=7)
    d.text((92, 66), "TOP SECRET", fill="#a83232", font=f_stamp)
    y = 165
    for w_frac in (0.78, 0.85, 0.64, 0.82, 0.72, 0.50):
        d.rectangle([56, y, 56 + int((W - 112) * w_frac), y + 12], fill="#6b5c4a")
        y += 30
    cx, cy = W // 2, 470
    for r in (95, 62, 30):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline="#5c4d3e", width=4)
    d.line([(cx - 105, cy), (cx + 105, cy)], fill="#5c4d3e", width=3)
    d.line([(cx, cy - 105), (cx, cy + 105)], fill="#5c4d3e", width=3)
    d.ellipse([cx + 28, cy - 42, cx + 48, cy - 22], fill="#b83232")
    img.save(TEX_DIR / "pinned_memo.png")


def make_intercom_plate():
    W, H = 640, 200
    img = Image.new("RGB", (W, H), "#262b33")
    d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 10, H - 10], outline="#b89248", width=6)
    for rx, ry in [(34, 34), (W - 34, 34), (34, H - 34), (W - 34, H - 34)]:
        d.ellipse([rx - 10, ry - 10, rx + 10, ry + 10], fill="#cfa756")
    f_lbl = load_font(FONT_SERIF_BOLD, 74)
    bbox = d.textbbox((0, 0), "INTERCOM", font=f_lbl)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((W - tw) // 2, (H - th) // 2 - 10), "INTERCOM", fill="#f2deb2", font=f_lbl)
    img.save(TEX_DIR / "intercom_plate.png")


def make_desk_nameplate():
    W, H = 640, 170
    img = Image.new("RGB", (W, H), "#c89b44")
    d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 10, H - 10], outline="#6e4f1a", width=6)
    f_lbl = load_font(FONT_SERIF_BOLD, 68)
    bbox = d.textbbox((0, 0), "DIRECTOR", font=f_lbl)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((W - tw) // 2, (H - th) // 2 - 10), "DIRECTOR", fill="#2b1e0c", font=f_lbl)
    img.save(TEX_DIR / "desk_nameplate.png")


if __name__ == "__main__":
    make_vintage_map()
    make_stylized_vapor_puffs()
    make_bloodshot_sclera()
    make_pinned_ship_photo()
    make_pinned_memo()
    make_intercom_plate()
    make_desk_nameplate()
