// Bespoke Living Set 6: `writers_room_comments` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `writers_room`, `copy_paste_screen`, `comment_flood`, `comment_flood_stage`, `battleworld_sky`
// Overscans full-bleed insert cards (`12.4 x 22.0`) AND hides 3D base floor so ZERO olive-gray floor void appears!
// Mounts Bob hero props:
//   - `assets/models/clapper_plot_hole.glb` on desk (`deskTopY = 0.84`) clear of `studio_exec`
//   - `assets/models/nanotech_case.glb` on spotlighted Battleworld basalt dais (`daisTopY = 0.62`)

import * as THREE from "three";
import { group, floor, drum, art, put, box, flatMat, glow } from "../../../engine/sets/stage_kit.js";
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
  drawCopyPasteTerminal,
  drawCommentFloodCard,
  drawPortalRing,
} from "../src/vfx_2d.js";

function drawWritersRoomBg(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  const wallG = ctx.createLinearGradient(0, 0, 0, H);
  wallG.addColorStop(0.0, "#767E76");
  wallG.addColorStop(0.42, "#9AA296");
  wallG.addColorStop(0.74, "#858C80");
  wallG.addColorStop(1.0, "#5C6058");
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#5F665E"; ctx.fillRect(0, 0, W, H * 0.22);
  ctx.fillStyle = "#F4FFE8";
  const flicker = Math.sin(T * 19) > 0.92 ? 0.65 : 1.0;
  ctx.globalAlpha = flicker;
  rr(ctx, W * 0.16, H * 0.12, W * 0.26, H * 0.045, 6); ctx.fill();
  rr(ctx, W * 0.58, H * 0.12, W * 0.26, H * 0.045, 6); ctx.fill();
  ctx.globalAlpha = 1.0;

  drawFadedMist(ctx, W, H, (mctx) => {
    const g = mctx.createRadialGradient(W * 0.5, H * 0.38, 12, W * 0.5, H * 0.42, W * 0.42);
    g.addColorStop(0.0, "rgba(240,255,220,0.28)");
    g.addColorStop(1.0, "rgba(240,255,220,0)");
    mctx.fillStyle = g;
    mctx.fillRect(W * 0.06, H * 0.18, W * 0.88, H * 0.46);
  }, 0.0, 0.22, 0.80);

  // Compact centered whiteboard strictly inside 9:16 safe window (even on close-up S35 ZERO cropping!)
  const bx = W * 0.31, by = H * 0.41, bw = W * 0.38, bh = H * 0.17;
  ctx.fillStyle = "#485058";
  rr(ctx, bx - 10, by - 10, bw + 20, bh + 20, 8);
  ctx.fill();
  ctx.fillStyle = "#F4F6F2";
  rr(ctx, bx, by, bw, bh, 4);
  ctx.fill();

  // Properly sized & padded whiteboard headers — 100% legible & zero clipped letters!
  ctx.fillStyle = "#1E2630";
  ctx.font = "900 18px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GOONSDAY SCRIPT v99", bx + bw * 0.5, by + bh * 0.27);
  ctx.fillStyle = "#D43838";
  ctx.font = "900 15px Poppins, sans-serif";
  ctx.fillText("TODO: EXPLAIN SUIT??", bx + bw * 0.5, by + bh * 0.50);

  ctx.strokeStyle = "#2E6EC4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + bw * 0.20, by + bh * 0.72);
  ctx.lineTo(bx + bw * 0.42, by + bh * 0.72);
  ctx.lineTo(bx + bw * 0.58, by + bh * 0.84);
  ctx.lineTo(bx + bw * 0.80, by + bh * 0.68);
  ctx.stroke();

  // Sticky notes strictly on OUTER corners of frame/wall — ZERO overlap with whiteboard text!
  const notes = [
    [0.24, 0.43, "#FFE468"], [0.25, 0.50, "#FF9A84"],
    [0.73, 0.43, "#9CE4FF"], [0.72, 0.50, "#FFE468"],
  ];
  for (const [nx, ny, col] of notes) {
    ctx.fillStyle = col;
    ctx.fillRect(W * nx, H * ny, 24, 24);
  }

  ctx.fillStyle = "#5B544B"; ctx.fillRect(0, H * 0.65, W, 14);
  ctx.fillStyle = "#6F746A"; ctx.fillRect(0, H * 0.66, W, H * 0.34);

  drawBakedCornerAO(ctx, W, H, 0.22);
}

