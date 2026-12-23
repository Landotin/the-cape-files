// Bespoke Living Set 1: `doomsday_theater` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `premiere_hype`, `audience_glaze`, `billion_studio`, `plot_hole_crack`, `plot_hole_slam`
// Mounts Bob hero prop: `assets/models/clapper_plot_hole.glb`

import * as THREE from "three";
import { group, floor, art, put, box, flatMat, glow } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawSparkleStar,
  fillEllipse,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";
import {
  drawGoonsdayPoster,
  drawClapSealBurst,
  drawPlotHoleStamp,
} from "../src/vfx_2d.js";

function drawTheaterBackdrop(ctx, w, h, t, variant = "hype") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isGlaze = variant === "glaze";
  const isSlam = variant === "slam";
  const isCrack = variant === "crack";
  const isBillion = variant === "billion";

  // Layer 1: Velvet wall gradient (readable muted mid-tones luma >= 0.16!)
  const wallG = ctx.createLinearGradient(0, 0, 0, H);
  if (isSlam || isCrack) {
    wallG.addColorStop(0.0, "#3D222B");
    wallG.addColorStop(0.45, "#642C36");
    wallG.addColorStop(0.76, "#47232B");
    wallG.addColorStop(1.0, "#26161C");
  } else if (isBillion) {
    wallG.addColorStop(0.0, "#2F2640");
    wallG.addColorStop(0.44, "#5A4230");
    wallG.addColorStop(0.74, "#402F2B");
    wallG.addColorStop(1.0, "#241B1E");
  } else if (isGlaze) {
    wallG.addColorStop(0.0, "#273352");
    wallG.addColorStop(0.45, "#3E4E74");
    wallG.addColorStop(0.76, "#303A56");
    wallG.addColorStop(1.0, "#1E2438");
  } else {
    wallG.addColorStop(0.0, "#2B2644");
    wallG.addColorStop(0.44, "#4D345C");
    wallG.addColorStop(0.74, "#3A2842");
    wallG.addColorStop(1.0, "#211A28");
  }
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, W, H);

  // Subtle acoustic art-deco wall fluting + gold trim rails
  ctx.fillStyle = (isSlam || isCrack) ? "rgba(255,108,82,0.09)" : "rgba(255,220,148,0.09)";
  for (let px = W * 0.04; px < W; px += W * 0.065) {
    ctx.fillRect(px, H * 0.10, 6, H * 0.66);
  }
  ctx.fillStyle = (isSlam || isCrack) ? "rgba(232,102,78,0.42)" : "rgba(238,196,96,0.42)";
  ctx.fillRect(0, H * 0.34, W, 8);
  ctx.fillRect(0, H * 0.66, W, 10);

  // Layer 2: Rich cinema screen with atmospheric film imagery (NO blank empty solid box!)
  const scrX = W * 0.25;
  const scrY = H * 0.34;
  const scrW = W * 0.50;
  const scrH = H * 0.31;
  ctx.fillStyle = "#181C26";
  rr(ctx, scrX - 14, scrY - 14, scrW + 28, scrH + 28, 16);
  ctx.fill();

  const scrG = ctx.createRadialGradient(
    scrX + scrW * 0.5, scrY + scrH * 0.45, 16,
    scrX + scrW * 0.5, scrY + scrH * 0.45, scrW * 0.62
  );
  if (isSlam || isCrack) {
    scrG.addColorStop(0.0, "#8E343C");
    scrG.addColorStop(0.55, "#4E222E");
    scrG.addColorStop(1.0, "#2B1822");
  } else if (isBillion) {
    scrG.addColorStop(0.0, "#8B6930");
    scrG.addColorStop(0.55, "#4A3626");
    scrG.addColorStop(1.0, "#281E1E");
  } else if (isGlaze) {
    scrG.addColorStop(0.0, "#4B6FA8");
    scrG.addColorStop(0.52, "#2E436C");
    scrG.addColorStop(1.0, "#1D2842");
  } else {
    scrG.addColorStop(0.0, "#5C4280");
    scrG.addColorStop(0.55, "#362C58");
    scrG.addColorStop(1.0, "#201B38");
  }
  ctx.fillStyle = scrG;
  rr(ctx, scrX, scrY, scrW, scrH, 10);
  ctx.fill();

  // Clip animated cinema screen content cleanly inside frame
  ctx.save();
  rr(ctx, scrX, scrY, scrW, scrH, 10);
  ctx.clip();

  // Subtle classic film-reel sprocket strip borders inside top/bottom of screen
  ctx.fillStyle = "rgba(12,14,22,0.45)";
  ctx.fillRect(scrX, scrY, scrW, 24);
  ctx.fillRect(scrX, scrY + scrH - 24, scrW, 24);
  ctx.fillStyle = "rgba(255,236,184,0.28)";
  for (let sx = scrX + 12; sx < scrX + scrW - 12; sx += 28) {
    ctx.fillRect(sx, scrY + 5, 14, 14);
    ctx.fillRect(sx, scrY + scrH - 19, 14, 14);
  }

  // Sweeping spotlight fan / movie hype rays inside screen
  const rayColor = (isSlam || isCrack) ? "rgba(255,112,86,0.16)" : isBillion ? "rgba(255,222,110,0.20)" : isGlaze ? "rgba(132,208,255,0.18)" : "rgba(255,214,132,0.16)";
  for (let i = -3; i <= 3; i++) {
    const sway = Math.sin(T * 1.1 + i * 0.7) * 18;
    ctx.fillStyle = rayColor;
    ctx.beginPath();
    ctx.moveTo(scrX + scrW * 0.5, scrY + scrH);
    ctx.lineTo(scrX + scrW * (0.5 + i * 0.14) - 18 + sway, scrY);
    ctx.lineTo(scrX + scrW * (0.5 + i * 0.14) + 18 + sway, scrY);
    ctx.closePath();
    ctx.fill();
  }

  // Glaze mode: subtle faint comic theater audience & twinkling movie hype stars + film reel silhouette
  if (isGlaze) {
    // Rotating stylized film reel emblem high on screen
    ctx.save();
    ctx.translate(scrX + scrW * 0.5, scrY + scrH * 0.34);
    ctx.rotate(T * 0.45);
    ctx.strokeStyle = "rgba(176,224,255,0.18)";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, scrW * 0.22, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      fillEllipse(ctx, Math.cos(a) * scrW * 0.11, Math.sin(a) * scrW * 0.11, scrW * 0.045, scrW * 0.045);
    }
    ctx.restore();

    // Twinkling premiere sparkles
    for (let i = 0; i < 16; i++) {
      const sx = scrX + ((i * 73 + 22) % scrW);
      const sy = scrY + 34 + ((i * 53) % (scrH - 76));
      drawSparkleStar(ctx, sx, sy, 6 + (i % 3) * 3, "rgba(255,244,196,0.45)", T + i);
    }
  }

  // Billion-dollar studio flex backdrop art inside screen
  if (isBillion) {
    ctx.fillStyle = "rgba(255,220,104,0.22)";
    for (let i = 0; i < 18; i++) {
      const bx = scrX + ((i * 59 + 18) % scrW);
      const by = scrY + 38 + ((i * 47 + T * 48) % (scrH - 64));
      rr(ctx, bx, by, 26, 12, 3);
      ctx.fill();
    }
    ctx.fillStyle = "#FFE066";
    ctx.font = "900 32px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STUDIO FLEX", scrX + scrW * 0.5, scrY + scrH * 0.22);
    ctx.fillStyle = "#FFF4C2";
    ctx.font = "900 44px Poppins, sans-serif";
    ctx.fillText("$1,000,000,000", scrX + scrW * 0.5, scrY + scrH * 0.35);
    ctx.fillStyle = "rgba(255,216,102,0.85)";
    ctx.font = "800 22px Poppins, sans-serif";
    ctx.fillText("ZERO EXPLANATION BUDGET", scrX + scrW * 0.5, scrY + scrH * 0.46);
  }

  // Crack/slam mode: dramatic diagonal crack lines radiating from center behind poster
  if (isCrack || isSlam) {
    ctx.strokeStyle = isSlam ? "rgba(255,112,82,0.58)" : "rgba(255,190,120,0.45)";
    ctx.lineWidth = isSlam ? 5 : 3.5;
    ctx.beginPath();
    const cxS = scrX + scrW * 0.5;
    const cyS = scrY + scrH * 0.48;
    const rays = [[-0.45, -0.4], [0.42, -0.35], [-0.48, 0.32], [0.46, 0.38], [0.1, -0.48], [-0.14, 0.48]];
    for (const [dx, dy] of rays) {
      ctx.moveTo(cxS, cyS);
      ctx.lineTo(cxS + scrW * dx * 0.45, cyS + scrH * dy * 0.35);
      ctx.lineTo(cxS + scrW * dx, cyS + scrH * dy);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Warm theater marquee bulbs framing top/bottom of screen bay
  for (let i = 0; i <= 10; i++) {
    const bx = scrX + (scrW * i) / 10;
    const on = (Math.floor(T * 5) + i) % 2 === 0;
    ctx.fillStyle = on ? ((isSlam || isCrack) ? "#FF8266" : isBillion ? "#FFD84D" : "#FFE694") : "rgba(255,212,126,0.32)";
    fillEllipse(ctx, bx, scrY - 18, 6.5, 6.5);
    fillEllipse(ctx, bx, scrY + scrH + 18, 6.5, 6.5);
  }

  // Soft projector mist cone (vertical destination-in fade, radial <= 0.44w!)
  const beamColor = (isSlam || isCrack) ? "255,96,76" : isBillion ? "255,214,88" : isGlaze ? "128,196,255" : "255,214,126";
  drawFadedMist(ctx, W, H, (mctx) => {
    const rGlow = mctx.createRadialGradient(W * 0.5, H * 0.46, 10, W * 0.5, H * 0.46, W * 0.40);
    rGlow.addColorStop(0.0, `rgba(${beamColor},0.26)`);
    rGlow.addColorStop(0.55, `rgba(${beamColor},0.08)`);
    rGlow.addColorStop(1.0, `rgba(${beamColor},0)`);
    mctx.fillStyle = rGlow;
    mctx.fillRect(W * 0.06, H * 0.24, W * 0.88, H * 0.46);
  }, 0.0, 0.26, 0.82);

  // Draped crimson velvet curtains flanking left & right edges
  const drawCurtain = (startX, endX, dir) => {
    const curW = Math.abs(endX - startX);
    const cg = ctx.createLinearGradient(startX, 0, endX, 0);
    cg.addColorStop(0.0, "#4B1B24");
    cg.addColorStop(0.45, "#83293A");
    cg.addColorStop(1.0, "#3D151D");
    ctx.fillStyle = cg;
    ctx.fillRect(Math.min(startX, endX), 0, curW, H * 0.78);
    const folds = 6;
    for (let f = 0; f < folds; f++) {
      const fx = Math.min(startX, endX) + (curW * f) / folds;
      ctx.fillStyle = f % 2 === 0 ? "rgba(255,150,150,0.08)" : "rgba(20,6,10,0.22)";
      ctx.fillRect(fx, 0, curW / (folds * 1.8), H * 0.78);
    }
    ctx.strokeStyle = "#E8BC52";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? 0 : W, H * 0.56);
    ctx.quadraticCurveTo(endX - dir * curW * 0.2, H * 0.59, endX - dir * curW * 0.08, H * 0.53);
    ctx.stroke();
  };
  drawCurtain(0, W * 0.22, 1);
  drawCurtain(W, W * 0.78, -1);

  // Overhead scalloped valance banner across top
  ctx.fillStyle = "#6E2130";
  ctx.fillRect(0, 0, W, H * 0.26);
  ctx.fillStyle = "#8C2C3D";
  for (let vx = 0; vx < W; vx += W * 0.125) {
    fillEllipse(ctx, vx + W * 0.0625, H * 0.26, W * 0.07, H * 0.036);
  }
  ctx.fillStyle = "#E8BC52";
  ctx.fillRect(0, H * 0.245, W, 8);

  // Tiered theater seat silhouettes along lower band (rich depth without cluttering subtitles)
  const rng = mulberry32(701);
  ctx.fillStyle = isGlaze ? "#232538" : "#261B26";
  for (let sx = W * 0.12; sx < W * 0.88; sx += W * 0.095) {
    const sh = H * (0.046 + rng() * 0.012);
    rr(ctx, sx, H * 0.67 - sh * 0.3, W * 0.078, sh, 14);
    ctx.fill();
  }

  drawBakedCornerAO(ctx, W, H, 0.26);
}

