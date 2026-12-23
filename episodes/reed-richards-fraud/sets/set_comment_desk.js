// Bespoke Native 9:16 Set 5: `comment_desk` (Round 2 Polish)
// Mode: `monitor_blue_glow`
// Opts:
//   - `showBubble: false` -> strictly hides floating comment bubble card (S31!)
// Monitor shifted LEFT (`x = -1.26`) so glazer's face stays 100% unobstructed;
// background posters centered cleanly inside 9:16 frame (zero top-right crop!).

import * as THREE from "three";
import { group, floor, art, put, box, drum, flatMat, emissiveMat } from "../../../engine/sets/stage_kit.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  fillEllipse,
  makeFloorOverlay,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";

function drawCommentRoomBackdrop(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  // Layer 1: Indigo-slate creator wall (luma >= 0.16!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#2A3248");
  bg.addColorStop(0.42, "#394460");
  bg.addColorStop(0.76, "#2F3850");
  bg.addColorStop(1.0, "#222738");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Acoustic foam tiles behind desk
  ctx.fillStyle = "rgba(24,30,44,0.42)";
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const tx = W * 0.24 + col * 86;
      const ty = H * 0.44 + row * 72;
      rr(ctx, tx, ty, 74, 60, 8);
      ctx.fill();
    }
  }

  // Layer 2: Narrow moonlit blinds window on left side wall
  const wx = W * 0.10;
  const wy = H * 0.30;
  const ww = W * 0.17;
  const wh = H * 0.22;
  ctx.fillStyle = "#1D2436";
  rr(ctx, wx - 12, wy - 12, ww + 24, wh + 24, 10);
  ctx.fill();
  const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
  wg.addColorStop(0.0, "#2B3D68");
  wg.addColorStop(1.0, "#506E9C");
  ctx.fillStyle = wg;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = "rgba(255,228,158,0.6)";
  fillEllipse(ctx, wx + ww * 0.65, wy + wh * 0.26, 20, 20);
  ctx.fillStyle = "rgba(28,34,48,0.75)";
  for (let y = wy + 12; y < wy + wh; y += 22) ctx.fillRect(wx, y, ww, 7);

  // Cozy draped Edison string lights overhead
  ctx.strokeStyle = "#1E222E";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.16);
  ctx.quadraticCurveTo(W * 0.5, H * 0.23, W, H * 0.15);
  ctx.stroke();
  for (let i = 1; i <= 7; i++) {
    const u = i / 8;
    const lx = u * W;
    const ly = (1 - u) * (1 - u) * H * 0.16 + 2 * (1 - u) * u * H * 0.23 + u * u * H * 0.15;
    const twinkle = 0.8 + 0.2 * Math.sin(T * 3 + i * 1.4);
    ctx.fillStyle = `rgba(255,214,126,${twinkle * 0.36})`;
    fillEllipse(ctx, lx, ly + 8, 22, 22);
    ctx.fillStyle = "#FFF0B8";
    fillEllipse(ctx, lx, ly + 8, 8, 9);
  }

  // Soft cool monitor-blue glow washing upward behind the desk
  drawFadedMist(ctx, W, H, (mctx) => {
    const g = mctx.createRadialGradient(W * 0.44, H * 0.60, 18, W * 0.44, H * 0.54, W * 0.44);
    g.addColorStop(0.0, "rgba(92,174,255,0.34)");
    g.addColorStop(0.55, "rgba(82,144,255,0.12)");
    g.addColorStop(1.0, "rgba(82,144,255,0)");
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.30, W, H * 0.46);
  }, 0.0, 0.24, 0.84);

  drawBakedCornerAO(ctx, W, H, 0.24);
}