function drawBattleworldSkyBg(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  skyG.addColorStop(0.0, "#241B42");
  skyG.addColorStop(0.32, "#4F2E78");
  skyG.addColorStop(0.56, "#883F7E");
  skyG.addColorStop(0.76, "#4A2A5E");
  skyG.addColorStop(1.0, "#211834");
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, W, H);

  drawFadedMist(ctx, W, H, (mctx) => {
    const neb = mctx.createRadialGradient(W * 0.5, H * 0.45, 16, W * 0.5, H * 0.45, W * 0.42);
    neb.addColorStop(0.0, "rgba(255,196,120,0.48)");
    neb.addColorStop(0.45, "rgba(186,102,255,0.32)");
    neb.addColorStop(1.0, "rgba(92,42,148,0)");
    mctx.fillStyle = neb;
    mctx.fillRect(W * 0.06, H * 0.22, W * 0.88, H * 0.48);

    // Sweeping nebula dust ribbons
    mctx.fillStyle = "rgba(232,164,255,0.22)";
    fillEllipse(mctx, W * 0.28, H * 0.34, W * 0.22, H * 0.036, -0.14);
    fillEllipse(mctx, W * 0.72, H * 0.39, W * 0.24, H * 0.038, 0.14);
    mctx.fillStyle = "rgba(92,226,255,0.16)";
    fillEllipse(mctx, W * 0.50, H * 0.32, W * 0.26, H * 0.025, 0.06);
  }, 0.0, 0.22, 0.84);

  for (let i = 0; i < 54; i++) {
    const sx = (i * 173 + 19) % W;
    const sy = (i * 127 + 33) % (H * 0.62);
    const tw = 0.4 + 0.6 * Math.sin(T * 2.2 + i * 1.4);
    ctx.fillStyle = `rgba(255,244,208,${tw * 0.78})`;
    fillEllipse(ctx, sx, sy, 2.2, 2.2);
  }
  drawSparkleStar(ctx, W * 0.42, H * 0.35, 18, "#FFE6A0", T * 0.8);
  drawSparkleStar(ctx, W * 0.60, H * 0.41, 16, "#A6E8FF", -T * 1.1);

  // Fractured floating Battleworld basalt islands with glowing underside lava/energy rims
  const rocks = [
    [0.18, 0.44, 0.10, 0.038],
    [0.82, 0.42, 0.11, 0.042],
    [0.32, 0.54, 0.08, 0.028],
    [0.68, 0.53, 0.09, 0.032],
    [0.50, 0.62, 0.28, 0.065],
  ];
  for (const [rx, ry, rw, rh] of rocks) {
    const bob = Math.sin(T * 1.4 + rx * 7) * 9;
    ctx.fillStyle = "#3E2C56";
    ctx.beginPath();
    ctx.moveTo((rx - rw) * W, ry * H + bob);
    ctx.lineTo((rx - rw * 0.6) * W, (ry - rh) * H + bob);
    ctx.lineTo((rx + rw * 0.7) * W, (ry - rh * 0.8) * H + bob);
    ctx.lineTo((rx + rw) * W, ry * H + bob);
    ctx.lineTo((rx + rw * 0.3) * W, (ry + rh * 1.45) * H + bob);
    ctx.lineTo((rx - rw * 0.4) * W, (ry + rh * 1.2) * H + bob);
    ctx.closePath();
    ctx.fill();
    // Glowing rim edge along top surface
    ctx.strokeStyle = "rgba(182,118,255,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo((rx - rw) * W, ry * H + bob);
    ctx.lineTo((rx - rw * 0.6) * W, (ry - rh) * H + bob);
    ctx.lineTo((rx + rw * 0.7) * W, (ry - rh * 0.8) * H + bob);
    ctx.lineTo((rx + rw) * W, ry * H + bob);
    ctx.stroke();
  }

  ctx.fillStyle = "#2A203E"; ctx.fillRect(0, H * 0.68, W, H * 0.32);

  drawBakedCornerAO(ctx, W, H, 0.24);
}

