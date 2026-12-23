// Bespoke Native 9:16 Set 2: `doomstadt_exterior`
// Modes: `arrival_day`, `betrayal_storm`, `reveal_mask`
// Pure multiplane alpine citadel — no external Bob prop required.

import * as THREE from "three";
import { group, floor, art, put, box, drum, flatMat, emissiveMat } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawHangingBanner,
  drawLitArrow,
  fillEllipse,
  makeFloorOverlay,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";

function drawDoomstadtBackdrop(ctx, w, h, t, variant = "day") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isStorm = variant === "storm";
  const isReveal = variant === "reveal";

  // Layer 1: Alpine sky gradient (readable muted midtones, luma >= 0.16!)
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (isReveal) {
    sky.addColorStop(0.0, "#3D2229");
    sky.addColorStop(0.32, "#6B333C");
    sky.addColorStop(0.62, "#874348");
    sky.addColorStop(1.0, "#3B282C");
  } else if (isStorm) {
    sky.addColorStop(0.0, "#1E302C");
    sky.addColorStop(0.34, "#2F4E46");
    sky.addColorStop(0.64, "#3E6254");
    sky.addColorStop(1.0, "#243530");
  } else {
    sky.addColorStop(0.0, "#466282");
    sky.addColorStop(0.36, "#6F8FAD");
    sky.addColorStop(0.68, "#A6BCCB");
    sky.addColorStop(1.0, "#627380");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Layer 2: Swirling storm cloud banks & distant lightning forks
  const rng = mulberry32(707);
  for (let i = 0; i < 8; i++) {
    const cx = ((i * W * 0.18 + T * (isStorm || isReveal ? 22 : 10)) % (W + 260)) - 130;
    const cy = H * (0.12 + rng() * 0.28);
    ctx.fillStyle = isReveal
      ? "rgba(182,82,88,0.24)"
      : isStorm
      ? "rgba(74,148,118,0.22)"
      : "rgba(232,244,252,0.34)";
    fillEllipse(ctx, cx, cy, 130 + rng() * 70, 32 + rng() * 18);
  }

  // Animated lightning fork during storm / reveal
  if ((isStorm || isReveal) && Math.sin(T * 5.2) > 0.72) {
    ctx.save();
    ctx.strokeStyle = isReveal ? "#FFD2C8" : "#C8FFE0";
    ctx.shadowColor = isReveal ? "#FF4242" : "#34FF96";
    ctx.shadowBlur = 22;
    ctx.lineWidth = 7;
    ctx.beginPath();
    let lx = W * 0.24;
    let ly = H * 0.06;
    ctx.moveTo(lx, ly);
    for (let s = 0; s < 6; s++) {
      lx += (s % 2 === 0 ? 38 : -28);
      ly += H * 0.065;
      ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Distant Carpathian jagged mountain ridges
  ctx.fillStyle = isReveal ? "#3D2B31" : isStorm ? "#293A38" : "#4D5F70";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.66);
  const farPeaks = [
    [0.08, 0.44], [0.20, 0.54], [0.34, 0.41], [0.50, 0.49],
    [0.66, 0.39], [0.80, 0.52], [0.94, 0.43], [1.0, 0.52],
  ];
  for (const [px, py] of farPeaks) ctx.lineTo(W * px, H * py);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Mid rocky cliffs flanking Castle Doomstadt
  ctx.fillStyle = isReveal ? "#2E2024" : isStorm ? "#1F2D2C" : "#3B4A58";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.72);
  ctx.lineTo(W * 0.14, H * 0.48);
  ctx.lineTo(W * 0.28, H * 0.62);
  ctx.lineTo(W * 0.72, H * 0.62);
  ctx.lineTo(W * 0.86, H * 0.46);
  ctx.lineTo(W, H * 0.66);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Layer 3: Soaring riveted Castle Doomstadt citadel spire!
  const cx = W * 0.5;
  const stoneMain = isReveal ? "#4D454B" : isStorm ? "#3F4B4B" : "#5B6470";
  const stoneDark = isReveal ? "#332B30" : isStorm ? "#283232" : "#3E4650";
  const emeraldGlow = isReveal ? "#FF4A42" : "#42F28A";

  // Main fortress keep body
  ctx.fillStyle = stoneMain;
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.22, H * 0.78);
  ctx.lineTo(cx - W * 0.19, H * 0.36);
  ctx.lineTo(cx + W * 0.19, H * 0.36);
  ctx.lineTo(cx + W * 0.22, H * 0.78);
  ctx.closePath();
  ctx.fill();

  // Central Gothic riveted spire
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.11, H * 0.38);
  ctx.lineTo(cx - W * 0.06, H * 0.18);
  ctx.lineTo(cx, H * 0.08);
  ctx.lineTo(cx + W * 0.06, H * 0.18);
  ctx.lineTo(cx + W * 0.11, H * 0.38);
  ctx.closePath();
  ctx.fill();

  // Side turrets
  for (const dir of [-1, 1]) {
    const tx = cx + dir * W * 0.18;
    ctx.fillStyle = stoneDark;
    ctx.fillRect(tx - W * 0.05, H * 0.31, W * 0.10, H * 0.46);
    ctx.beginPath();
    ctx.moveTo(tx - W * 0.062, H * 0.31);
    ctx.lineTo(tx, H * 0.19);
    ctx.lineTo(tx + W * 0.062, H * 0.31);
    ctx.closePath();
    ctx.fill();

    // Hanging riveted battlements
    for (let b = -2; b <= 2; b++) {
      ctx.fillRect(tx + b * 14 - 5, H * 0.30, 10, 14);
    }

    // Slit glowing emerald/red turret windows
    ctx.fillStyle = emeraldGlow;
    rr(ctx, tx - 8, H * 0.36, 16, 44, 6);
    ctx.fill();
    rr(ctx, tx - 8, H * 0.46, 16, 44, 6);
    ctx.fill();
  }

  // Main arched fortress gatehouse
  ctx.fillStyle = "#1E2228";
  ctx.beginPath();
  ctx.arc(cx, H * 0.65, W * 0.085, Math.PI, 0);
  ctx.lineTo(cx + W * 0.085, H * 0.78);
  ctx.lineTo(cx - W * 0.085, H * 0.78);
  ctx.closePath();
  ctx.fill();

  // Riveted iron arch rim
  ctx.strokeStyle = "#7D8894";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, H * 0.65, W * 0.085, Math.PI, 0);
  ctx.stroke();

  // Glowing iron mask slit-eyes motif high on central spire!
  ctx.fillStyle = emeraldGlow;
  ctx.beginPath();
  ctx.moveTo(cx - 32, H * 0.28);
  ctx.lineTo(cx - 8, H * 0.292);
  ctx.lineTo(cx - 28, H * 0.304);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 32, H * 0.28);
  ctx.lineTo(cx + 8, H * 0.292);
  ctx.lineTo(cx + 28, H * 0.304);
  ctx.closePath();
  ctx.fill();

  // Hanging forest-green Latverian banners swaying in alpine wind
  const sway = Math.sin(T * 2.4) * (isStorm || isReveal ? 12 : 5);
  drawHangingBanner(ctx, cx - W * 0.145, H * 0.42, 48, 134, sway, {
    bg: isReveal ? "#225836" : "#1B5E38",
    trim: "#D9B24A",
    emblem: "D",
  });
  drawHangingBanner(ctx, cx + W * 0.145, H * 0.42, 48, 134, sway * 0.9, {
    bg: isReveal ? "#225836" : "#1B5E38",
    trim: "#D9B24A",
    emblem: "D",
  });

  // Layer 5: Rolling alpine valley mist via offscreen destination-in fade
  drawFadedMist(ctx, W, H, (mctx) => {
    const col = isReveal ? "220,108,108" : isStorm ? "128,220,178" : "220,236,248";
    const g = mctx.createLinearGradient(0, H * 0.56, 0, H * 0.80);
    g.addColorStop(0.0, `rgba(${col},0)`);
    g.addColorStop(0.5, `rgba(${col},0.28)`);
    g.addColorStop(1.0, `rgba(${col},0.06)`);
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.56, W, H * 0.24);
  }, 0.0, 0.24, 0.86);

  drawBakedCornerAO(ctx, W, H, 0.22);
}

