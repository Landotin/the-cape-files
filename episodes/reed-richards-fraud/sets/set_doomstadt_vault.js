// Bespoke Native 9:16 Set 4: `doomstadt_vault`
// Modes: `vault_frozen`, `vault_reveal`
// Mounts 3 Bob hero props:
//   - Center `assets/models/stasis_pod.glb` at `[0, 0, -0.55]` (`targetHeight = 2.48`)
//   - Left   `assets/models/stasis_pod.glb` at `[-1.25, 0, -0.95]` (`targetHeight = 2.38`)
//   - Right  `assets/models/stasis_pod.glb` at `[1.25, 0, -0.95]` (`targetHeight = 2.38`)
// Wide clear front bays stay 100% unobstructed so cutout faces sit clearly inside!

import * as THREE from "three";
import { group, floor, art, put, box, drum, flatMat, emissiveMat } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawLitArrow,
  fillEllipse,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";

function drawVaultBackdrop(ctx, w, h, t, isReveal = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  // Layer 1: Frost-rimmed underground steel vault arches (slate-ice luma >= 0.16!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (isReveal) {
    bg.addColorStop(0.0, "#1F3338");
    bg.addColorStop(0.38, "#2E4F54");
    bg.addColorStop(0.72, "#29464E");
    bg.addColorStop(1.0, "#1B2E36");
  } else {
    bg.addColorStop(0.0, "#233648");
    bg.addColorStop(0.38, "#33526A");
    bg.addColorStop(0.72, "#2B465E");
    bg.addColorStop(1.0, "#1E3042");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Layer 2: Receding vaulted steel arch ribs & subterranean depth tunnel
  for (let i = 0; i < 4; i++) {
    const scale = 1 - i * 0.14;
    const rw = W * 0.88 * scale;
    const rh = H * 0.62 * scale;
    const ax = W * 0.5;
    const ay = H * 0.68;
    ctx.strokeStyle = i === 0 ? "#4D6C80" : `rgba(88,136,162,${0.48 - i * 0.10})`;
    ctx.lineWidth = Math.max(8, 28 - i * 6);
    ctx.beginPath();
    ctx.moveTo(ax - rw * 0.5, ay + H * 0.16);
    ctx.lineTo(ax - rw * 0.5, ay - rh * 0.25);
    ctx.arc(ax, ay - rh * 0.25, rw * 0.5, Math.PI, 0);
    ctx.lineTo(ax + rw * 0.5, ay + H * 0.16);
    ctx.stroke();
  }

  // Layer 3: Overhead coolant pipes, pressure valves & sharp translucent icicles
  const pipeY = [H * 0.16, H * 0.21];
  for (let p = 0; p < pipeY.length; p++) {
    ctx.fillStyle = p === 0 ? "#4A6678" : "#385060";
    ctx.fillRect(0, pipeY[p], W, 24);
    ctx.fillStyle = "rgba(214,244,255,0.42)";
    ctx.fillRect(0, pipeY[p], W, 6);
    // Pipe collar flanges
    for (let fx = W * 0.14; fx < W; fx += W * 0.22) {
      ctx.fillStyle = "#628296";
      ctx.fillRect(fx - 8, pipeY[p] - 6, 16, 36);
    }
  }

  // Hanging icicles across vault ceiling & coolant pipes
  const rng = mulberry32(414);
  for (let i = 0; i < 24; i++) {
    const ix = (i / 23) * W;
    const len = 34 + rng() * 92;
    const hw = 8 + rng() * 11;
    const top = i % 2 === 0 ? pipeY[1] + 22 : H * 0.11;
    const ig = ctx.createLinearGradient(ix, top, ix, top + len);
    ig.addColorStop(0.0, "rgba(220,248,255,0.88)");
    ig.addColorStop(0.6, "rgba(136,216,246,0.72)");
    ig.addColorStop(1.0, "rgba(240,252,255,0.92)");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.moveTo(ix - hw, top);
    ctx.lineTo(ix + hw, top);
    ctx.lineTo(ix, top + len);
    ctx.closePath();
    ctx.fill();
  }

  // Soft ceiling cryo-vent glow pools
  for (const gx of [W * 0.22, W * 0.50, W * 0.78]) {
    ctx.fillStyle = isReveal ? "#58F2AA" : "#78ECFF";
    rr(ctx, gx - 42, H * 0.24, 84, 14, 7);
    ctx.fill();
  }

  // Layer 5: Soft cold floor mist haze (low so pod openings & faces remain sharp!)
  drawFadedMist(ctx, W, H, (mctx) => {
    const col = isReveal ? "104,242,188" : "158,228,255";
    const g = mctx.createLinearGradient(0, H * 0.58, 0, H * 0.84);
    g.addColorStop(0.0, `rgba(${col},0)`);
    g.addColorStop(0.55, `rgba(${col},0.26)`);
    g.addColorStop(1.0, `rgba(${col},0.08)`);
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.58, W, H * 0.26);
  }, 0.0, 0.24, 0.88);

  // Subtle frost shimmer pulse along upper arch corners
  ctx.fillStyle = `rgba(216,246,255,${0.12 + 0.05 * Math.sin(T * 2.2)})`;
  fillEllipse(ctx, W * 0.14, H * 0.34, 90, 28, -0.35);
  fillEllipse(ctx, W * 0.86, H * 0.34, 90, 28, 0.35);

  drawBakedCornerAO(ctx, W, H, 0.24);
}

