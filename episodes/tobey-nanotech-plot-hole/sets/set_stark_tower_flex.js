// Bespoke Living Set 3: `stark_tower_flex` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `split_contrast`, `never_met`, `flex_rich`, `miles_away`, `hand_me_down`
// Mounts Bob hero props:
//   - `assets/models/iron_spider_pod.glb` on illuminated pedestal (`pedestalTopY = 0.78`)
//   - `assets/models/nanotech_case.glb` on rim-lit glass plinth (`caseTopY = 0.68`)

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
  drawZeroMeetingsBadge,
  drawBillionVaultGraphic,
  drawDistanceMap,
  drawHandMeDownTag,
} from "../src/vfx_2d.js";

function drawStarkPenthouseBg(ctx, w, h, t, variant = "penthouse") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isSplit = variant === "split";
  const isNever = variant === "never";

  if (isSplit) {
    const leftG = ctx.createLinearGradient(0, 0, 0, H);
    leftG.addColorStop(0.0, "#5E4332");
    leftG.addColorStop(0.55, "#825B42");
    leftG.addColorStop(1.0, "#463124");
    ctx.fillStyle = leftG;
    ctx.fillRect(0, 0, W * 0.5, H);
    ctx.fillStyle = "rgba(116,58,42,0.42)";
    for (let r = 0; r < 24; r++) {
      const y = H * 0.16 + r * 38;
      const off = (r % 2) * 32;
      for (let c = 0; c < 6; c++) ctx.fillRect(c * 72 + off - 12, y, 62, 26);
    }

    const rightG = ctx.createLinearGradient(0, 0, 0, H);
    rightG.addColorStop(0.0, "#213654");
    rightG.addColorStop(0.45, "#365B88");
    rightG.addColorStop(0.76, "#2A476A");
    rightG.addColorStop(1.0, "#1A2B42");
    ctx.fillStyle = rightG;
    ctx.fillRect(W * 0.5, 0, W * 0.5, H);
    ctx.strokeStyle = "rgba(148,220,255,0.28)";
    ctx.lineWidth = 4;
    for (let x = W * 0.56; x < W; x += W * 0.11) {
      ctx.beginPath(); ctx.moveTo(x, H * 0.14); ctx.lineTo(x, H * 0.72); ctx.stroke();
    }
    for (let y = H * 0.24; y < H * 0.72; y += H * 0.11) {
      ctx.beginPath(); ctx.moveTo(W * 0.5, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.fillStyle = "#FFE066"; ctx.fillRect(W * 0.5 - 5, 0, 10, H);
    ctx.fillStyle = "#FFF8CC"; ctx.fillRect(W * 0.5 - 2, 0, 4, H);
    drawBakedCornerAO(ctx, W, H, 0.26);
    return;
  }

  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  if (isNever) {
    skyG.addColorStop(0.0, "#242D44");
    skyG.addColorStop(0.42, "#464C6B");
    skyG.addColorStop(0.72, "#353A52");
    skyG.addColorStop(1.0, "#1E2232");
  } else {
    skyG.addColorStop(0.0, "#1C2F4C");
    skyG.addColorStop(0.36, "#365B8C");
    skyG.addColorStop(0.58, "#5F8BB8");
    skyG.addColorStop(0.74, "#2F4868");
    skyG.addColorStop(1.0, "#1B293D");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, W, H);

  drawFadedMist(ctx, W, H, (mctx) => {
    mctx.fillStyle = isNever ? "rgba(182,190,224,0.22)" : "rgba(164,224,255,0.24)";
    fillEllipse(mctx, W * 0.34, H * 0.38, W * 0.22, H * 0.03);
    fillEllipse(mctx, W * 0.66, H * 0.42, W * 0.24, H * 0.032);
    const rg = mctx.createRadialGradient(W * 0.5, H * 0.48, 12, W * 0.5, H * 0.48, W * 0.42);
    rg.addColorStop(0.0, isNever ? "rgba(255,112,96,0.28)" : "rgba(96,222,255,0.34)");
    rg.addColorStop(1.0, "rgba(96,222,255,0)");
    mctx.fillStyle = rg;
    mctx.fillRect(W * 0.06, H * 0.26, W * 0.88, H * 0.44);
  }, 0.0, 0.24, 0.80);

  const towers = [
    [0.08, 0.16, 0.09], [0.18, 0.21, 0.08], [0.27, 0.13, 0.10],
    [0.39, 0.24, 0.09], [0.49, 0.18, 0.08], [0.58, 0.26, 0.09],
    [0.69, 0.15, 0.10], [0.80, 0.20, 0.09], [0.90, 0.14, 0.09],
  ];
  for (const [tx, th, tw] of towers) {
    ctx.fillStyle = "#26364F";
    ctx.fillRect(tx * W, H * (0.68 - th), tw * W, H * th + 20);
    ctx.fillStyle = "rgba(182,232,255,0.44)";
    for (let wy = 0.03; wy < th - 0.02; wy += 0.028) {
      for (let wx = tx + 0.012; wx < tx + tw - 0.015; wx += 0.024) {
        if ((Math.floor(wx * 90 + wy * 120) % 2) === 0) {
          ctx.fillRect(wx * W, H * (0.68 - wy), 6, 8);
        }
      }
    }
  }

  if (!isNever) {
    const cx = W * 0.50;
    const cy = H * 0.43;
    const pulse = 0.86 + 0.14 * Math.sin(T * 3.4);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = "#62E4FF";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, W * 0.11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#BCEEFF";
    ctx.font = "900 108px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("A", cx, cy + 4);
    drawSparkleStar(ctx, cx + W * 0.08, cy - W * 0.07, 14, "#FFFFFF", T * 1.2);
    ctx.restore();
  }

  ctx.fillStyle = "#34445B"; ctx.fillRect(0, 0, W, H * 0.24);
  ctx.fillStyle = "#485C7A"; ctx.fillRect(0, H * 0.235, W, 14);
  for (const mx of [0.22, 0.50, 0.78]) {
    ctx.fillStyle = "rgba(44,58,80,0.68)";
    ctx.fillRect(mx * W - 6, H * 0.24, 12, H * 0.50);
  }
  ctx.fillStyle = isNever ? "#FF6E5C" : "#5CE4FF";
  ctx.fillRect(0, H * 0.245, W, 6);
  ctx.fillRect(0, H * 0.68, W, 6);
  ctx.fillStyle = "#2E3C52"; ctx.fillRect(0, H * 0.685, W, H * 0.32);

  drawBakedCornerAO(ctx, W, H, 0.24);
}

export function createStarkTowerFlexSet() {
  const root = new THREE.Group();
  const pedestalTopY = 0.78;
  const caseTopY = 0.68;

  floor(root, flatMat(0x2d3a4e), 38, 38);
  makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#2E3D52";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(104,226,255,0.22)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 72) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 72) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    const g = c.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.45, w * 0.36);
    g.addColorStop(0.0, "rgba(88,220,255,0.34)");
    g.addColorStop(1.0, "rgba(88,220,255,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(w * 0.5, h * 0.45, w * 0.36, 0, Math.PI * 2); c.fill();
  }, 512);

  const bgPenthouse = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawStarkPenthouseBg(c, w, h, t, "penthouse"), 768);
  const bgSplit = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawStarkPenthouseBg(c, w, h, t, "split"), 768);
  const bgNever = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawStarkPenthouseBg(c, w, h, t, "never"), 768);
  bgSplit.visible = false;
  bgNever.visible = false;
  addBackdropFill(root, 0x1e2b3e, -6.4, 5.2);

  const ledStrips = [];
  for (const px of [-3.35, 3.35]) {
    const col = box(root, flatMat(0x3a4a62), px, 3.6, 1.0, 0.50, 13.0, 0.50);
    col.userData.noShadow = true; col.castShadow = false;
    const led = box(root, glow(0x5ae4ff), px * 0.91, 3.2, 1.26, 0.08, 8.8, 0.06);
    led.userData.noShadow = true;
    ledStrips.push(led);
  }

  // Right sleek pedestal holding Bob `iron_spider_pod.glb` (top at y = 0.78)
  const spiderPedGrp = group(root, 1.32, 0, -1.65);
  box(spiderPedGrp, flatMat(0x36445a), 0, pedestalTopY * 0.5, 0, 0.98, pedestalTopY, 0.80);
  const pedTrim = box(spiderPedGrp, glow(0x5ce6ff), 0, pedestalTopY - 0.03, 0, 1.06, 0.05, 0.88);
  pedTrim.userData.noShadow = true;
  const spiderPodSlot = group(spiderPedGrp, 0, pedestalTopY, 0);

  // Left rim-lit plinth holding Bob `nanotech_case.glb` (top at y = 0.68) with bright cyan halo behind case!
  const casePedGrp = group(root, -1.24, 0, -1.45);
  box(casePedGrp, flatMat(0x4a5d78), 0, caseTopY * 0.5, 0, 1.00, caseTopY, 0.76);
  const caseTrim = box(casePedGrp, glow(0xffd258), 0, caseTopY - 0.03, 0, 1.08, 0.06, 0.84);
  caseTrim.userData.noShadow = true;
  const caseHalo = art(casePedGrp, 0, caseTopY + 0.25, -0.22, 1.48, 1.02, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.44);
    g.addColorStop(0.0, "rgba(104,238,255,0.68)");
    g.addColorStop(0.55, "rgba(66,198,255,0.24)");
    g.addColorStop(1.0, "rgba(66,198,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 256);
  caseHalo.renderOrder = 2;
  const caseRimLight = new THREE.PointLight(0x88f2ff, 2.8, 5.5, 1.6);
  caseRimLight.position.set(0, caseTopY + 0.72, 0.65);
  casePedGrp.add(caseRimLight);
  const caseSlot = group(casePedGrp, 0, caseTopY, 0);

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/iron_spider_pod.glb", spiderPodSlot, {
      targetHeight: 1.00,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.22,
      glowColor: 0x4ee8ff,
    }),
    mountNormalizedBobProp("assets/models/nanotech_case.glb", caseSlot, {
      targetWidth: 0.90,
      x: 0,
      groundY: 0,
      z: 0,
      rotX: 0.16,
      rotY: 0.18,
      glowColor: 0x4ee8ff,
    }),
  ]);

  // Mode-specific VFX cards — sized strictly inside 9:16 safe margins even on close-up S07!
  const zeroBadge = art(root, 0, 2.74, -0.68, 2.18, 1.12, (c, w, h, t) => drawZeroMeetingsBadge(c, w, h, t), 512);
  zeroBadge.renderOrder = 14;
  zeroBadge.visible = false;

  const vaultCard = art(root, 0.0, 2.86, -1.85, 3.05, 1.40, (c, w, h, t) => drawBillionVaultGraphic(c, w, h, t), 768);
  vaultCard.renderOrder = 8;
  vaultCard.visible = false;

  const distMap = art(root, 0, 2.66, -1.25, 3.45, 2.04, (c, w, h, t) => drawDistanceMap(c, w, h, t), 768);
  distMap.renderOrder = 9;
  distMap.visible = false;

  // Hand-me-down tag cleanly SOLO (removed colliding compareCards behind it!)
  const handMeTag = art(root, 0, 2.72, 0.18, 2.48, 1.22, (c, w, h, t) => drawHandMeDownTag(c, w, h, t), 768);
  handMeTag.renderOrder = 15;
  handMeTag.visible = false;

  const motes = put(root, createSoftMotes({
    count: 28, bounds: [9, 9, 4], origin: [0, 2.8, -1.8], color: 0x72ebff, size: 0.055, speedY: 0.22, driftX: 0.22, opacity: 0.56, seed: 331,
  }));

  function applyMode(mode = "flex_rich") {
    const isSplit = mode === "split_contrast";
    const isNever = mode === "never_met";
    const isFlex = mode === "flex_rich";
    const isMiles = mode === "miles_away";
    const isHand = mode === "hand_me_down";

    bgPenthouse.visible = !isSplit && !isNever;
    bgSplit.visible = isSplit;
    bgNever.visible = isNever;

    zeroBadge.visible = isNever;
    vaultCard.visible = isFlex;
    distMap.visible = isMiles;
    handMeTag.visible = isHand;

    // Hide pedestals behind characters where they previously sprouted like "crab antlers"!
    spiderPedGrp.visible = isFlex;
    casePedGrp.visible = isFlex || isHand;

    if (isHand) {
      // Showcase glowing hand-me-down briefcase neatly centered low between Tom & Peter!
      casePedGrp.position.set(0.0, 0, -0.78);
      casePedGrp.scale.setScalar(0.92);
    } else if (isFlex) {
      spiderPedGrp.position.set(1.36, 0, -1.68);
      spiderPedGrp.scale.setScalar(0.90);
      casePedGrp.position.set(-1.30, 0, -1.55);
      casePedGrp.scale.setScalar(1.0);
    }

    for (const ls of ledStrips) {
      ls.material.color.setHex(isNever ? 0xff5a4c : isHand ? 0xffd258 : 0x5ae4ff);
    }
    pedTrim.material.color.setHex(0x5ce6ff);
    caseTrim.material.color.setHex(isHand ? 0xffd258 : 0x5ce6ff);
  }

  return {
    root,
    ready,
    meta: {
      pedestalTopY,
      caseTopY,
      spiderPedPos: [1.36, pedestalTopY, -1.68],
      casePedPos: [-1.30, caseTopY, -1.55],
    },
    setMode({ mode = "flex_rich" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "flex_rich";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgPenthouse.visible) bgPenthouse.userData.redraw?.(T);
      if (bgSplit.visible) bgSplit.userData.redraw?.(T);
      if (bgNever.visible) bgNever.userData.redraw?.(T);

      if (zeroBadge.visible) {
        const pop = Math.min(1, Math.max(0, (T - 0.08) / 0.14));
        zeroBadge.scale.setScalar(1.32 - 0.32 * (1 - Math.pow(1 - pop, 3)));
        zeroBadge.userData.redraw?.(T);
      }
      if (vaultCard.visible) vaultCard.userData.redraw?.(T);
      if (distMap.visible) distMap.userData.redraw?.(T);
      if (handMeTag.visible) handMeTag.userData.redraw?.(T);

      spiderPodSlot.rotation.y = Math.sin(T * 1.1) * 0.16;
      caseSlot.position.y = caseTopY + Math.sin(T * 2.2) * 0.015;

      motes.userData.update(T);
    },
  };
}