export function createDoomsdayTheaterSet() {
  const root = new THREE.Group();

  floor(root, flatMat(0x462834), 38, 38);
  makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#4D2632";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(232,190,94,0.16)";
    c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        c.beginPath();
        c.moveTo(x + 32, y + 6);
        c.lineTo(x + 58, y + 32);
        c.lineTo(x + 32, y + 58);
        c.lineTo(x + 6, y + 32);
        c.closePath();
        c.stroke();
      }
    }
    c.fillStyle = "#6B202E";
    c.fillRect(w * 0.34, 0, w * 0.32, h);
    c.fillStyle = "#E6B948";
    c.fillRect(w * 0.35, 0, 10, h);
    c.fillRect(w * 0.65 - 10, 0, 10, h);
    const sg = c.createRadialGradient(w * 0.5, h * 0.44, 14, w * 0.5, h * 0.44, w * 0.34);
    sg.addColorStop(0.0, "rgba(255,222,140,0.32)");
    sg.addColorStop(1.0, "rgba(255,222,140,0)");
    c.fillStyle = sg;
    c.beginPath(); c.arc(w * 0.5, h * 0.44, w * 0.34, 0, Math.PI * 2); c.fill();
  }, 512);

  // Overscanned multiplane backdrops
  const bgHype = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawTheaterBackdrop(c, w, h, t, "hype"), 768);
  const bgGlaze = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawTheaterBackdrop(c, w, h, t, "glaze"), 768);
  const bgBillion = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawTheaterBackdrop(c, w, h, t, "billion"), 768);
  const bgCrack = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawTheaterBackdrop(c, w, h, t, "crack"), 768);
  const bgSlam = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawTheaterBackdrop(c, w, h, t, "slam"), 768);
  bgGlaze.visible = bgBillion.visible = bgCrack.visible = bgSlam.visible = false;
  addBackdropFill(root, 0x241a2a, -6.4, 5.2);

  // Flanking fluted art-deco theater columns (noShadow!)
  const sconceLights = [];
  for (const [px, pz] of [[-3.35, 1.0], [3.35, 1.0]]) {
    const col = box(root, flatMat(0x56323e), px, 3.6, pz, 0.56, 13.0, 0.56);
    col.userData.noShadow = true; col.castShadow = false;
    const trimBand = box(root, flatMat(0xc99c42), px * 0.94, 1.85, pz + 0.28, 0.62, 0.14, 0.08);
    trimBand.userData.noShadow = true; trimBand.castShadow = false;
    const sconce = box(root, glow(0xffe088), px * 0.91, 2.75, pz + 0.30, 0.12, 0.54, 0.08);
    sconce.userData.noShadow = true;
    sconceLights.push(sconce);
  }

  // Real 3D front velvet seat row framing corners in glaze mode
  const seatRow = group(root, 0, 0, 1.45);
  for (const sx of [-2.05, -1.35, 1.35, 2.05]) {
    const seatBack = box(seatRow, flatMat(0x6e2330), sx, 0.42, 0, 0.56, 0.84, 0.22);
    seatBack.userData.noShadow = true; seatBack.castShadow = false;
    const seatRim = box(seatRow, flatMat(0xc99c42), sx, 0.84, 0, 0.56, 0.05, 0.24);
    seatRim.userData.noShadow = true; seatRim.castShadow = false;
  }

  // Raised Goonsday parody poster safely ABOVE heads (y=3.18, compact w=2.35 h=3.08 so text never crops!)
  const posterGrp = group(root, 0, 3.18, -3.55);
  const posterArt = art(posterGrp, 0, 0, 0, 2.35, 3.08, (c, w, h, t) => drawGoonsdayPoster(c, w, h, t), 768);
  posterArt.renderOrder = 3;

  // Audience clap/seal comic bursts raised slightly higher & clear of hats/beanies
  const clapBurstGrp = group(root, 0, 2.66, -1.65);
  clapBurstGrp.visible = false;
  const clapArt = art(clapBurstGrp, 0, 0, 0, 3.65, 2.12, (c, w, h, t) => drawClapSealBurst(c, w, h, t), 768);
  clapArt.renderOrder = 7;

  // Giant tilted "PLOT HOLE!" slam stamp (for final S40 escalation!)
  const stampGrp = group(root, 0, 2.48, 0.42);
  stampGrp.visible = false;
  const stampArt = art(stampGrp, 0, 0, 0, 2.35, 1.56, (c, w, h, t) => drawPlotHoleStamp(c, w, h, t), 768);
  stampArt.renderOrder = 18;

  // Pre-slam warning crack burst for S39 (`plot_hole_crack`)
  const crackBurst = art(root, 0, 2.55, -0.6, 3.2, 2.2, (c, w, h, t) => {
    const T = num(t, 0);
    const pulse = 0.72 + 0.28 * Math.sin(T * 24);
    c.save();
    c.translate(w * 0.5, h * 0.5);
    const g = c.createRadialGradient(0, 0, 12, 0, 0, w * 0.40);
    g.addColorStop(0.0, `rgba(255,212,96,${pulse * 0.55})`);
    g.addColorStop(0.55, `rgba(255,72,56,${pulse * 0.34})`);
    g.addColorStop(1.0, "rgba(255,48,32,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, w * 0.40, 0, Math.PI * 2); c.fill();
    c.restore();
  }, 512);
  crackBurst.renderOrder = 11;
  crackBurst.visible = false;

  // Clapper pedestal — cleanly positioned FAR RIGHT clear of glazers/exec, hidden in `audience_glaze`!
  const pedestalTopY = 0.72;
  const clapperPed = group(root, 1.38, 0, -1.25);
  box(clapperPed, flatMat(0x4b312a), 0, pedestalTopY * 0.5, 0, 0.90, pedestalTopY, 0.58);
  box(clapperPed, flatMat(0xc99c42), 0, pedestalTopY - 0.03, 0, 0.96, 0.06, 0.64);
  const clapperSlot = group(clapperPed, 0, pedestalTopY, 0);

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/clapper_plot_hole.glb", clapperSlot, {
      targetHeight: 0.88,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.24,
    }),
  ]);

  const motes = put(root, createSoftMotes({
    count: 34, bounds: [9, 9, 4], origin: [0, 3.0, -1.8], color: 0xffdc8a, size: 0.062, speedY: 0.26, driftX: 0.24, opacity: 0.60, seed: 111,
  }));

  function applyMode(mode = "premiere_hype") {
    const isCrowd = mode === "premiere_crowd";
    const isGlaze = mode === "audience_glaze";
    const isBillion = mode === "billion_studio";
    const isCrack = mode === "plot_hole_crack";
    const isSlam = mode === "plot_hole_slam";

    bgHype.visible = !isGlaze && !isBillion && !isCrack && !isSlam;
    bgGlaze.visible = isGlaze;
    bgBillion.visible = isBillion;
    bgCrack.visible = isCrack;
    bgSlam.visible = isSlam;

    posterGrp.visible = !isGlaze && !isBillion;
    clapBurstGrp.visible = isGlaze;
    crackBurst.visible = isCrack;
    stampGrp.visible = isSlam;
    seatRow.visible = isGlaze;

    // Hide clapper podium in `premiere_crowd` (S01), `audience_glaze`, and `billion_studio`!
    clapperPed.visible = !isCrowd && !isGlaze && !isBillion;

    for (const s of sconceLights) {
      s.material.color.setHex((isSlam || isCrack) ? 0xff5a48 : isBillion ? 0xffd84d : isGlaze ? 0x7acbff : 0xffe088);
    }
    if (isSlam || isCrack) {
      clapperPed.position.set(1.18, 0, -1.15);
      clapperSlot.rotation.set(0, -0.22, isSlam ? -0.06 : 0.03);
    } else {
      clapperPed.position.set(1.38, 0, -1.35);
      clapperSlot.rotation.set(0, -0.22, 0);
    }
  }

  return {
    root,
    ready,
    meta: { pedestalTopY, clapperPos: [1.38, pedestalTopY, -1.35] },
    setMode({ mode = "premiere_hype" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "premiere_hype";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgHype.visible) bgHype.userData.redraw?.(T);
      if (bgGlaze.visible) bgGlaze.userData.redraw?.(T);
      if (bgBillion.visible) bgBillion.userData.redraw?.(T);
      if (bgCrack.visible) bgCrack.userData.redraw?.(T);
      if (bgSlam.visible) bgSlam.userData.redraw?.(T);
      if (posterGrp.visible) posterArt.userData.redraw?.(T);
      if (clapBurstGrp.visible) clapArt.userData.redraw?.(T);
      if (crackBurst.visible) crackBurst.userData.redraw?.(T);

      if (mode === "plot_hole_crack") {
        posterGrp.position.x = Math.sin(T * 42) * 0.04;
      } else {
        posterGrp.position.x = 0;
      }

      if (mode === "plot_hole_slam") {
        const drop = Math.min(1, Math.max(0, (T - 0.08) / 0.14));
        const ease = 1 - Math.pow(1 - drop, 3);
        stampGrp.visible = T >= 0.06;
        stampGrp.scale.setScalar(1.52 - 0.52 * ease);
        stampGrp.position.set(0, 2.48, 0.44);
        stampGrp.rotation.z = -0.09 + (1 - ease) * 0.20;
        stampArt.userData.redraw?.(T);
      }

      motes.userData.update(T);
    },
  };
}