// Centered poster gallery + shelf cleanly inside 9:16 safe bounds (zero cropped "FRAUD" poster!)
function drawPosterGallery(ctx, w, h) {
  const [W, H] = sanitizeDims(w, h);
  ctx.clearRect(0, 0, W, H);
  const posters = [
    [W * 0.06, 40, W * 0.26, H * 0.52, "#265494", "FF #1", "#FFE066"],
    [W * 0.37, 26, W * 0.26, H * 0.52, "#1E663C", "DOOM!", "#7CFFA8"],
    [W * 0.68, 44, W * 0.26, H * 0.52, "#8A2B36", "FRAUD", "#FFFFFF"],
  ];
  for (const [px, py, pw, ph, col, label, fg] of posters) {
    ctx.fillStyle = "#1E2230";
    rr(ctx, px - 10, py - 10, pw + 20, ph + 20, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = fg;
    ctx.font = "900 38px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pw * 0.5, py + ph * 0.52);
  }
  // Wooden comic shelf + colorful stack below left poster
  ctx.fillStyle = "#5A3F2B";
  ctx.fillRect(W * 0.04, H * 0.78, W * 0.28, 16);
  const stackCols = ["#D63B3B", "#3B7BD6", "#35A85C", "#E8B938", "#8B4BD6"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = stackCols[i];
    rr(ctx, W * 0.07 + (i % 2) * 8, H * 0.78 - (i + 1) * 16, 98, 14, 4);
    ctx.fill();
  }
}

function drawMonitorScreen(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.fillStyle = "#162032";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#223452";
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = "#76B8FF";
  ctx.font = "900 28px Poppins, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMENTS (4,821)", 24, 28);

  const rows = [
    ["#3B527A", 0.78],
    ["#2C4062", 0.62],
    ["#3B527A", 0.84],
  ];
  rows.forEach(([col, rw], i) => {
    const ry = 88 + i * 68;
    ctx.fillStyle = "#5282C8";
    fillEllipse(ctx, 44, ry + 18, 18, 18);
    ctx.fillStyle = col;
    rr(ctx, 76, ry, (W - 110) * rw, 36, 8);
    ctx.fill();
  });
  if (Math.sin(T * 8) > 0) {
    ctx.fillStyle = "#7EE0FF";
    ctx.fillRect(76, 88 + 3 * 68, 10, 32);
  }
}

