// Bob 3D Diorama Set 3: `yggdrasil_corpse_tree`
// Modes: `emerald_void_cool` | `drained_grey`
// Assets:
//   - `assets/models/yggdrasil_corpse_tree.glb` (dais top y=0.24, Loki altar top y=0.42 z=-1.35)
//   - `assets/models/world_heart.glb` floating gently at (0, 1.38, -0.70), visible ONLY when `opts.showWorldHeart !== false`
//   - `assets/backdrops/bg_yggdrasil_sky.png` (desaturated darker slate in `drained_grey` mode!)
// Overlay cards (`setOpts.overlayCard`): "censor_bar" | "checklist" | "extra_tag" | "none"

import * as THREE from "three";
import { drawChecklistCard, drawComicStampOverlay } from "../src/vfx_2d.js";
import {
  createAnimatedVfxPlane,
  createOverlayCardSlot,
  createSoftMotes,
  loadBackdropPlane,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

function drawTimelineThreads(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.lineCap = "round";
  // Luminous emerald-gold threads arching outside center head zone so "loki" callout stays razor-clear!
  const anchors = [
    [w * 0.28, h * 0.90, w * 0.10, h * 0.10, "#44FF9A"],
    [w * 0.30, h * 0.88, w * 0.22, h * 0.05, "#FFE066"],
    [w * 0.32, h * 0.89, w * 0.34, h * 0.04, "#44FF9A"],
    [w * 0.68, h * 0.89, w * 0.66, h * 0.04, "#44FF9A"],
    [w * 0.70, h * 0.88, w * 0.78, h * 0.05, "#FFE066"],
    [w * 0.72, h * 0.90, w * 0.90, h * 0.10, "#44FF9A"],
  ];
  anchors.forEach(([x0, y0, x1, y1, col], i) => {
    const wave = Math.sin(t * 4.2 + i * 1.1) * 28;
    const cx = (x0 + x1) * 0.5 + wave;
    const cy = (y0 + y1) * 0.5 - 24;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.36 + 0.14 * Math.sin(t * 5.0 + i);
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = "#F4FFEA";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  });
  ctx.restore();
}

function drawRipBeam(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.lineCap = "round";
  const pulse = 0.82 + 0.18 * Math.sin(t * 14.0);
  // Jagged horizontal energy rip arc from Loki's chest (right) into Doom's hand (left)
  const pts = [
    [w * 0.14, h * 0.50],
    [w * 0.32, h * 0.42 + Math.sin(t * 19.0) * 18],
    [w * 0.50, h * 0.56 - Math.cos(t * 23.0) * 20],
    [w * 0.68, h * 0.44 + Math.sin(t * 17.0) * 16],
    [w * 0.86, h * 0.50],
  ];
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  ctx.globalAlpha = 0.42 * pulse;
  ctx.strokeStyle = "#3BFF96";
  ctx.lineWidth = 34;
  trace(); ctx.stroke();

  ctx.globalAlpha = 0.72 * pulse;
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 14;
  trace(); ctx.stroke();

  ctx.globalAlpha = 1.0;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 6;
  trace(); ctx.stroke();

  // Radial flash flare right where World Heart rips free
  const g = ctx.createRadialGradient(w * 0.50, h * 0.50, 8, w * 0.50, h * 0.50, 128 * pulse);
  g.addColorStop(0.0, "rgba(255,255,255,0.92)");
  g.addColorStop(0.35, "rgba(68,255,154,0.68)");
  g.addColorStop(1.0, "rgba(68,255,154,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(w * 0.50, h * 0.50, 128 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createYggdrasilCorpseTreeSet() {
  const root = new THREE.Group();

  const backdrop = loadBackdropPlane(root, "assets/backdrops/bg_yggdrasil_sky.png", {
    w: 28, h: 48, x: 0, y: 6.0, z: -12.0,
  });

  let treeGlows = [];
  let heartGlows = [];
  let heartRoot = null;

  const pTree = loadBobModel("assets/models/yggdrasil_corpse_tree.glb", {
    x: 0, y: 0, z: 0, glowColor: 0x3eff9a,
  }).then((res) => {
    treeGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  const pHeart = loadBobModel("assets/models/world_heart.glb", {
    x: 0, y: 1.38, z: -0.70, glowColor: 0x3eff9a,
  }).then((res) => {
    heartGlows = res.glowMeshes;
    heartRoot = res.root;
    root.add(res.root);
    return res;
  });

  const coreLight = new THREE.PointLight(0x3eff96, 3.4, 14.0, 1.4);
  coreLight.position.set(0.0, 2.2, -0.9);
  root.add(coreLight);

  const upperHaloLight = new THREE.PointLight(0xe6d068, 2.2, 16.0, 1.4);
  upperHaloLight.position.set(0.0, 5.2, -2.0);
  root.add(upperHaloLight);

  const heartLight = new THREE.PointLight(0x4effa2, 0.0, 8.0, 1.4);
  heartLight.position.set(0.0, 1.5, 0.0);
  root.add(heartLight);

  const timelineThreads = createAnimatedVfxPlane(root, {
    w: 3.1, h: 2.5, texW: 768, texH: 640,
    x: 0.0, y: 2.58, z: -0.44,
    renderOrder: 10,
    opacity: 0.92,
    drawFn: drawTimelineThreads,
    fps: 12,
  });
  timelineThreads.mesh.visible = false;

  const ripBeam = createAnimatedVfxPlane(root, {
    w: 1.68, h: 0.84, texW: 640, texH: 320,
    x: 0.02, y: 1.36, z: -0.06,
    renderOrder: 18,
    opacity: 0.96,
    drawFn: drawRipBeam,
    fps: 12,
  });
  ripBeam.mesh.visible = false;

  const emeraldMotes = createSoftMotes({
    count: 28, bounds: [8, 9, 4], origin: [0, 3.4, -1.6],
    color: 0x4effa2, size: 0.062, speedY: 0.24, driftX: 0.22, opacity: 0.62, seed: 401,
  });
  root.add(emeraldMotes);

  const goldMotes = createSoftMotes({
    count: 16, bounds: [7, 8, 3.5], origin: [0, 3.8, -1.8],
    color: 0xffe066, size: 0.052, speedY: 0.14, driftX: 0.18, opacity: 0.54, seed: 402,
  });
  root.add(goldMotes);

  const cardWide = createOverlayCardSlot(root, { texW: 1024, texH: 512, renderOrder: 22 });
  const cardTall = createOverlayCardSlot(root, { texW: 1024, texH: 768, renderOrder: 22 });

  const ready = Promise.all([backdrop.ready, pTree, pHeart]);

  function update(tCam, tRig, opts = {}) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const drained = opts.mode === "drained_grey";
    const heartMode = opts.showWorldHeart; // "rip" | "held" | true | false
    const showHeart = heartMode !== false;

    // Tint backdrop darker desaturated slate when drained
    backdrop.mat.color.setHex(drained ? 0x48515c : 0xffffff);

    const pulse = 0.90 + 0.16 * Math.sin(tc * 3.4);
    coreLight.color.setHex(drained ? 0x8ea096 : 0x3eff96);
    coreLight.intensity = drained ? 1.65 : 3.4 * pulse;
    upperHaloLight.color.setHex(drained ? 0x8a928c : 0xe6d068);
    upperHaloLight.intensity = drained ? 0.95 : 2.2 * pulse;

    for (const g of treeGlows) {
      if (drained) {
        if (g.name.includes("gold")) pulseGlow(g, 0.44, 0x707668);
        else pulseGlow(g, 0.38, 0x52645a);
      } else {
        pulseGlow(g, pulse);
      }
    }

    const showThreads = !drained && opts.lokiHolding === true;
    timelineThreads.mesh.visible = showThreads;
    if (showThreads) timelineThreads.redraw(tr);

    const isRip = heartMode === "rip";
    const isHeld = heartMode === "held";
    ripBeam.mesh.visible = isRip;
    if (isRip) ripBeam.redraw(tr);

    if (heartRoot) {
      heartRoot.visible = showHeart;
      if (showHeart) {
        if (isRip) {
          // Suspended midway between Doom's outstretched arm & Loki's recoiling chest
          const tug = Math.sin(tc * 11.0) * 0.05;
          heartRoot.position.set(0.02 + tug, 1.38 + Math.cos(tc * 9.0) * 0.04, -0.02);
          heartRoot.scale.setScalar(1.08);
          heartRoot.rotation.y = tc * 2.8;
          heartLight.position.set(0.02, 1.42, 0.25);
          heartLight.intensity = 4.2 * (0.9 + 0.2 * Math.sin(tc * 16.0));
        } else if (isHeld) {
          // Held aloft clearly beside Doom's raised right gauntlet in S19 low-angle CU
          heartRoot.position.set(0.30, 2.02 + Math.sin(tc * 4.2) * 0.04, 0.06);
          heartRoot.scale.setScalar(0.90);
          heartRoot.rotation.y = tc * 1.9;
          heartLight.position.set(0.30, 2.02, 0.36);
          heartLight.intensity = 4.6 * (0.9 + 0.22 * Math.sin(tc * 10.0));
        } else {
          heartRoot.position.set(0, 1.88 + Math.sin(tc * 2.8) * 0.08, -0.55);
          heartRoot.scale.setScalar(1.0);
          heartRoot.rotation.y = tc * 1.15;
          heartLight.intensity = 0.0;
        }
        for (const g of heartGlows) {
          pulseGlow(g, (isRip || isHeld) ? 1.45 + 0.25 * Math.sin(tc * 8.0) : (drained ? 0.85 : 1.05 + 0.18 * Math.sin(tc * 5.2)));
        }
      } else {
        heartLight.intensity = 0.0;
      }
    }

    emeraldMotes.visible = !drained;
    goldMotes.visible = !drained;
    if (!drained) {
      emeraldMotes.userData.update(tc);
      goldMotes.userData.update(tc);
    }

    const card = opts.overlayCard || "none";
    cardWide.hide();
    cardTall.hide();

    if (card === "censor_bar") {
      cardWide.show({
        key: "censor_bar",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "SCENE NOT FILMED", sublabel: "USE IMAGINATION", tilt: 0.0 },
        t: tc, x: 0.0, y: 3.04, z: -0.18, w: 2.10, h: 1.05, popAt: 0.24,
      });
    } else if (card === "checklist") {
      cardTall.show({
        key: "checklist",
        drawFn: drawChecklistCard,
        drawOpts: { title: "PROMISED PAYOFFS", items: ["FIGHT", "BROTHER HUG"], checked: false },
        t: tc, x: 0.0, y: 3.04, z: -0.22, w: 2.14, h: 1.60, popAt: 0.14,
      });
    } else if (card === "extra_tag") {
      cardWide.show({
        key: "extra_tag",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "EXTRA", tilt: -0.08 },
        t: tc, x: 0.0, y: 3.16, z: -0.30, w: 2.02, h: 1.01, popAt: 0.10,
      });
    }
  }

  return { root, ready, update };
}