function drawDoomstadtSign(ctx, w, h, t, isReveal = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const pulse = 0.5 + 0.5 * Math.sin(T * 10);

  ctx.clearRect(0, 0, W, H);
  // Hanging ornate iron plaque
  ctx.fillStyle = "#202A28";
  rr(ctx, W * 0.15, H * 0.24, W * 0.70, H * 0.46, 22);
  ctx.fill();
  ctx.strokeStyle = isReveal ? (pulse > 0.5 ? "#FF3E3E" : "#FF9642") : "#D4AF4A";
  ctx.lineWidth = isReveal ? 12 : 8;
  rr(ctx, W * 0.16, H * 0.26, W * 0.68, H * 0.42, 18);
  ctx.stroke();

  ctx.fillStyle = "#184F30";
  rr(ctx, W * 0.18, H * 0.29, W * 0.64, H * 0.36, 12);
  ctx.fill();

  ctx.fillStyle = "#F4E7B6";
  ctx.font = "900 44px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CASTLE", W * 0.5, H * 0.41);
  ctx.fillStyle = isReveal ? "#FF5448" : "#FFE07A";
  ctx.font = "900 58px Poppins, sans-serif";
  ctx.fillText("DOOMSTADT", W * 0.5, H * 0.55);

  if (isReveal) {
    const bounce = Math.sin(T * 12) * 16;
    drawLitArrow(ctx, W * 0.02, H * 0.47, W * 0.145 + bounce * 0.3, H * 0.47, 30, 14, "#FF2E2E", "#FF785A");
    drawLitArrow(ctx, W * 0.98, H * 0.47, W * 0.855 - bounce * 0.3, H * 0.47, 30, 14, "#FF2E2E", "#FF785A");
    drawLitArrow(ctx, W * 0.50, H * 0.02, W * 0.50, H * 0.22 + bounce * 0.2, 32, 14, "#FF2E2E", "#FF785A");
    // Blinking "OBVIOUS VILLAIN" badge
    if (pulse > 0.35) {
      ctx.fillStyle = "#D62424";
      rr(ctx, W * 0.24, H * 0.74, W * 0.52, H * 0.18, 12);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 32px Poppins, sans-serif";
      ctx.fillText("LITERALLY DOOM!", W * 0.5, H * 0.835);
    }
  }
}

