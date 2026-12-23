// Bespoke Living Set 5: `doomsday_battle` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `rain_clash`, `wolverine_clash`, `nanotech_reveal`, `nanotech_outdated`, `explain_screen`
// Mounts Bob hero prop: `assets/models/iron_spider_pod.glb` (nanotech energy rig showcase)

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
  drawClawSlashVfx,
  drawNanotechHexWave,
  drawUpgradedNanoHud,
  drawOutdatedHud,
  drawSuitGlitchVfx,
} from "../src/vfx_2d.js";

function drawBattleArenaBg(ctx, w, h, t, variant = "fire") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isNano = variant === "nanotech";
  const isOutdated = variant === "outdated";

  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  if (isNano) {
    skyG.addColorStop(0.0, "#1D3148");
    skyG.addColorStop(0.38, "#315374");
    skyG.addColorStop(0.66, "#3C6282");
    skyG.addColorStop(1.0, "#202D3E");
  } else if (isOutdated) {
    skyG.addColorStop(0.0, "#2A2438");
    skyG.addColorStop(0.40, "#463648");
    skyG.addColorStop(0.66, "#5C4044");
    skyG.addColorStop(1.0, "#252028");
  } else {
    skyG.addColorStop(0.0, "#35262B");
    skyG.addColorStop(0.36, "#663A32");
    skyG.addColorStop(0.62, "#8C4D36");
    skyG.addColorStop(1.0, "#322424");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, W, H);

  // Soft painterly multi-stop storm clouds & fiery billowing ash plumes (ZERO flat overlapping oval discs!)
  drawFadedMist(ctx, W, H, (mctx) => {
    const rng = mulberry32(isNano ? 511 : 512);
    for (let i = 0; i < 10; i++) {
      const cx = W * (0.08 + i * 0.095 + Math.sin(T * 0.35 + i * 1.1) * 0.02);
      const cy = H * (0.28 + rng() * 0.14);
      const r = W * (0.14 + rng() * 0.10);
      const cg = mctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
      if (isNano) {
        cg.addColorStop(0.0, "rgba(116,226,255,0.22)");
        cg.addColorStop(0.55, "rgba(56,128,196,0.14)");
        cg.addColorStop(1.0, "rgba(32,68,118,0)");
      } else if (isOutdated) {
        cg.addColorStop(0.0, "rgba(176,124,148,0.22)");
        cg.addColorStop(0.55, "rgba(96,56,74,0.14)");
        cg.addColorStop(1.0, "rgba(42,26,38,0)");
      } else {
        cg.addColorStop(0.0, "rgba(255,152,78,0.26)");
        cg.addColorStop(0.50, "rgba(164,72,48,0.18)");
        cg.addColorStop(1.0, "rgba(72,34,30,0)");
      }
      mctx.fillStyle = cg;
      mctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    const coreG = mctx.createRadialGradient(W * 0.5, H * 0.48, 12, W * 0.5, H * 0.48, W * 0.42);
    if (isNano) {
      coreG.addColorStop(0.0, "rgba(86,238,255,0.44)");
      coreG.addColorStop(0.55, "rgba(56,158,236,0.16)");
      coreG.addColorStop(1.0, "rgba(40,120,200,0)");
    } else if (isOutdated) {
      coreG.addColorStop(0.0, "rgba(255,184,78,0.34)");
      coreG.addColorStop(0.55, "rgba(232,88,68,0.16)");
      coreG.addColorStop(1.0, "rgba(120,38,38,0)");
    } else {
      coreG.addColorStop(0.0, "rgba(255,168,72,0.44)");
      coreG.addColorStop(0.55, "rgba(232,78,38,0.18)");
      coreG.addColorStop(1.0, "rgba(180,48,24,0)");
    }
    mctx.fillStyle = coreG;
    mctx.fillRect(W * 0.06, H * 0.25, W * 0.88, H * 0.46);
  }, 0.0, 0.22, 0.82);

  // Subtle floating fiery ash embers across sky
  for (let i = 0; i < 22; i++) {
    const ex = ((i * 83 + T * 48) % W);
    const ey = H * 0.66 - ((i * 97 + T * 120) % (H * 0.40));
    const er = 2.0 + (i % 3);
    ctx.fillStyle = isNano ? "rgba(126,242,255,0.68)" : "rgba(255,198,108,0.72)";
    fillEllipse(ctx, ex, ey, er, er);
  }

  // Ruined city arches & jagged girders
  ctx.fillStyle = isNano ? "#2A394D" : "#442C2B";
  const ruins = [
    [0.06, 0.26, 0.14], [0.22, 0.18, 0.11], [0.37, 0.14, 0.10],
    [0.54, 0.16, 0.09], [0.68, 0.22, 0.12], [0.82, 0.28, 0.14],
  ];
  for (const [rx, rh, rw] of ruins) {
    ctx.fillRect(rx * W, H * (0.68 - rh), rw * W, H * rh + 16);
    ctx.fillStyle = isNano ? "rgba(84,224,255,0.22)" : "rgba(255,156,74,0.28)";
    for (let wy = 0.04; wy < rh - 0.04; wy += 0.045) {
      ctx.fillRect((rx + 0.025) * W, H * (0.68 - wy), (rw - 0.05) * W, 12);
    }
    ctx.fillStyle = isNano ? "#2A394D" : "#442C2B";
  }

  // Diagonal broken steel beam silhouette behind clash
  ctx.save();
  ctx.translate(W * 0.34, H * 0.56);
  ctx.rotate(-0.34);
  ctx.fillStyle = "#3A2C30";
  rr(ctx, 0, -14, W * 0.36, 28, 4);
  ctx.fill();
  ctx.restore();

  // Animated diagonal battle rain streaks
  ctx.strokeStyle = isNano ? "rgba(182,240,255,0.42)" : "rgba(255,222,196,0.34)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 42; i++) {
    const rx = ((i * 89 + T * 160) % (W + 120)) - 60;
    const ry = ((i * 113 + T * 520) % (H * 0.78));
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 18, ry + 54);
  }
  ctx.stroke();

  ctx.fillStyle = isNano ? "#222E3D" : "#342423";
  ctx.fillRect(0, H * 0.68, W, H * 0.32);

  drawBakedCornerAO(ctx, W, H, 0.28);
}

