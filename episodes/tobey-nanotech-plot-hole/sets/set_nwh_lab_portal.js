// Bespoke Living Set 4: `nwh_lab_portal` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `liberty_night`, `trio_meet`, `handoff`
// Mounts Bob hero prop: `assets/models/nanotech_case.glb` on illuminated tilted Stark crate (`crateTopY = 0.66`)

import * as THREE from "three";
import { group, floor, art, put, box, flatMat, glow } from "../../../engine/sets/stage_kit.js";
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
  sanitizeDims,
} from "./_set_utils.js";
import {
  drawPortalRing,
  drawNanotechHexWave,
} from "../src/vfx_2d.js";

function drawLibertyNightBg(ctx, w, h, t, isHandoff = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  if (isHandoff) {
    skyG.addColorStop(0.0, "#242A48");
    skyG.addColorStop(0.44, "#404B74");
    skyG.addColorStop(0.74, "#313C5E");
    skyG.addColorStop(1.0, "#1E2538");
  } else {
    skyG.addColorStop(0.0, "#1D2842");
    skyG.addColorStop(0.42, "#32466E");
    skyG.addColorStop(0.66, "#4A5E84");
    skyG.addColorStop(1.0, "#202A40");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197 + 41) % W);
    const sy = ((i * 131 + 29) % (H * 0.44));
    const tw = 0.45 + 0.55 * Math.sin(T * 2.6 + i * 1.7);
    ctx.fillStyle = `rgba(255,248,220,${tw * 0.72})`;
    fillEllipse(ctx, sx, sy, 2 + (i % 2), 2 + (i % 2));
  }

  drawFadedMist(ctx, W, H, (mctx) => {
    mctx.fillStyle = "rgba(130,156,204,0.20)";
    fillEllipse(mctx, W * 0.28, H * 0.36, W * 0.22, H * 0.036);
    fillEllipse(mctx, W * 0.72, H * 0.39, W * 0.24, H * 0.032);
    const pGlow = mctx.createRadialGradient(W * 0.50, H * 0.49, 14, W * 0.50, H * 0.49, W * 0.40);
    pGlow.addColorStop(0.0, isHandoff ? "rgba(86,232,255,0.34)" : "rgba(255,176,66,0.34)");
    pGlow.addColorStop(0.55, isHandoff ? "rgba(56,162,255,0.12)" : "rgba(255,126,38,0.12)");
    pGlow.addColorStop(1.0, "rgba(255,112,32,0)");
    mctx.fillStyle = pGlow;
    mctx.fillRect(W * 0.08, H * 0.28, W * 0.84, H * 0.42);
  }, 0.0, 0.24, 0.82);

  const cx = W * 0.50;
  ctx.fillStyle = "#3E6B68";
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.14, H * 0.68);
  ctx.lineTo(cx - W * 0.11, H * 0.50);
  ctx.lineTo(cx + W * 0.11, H * 0.50);
  ctx.lineTo(cx + W * 0.14, H * 0.68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#4E827E";
  fillEllipse(ctx, cx, H * 0.46, W * 0.055, H * 0.036);
  for (let i = -3; i <= 3; i++) {
    const ang = -Math.PI * 0.5 + i * 0.34;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang - 0.12) * W * 0.048, H * 0.445 + Math.sin(ang - 0.12) * H * 0.025);
    ctx.lineTo(cx + Math.cos(ang) * W * 0.105, H * 0.445 + Math.sin(ang) * H * 0.062);
    ctx.lineTo(cx + Math.cos(ang + 0.12) * W * 0.048, H * 0.445 + Math.sin(ang + 0.12) * H * 0.025);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#4E827E"; ctx.fillRect(cx + W * 0.10, H * 0.38, 18, H * 0.14);
  ctx.fillStyle = "#FFB444"; fillEllipse(ctx, cx + W * 0.109, H * 0.365, 16, 22);
  drawSparkleStar(ctx, cx + W * 0.109, H * 0.36, 18, "#FFF4B2", T * 1.6);

  ctx.strokeStyle = "#5B6472";
  ctx.lineWidth = 7;
  for (const sx of [0.24, 0.36, 0.64, 0.76]) {
    ctx.beginPath(); ctx.moveTo(sx * W, H * 0.28); ctx.lineTo(sx * W, H * 0.72); ctx.stroke();
  }
  for (const sy of [0.36, 0.46, 0.56, 0.66]) {
    ctx.beginPath(); ctx.moveTo(W * 0.18, sy * H); ctx.lineTo(W * 0.82, sy * H); ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(116,128,144,0.62)";
  for (const bx of [0.24, 0.64]) {
    ctx.beginPath();
    ctx.moveTo(bx * W, H * 0.36); ctx.lineTo((bx + 0.12) * W, H * 0.46);
    ctx.moveTo((bx + 0.12) * W, H * 0.36); ctx.lineTo(bx * W, H * 0.46);
    ctx.moveTo(bx * W, H * 0.46); ctx.lineTo((bx + 0.12) * W, H * 0.56);
    ctx.moveTo((bx + 0.12) * W, H * 0.46); ctx.lineTo(bx * W, H * 0.56);
    ctx.stroke();
  }

  ctx.fillStyle = "#1D2A40"; ctx.fillRect(0, H * 0.68, W, H * 0.32);
  ctx.fillStyle = isHandoff ? "rgba(96,226,255,0.22)" : "rgba(255,196,92,0.20)";
  for (let i = 0; i < 6; i++) {
    const ry = H * (0.71 + i * 0.032);
    ctx.fillRect(W * (0.38 + Math.sin(T * 1.4 + i) * 0.04), ry, W * (0.24 - i * 0.02), 5);
  }

  drawBakedCornerAO(ctx, W, H, 0.28);
}