function drawSubLevelSign(ctx, w, h, t, isReveal = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const pulse = 0.5 + 0.5 * Math.sin(T * 8.5);

  ctx.clearRect(0, 0, W, H);
  // Steel mounting chains
  ctx.fillStyle = "#3E525E";
  ctx.fillRect(W * 0.22, 0, 12, H * 0.22);
  ctx.fillRect(W * 0.78 - 12, 0, 12, H * 0.22);

  // Emerald backlit vault signage
  ctx.fillStyle = "#18282C";
  rr(ctx, W * 0.08, H * 0.18, W * 0.84, H * 0.62, 18);
  ctx.fill();
  ctx.strokeStyle = isReveal ? "#46FFA0" : "#5CE0FF";
  ctx.lineWidth = 8;
  rr(ctx, W * 0.10, H * 0.21, W * 0.80, H * 0.56, 14);
  ctx.stroke();

  ctx.fillStyle = "#1A4036";
  rr(ctx, W * 0.12, H * 0.24, W * 0.76, H * 0.50, 10);
  ctx.fill();

  ctx.fillStyle = "#A2FFD0";
  ctx.font = "900 42px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DOOMSTADT", W * 0.5, H * 0.40);
  ctx.fillStyle = pulse > 0.4 ? "#52FFA4" : "#E2FFF0";
  ctx.font = "900 36px Poppins, sans-serif";
  ctx.fillText("SUB-LEVEL B1", W * 0.5, H * 0.60);
}

function drawBox04Plaque(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const blink = Math.sin(T * 10) > -0.15;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = blink ? "#B82828" : "#6E1C1C";
  rr(ctx, W * 0.12, H * 0.28, W * 0.76, H * 0.52, 16);
  ctx.fill();
  ctx.strokeStyle = blink ? "#FFE66E" : "#FF6E4A";
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 50px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BOX #04", W * 0.5, H * 0.54);

  if (blink) {
    drawLitArrow(ctx, W * 0.5, H * 0.04, W * 0.5, H * 0.25, 22, 10, "#FF4238", "#FF9A5A");
  }
}