export function createWritersRoomCommentsSet() {
  const root = new THREE.Group();
  const deskTopY = 0.84;
  const daisTopY = 0.62;

  // Base 3D floor — HIDDEN on full-bleed insert cards (`copy_paste_screen`, `comment_flood`) so ZERO gray void leaks!
  const baseFloor = floor(root, flatMat(0x525654), 38, 38);
  const floorOffice = makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#626660";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(42,46,42,0.28)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 56) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  }, 512);

  // Rich fractured Battleworld ground with glowing cyan/violet energy fissures (eliminates flat purple void!)
  const floorBattleworld = makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#312446";
    c.fillRect(0, 0, w, h);
    // Glowing violet/cyan fracture cracks radiating outward
    c.strokeStyle = "rgba(186,104,255,0.62)";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(w * 0.14, h * 0.18); c.lineTo(w * 0.36, h * 0.38); c.lineTo(w * 0.50, h * 0.45);
    c.moveTo(w * 0.88, h * 0.22); c.lineTo(w * 0.64, h * 0.40); c.lineTo(w * 0.50, h * 0.45);
    c.moveTo(w * 0.50, h * 0.45); c.lineTo(w * 0.28, h * 0.66);
    c.moveTo(w * 0.50, h * 0.45); c.lineTo(w * 0.72, h * 0.68);
    c.stroke();
    c.strokeStyle = "rgba(96,236,255,0.52)";
    c.lineWidth = 3;
    c.stroke();
    const g = c.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.45, w * 0.38);
    g.addColorStop(0.0, "rgba(196,120,255,0.44)");
    g.addColorStop(0.55, "rgba(86,210,255,0.16)");
    g.addColorStop(1.0, "rgba(86,42,148,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(w * 0.5, h * 0.45, w * 0.38, 0, Math.PI * 2); c.fill();
  }, 512, 0.018);
  floorBattleworld.visible = false;

  const bgWriters = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawWritersRoomBg(c, w, h, t), 768);
  // Clean acoustic slate wall for `comment_flood_stage` (ZERO white whiteboard peeking behind black monitor!)
  const bgCommentStage = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, "#242A36");
    g.addColorStop(0.45, "#364050");
    g.addColorStop(0.76, "#2E3442");
    g.addColorStop(1.0, "#1E222B");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(180,210,255,0.06)";
    for (let x = 0; x < w; x += w * 0.065) c.fillRect(x, h * 0.14, 6, h * 0.60);
    c.fillStyle = "#485264"; c.fillRect(0, h * 0.65, w, 12);
    drawBakedCornerAO(c, w, h, 0.28);
  }, 512);
  bgCommentStage.visible = false;
  const bgBattleworld = art(root, 0, 4.3, -5.2, 16, 23, (c, w, h, t) => drawBattleworldSkyBg(c, w, h, t), 768);
  bgBattleworld.visible = false;
  addBackdropFill(root, 0x262234, -6.4, 5.2);

  const pillarL = box(root, flatMat(0x767c74), -3.35, 3.6, 1.0, 0.46, 13.0, 0.46);
  const pillarR = box(root, flatMat(0x767c74), 3.35, 3.6, 1.0, 0.46, 13.0, 0.46);
  pillarL.userData.noShadow = pillarR.userData.noShadow = true;
  pillarL.castShadow = pillarR.castShadow = false;

  // Exact 9:16 frustum-matched UI insert cards (`6.30 x 11.20` at `z = -3.8`, camera `z = 3.40->2.95, fov=38, portraitFov=2.15`!)
  // Gives ~6–12% shake-safe overscan with ZERO edge clipping and ZERO floor leak!
  const copyPasteCard = art(root, 0, 1.35, -3.8, 6.30, 11.20, (c, w, h, t) => drawCopyPasteTerminal(c, w, h, t), 768);
  copyPasteCard.renderOrder = 2;
  copyPasteCard.material.transparent = false;
  copyPasteCard.material.depthWrite = true;
  copyPasteCard.visible = false;

  const commentFloodCard = art(root, 0, 1.35, -3.8, 6.30, 11.20, (c, w, h, t) => drawCommentFloodCard(c, w, h, t), 768);
  commentFloodCard.renderOrder = 2;
  commentFloodCard.material.transparent = false;
  commentFloodCard.material.depthWrite = true;
  commentFloodCard.visible = false;

  // Raised & widened comment monitor (`S24`, bold mobile readability, ZERO whiteboard behind it!)
  const commentStageCard = art(root, 0, 3.24, -2.45, 4.78, 5.02, (c, w, h, t) => drawCommentFloodCard(c, w, h, t), 768);
  commentStageCard.renderOrder = 4;
  commentStageCard.visible = false;

  // Real 3D conference desk (`writers_room`, exact top y = deskTopY = 0.84) + proper mug + script stack + clapper!
  const deskGrp = group(root, 0, 0, -0.78);
  box(deskGrp, flatMat(0x7d654e), 0, deskTopY - 0.05, 0, 3.05, 0.10, 0.92);
  for (const lx of [-1.28, 1.28]) {
    box(deskGrp, flatMat(0x3a3e44), lx, (deskTopY - 0.10) * 0.5, 0, 0.12, deskTopY - 0.10, 0.72);
  }
  // Sculpted tiny coffee mug (cylinder + dark espresso disc + side handle)
  const mugGrp = group(deskGrp, -1.04, deskTopY, 0.14);
  drum(mugGrp, flatMat(0xf4efe4), 0, 0.095, 0, 0.085, 0.19, 0.075, 16);
  drum(mugGrp, flatMat(0x3b2416), 0, 0.185, 0, 0.072, 0.015, 0.072, 16);
  box(mugGrp, flatMat(0xe6dfd2), 0.095, 0.095, 0, 0.045, 0.10, 0.03);
  // Crisp white script page stack with red "PLOT HOLE" stamp edge beside mug
  const scriptGrp = group(deskGrp, -0.64, deskTopY, 0.12);
  box(scriptGrp, flatMat(0xf2efe6), 0, 0.03, 0, 0.42, 0.06, 0.30);
  box(scriptGrp, flatMat(0xd43838), 0.04, 0.062, 0.02, 0.22, 0.012, 0.10);

  // Shifted `clapper_plot_hole` FAR RIGHT clear of `studio_exec`!
  const clapperSlot = group(deskGrp, 1.02, deskTopY, 0.12);

  // Floating Battleworld basalt dais (`battleworld_sky`, top y = daisTopY = 0.62) + rim spotlight!
  const daisGrp = group(root, 0, 0, -1.10);
  daisGrp.visible = false;
  box(daisGrp, flatMat(0x4a3868), 0, daisTopY * 0.5, 0, 1.56, daisTopY, 1.08);
  const daisGlow = box(daisGrp, glow(0xc27aff), 0, daisTopY - 0.03, 0, 1.64, 0.06, 1.14);
  daisGlow.userData.noShadow = true;
  const bwRimLight = new THREE.PointLight(0x88f2ff, 3.2, 6.0, 1.5);
  bwRimLight.position.set(0, daisTopY + 0.90, 0.85);
  daisGrp.add(bwRimLight);
  const bwHalo = art(daisGrp, 0, daisTopY + 0.28, -0.25, 1.68, 1.15, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.44);
    g.addColorStop(0.0, "rgba(128,246,255,0.70)");
    g.addColorStop(0.55, "rgba(186,102,255,0.32)");
    g.addColorStop(1.0, "rgba(128,64,220,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 256);
  bwHalo.renderOrder = 4;
  const bwCaseSlot = group(daisGrp, 0, daisTopY, 0);

  // Floating 3D basalt rocks flanking Battleworld sky foreground
  const bwRockL = box(root, flatMat(0x3e2d56), -1.85, 0.45, -1.65, 0.85, 0.52, 0.65);
  const bwRockR = box(root, flatMat(0x3e2d56), 1.92, 0.58, -1.75, 0.92, 0.64, 0.72);
  bwRockL.rotation.set(0.12, 0.34, -0.18);
  bwRockR.rotation.set(-0.08, -0.28, 0.16);
  bwRockL.visible = bwRockR.visible = false;

  const bwPortal = art(root, 0, 2.48, -2.55, 3.85, 3.85, (c, w, h, t) => drawPortalRing(c, w, h, t), 768);
  bwPortal.renderOrder = 3;
  bwPortal.visible = false;

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/clapper_plot_hole.glb", clapperSlot, {
      targetHeight: 0.76,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.24,
    }),
    mountNormalizedBobProp("assets/models/nanotech_case.glb", bwCaseSlot, {
      targetWidth: 1.00,
      x: 0,
      groundY: 0,
      z: 0,
      rotX: 0.24,
      rotY: 0.10,
      glowColor: 0x52ebff,
    }),
  ]);

  const roomMotes = put(root, createSoftMotes({
    count: 18, bounds: [8, 8, 3], origin: [0, 2.6, -1.6], color: 0xf4ffd8, size: 0.045, speedY: 0.12, driftX: 0.14, opacity: 0.36, seed: 661,
  }));
  const bwMotes = put(root, createSoftMotes({
    count: 34, bounds: [9, 9, 4], origin: [0, 2.8, -1.6], color: 0xc88aff, size: 0.068, speedY: 0.28, driftX: 0.28, opacity: 0.68, seed: 662,
  }));
  bwMotes.visible = false;

  function applyMode(mode = "writers_room", opts = {}) {
    const isWriters = mode === "writers_room";
    const isCopy = mode === "copy_paste_screen";
    const isComments = mode === "comment_flood";
    const isCommentStage = mode === "comment_flood_stage";
    const isBWExec = mode === "battleworld_exec";
    const isBW = mode === "battleworld_sky" || isBWExec;

    // HIDE base 3D floor on full-bleed UI inserts (`copy_paste_screen`, `comment_flood`) so ZERO gray void leaks!
    baseFloor.visible = !isCopy && !isComments;
    floorOffice.visible = isWriters || isCommentStage;
    floorBattleworld.visible = isBW;

    bgWriters.visible = isWriters;
    bgCommentStage.visible = isCommentStage;
    bgBattleworld.visible = isBW;
    pillarL.visible = pillarR.visible = isWriters;
    deskGrp.visible = isWriters;
    roomMotes.visible = isWriters || isCommentStage;

    copyPasteCard.visible = isCopy;
    commentFloodCard.visible = isComments;
    commentStageCard.visible = isCommentStage;

    // Hide briefcase dais in `battleworld_exec` (S29) or when `opts.hideCase` is true!
    daisGrp.visible = isBW && !isBWExec && !opts.hideCase;
    bwRockL.visible = bwRockR.visible = isBW;
    bwPortal.visible = isBW;
    bwMotes.visible = isBW;
  }

  return {
    root,
    ready,
    meta: {
      deskTopY,
      deskZ: -0.78,
      clapperPos: [1.02, deskTopY, -0.66],
      daisTopY,
      bwCasePos: [0, daisTopY, -1.10],
    },
    setMode({ mode = "writers_room", ...rest } = {}) { applyMode(mode, rest); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "writers_room";
      applyMode(mode, opts);
      const T = num(tCam, 0);

      if (bgWriters.visible) bgWriters.userData.redraw?.(T);
      if (bgCommentStage.visible) bgCommentStage.userData.redraw?.(T);
      if (bgBattleworld.visible) bgBattleworld.userData.redraw?.(T);
      if (copyPasteCard.visible) copyPasteCard.userData.redraw?.(T);
      if (commentFloodCard.visible) commentFloodCard.userData.redraw?.(T);
      if (commentStageCard.visible) commentStageCard.userData.redraw?.(T);
      if (bwPortal.visible) bwPortal.userData.redraw?.(T);

      if (mode === "battleworld_sky" || mode === "battleworld_exec") {
        bwCaseSlot.position.y = daisTopY + Math.sin(T * 2.1) * 0.025;
        bwRockL.position.y = 0.45 + Math.sin(T * 1.5) * 0.06;
        bwRockR.position.y = 0.58 + Math.cos(T * 1.3) * 0.07;
      }

      if (roomMotes.visible) roomMotes.userData.update(T);
      if (bwMotes.visible) bwMotes.userData.update(T);
    },
  };
}