function drawExplainScreenBackdrop(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const pulse = 0.85 + 0.15 * Math.sin(T * 5.0);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.44);
  // Cracked glowing cinema/TV frame
  ctx.fillStyle = "#182030";
  rr(ctx, -W * 0.42, -H * 0.36, W * 0.84, H * 0.68, 28);
  ctx.fill();
  ctx.strokeStyle = "#5CE4FF";
  ctx.lineWidth = 14;
  rr(ctx, -W * 0.42, -H * 0.36, W * 0.84, H * 0.68, 28);
  ctx.stroke();

  // Inner blue static glow + giant bold glowing "?"
  ctx.fillStyle = "rgba(42,68,104,0.88)";
  rr(ctx, -W * 0.37, -H * 0.30, W * 0.74, H * 0.56, 18);
  ctx.fill();

  // Subtle TV scanlines
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let sy = -H * 0.28; sy < H * 0.24; sy += 16) {
    ctx.fillRect(-W * 0.36, sy, W * 0.72, 4);
  }

  ctx.fillStyle = `rgba(255,224,102,${pulse})`;
  ctx.font = "900 220px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", 0, -H * 0.04);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 26px Poppins, sans-serif";
  ctx.fillText("EXPLAIN IT ON SCREEN!", 0, H * 0.19);
  drawSparkleStar(ctx, -W * 0.26, -H * 0.18, 16, "#FFE066", T * 1.4);
  drawSparkleStar(ctx, W * 0.26, -H * 0.12, 14, "#5CE4FF", -T * 1.2);

  // Diagonal red crack line over frame corner
  ctx.strokeStyle = "#FF4838";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(W * 0.24, -H * 0.36);
  ctx.lineTo(W * 0.14, -H * 0.18);
  ctx.lineTo(W * 0.22, -H * 0.06);
  ctx.lineTo(W * 0.08, H * 0.12);
  ctx.stroke();
  ctx.restore();
}