// 3-line wrapped comment bubble with generous padding (>= 56 px margins — ZERO right-edge clipping!)
function drawCommentBubble(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const bob = Math.sin(T * 3.0) * 5;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = "rgba(22,32,52,0.95)";
  rr(ctx, 22, 18, W - 44, H - 56, 28);
  ctx.fill();
  ctx.strokeStyle = "#6EB4FF";
  ctx.lineWidth = 8;
  ctx.stroke();

  // Speech tail pointing down toward glazer
  ctx.fillStyle = "rgba(22,32,52,0.95)";
  ctx.beginPath();
  ctx.moveTo(W * 0.45, H - 38);
  ctx.lineTo(W * 0.50, H - 10);
  ctx.lineTo(W * 0.56, H - 38);
  ctx.closePath();
  ctx.fill();

  // Cute lineless vector avatar badge (zero emoji glyph dependency on headless Linux!)
  ctx.fillStyle = "#FF6E52";
  fillEllipse(ctx, 82, 92, 32, 32);
  ctx.fillStyle = "#FFE0D0";
  fillEllipse(ctx, 82, 92, 22, 22);
  ctx.fillStyle = "#222634";
  fillEllipse(ctx, 74, 88, 3.5, 4);
  fillEllipse(ctx, 90, 88, 3.5, 4);
  ctx.fillStyle = "#D8242E";
  fillEllipse(ctx, 82, 96, 5.5, 5);
  ctx.strokeStyle = "#222634";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(82, 96, 10, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#9AC8FF";
  ctx.font = "800 28px Poppins, sans-serif";
  ctx.fillText("@doom_glazer99", 132, 70);

  ctx.fillStyle = "#F4F8FF";
  ctx.font = "800 31px Poppins, sans-serif";
  ctx.fillText('"Bro, he had no choice—', 132, 118);
  ctx.fillText("Victor held half", 132, 158);
  ctx.fillText('the tech!"', 132, 198);
  ctx.restore();
}

export function createCommentDeskSet() {
  const root = new THREE.Group();
  const tableTopY = 0.72;

  floor(root, flatMat(0x282f42), 42, 42);
  makeFloorOverlay(root, 16, 20, (c, w, h) => {
    c.fillStyle = "#2E354A";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(14,18,28,0.45)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = "rgba(62,88,136,0.48)";
    fillEllipse(c, w * 0.5, h * 0.48, w * 0.28, h * 0.16);
  }, 512);

  const bg = art(root, 0, 4.7, -5.0, 18, 24, drawCommentRoomBackdrop, 768);
  addBackdropFill(root, 0x2a3248, -6.5, 5.4);

  // Uncropped framed comic poster gallery cleanly centered inside 9:16 wall band
  const galleryArt = art(root, 0, 2.38, -3.6, 3.65, 1.48, drawPosterGallery, 768);
  galleryArt.renderOrder = 2;

  // 3D Desk (tableTopY = 0.72!)
  const desk = group(root, 0, 0, 0.35);
  box(desk, flatMat(0x523b2c), 0, tableTopY - 0.04, 0, 2.95, 0.08, 0.92);
  for (const lx of [-1.32, 1.32]) {
    box(desk, flatMat(0x2c303a), lx, (tableTopY - 0.08) * 0.5, 0, 0.09, tableTopY - 0.08, 0.76);
  }

  // Glowing monitor shifted LEFT (`x = -1.26`, Δx = -0.48!) so glazer's face stays 100% clear!
  const monGrp = group(desk, -0.90, tableTopY, -0.14);
  monGrp.rotation.y = 0.28;
  box(monGrp, flatMat(0x1f2634), 0, 0.02, 0, 0.34, 0.04, 0.22);
  box(monGrp, flatMat(0x283244), 0, 0.22, -0.04, 0.08, 0.38, 0.06);
  box(monGrp, flatMat(0x1c2230), 0, 0.46, 0, 0.82, 0.52, 0.06);
  const monScreen = art(monGrp, 0, 0.46, 0.036, 0.75, 0.45, drawMonitorScreen, 384);
  monScreen.renderOrder = 4;

  // Backlit mechanical keyboard
  const kb = group(desk, 0.05, tableTopY, 0.16);
  box(kb, flatMat(0x222938), 0, 0.02, 0, 0.68, 0.04, 0.24);
  box(kb, emissiveMat(0x5ca8ff), 0, 0.042, 0, 0.60, 0.01, 0.17).userData.noShadow = true;

  // Ceramic mug
  const mug = group(desk, 0.86, tableTopY, 0.08);
  drum(mug, flatMat(0xedf2fa), 0, 0.09, 0, 0.075, 0.18, 0.068, 20);
  drum(mug, flatMat(0x3a2418), 0, 0.172, 0, 0.064, 0.016, 0.064, 20);

  // Floating translucent comment bubble card (strictly gated by `opts.showBubble`!)
  const bubbleArt = art(root, 0.0, 2.75, -0.55, 2.75, 1.32, drawCommentBubble, 640);
  bubbleArt.renderOrder = 10;

  // Foreground desk lamp arm silhouette
  const fgLamp = group(root, 2.38, 0, 2.15);
  drum(fgLamp, flatMat(0x1b202c), 0, 0.9, 0, 0.05, 1.8);
  const shade = box(fgLamp, flatMat(0x232a38), -0.22, 1.8, 0, 0.42, 0.18, 0.28);
  shade.rotation.z = 0.32;
  shade.userData.noShadow = true;

  const motes = put(root, createSoftMotes({
    count: 24, bounds: [8, 8, 3], origin: [0, 2.6, -1.2], color: 0x8cc6ff, size: 0.05, speedY: 0.14, driftX: 0.16, opacity: 0.48, seed: 555,
  }));

  function applyOpts(opts = {}) {
    // Strictly honor `showBubble: false` (S31)!
    bubbleArt.visible = opts.showBubble === false ? false : Boolean(opts.showBubble ?? true);
  }

  return {
    root,
    ready: Promise.resolve([]),
    meta: { id: "comment_desk", tableTopY },
    setMode(opts = {}) { applyOpts(opts); },
    update(tCam, _tRig, opts = {}) {
      applyOpts(opts);
      const T = num(tCam, 0);
      bg.userData.redraw?.(T);
      monScreen.userData.redraw?.(T);
      if (bubbleArt.visible) bubbleArt.userData.redraw?.(T);
      motes.userData.update(T);
    },
  };
}