export function createDoomstadtExteriorSet() {
  const root = new THREE.Group();

  // Floor: wet cobblestone causeway bridge leading straight toward Doomstadt gate
  floor(root, flatMat(0x464e56), 46, 46);
  makeFloorOverlay(root, 18, 22, (c, w, h) => {
    c.fillStyle = "#485059";
    c.fillRect(0, 0, w, h);
    const rng = mulberry32(711);
    for (let y = 0; y < h; y += 34) {
      const off = ((y / 34) % 2) * 26;
      for (let x = -30; x < w + 30; x += 52) {
        const shade = 64 + Math.round(rng() * 26);
        c.fillStyle = `rgb(${shade},${shade + 5},${shade + 10})`;
        rr(c, x + off + 3, y + 3, 46, 28, 6);
        c.fill();
      }
    }
    // Subtle dark-green Latverian runner edges
    c.fillStyle = "rgba(28,96,56,0.44)";
    c.fillRect(w * 0.30, 0, 14, h);
    c.fillRect(w * 0.70 - 14, 0, 14, h);
  }, 512);

  // Overscan sky & citadel backdrop planes
  const bgDay = art(root, 0, 5.2, -6.2, 20, 26, (c, w, h, t) => drawDoomstadtBackdrop(c, w, h, t, "day"), 768);
  const bgStorm = art(root, 0, 5.2, -6.2, 20, 26, (c, w, h, t) => drawDoomstadtBackdrop(c, w, h, t, "storm"), 768);
  const bgReveal = art(root, 0, 5.2, -6.2, 20, 26, (c, w, h, t) => drawDoomstadtBackdrop(c, w, h, t, "reveal"), 768);
  bgStorm.visible = false;
  bgReveal.visible = false;
  const fillMesh = addBackdropFill(root, 0x4e6682, -7.8, 5.6);

  // Hanging "CASTLE DOOMSTADT" crest sign overhead (clear above actors!)
  const signDay = art(root, 0, 3.65, -3.4, 4.10, 1.95, (c, w, h, t) => drawDoomstadtSign(c, w, h, t, false), 768);
  const signReveal = art(root, 0, 3.65, -3.4, 4.60, 2.25, (c, w, h, t) => drawDoomstadtSign(c, w, h, t, true), 768);
  signDay.renderOrder = 4;
  signReveal.renderOrder = 5;
  signReveal.visible = false;

  // Flickering wrought-iron streetlamps lining the causeway
  const lampBulbs = [];
  for (const sx of [-1.85, 1.85]) {
    const post = group(root, sx, 0, -1.85);
    drum(post, flatMat(0x283034), 0, 1.35, 0, 0.06, 2.70, 0.09);
    box(post, flatMat(0x283034), 0, 0.14, 0, 0.34, 0.28, 0.34);
    box(post, flatMat(0x283034), 0, 2.86, 0, 0.34, 0.08, 0.34);
    const bulbMat = emissiveMat(0xffe08a);
    const bulb = box(post, bulbMat, 0, 2.66, 0, 0.22, 0.28, 0.22);
    bulb.userData.noShadow = true;
    lampBulbs.push(bulbMat);
  }

  // Layer 4: Asymmetric foreground stone parapet crenellations
  const fgParapet = group(root, 0, 0, 2.45);
  box(fgParapet, flatMat(0x2f363e), -2.15, 0.44, 0, 1.35, 0.88, 0.42).userData.noShadow = true;
  box(fgParapet, flatMat(0x2f363e), -2.42, 1.02, 0, 0.42, 0.32, 0.42).userData.noShadow = true;
  box(fgParapet, flatMat(0x2f363e), -1.78, 1.02, 0, 0.38, 0.32, 0.42).userData.noShadow = true;
  box(fgParapet, flatMat(0x2f363e), 2.35, 0.36, 0, 0.96, 0.72, 0.42).userData.noShadow = true;

  // Drifting snow (day) vs green embers (storm) vs red sparks (reveal)
  const motesSnow = put(root, createSoftMotes({
    count: 28, bounds: [10, 10, 4], origin: [0, 3.2, -1.5], color: 0xeaf4ff, size: 0.055, speedY: -0.36, driftX: 0.28, opacity: 0.56, seed: 720,
  }));
  const motesStorm = put(root, createSoftMotes({
    count: 28, bounds: [10, 10, 4], origin: [0, 3.0, -1.5], color: 0x52f29c, size: 0.06, speedY: 0.28, driftX: 0.42, opacity: 0.52, seed: 721,
  }));
  const motesReveal = put(root, createSoftMotes({
    count: 30, bounds: [10, 10, 4], origin: [0, 3.0, -1.5], color: 0xff5a4a, size: 0.06, speedY: 0.34, driftX: 0.30, opacity: 0.56, seed: 722,
  }));
  motesStorm.visible = false;
  motesReveal.visible = false;

  function applyMode(mode = "arrival_day") {
    const isStorm = mode === "betrayal_storm";
    const isReveal = mode === "reveal_mask";

    bgDay.visible = !isStorm && !isReveal;
    bgStorm.visible = isStorm;
    bgReveal.visible = isReveal;

    signDay.visible = !isReveal;
    signReveal.visible = isReveal;

    motesSnow.visible = !isStorm && !isReveal;
    motesStorm.visible = isStorm;
    motesReveal.visible = isReveal;

    fillMesh.material.color.setHex(isReveal ? 0x4a2f34 : isStorm ? 0x2e423e : 0x4e6682);
  }

  return {
    root,
    ready: Promise.resolve([]),
    meta: { id: "doomstadt_exterior" },
    setMode({ mode = "arrival_day" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "arrival_day";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgDay.visible) bgDay.userData.redraw?.(T);
      if (bgStorm.visible) bgStorm.userData.redraw?.(T);
      if (bgReveal.visible) bgReveal.userData.redraw?.(T);

      if (signDay.visible) signDay.userData.redraw?.(T);
      if (signReveal.visible) signReveal.userData.redraw?.(T);

      const flicker = 0.85 + 0.15 * Math.sin(T * 13);
      for (const bm of lampBulbs) {
        if (mode === "betrayal_storm") bm.color.setHex(flicker > 0.9 ? 0x52ffa0 : 0x22a664);
        else if (mode === "reveal_mask") bm.color.setHex(flicker > 0.9 ? 0xff4c42 : 0xaa2624);
        else bm.color.setHex(flicker > 0.9 ? 0xffe69c : 0xd6b05c);
      }

      if (motesSnow.visible) motesSnow.userData.update(T);
      if (motesStorm.visible) motesStorm.userData.update(T);
      if (motesReveal.visible) motesReveal.userData.update(T);
    },
  };
}