export function createNwhLabPortalSet() {
  const root = new THREE.Group();
  const crateTopY = 0.66;

  floor(root, flatMat(0x3a4350), 38, 38);
  makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#3E4856";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(24,30,38,0.44)";
    c.lineWidth = 5;
    for (let y = 0; y < h; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    const g = c.createRadialGradient(w * 0.5, h * 0.44, 16, w * 0.5, h * 0.44, w * 0.34);
    g.addColorStop(0.0, "rgba(255,180,68,0.34)");
    g.addColorStop(1.0, "rgba(255,180,68,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(w * 0.5, h * 0.44, w * 0.34, 0, Math.PI * 2); c.fill();
  }, 512);

  const bgNight = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawLibertyNightBg(c, w, h, t, false), 768);
  const bgHandoff = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawLibertyNightBg(c, w, h, t, true), 768);
  bgHandoff.visible = false;
  addBackdropFill(root, 0x1c263b, -6.4, 5.2);

  for (const px of [-3.25, 3.25]) {
    const leg = box(root, flatMat(0x525d6d), px, 3.8, 0.9, 0.34, 13.0, 0.34);
    leg.userData.noShadow = true; leg.castShadow = false;
    const beacon = box(root, glow(0xffaa3a), px * 0.94, 3.1, 1.08, 0.14, 0.18, 0.14);
    beacon.userData.noShadow = true;
  }

  const portalGrp = group(root, 0, 1.95, -2.05);
  const portalArt = art(portalGrp, 0, 0, 0, 3.65, 3.65, (c, w, h, t) => drawPortalRing(c, w, h, t), 768);
  portalArt.renderOrder = 3;

  const hexWave = art(root, 0, 1.75, -1.05, 3.2, 2.2, (c, w, h, t) => drawNanotechHexWave(c, w, h, t), 512);
  hexWave.renderOrder = 8;
  hexWave.visible = false;

  // Illuminated tilted Stark supply crate (`handoff`, top at y = 0.66) so brightened `nanotech_case.glb` pops unmistakably!
  const crateGrp = group(root, 0.0, 0, -0.55);
  box(crateGrp, flatMat(0x566478), 0, crateTopY * 0.5, 0, 1.12, crateTopY, 0.78);
  const crateStripe = box(crateGrp, glow(0x58e8ff), 0, crateTopY - 0.05, 0.40, 1.14, 0.07, 0.05);
  crateStripe.userData.noShadow = true;
  const crateTopPad = box(crateGrp, glow(0x3bc2e8), 0, crateTopY + 0.01, 0, 1.02, 0.025, 0.70);
  crateTopPad.userData.noShadow = true;

  // Soft warm-cyan radial halo directly behind briefcase
  const caseHalo = art(crateGrp, 0, crateTopY + 0.28, -0.22, 1.56, 1.12, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.44);
    g.addColorStop(0.0, "rgba(128,246,255,0.78)");
    g.addColorStop(0.55, "rgba(255,212,112,0.34)");
    g.addColorStop(1.0, "rgba(66,198,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 256);
  caseHalo.renderOrder = 4;

  const caseRimLight = new THREE.PointLight(0x88f4ff, 3.2, 5.5, 1.5);
  caseRimLight.position.set(0, crateTopY + 0.85, 0.75);
  crateGrp.add(caseRimLight);

  const caseSlot = group(crateGrp, 0, crateTopY + 0.02, 0);
  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/nanotech_case.glb", caseSlot, {
      targetWidth: 0.96,
      x: 0,
      groundY: 0,
      z: 0,
      rotX: 0.28, // tilted visibly toward camera so cyan vents & brushed silver top face viewer!
      rotY: 0.08,
      glowColor: 0x4ee8ff,
    }),
  ]);

  const motes = put(root, createSoftMotes({
    count: 34, bounds: [9, 9, 4], origin: [0, 2.6, -1.8], color: 0xffb844, size: 0.065, speedY: 0.34, driftX: 0.28, opacity: 0.68, seed: 441,
  }));

  function applyMode(mode = "liberty_night") {
    const isHandoff = mode === "handoff";
    const isTrio = mode === "trio_meet";
    bgNight.visible = !isHandoff;
    bgHandoff.visible = isHandoff;
    portalGrp.visible = !isHandoff;
    hexWave.visible = isHandoff;
    crateGrp.visible = isHandoff;
    if (isTrio) {
      portalGrp.position.set(0, 2.05, -2.55);
      portalGrp.scale.setScalar(0.88);
    } else {
      portalGrp.position.set(0, 1.98, -2.15);
      portalGrp.scale.setScalar(1.0);
    }
  }

  return {
    root,
    ready,
    meta: { crateTopY, casePos: [0, crateTopY, -0.55] },
    setMode({ mode = "liberty_night" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "liberty_night";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgNight.visible) bgNight.userData.redraw?.(T);
      if (bgHandoff.visible) bgHandoff.userData.redraw?.(T);
      if (portalGrp.visible) portalArt.userData.redraw?.(T);
      if (hexWave.visible) hexWave.userData.redraw?.(T);

      if (mode === "handoff") {
        caseSlot.position.y = crateTopY + 0.03 + Math.sin(T * 3.0) * 0.025;
      }

      motes.userData.update(T);
    },
  };
}