export function createDoomstadtVaultSet() {
  const root = new THREE.Group();

  // Floor: reflective icy containment steel grid with radial frost cracks
  floor(root, flatMat(0x2c4356), 44, 44);
  makeFloorOverlay(root, 18, 22, (c, w, h) => {
    const fg = c.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.48, w * 0.52);
    fg.addColorStop(0.0, "#4F7B94");
    fg.addColorStop(0.55, "#33526A");
    fg.addColorStop(1.0, "#24394A");
    c.fillStyle = fg;
    c.fillRect(0, 0, w, h);

    // Subtle steel floor grate grid
    c.strokeStyle = "rgba(186,238,255,0.22)";
    c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }

    // Radial ice sheen cracks radiating under the 3 pods
    c.strokeStyle = "rgba(220,248,255,0.38)";
    c.lineWidth = 4;
    for (const [cx, cy] of [[w * 0.5, h * 0.45], [w * 0.28, h * 0.40], [w * 0.72, h * 0.40]]) {
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 + 0.3;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 28);
        c.lineTo(cx + Math.cos(ang + 0.2) * 78, cy + Math.sin(ang + 0.2) * 46);
        c.stroke();
      }
    }
  }, 512);

  // Overscan backdrop planes
  const bgFrozen = art(root, 0, 4.9, -5.2, 18, 24, (c, w, h, t) => drawVaultBackdrop(c, w, h, t, false), 768);
  const bgReveal = art(root, 0, 4.9, -5.2, 18, 24, (c, w, h, t) => drawVaultBackdrop(c, w, h, t, true), 768);
  bgReveal.visible = false;
  const fillMesh = addBackdropFill(root, 0x2d4356, -6.6, 5.4);

  // Overhead 3D steel vault ribs & coolant pipes framing the pods
  for (const sx of [-2.85, 2.85]) {
    box(root, flatMat(0x283c4c), sx, 4.2, -1.6, 0.52, 12.6, 0.58).userData.noShadow = true;
    const frostStrip = box(root, emissiveMat(0x7eeaff), sx > 0 ? sx - 0.26 : sx + 0.26, 2.8, -1.32, 0.06, 7.6, 0.06);
    frostStrip.userData.noShadow = true;
  }
  const topPipe = drum(root, flatMat(0x3a5468), 0, 4.6, -1.5, 0.16, 7.8);
  topPipe.rotation.z = Math.PI * 0.5;
  topPipe.userData.noShadow = true;

  // Emerald "DOOMSTADT SUB-LEVEL B1" hanging sign raised cleanly (`y = 3.78`, hidden when `opts.hideSubSign === true`)!
  const signGrp = group(root, 0, 3.78, -2.15);
  const signArt = art(signGrp, 0, 0, 0, 3.30, 1.30, (c, w, h, t) => drawSubLevelSign(c, w, h, t, false), 512);
  signArt.renderOrder = 5;

  // Compact blinking "BOX #04" containment plaque directly atop Franklin's LEFT pod crown (`x = -1.25, y = 2.70, z = -0.88`)!
  const box04Grp = group(root, -1.25, 2.70, -0.88);
  box04Grp.visible = false;
  const box04Art = art(box04Grp, 0, 0, 0, 1.08, 0.60, drawBox04Plaque, 384);
  box04Art.renderOrder = 9;

  // Hero Bob props: 3x `stasis_pod.glb` (center unobstructed for Wanda/Franklin!)
  const podCenterSlot = group(root, 0, 0, -0.55);
  const podLeftSlot = group(root, -1.25, 0, -0.95);
  const podRightSlot = group(root, 1.25, 0, -0.95);

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/stasis_pod.glb", podCenterSlot, {
      targetHeight: 2.48,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: 0,
      glowColor: 0x76ecff,
    }),
    mountNormalizedBobProp("assets/models/stasis_pod.glb", podLeftSlot, {
      targetHeight: 2.38,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: 0.22,
      glowColor: 0x76ecff,
    }),
    mountNormalizedBobProp("assets/models/stasis_pod.glb", podRightSlot, {
      targetHeight: 2.38,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.22,
      glowColor: 0x76ecff,
    }),
  ]);

  // Low subtle icy pedestal radial glow ring on floor (depthWrite:false, zero clipping inside open pod bay!)
  const floorRim = art(root, 0, 0.022, -0.55, 2.05, 2.05, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.16, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0.0, "rgba(100,236,255,0.42)");
    g.addColorStop(0.55, "rgba(80,210,255,0.18)");
    g.addColorStop(1.0, "rgba(80,210,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 256);
  floorRim.rotation.x = -Math.PI * 0.5;
  floorRim.renderOrder = -4;
  floorRim.userData.noShadow = true;

  // Layer 4: Asymmetric foreground frozen steel hatch rib silhouette
  const fgLeft = box(root, flatMat(0x1c2c38), -2.42, 1.2, 2.35, 0.42, 3.6, 0.36);
  fgLeft.userData.noShadow = true;
  const fgRightPipe = drum(root, flatMat(0x1f303e), 2.52, 3.6, 2.28, 0.11, 8.8);
  fgRightPipe.userData.noShadow = true;

  // Cold floating ice crystal motes
  const motesIce = put(root, createSoftMotes({
    count: 30, bounds: [9, 9, 3], origin: [0, 2.6, -1.2], color: 0xbaf2ff, size: 0.055, speedY: -0.20, driftX: 0.22, opacity: 0.56, seed: 420,
  }));

  let _curReveal = false;
  function applyMode(opts = {}) {
    const mode = opts.mode || "vault_frozen";
    const isReveal = mode === "vault_reveal";
    _curReveal = isReveal;
    bgFrozen.visible = !isReveal;
    bgReveal.visible = isReveal;
    box04Grp.visible = isReveal;
    signGrp.visible = !opts.hideSubSign;
    floorRim.material.color.setHex(isReveal ? 0x5effb4 : 0xffffff);
    fillMesh.material.color.setHex(isReveal ? 0x2e454a : 0x2d4356);
  }

  return {
    root,
    ready,
    meta: {
      id: "doomstadt_vault",
      podCenterPos: [0, 0, -0.55],
      podLeftPos: [-1.25, 0, -0.95],
      podRightPos: [1.25, 0, -0.95],
    },
    setMode(opts = {}) { applyMode(opts); },
    update(tCam, _tRig, opts = {}) {
      applyMode(opts);
      const T = num(tCam, 0);

      if (bgFrozen.visible) bgFrozen.userData.redraw?.(T);
      if (bgReveal.visible) bgReveal.userData.redraw?.(T);
      if (signGrp.visible) signArt.userData.redraw?.(T);
      if (box04Grp.visible) box04Art.userData.redraw?.(T);
      if (motesIce.visible) motesIce.userData.update(T);
      if (_curReveal) floorRim.scale.setScalar(1 + 0.04 * Math.sin(T * 8));
      else floorRim.scale.setScalar(1);
    },
  };
}