export function createDoomsdayBattleSet() {
  const root = new THREE.Group();

  floor(root, flatMat(0x3a3234), 38, 38);
  const floorFire = makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#3A3132";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(20,14,16,0.52)";
    c.lineWidth = 5;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 88) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    const g = c.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.45, w * 0.36);
    g.addColorStop(0.0, "rgba(255,134,54,0.34)");
    g.addColorStop(1.0, "rgba(255,134,54,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(w * 0.5, h * 0.45, w * 0.36, 0, Math.PI * 2); c.fill();
  }, 512);

  const floorNano = makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#263240";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(16,22,30,0.52)";
    c.lineWidth = 5;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 88) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    const g = c.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.45, w * 0.36);
    g.addColorStop(0.0, "rgba(78,232,255,0.40)");
    g.addColorStop(1.0, "rgba(78,232,255,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(w * 0.5, h * 0.45, w * 0.36, 0, Math.PI * 2); c.fill();
  }, 512, 0.017);
  floorNano.visible = false;

  const bgFire = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawBattleArenaBg(c, w, h, t, "fire"), 768);
  const bgNano = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawBattleArenaBg(c, w, h, t, "nanotech"), 768);
  const bgOutdated = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawBattleArenaBg(c, w, h, t, "outdated"), 768);
  bgNano.visible = false;
  bgOutdated.visible = false;
  addBackdropFill(root, 0x2a1f22, -6.4, 5.2);

  for (const [px, hP] of [[-3.35, 12.2], [3.35, 11.4]]) {
    const pil = box(root, flatMat(0x4c4042), px, hP * 0.5 - 0.5, 1.0, 0.58, hP, 0.58);
    pil.userData.noShadow = true; pil.castShadow = false;
  }

  for (const [rx, rz, rw, rh] of [[-2.0, -1.6, 1.15, 0.52], [2.1, -1.5, 1.05, 0.44]]) {
    const slab = box(root, flatMat(0x524646), rx, rh * 0.5, rz, rw, rh, 0.85);
    slab.rotation.z = rx < 0 ? 0.14 : -0.12;
  }

  // Nanotech reveal hero Bob pod with crisp rim light (`nanotech_reveal`)
  const podGrp = group(root, 0, 1.02, -1.55);
  podGrp.visible = false;
  const podRim = new THREE.PointLight(0x7ef2ff, 3.4, 6.0, 1.4);
  podRim.position.set(0, 0.85, 1.15);
  podGrp.add(podRim);
  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/iron_spider_pod.glb", podGrp, {
      targetHeight: 1.56,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: 0,
      glowColor: 0x4ee8ff,
    }),
  ]);

  // Wolverine triple claw slash VFX burst (`wolverine_clash`) shifted left between actors so zero eye overlap!
  const clawVfx = art(root, -0.32, 1.14, 0.36, 1.85, 1.35, (c, w, h, t) => drawClawSlashVfx(c, w, h, t), 512);
  clawVfx.renderOrder = 16;
  clawVfx.visible = false;

  // Nanotech hex wave shimmer (`nanotech_reveal` & `nanotech_outdated`)
  const hexWave = art(root, 0, 1.68, -0.52, 3.35, 3.35, (c, w, h, t) => drawNanotechHexWave(c, w, h, t), 768);
  hexWave.renderOrder = 8;
  hexWave.visible = false;

  // S20: Shiny upgraded Stark Nanotech HUD (ZERO "OUTDATED" text!)
  const upgradedHud = art(root, 0.0, 2.52, 0.25, 2.48, 0.96, (c, w, h, t) => drawUpgradedNanoHud(c, w, h, t), 512);
  upgradedHud.renderOrder = 14;
  upgradedHud.visible = false;

  // S32: Outdated v1.0 glitch HUD + crackling suit glitch sparks
  const outdatedHud = art(root, 0.0, 2.52, 0.25, 2.35, 0.96, (c, w, h, t) => drawOutdatedHud(c, w, h, t), 512);
  outdatedHud.renderOrder = 14;
  outdatedHud.visible = false;

  const glitchVfx = art(root, 0.0, 1.35, 0.32, 2.15, 2.15, (c, w, h, t) => drawSuitGlitchVfx(c, w, h, t), 512);
  glitchVfx.renderOrder = 15;
  glitchVfx.visible = false;

  // S38: Cracked glowing cinema screen + "?" behind Tobey ("Until they explain it on screen")
  const explainCard = art(root, 0.0, 2.48, -1.35, 3.15, 2.45, (c, w, h, t) => drawExplainScreenBackdrop(c, w, h, t), 512);
  explainCard.renderOrder = 6;
  explainCard.visible = false;

  const emberMotes = put(root, createSoftMotes({
    count: 38, bounds: [9, 9, 4], origin: [0, 2.8, -1.5], color: 0xff8c38, size: 0.068, speedY: 0.42, driftX: 0.32, opacity: 0.72, seed: 551,
  }));
  const nanoMotes = put(root, createSoftMotes({
    count: 36, bounds: [9, 9, 4], origin: [0, 2.8, -1.5], color: 0x52ebff, size: 0.065, speedY: 0.32, driftX: 0.26, opacity: 0.70, seed: 552,
  }));
  nanoMotes.visible = false;

  const rimL = box(root, glow(0xff7230), -2.5, 0.14, -2.4, 0.85, 0.12, 0.24);
  const rimR = box(root, glow(0xff7230), 2.5, 0.14, -2.4, 0.85, 0.12, 0.24);
  rimL.userData.noShadow = rimR.userData.noShadow = true;

  function applyMode(mode = "rain_clash") {
    const isNano = mode === "nanotech_reveal";
    const isOutdated = mode === "nanotech_outdated";
    const isWolv = mode === "wolverine_clash";
    const isExplain = mode === "explain_screen";

    bgFire.visible = !isNano && !isOutdated;
    bgNano.visible = isNano;
    bgOutdated.visible = isOutdated;

    emberMotes.visible = !isNano && !isOutdated;
    nanoMotes.visible = isNano || isOutdated;

    podGrp.visible = isNano;
    hexWave.visible = isNano || isOutdated;
    upgradedHud.visible = isNano;
    outdatedHud.visible = isOutdated;
    glitchVfx.visible = isOutdated;
    clawVfx.visible = isWolv;
    explainCard.visible = isExplain;

    rimL.material.color.setHex(isNano ? 0x4ee8ff : isOutdated ? 0xffb84d : 0xff7230);
    rimR.material.color.setHex(isNano ? 0x4ee8ff : isOutdated ? 0xffb84d : 0xff7230);
    floorFire.visible = !isNano && !isOutdated;
    floorNano.visible = isNano || isOutdated;
  }

  return {
    root,
    ready,
    meta: { podPos: [0, 1.02, -1.55] },
    setMode({ mode = "rain_clash" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "rain_clash";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgFire.visible) bgFire.userData.redraw?.(T);
      if (bgNano.visible) bgNano.userData.redraw?.(T);
      if (bgOutdated.visible) bgOutdated.userData.redraw?.(T);
      if (clawVfx.visible) clawVfx.userData.redraw?.(T);
      if (hexWave.visible) hexWave.userData.redraw?.(T);
      if (upgradedHud.visible) upgradedHud.userData.redraw?.(T);
      if (outdatedHud.visible) outdatedHud.userData.redraw?.(T);
      if (glitchVfx.visible) glitchVfx.userData.redraw?.(T);
      if (explainCard.visible) explainCard.userData.redraw?.(T);

      if (mode === "nanotech_reveal") {
        podGrp.position.y = 1.02 + Math.sin(T * 2.6) * 0.04;
      }

      if (emberMotes.visible) emberMotes.userData.update(T);
      if (nanoMotes.visible) nanoMotes.userData.update(T);
    },
  };
}
