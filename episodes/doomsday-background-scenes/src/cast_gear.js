// Lineless South Park 3D Diorama Cast Gear, Masks & Hair/Complexion Hooks
// Episode: `doomsday-background-scenes`
// Strict style laws:
//   - 0 px outer black ink strokes on all characters, masks, helmets, hair, and limbs.
//   - Wrap every ctx.ellipse() in its own beginPath()..fill() (via oval()).
//   - Keep every drawAura() radial gradient strictly <= 340 px radius (we cap at <= 320 px),
//     fading cleanly to alpha 0 inside 1024x1140 bounds.
//   - Zero Unicode rune glyphs (all emblems/details drawn with vector paths or plain ASCII).
//   - Canvas metrics match engine/rig/cutout_character.js (1024x1140, FOOT_Y = 1114).

const TEX_W = 1024;
const TEX_H = 1140;
const TORSO_W = 335;
const TORSO_H = 335;

function finite(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function oval(ctx, color, x, y, rx, ry = rx, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

function pathFill(ctx, color, d) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW = TORSO_W) {
  const topW = torsoW * 0.92;
  const botW = torsoW * 1.06;
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
  ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
  ctx.lineTo(cx + botW * 0.5, hipY + 18);
  ctx.lineTo(cx - botW * 0.5, hipY + 18);
  ctx.closePath();
}

function drawNeckStub(ctx, cx, shoulderY, colorTop, colorBot, w = 72) {
  const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
  g.addColorStop(0, colorTop);
  g.addColorStop(1, colorBot);
  ctx.fillStyle = g;
  roundRect(ctx, cx - w * 0.5, shoulderY - 34, w, 56, 18);
  ctx.fill();
}

function eraseOuterEars(ctx, cx, cy, headW, headH, outerOffset = 0.50, rxFactor = 0.095, ryFactor = 0.12) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + side * headW * outerOffset,
      cy + headH * 0.04,
      headW * rxFactor,
      headH * ryFactor,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

function drawCircleBadge(ctx, cx, cy, radius = 44, opts = {}) {
  const {
    bg = "#F4F7FB",
    ring = "#1B4472",
    text = "4",
    textColor = "#1B4472",
    fontPx = 60,
  } = opts;
  ctx.save();
  oval(ctx, "rgba(12, 20, 36, 0.22)", cx, cy + 4, radius + 3, radius + 3);
  oval(ctx, ring, cx, cy, radius + 5, radius + 5);
  oval(ctx, bg, cx, cy, radius - 2, radius - 2);
  ctx.fillStyle = textColor;
  ctx.font = `900 ${fontPx}px "Poppins", "Montserrat", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx - 1, cy + 3);
  ctx.restore();
}

function drawSoftAura(ctx, cx, cy, r, stops) {
  const rad = Math.min(320, Math.max(40, r));
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, Math.min(28, rad * 0.10), cx, cy, rad);
  for (const [u, col] of stops) g.addColorStop(u, col);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMiniBolt(ctx, x0, y0, x1, y1, color, width = 5, core = "#FFFFFF", jitter = 14) {
  const pts = [
    [x0, y0],
    [x0 + (x1 - x0) * 0.28 + jitter, y0 + (y1 - y0) * 0.28 - jitter * 0.4],
    [x0 + (x1 - x0) * 0.56 - jitter * 0.9, y0 + (y1 - y0) * 0.56 + jitter * 0.3],
    [x0 + (x1 - x0) * 0.80 + jitter * 0.5, y0 + (y1 - y0) * 0.80],
    [x1, y1],
  ];
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  trace();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = width * 2.4;
  ctx.stroke();
  trace();
  ctx.globalAlpha = 1.0;
  ctx.strokeStyle = core;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawEightPointStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI * 0.5;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Shared custom riveted Doom mask overlay
function drawCustomDoomMask(ctx, cx, cy, headW, headH, state, opts = {}) {
  const {
    metalTop = "#C6CCD6",
    metalMid = "#A8B0BC",
    metalBot = "#7D8592",
    seamColor = "#545B66",
    rivetColor = "#484F5A",
    browColor = "#636A76",
    eyeGlow = "#46FF88",
    eyeCore = "#EEFFF4",
  } = opts;

  const maskAlpha = finite(state?.maskAlpha, 1.0);
  if (maskAlpha <= 0.01) return;

  const expr = state?.expression || "neutral";
  const gazeX = finite(state?.gazeX, 0);
  const gazeY = finite(state?.gazeY, 0);

  ctx.save();
  ctx.globalAlpha *= maskAlpha;

  const w = headW * 0.94;
  const h = headH * 0.92;
  const topY = cy - h * 0.49;
  const botY = cy + h * 0.50;

  const traceMask = () => {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.36, topY);
    ctx.quadraticCurveTo(cx, topY - h * 0.08, cx + w * 0.36, topY);
    ctx.quadraticCurveTo(cx + w * 0.52, topY + h * 0.08, cx + w * 0.48, cy + h * 0.06);
    ctx.quadraticCurveTo(cx + w * 0.44, botY - h * 0.04, cx + w * 0.25, botY);
    ctx.quadraticCurveTo(cx, botY + h * 0.04, cx - w * 0.25, botY);
    ctx.quadraticCurveTo(cx - w * 0.44, botY - h * 0.04, cx - w * 0.48, cy + h * 0.06);
    ctx.quadraticCurveTo(cx - w * 0.52, topY + h * 0.08, cx - w * 0.36, topY);
    ctx.closePath();
  };

  traceMask();
  const mg = ctx.createLinearGradient(cx - w * 0.44, topY, cx + w * 0.44, botY);
  mg.addColorStop(0.0, metalTop);
  mg.addColorStop(0.52, metalMid);
  mg.addColorStop(1.0, metalBot);
  ctx.fillStyle = mg;
  ctx.fill();

  ctx.save();
  traceMask();
  ctx.clip();

  oval(ctx, "rgba(255, 255, 255, 0.20)", cx - w * 0.16, cy - h * 0.20, w * 0.26, h * 0.18, -0.25);
  oval(ctx, "rgba(18, 22, 28, 0.12)", cx + w * 0.18, cy + h * 0.22, w * 0.34, h * 0.26, 0.2);

  // Subtle horizontal brushed-iron grain lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    const yy = cy + i * (h * 0.056);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.5, yy);
    ctx.lineTo(cx + w * 0.5, yy + (i % 2 === 0 ? 2 : -2));
    ctx.stroke();
  }

  // Forehead seam line + 5 perimeter rivets
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.40, cy - h * 0.29);
  ctx.lineTo(cx + w * 0.40, cy - h * 0.27);
  ctx.stroke();

  const rivets = [
    [cx, cy - h * 0.37],
    [cx - w * 0.38, cy - h * 0.17],
    [cx + w * 0.38, cy - h * 0.17],
    [cx - w * 0.36, cy + h * 0.11],
    [cx + w * 0.36, cy + h * 0.11],
  ];
  for (const [rx, ry] of rivets) {
    oval(ctx, rivetColor, rx, ry, 5.5, 5.5);
    oval(ctx, "rgba(255,255,255,0.45)", rx - 1.5, ry - 1.5, 2.0, 2.0);
  }

  // Trapezoidal Doom nose ridge
  pathFill(
    ctx,
    "#D6DCE6",
    `M${cx - w * 0.036} ${cy - h * 0.13} L${cx + w * 0.036} ${cy - h * 0.13} L${cx + w * 0.078} ${cy + h * 0.08} L${cx} ${cy + h * 0.12} L${cx - w * 0.078} ${cy + h * 0.08} Z`
  );
  pathFill(
    ctx,
    "rgba(30, 34, 42, 0.16)",
    `M${cx + w * 0.005} ${cy - h * 0.13} L${cx + w * 0.036} ${cy - h * 0.13} L${cx + w * 0.078} ${cy + h * 0.08} L${cx} ${cy + h * 0.12} Z`
  );

  // Cheekbone crease seams & chin curve
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.09, cy + h * 0.09);
  ctx.quadraticCurveTo(cx - w * 0.25, cy + h * 0.12, cx - w * 0.30, cy + h * 0.37);
  ctx.moveTo(cx + w * 0.09, cy + h * 0.09);
  ctx.quadraticCurveTo(cx + w * 0.25, cy + h * 0.12, cx + w * 0.30, cy + h * 0.37);
  ctx.moveTo(cx - w * 0.16, cy + h * 0.42);
  ctx.quadraticCurveTo(cx, cy + h * 0.45, cx + w * 0.16, cy + h * 0.42);
  ctx.stroke();

  let slitTilt = 0.08;
  let browTilt = 0.12;
  let browDrop = 0;
  if (expr === "angry" || expr === "stern") {
    slitTilt = 0.20;
    browTilt = 0.28;
    browDrop = 7;
  } else if (expr === "smug" || expr === "cold") {
    slitTilt = 0.04;
    browTilt = 0.10;
    browDrop = 4;
  } else if (expr === "sad" || expr === "worried") {
    slitTilt = -0.10;
    browTilt = -0.16;
  }

  const plateW = w * 0.32;
  const plateH = h * 0.19;
  const eyeY = cy - h * 0.08;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * w * 0.21, eyeY);
    ctx.rotate(side * -slitTilt * 0.4);

    ctx.fillStyle = "#6F7682";
    roundRect(ctx, -plateW * 0.5, -plateH * 0.5, plateW, plateH, 10);
    ctx.fill();

    ctx.save();
    ctx.rotate(side * -slitTilt * 0.5);
    const sw = plateW * 0.84;
    const sh = plateH * 0.44;
    ctx.fillStyle = "#101614";
    roundRect(ctx, -sw * 0.5, -sh * 0.24 + 4, sw, sh, sh * 0.26);
    ctx.fill();

    const gx = gazeX * sw * 0.16 - side * 4;
    const gy = 4 + sh * 0.24 + gazeY * sh * 0.10;
    const eg = ctx.createRadialGradient(gx, gy, 2, gx, gy, sw * 0.58);
    eg.addColorStop(0.0, eyeCore);
    eg.addColorStop(0.32, eyeGlow);
    eg.addColorStop(1.0, "rgba(25, 255, 110, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(gx, gy, sw * 0.56, sh * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeGlow;
    roundRect(ctx, -sw * 0.34 + gazeX * 5, gy - sh * 0.20, sw * 0.68, sh * 0.40, sh * 0.20);
    ctx.fill();
    oval(ctx, eyeCore, gx, gy, sh * 0.24, sh * 0.18);
    ctx.restore();

    ctx.save();
    ctx.translate(0, -plateH * 0.52 + browDrop);
    ctx.rotate(side * -browTilt);
    ctx.fillStyle = browColor;
    roundRect(ctx, -plateW * 0.48, -10, plateW * 0.96, 18, 7);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // Mouth grille plate + 5 recessed vents
  const gw = w * 0.42;
  const gh = h * 0.165;
  const gy = cy + h * 0.265;
  ctx.fillStyle = "#C9D0DA";
  roundRect(ctx, cx - gw * 0.5, gy - gh * 0.5, gw, gh, 9);
  ctx.fill();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      oval(ctx, rivetColor, cx + sx * gw * 0.42, gy + sy * gh * 0.34, 4, 4);
    }
  }
  const slotCount = 5;
  const innerW = gw * 0.68;
  const gap = innerW * 0.068;
  const slotW = (innerW - gap * (slotCount - 1)) / slotCount;
  const slotH = gh * 0.58;
  const startX = cx - innerW * 0.5;
  for (let i = 0; i < slotCount; i++) {
    ctx.fillStyle = "#1B201E";
    roundRect(ctx, startX + i * (slotW + gap), gy - slotH * 0.5, slotW, slotH, 2.5);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

// =========================================================================
// 1. DOCTOR DOOM (Reused & Refined from reed-richards-fraud)
// =========================================================================
export function drawDoomAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 100, 305, [
    [0.0, "rgba(44, 214, 114, 0.24)"],
    [0.55, "rgba(24, 128, 68, 0.10)"],
    [1.0, "rgba(12, 60, 32, 0)"],
  ]);
}

export function drawDoomChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  oval(ctx, "rgba(218, 228, 240, 0.14)", fCx, sy + 118, 72, 54);
  ctx.strokeStyle = "rgba(14, 46, 28, 0.42)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fCx - 76, sy + 64);
  ctx.lineTo(fCx - 86, sy + 286);
  ctx.moveTo(fCx + 76, sy + 64);
  ctx.lineTo(fCx + 86, sy + 286);
  ctx.stroke();
  oval(ctx, "#C89F3C", fCx, sy + 80, 18, 18);
  oval(ctx, "#46F08A", fCx, sy + 80, 8, 8);
  ctx.restore();
}

export function drawDoomPostMask(ctx, cx, cy, headW, headH, state) {
  drawCustomDoomMask(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), state);
}

export function drawDoomBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.strokeStyle = "#B89336";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - 118, sy + 52);
  ctx.quadraticCurveTo(fCx, sy + 88, fCx + 118, sy + 52);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 2. REED RICHARDS (Earth-828 Fantastic Four)
// =========================================================================
export function drawReedComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  oval(ctx, "rgba(74, 50, 38, 0.13)", fCx, fCy + hh * 0.34, hw * 0.26, hh * 0.13);
  ctx.fillStyle = "#3B281E";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.165, fCy + hh * 0.215);
  ctx.quadraticCurveTo(fCx - hw * 0.08, fCy + hh * 0.145, fCx, fCy + hh * 0.175);
  ctx.quadraticCurveTo(fCx + hw * 0.08, fCy + hh * 0.145, fCx + hw * 0.165, fCy + hh * 0.215);
  ctx.quadraticCurveTo(fCx + hw * 0.08, fCy + hh * 0.195, fCx, fCy + hh * 0.205);
  ctx.quadraticCurveTo(fCx - hw * 0.08, fCy + hh * 0.195, fCx - hw * 0.165, fCy + hh * 0.215);
  ctx.closePath();
  ctx.fill();
  oval(ctx, "#3B281E", fCx, fCy + hh * 0.395, hw * 0.085, hh * 0.062);
  oval(ctx, "#5E4334", fCx, fCy + hh * 0.39, hw * 0.036, hh * 0.022);
  ctx.strokeStyle = "rgba(130, 82, 58, 0.24)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.14, fCy - hh * 0.34);
  ctx.quadraticCurveTo(fCx, fCy - hh * 0.37, fCx + hw * 0.14, fCy - hh * 0.34);
  ctx.stroke();
  ctx.restore();
}

export function drawReedChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#D9A280", "#B98262");
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#3A74B4");
  g.addColorStop(0.55, "#2B629E");
  g.addColorStop(1.0, "#1F4878");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i++) {
    const x = fCx + i * (TORSO_W * 0.082);
    ctx.beginPath();
    ctx.moveTo(x, sy - 6);
    ctx.lineTo(x + i * 2, hipY + 18);
    ctx.stroke();
  }
  ctx.fillStyle = "#F2F5FA";
  ctx.fillRect(fCx - 200, sy + 14, 400, 28);
  ctx.fillStyle = "#1F4878";
  ctx.fillRect(fCx - 200, sy + 42, 400, 5);
  oval(ctx, "rgba(225, 240, 255, 0.15)", fCx - 66, sy + 88, 60, 36, -0.18);
  oval(ctx, "rgba(225, 240, 255, 0.10)", fCx + 66, sy + 88, 60, 36, 0.18);
  ctx.fillStyle = "#F4F7FC";
  roundRect(ctx, fCx - 76, sy - 16, 152, 34, 14);
  ctx.fill();
  const by = hipY - 38;
  ctx.fillStyle = "#F2F5FA";
  ctx.fillRect(fCx - 190, by, 380, 34);
  ctx.fillStyle = "rgba(18, 28, 48, 0.18)";
  ctx.fillRect(fCx - 190, by + 30, 380, 6);
  ctx.fillStyle = "#1B4472";
  roundRect(ctx, fCx - 28, by - 5, 56, 44, 8);
  ctx.fill();
  ctx.fillStyle = "#F2F5FA";
  roundRect(ctx, fCx - 14, by + 7, 28, 20, 4);
  ctx.fill();
  oval(ctx, "rgba(16, 24, 42, 0.20)", fCx, sy + 8, 100, 18);
  ctx.restore();
  drawCircleBadge(ctx, fCx, sy + 124, 45, { bg: "#F4F7FB", ring: "#1B4472", text: "4", textColor: "#1B4472", fontPx: 60 });
  ctx.restore();
}

export function drawReedHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  ctx.fillStyle = "#3B281E";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, hh * 0.02);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.22, -hh * 0.60);
  ctx.quadraticCurveTo(hw * 0.12, -hh * 0.72, hw * 0.38, -hh * 0.52);
  ctx.quadraticCurveTo(hw * 0.58, -hh * 0.34, hw * 0.50, hh * 0.02);
  ctx.lineTo(hw * 0.43, -hh * 0.24);
  ctx.quadraticCurveTo(hw * 0.18, -hh * 0.40, -hw * 0.08, -hh * 0.34);
  ctx.quadraticCurveTo(-hw * 0.30, -hh * 0.38, -hw * 0.44, -hh * 0.20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#604232";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh * 0.46);
  ctx.quadraticCurveTo(0, -hh * 0.62, hw * 0.28, -hh * 0.44);
  ctx.moveTo(-hw * 0.14, -hh * 0.38);
  ctx.quadraticCurveTo(hw * 0.08, -hh * 0.50, hw * 0.32, -hh * 0.34);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#B8BDC6";
    ctx.beginPath();
    ctx.moveTo(side * hw * 0.48, -hh * 0.02);
    ctx.quadraticCurveTo(side * hw * 0.52, -hh * 0.24, side * hw * 0.36, -hh * 0.38);
    ctx.lineTo(side * hw * 0.30, -hh * 0.28);
    ctx.quadraticCurveTo(side * hw * 0.42, -hh * 0.16, side * hw * 0.41, hh * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#DCE2EB";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(side * hw * 0.44, -hh * 0.08);
    ctx.quadraticCurveTo(side * hw * 0.47, -hh * 0.22, side * hw * 0.36, -hh * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawReedBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#326AA8");
  g.addColorStop(1.0, "#1D426E");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  ctx.fillStyle = "#EFF3F9";
  ctx.fillRect(fCx - 190, sy + 16, 380, 26);
  ctx.fillRect(fCx - 190, hipY - 38, 380, 34);
  roundRect(ctx, fCx - 76, sy - 16, 152, 34, 14);
  ctx.fill();
  ctx.restore();
  oval(ctx, "#3B281E", fCx, hy - hh * 0.04, hw * 0.51, hh * 0.52);
  oval(ctx, "#5A3F30", fCx - hw * 0.14, hy - hh * 0.22, hw * 0.24, hh * 0.14, -0.3);
  for (const side of [-1, 1]) {
    oval(ctx, "#B8BDC6", fCx + side * hw * 0.42, hy + hh * 0.04, hw * 0.09, hh * 0.20);
  }
  ctx.restore();
}

// =========================================================================
// 3. COMMENT GLAZER (Fanboy Commenter — Dark Avengers Hoodie + Glasses)
// =========================================================================
export function drawCommentGlazerChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E5B492", "#C49172", 68);
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#293142");
  g.addColorStop(1.0, "#171C28");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Hoodie drawstrings + kangaroo pocket
  ctx.strokeStyle = "#CBD4E2";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 34, sy + 20);
  ctx.lineTo(fCx - 36, sy + 92);
  ctx.moveTo(fCx + 34, sy + 20);
  ctx.lineTo(fCx + 38, sy + 88);
  ctx.stroke();
  ctx.fillStyle = "#1E2534";
  roundRect(ctx, fCx - 102, hipY - 88, 204, 82, 18);
  ctx.fill();
  // Stylish Avengers-inspired circle "A" badge
  drawCircleBadge(ctx, fCx, sy + 138, 48, {
    bg: "#1F283A",
    ring: "#6EA8F8",
    text: "A",
    textColor: "#EEF4FF",
    fontPx: 58,
  });
  ctx.restore();
  ctx.restore();
}

export function drawCommentGlazerHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  ctx.fillStyle = "#2A201C";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, -hh * 0.04);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.24, -hh * 0.58);
  ctx.lineTo(-hw * 0.14, -hh * 0.66);
  ctx.lineTo(hw * 0.02, -hh * 0.56);
  ctx.lineTo(hw * 0.18, -hh * 0.65);
  ctx.quadraticCurveTo(hw * 0.54, -hh * 0.46, hw * 0.50, -hh * 0.04);
  ctx.lineTo(hw * 0.42, -hh * 0.26);
  ctx.quadraticCurveTo(0, -hh * 0.36, -hw * 0.42, -hh * 0.24);
  ctx.closePath();
  ctx.fill();

  const rx = hw * 0.205;
  const ey = -hh * 0.04;
  const spacing = hw * 0.195 * 1.84;
  for (const side of [-1, 1]) {
    const lx = side * spacing * 0.5;
    ctx.strokeStyle = "#323A4A";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(lx, ey, rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(180, 224, 255, 0.48)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(lx, ey, rx * 0.72, -Math.PI * 0.85, -Math.PI * 0.52);
    ctx.stroke();
  }
  ctx.strokeStyle = "#323A4A";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-14, ey - 4);
  ctx.lineTo(14, ey - 4);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 4. KANG THE CONQUEROR (Purple/Emerald Armor + Blue Cheek-Striped Helmet + Cyan Visor)
// =========================================================================
export function drawKangAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 90, 310, [
    [0.0, "rgba(64, 224, 255, 0.30)"],
    [0.52, "rgba(138, 62, 228, 0.18)"],
    [1.0, "rgba(56, 20, 110, 0)"],
  ]);
}

export function drawKangComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.50, 0.10, 0.13);
  ctx.save();
  // Iconic cobalt-blue faceplate base
  const fg = ctx.createRadialGradient(fCx - hw * 0.12, fCy - hh * 0.16, 20, fCx, fCy, hw * 0.56);
  fg.addColorStop(0.0, "#4A88D6");
  fg.addColorStop(0.62, "#2A5CA8");
  fg.addColorStop(1.0, "#1A386E");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.49, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();

  // Signature twin Kang vertical cheek scars/lines sweeping inward down to chin
  ctx.strokeStyle = "#14264C";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * hw * 0.34, fCy - hh * 0.34);
    ctx.quadraticCurveTo(fCx + side * hw * 0.38, fCy + hh * 0.04, fCx + side * hw * 0.22, fCy + hh * 0.42);
    ctx.stroke();
    ctx.strokeStyle = "#69ACFA";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fCx + side * hw * 0.30, fCy - hh * 0.26);
    ctx.quadraticCurveTo(fCx + side * hw * 0.33, fCy + hh * 0.05, fCx + side * hw * 0.19, fCy + hh * 0.38);
    ctx.stroke();
    ctx.strokeStyle = "#14264C";
    ctx.lineWidth = 8;
  }
  ctx.restore();
}

export function drawKangChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#2E60AE", "#1B3B72", 78);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.04);
  const g = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
  g.addColorStop(0.0, "#248C66");
  g.addColorStop(0.55, "#19664C");
  g.addColorStop(1.0, "#104232");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.04);
  ctx.clip();

  // Royal purple Conqueror armor chestplate + shoulder plates
  pathFill(
    ctx,
    "#5E2E8C",
    `M${fCx - 178} ${sy - 10} L${fCx + 178} ${sy - 10} L${fCx + 148} ${sy + 146} L${fCx} ${sy + 210} L${fCx - 148} ${sy + 146} Z`
  );
  // Crisp highlight facets
  pathFill(
    ctx,
    "#7D42B5",
    `M${fCx - 148} ${sy + 8} L${fCx - 30} ${sy + 28} L${fCx - 20} ${sy + 150} L${fCx - 122} ${sy + 122} Z`
  );
  pathFill(
    ctx,
    "#4B2270",
    `M${fCx + 148} ${sy + 8} L${fCx + 30} ${sy + 28} L${fCx + 20} ${sy + 150} L${fCx + 122} ${sy + 122} Z`
  );

  // Diagonal glowing cyan energy chest conduit stripes
  ctx.strokeStyle = "#48F0FF";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * 124, sy + 26);
    ctx.lineTo(fCx + side * 34, sy + 120);
    ctx.stroke();
  }
  // Core timeline chest emblem
  oval(ctx, "#1B3B52", fCx, sy + 114, 34, 34);
  oval(ctx, "#46F2FF", fCx, sy + 114, 24, 24);
  oval(ctx, "#E4FFFF", fCx, sy + 114, 11, 11);

  // Emerald waist sash + purple armored belt buckle
  ctx.fillStyle = "#5E2E8C";
  ctx.fillRect(fCx - 190, hipY - 40, 380, 38);
  ctx.fillStyle = "#32C488";
  roundRect(ctx, fCx - 32, hipY - 44, 64, 46, 8);
  ctx.fill();
  oval(ctx, "#48F0FF", fCx, hipY - 21, 12, 12);
  ctx.restore();
  ctx.restore();
}

export function drawKangHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Purple-emerald outer battle helm framing blue faceplate
  ctx.fillStyle = "#5E2E8C";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.54, hh * 0.24);
  ctx.quadraticCurveTo(-hw * 0.62, -hh * 0.36, -hw * 0.32, -hh * 0.56);
  ctx.quadraticCurveTo(0, -hh * 0.72, hw * 0.32, -hh * 0.56);
  ctx.quadraticCurveTo(hw * 0.62, -hh * 0.36, hw * 0.54, hh * 0.24);
  ctx.lineTo(hw * 0.42, hh * 0.16);
  ctx.quadraticCurveTo(hw * 0.46, -hh * 0.24, hw * 0.28, -hh * 0.40);
  ctx.quadraticCurveTo(0, -hh * 0.48, -hw * 0.28, -hh * 0.40);
  ctx.quadraticCurveTo(-hw * 0.46, -hh * 0.24, -hw * 0.42, hh * 0.16);
  ctx.closePath();
  ctx.fill();

  // Emerald helmet side cheek guards & raised crown fin
  for (const side of [-1, 1]) {
    pathFill(
      ctx,
      "#238A64",
      `M${side * hw * 0.43} ${-hh * 0.18} L${side * hw * 0.58} ${-hh * 0.26} L${side * hw * 0.56} ${hh * 0.26} L${side * hw * 0.39} ${hh * 0.34} Z`
    );
  }
  pathFill(
    ctx,
    "#36B886",
    `M${-hw * 0.12} ${-hh * 0.42} L0 ${-hh * 0.69} L${hw * 0.12} ${-hh * 0.42} Z`
  );
  // Subtle forehead brow line seam
  ctx.strokeStyle = "#48F0FF";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh * 0.38);
  ctx.quadraticCurveTo(0, -hh * 0.44, hw * 0.28, -hh * 0.38);
  ctx.stroke();
  ctx.restore();
}

export function drawKangPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const expr = state?.expression || "neutral";
  const gazeX = finite(state?.gazeX, 0);
  const tilt = expr === "angry" || expr === "stern" ? 0.14 : expr === "smug" ? 0.05 : 0.02;

  ctx.save();
  // Cleanly re-mask cobalt faceplate over underlying human eye zone so zero sclera peeks out!
  const vy = fCy - hh * 0.04;
  ctx.beginPath();
  ctx.ellipse(fCx, fCy - hh * 0.03, hw * 0.43, hh * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#2A5CA8";
  ctx.fill();

  // Dark recessed visor band across eyes + glowing cyan visor slit!
  const vw = hw * 0.78;
  const vh = hh * 0.24;
  ctx.fillStyle = "#122346";
  roundRect(ctx, fCx - vw * 0.5, vy - vh * 0.5, vw, vh, 18);
  ctx.fill();

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx + side * hw * 0.19, vy);
    ctx.rotate(side * -tilt);
    const sw = hw * 0.29;
    const sh = hh * 0.095;
    const eg = ctx.createRadialGradient(gazeX * 8, 0, 2, gazeX * 8, 0, sw * 0.65);
    eg.addColorStop(0.0, "#FFFFFF");
    eg.addColorStop(0.32, "#4CF2FF");
    eg.addColorStop(1.0, "rgba(40, 200, 255, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(gazeX * 8, 0, sw * 0.65, sh * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#62F6FF";
    roundRect(ctx, -sw * 0.44 + gazeX * 6, -sh * 0.34, sw * 0.88, sh * 0.68, sh * 0.34);
    ctx.fill();
    oval(ctx, "#FFFFFF", gazeX * 8, 0, sh * 0.34, sh * 0.24);
    ctx.restore();
  }

  // Re-draw Kang's crisp lower blue cheek-stripe accents over cheeks for 100% silhouette lock
  ctx.strokeStyle = "#14264C";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * hw * 0.33, fCy + hh * 0.07);
    ctx.quadraticCurveTo(fCx + side * hw * 0.30, fCy + hh * 0.26, fCx + side * hw * 0.20, fCy + hh * 0.40);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 5. RAMA-TUT (Ancient Gold & Cobalt Striped Pharaoh Kang)
// =========================================================================
export function drawRamaTutAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 90, 295, [
    [0.0, "rgba(255, 212, 86, 0.32)"],
    [0.55, "rgba(208, 138, 32, 0.14)"],
    [1.0, "rgba(160, 88, 12, 0)"],
  ]);
}

export function drawRamaTutComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Iconic braided royal Egyptian false chin beard (gold-striped cobalt)
  const bx = fCx;
  const by = fCy + hh * 0.38;
  ctx.fillStyle = "#1C448C";
  roundRect(ctx, bx - 22, by, 44, 92, 14);
  ctx.fill();
  ctx.fillStyle = "#E8B93C";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(bx - 22, by + 12 + i * 20, 44, 8);
  }
  ctx.restore();
}

export function drawRamaTutChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#7E5942", "#5F412E", 72);

  // Cream-ivory royal linen tunic base
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.02);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#EFE4C8");
  g.addColorStop(0.65, "#DECDA4");
  g.addColorStop(1.0, "#BBA67A");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.02);
  ctx.clip();

  // Layered Egyptian broad collar (gold, lapis cobalt, turquoise, crimson!)
  const collarColors = ["#E8B93C", "#1E4B9C", "#2BB5A8", "#B82936", "#E8B93C"];
  for (let i = 0; i < collarColors.length; i++) {
    const r = 176 - i * 22;
    ctx.fillStyle = collarColors[i];
    ctx.beginPath();
    ctx.arc(fCx, sy - 6, r, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  // Collar beaded divider rays
  ctx.strokeStyle = "#8C6314";
  ctx.lineWidth = 3;
  for (let a = 0.25; a <= Math.PI - 0.25; a += 0.32) {
    ctx.beginPath();
    ctx.moveTo(fCx + Math.cos(a) * 86, sy - 6 + Math.sin(a) * 86);
    ctx.lineTo(fCx + Math.cos(a) * 176, sy - 6 + Math.sin(a) * 176);
    ctx.stroke();
  }

  // Ornate gold & cobalt pharaoh waist belt + scarab centerpiece
  ctx.fillStyle = "#1E4B9C";
  ctx.fillRect(fCx - 190, hipY - 46, 380, 44);
  ctx.fillStyle = "#E8B93C";
  ctx.fillRect(fCx - 190, hipY - 46, 380, 10);
  ctx.fillRect(fCx - 190, hipY - 12, 380, 10);
  oval(ctx, "#F2CB56", fCx, hipY - 24, 32, 24);
  oval(ctx, "#2BB5A8", fCx, hipY - 24, 16, 12);
  ctx.restore();
  ctx.restore();
}

export function drawRamaTutHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.50, 0.10, 0.13);
  ctx.save();
  ctx.translate(fCx, fCy);

  // Sweeping ancient pharaoh nemes headdress silhouette
  const traceNemes = () => {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.44, -hh * 0.28);
    ctx.quadraticCurveTo(-hw * 0.48, -hh * 0.62, 0, -hh * 0.66);
    ctx.quadraticCurveTo(hw * 0.48, -hh * 0.62, hw * 0.44, -hh * 0.28);
    ctx.lineTo(hw * 0.72, hh * 0.16);
    ctx.lineTo(hw * 0.64, hh * 0.64);
    ctx.lineTo(hw * 0.40, hh * 0.66);
    ctx.lineTo(hw * 0.44, hh * 0.12);
    ctx.quadraticCurveTo(hw * 0.46, -hh * 0.24, 0, -hh * 0.30);
    ctx.quadraticCurveTo(-hw * 0.46, -hh * 0.24, -hw * 0.44, hh * 0.12);
    ctx.lineTo(-hw * 0.40, hh * 0.66);
    ctx.lineTo(-hw * 0.64, hh * 0.64);
    ctx.lineTo(-hw * 0.72, hh * 0.16);
    ctx.closePath();
  };

  traceNemes();
  ctx.fillStyle = "#E8B93C";
  ctx.fill();

  ctx.save();
  traceNemes();
  ctx.clip();
  // Crisp cobalt-blue horizontal nemes stripes
  ctx.fillStyle = "#1D499A";
  for (let y = -hh * 0.60; y <= hh * 0.68; y += 36) {
    ctx.fillRect(-hw * 0.80, y, hw * 1.60, 16);
  }
  ctx.restore();

  // Golden forehead diadem band + raised Uraeus cobra emblem
  ctx.fillStyle = "#F5D15C";
  roundRect(ctx, -hw * 0.46, -hh * 0.36, hw * 0.92, 26, 8);
  ctx.fill();
  pathFill(
    ctx,
    "#F5D15C",
    `M-16 ${-hh * 0.34} Q-22 ${-hh * 0.56} 0 ${-hh * 0.62} Q22 ${-hh * 0.56} 16 ${-hh * 0.34} Z`
  );
  oval(ctx, "#32C4B4", 0, -hh * 0.48, 8, 12);
  ctx.restore();
}

// =========================================================================
// 6. LOKI (God of Stories — Forest-Green/Gold Robes + Brass Horned Crown)
// =========================================================================
export function drawLokiAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.88 + 0.12 * Math.sin(finite(state?.sparkFrame, 0) * 0.45);
  drawSoftAura(ctx, fCx, fHy + 90, 320, [
    [0.0, `rgba(92, 255, 162, ${0.40 * pulse})`],
    [0.48, `rgba(232, 198, 72, ${0.20 * pulse})`],
    [1.0, "rgba(24, 120, 68, 0)"],
  ]);
  // Delicate braided golden-emerald timeline arc strands behind head
  ctx.save();
  ctx.strokeStyle = `rgba(116, 255, 178, ${0.34 * pulse})`;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(fCx, fHy + 60, 240, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 224, 102, ${0.28 * pulse})`;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 60, 268, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();
  ctx.restore();
}

export function drawLokiChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E2B596", "#C29274", 66);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.02);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#1F643E");
  g.addColorStop(0.55, "#154A2E");
  g.addColorStop(1.0, "#0E301E");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.02);
  ctx.clip();

  // Layered God-of-Stories diagonal robe pleats + brass chevron trims
  pathFill(ctx, "#2B7A4E", `M${fCx - 178} ${sy + 4} L${fCx} ${sy + 140} L${fCx - 178} ${hipY + 20} Z`);
  pathFill(ctx, "#123C25", `M${fCx + 178} ${sy + 4} L${fCx} ${sy + 140} L${fCx + 178} ${hipY + 20} Z`);
  ctx.strokeStyle = "#DEB446";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 134, sy + 14);
  ctx.lineTo(fCx, sy + 142);
  ctx.lineTo(fCx + 134, sy + 14);
  ctx.moveTo(fCx - 102, sy + 16);
  ctx.lineTo(fCx, sy + 114);
  ctx.lineTo(fCx + 102, sy + 16);
  ctx.stroke();

  // Radiant emerald-gold World Heart glow at center chest
  drawSoftAura(ctx, fCx, sy + 126, 56, [
    [0.0, "rgba(255, 255, 224, 0.92)"],
    [0.35, "rgba(78, 255, 152, 0.72)"],
    [1.0, "rgba(40, 180, 96, 0)"],
  ]);
  oval(ctx, "#E0B94A", fCx, sy + 126, 20, 26);
  oval(ctx, "#52FF9A", fCx, sy + 126, 13, 18);
  oval(ctx, "#F2FFF4", fCx - 3, sy + 122, 5, 7);

  // Brass-bound royal sash belt
  ctx.fillStyle = "#0F291A";
  ctx.fillRect(fCx - 190, hipY - 38, 380, 34);
  ctx.fillStyle = "#DEB446";
  roundRect(ctx, fCx - 30, hipY - 42, 60, 42, 8);
  ctx.fill();
  oval(ctx, "#46F08A", fCx, hipY - 21, 10, 10);
  ctx.restore();
  ctx.restore();
}

export function drawLokiHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);

  // Sleek dark-ebony swept Loki hair framing cheeks
  ctx.fillStyle = "#181A20";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, hh * 0.16);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, 0, -hh * 0.56);
  ctx.quadraticCurveTo(hw * 0.56, -hh * 0.44, hw * 0.52, hh * 0.16);
  ctx.lineTo(hw * 0.42, -hh * 0.22);
  ctx.quadraticCurveTo(hw * 0.14, -hh * 0.36, 0, -hh * 0.32);
  ctx.quadraticCurveTo(-hw * 0.14, -hh * 0.36, -hw * 0.42, -hh * 0.22);
  ctx.closePath();
  ctx.fill();

  // Iconic burnished brass sweeping curved horned crown!
  const cg = ctx.createLinearGradient(0, -hh * 0.96, 0, -hh * 0.24);
  cg.addColorStop(0.0, "#F5D464");
  cg.addColorStop(0.55, "#CCA032");
  cg.addColorStop(1.0, "#8A6618");
  ctx.fillStyle = cg;

  // Brow band
  roundRect(ctx, -hw * 0.44, -hh * 0.36, hw * 0.88, 28, 10);
  ctx.fill();
  // Sweeping left & right curved horns
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * hw * 0.16, -hh * 0.34);
    ctx.bezierCurveTo(
      side * hw * 0.26, -hh * 0.56,
      side * hw * 0.56, -hh * 0.78,
      side * hw * 0.34, -hh * 0.96
    );
    ctx.bezierCurveTo(
      side * hw * 0.68, -hh * 0.82,
      side * hw * 0.52, -hh * 0.42,
      side * hw * 0.32, -hh * 0.30
    );
    ctx.closePath();
    ctx.fill();

    // Inner bright metallic specular ridge
    ctx.strokeStyle = "#FFF0A6";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(side * hw * 0.23, -hh * 0.36);
    ctx.quadraticCurveTo(side * hw * 0.48, -hh * 0.64, side * hw * 0.36, -hh * 0.88);
    ctx.stroke();
  }
  // Center brow emerald gem
  oval(ctx, "#52FF9A", 0, -hh * 0.29, 10, 14);
  ctx.restore();
}

// =========================================================================
// 7. LOKI WOOD (Petrified Ash-Brown Hollow Wooden Husk — World Heart Ripped Out!)
// =========================================================================
export function drawLokiWoodAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 120, 260, [
    [0.0, "rgba(96, 110, 100, 0.24)"],
    [0.65, "rgba(56, 62, 58, 0.10)"],
    [1.0, "rgba(28, 32, 30, 0)"],
  ]);
}

export function drawLokiWoodComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.49, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.clip();

  // Ash-brown wood-grain vertical grooves across petrified head
  ctx.strokeStyle = "#5A4E43";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = -4; i <= 4; i++) {
    const x = fCx + i * (hw * 0.095);
    ctx.beginPath();
    ctx.moveTo(x, fCy - hh * 0.52);
    ctx.quadraticCurveTo(x + (i % 2 === 0 ? 12 : -10), fCy, x + (i % 2 === 0 ? -8 : 8), fCy + hh * 0.52);
    ctx.stroke();
  }
  // Small dry bark fissure cracks near cheek & forehead
  ctx.strokeStyle = "#332C25";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fCx + hw * 0.18, fCy - hh * 0.36);
  ctx.lineTo(fCx + hw * 0.25, fCy - hh * 0.18);
  ctx.lineTo(fCx + hw * 0.19, fCy - hh * 0.06);
  ctx.moveTo(fCx - hw * 0.26, fCy + hh * 0.14);
  ctx.lineTo(fCx - hw * 0.18, fCy + hh * 0.34);
  ctx.stroke();
  ctx.restore();
}

export function drawLokiWoodChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#827366", "#5E5248", 64);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.00);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#8B7D70");
  g.addColorStop(0.55, "#6E6054");
  g.addColorStop(1.0, "#4B4138");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.00);
  ctx.clip();

  // Carved petrified wood bark grain lines
  ctx.strokeStyle = "#4A4037";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = -5; i <= 5; i++) {
    const x = fCx + i * 32;
    ctx.beginPath();
    ctx.moveTo(x, sy - 4);
    ctx.quadraticCurveTo(x + (i % 2 === 0 ? 14 : -14), sy + 140, x + (i % 2 === 0 ? -8 : 10), hipY + 18);
    ctx.stroke();
  }

  // Cracked dry emerald-black hollow chest cavity (World Heart ripped out!)
  pathFill(
    ctx,
    "#151816",
    `M${fCx - 58} ${sy + 78} L${fCx - 14} ${sy + 52} L${fCx + 42} ${sy + 72} L${fCx + 66} ${sy + 128} L${fCx + 28} ${sy + 182} L${fCx - 38} ${sy + 174} L${fCx - 72} ${sy + 126} Z`
  );
  // Subtle dead emerald residue deep inside cavity
  drawSoftAura(ctx, fCx - 4, sy + 122, 46, [
    [0.0, "rgba(48, 128, 86, 0.55)"],
    [0.6, "rgba(22, 54, 38, 0.25)"],
    [1.0, "rgba(10, 18, 14, 0)"],
  ]);
  // Splintered wood rim crack spokes radiating from cavity
  ctx.strokeStyle = "#2E2823";
  ctx.lineWidth = 5;
  const spokes = [
    [-58, 78, -112, 46],
    [42, 72, 108, 42],
    [66, 128, 134, 152],
    [-72, 126, -132, 164],
    [28, 182, 48, 248],
    [-38, 174, -64, 244],
  ];
  for (const [x0, y0, x1, y1] of spokes) {
    ctx.beginPath();
    ctx.moveTo(fCx + x0, sy + y0);
    ctx.lineTo(fCx + x1, sy + y1);
    ctx.stroke();
  }

  // Tangled dark dry vines wrapping dead husk torso
  ctx.strokeStyle = "#3B3228";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 175, sy + 28);
  ctx.bezierCurveTo(fCx - 90, sy + 110, fCx + 40, sy + 64, fCx + 175, sy + 190);
  ctx.moveTo(fCx + 165, sy + 36);
  ctx.bezierCurveTo(fCx + 60, sy + 160, fCx - 70, sy + 210, fCx - 170, hipY - 22);
  ctx.stroke();
  ctx.strokeStyle = "#564A3D";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawLokiWoodHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);

  // Dried twiggy bark-hair locks
  ctx.fillStyle = "#483E35";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.51, hh * 0.14);
  ctx.quadraticCurveTo(-hw * 0.55, -hh * 0.44, 0, -hh * 0.56);
  ctx.quadraticCurveTo(hw * 0.55, -hh * 0.44, hw * 0.51, hh * 0.14);
  ctx.lineTo(hw * 0.42, -hh * 0.22);
  ctx.quadraticCurveTo(0, -hh * 0.36, -hw * 0.42, -hh * 0.22);
  ctx.closePath();
  ctx.fill();

  // Lifeless dimmed tarnished-bronze horned crown (right horn chipped!)
  ctx.fillStyle = "#6E6552";
  roundRect(ctx, -hw * 0.44, -hh * 0.36, hw * 0.88, 28, 10);
  ctx.fill();
  // Intact left tarnished horn
  ctx.beginPath();
  ctx.moveTo(-hw * 0.16, -hh * 0.34);
  ctx.bezierCurveTo(-hw * 0.26, -hh * 0.56, -hw * 0.54, -hh * 0.76, -hw * 0.33, -hh * 0.92);
  ctx.bezierCurveTo(-hw * 0.64, -hh * 0.78, -hw * 0.50, -hh * 0.42, -hw * 0.32, -hh * 0.30);
  ctx.closePath();
  ctx.fill();
  // Chipped broken right horn
  pathFill(
    ctx,
    "#635B4A",
    `M${hw * 0.16} ${-hh * 0.34} Q${hw * 0.26} ${-hh * 0.50} ${hw * 0.38} ${-hh * 0.62} L${hw * 0.46} ${-hh * 0.56} Q${hw * 0.44} ${-hh * 0.38} ${hw * 0.32} ${-hh * 0.30} Z`
  );
  // Tangled dry vine curling over brow band
  ctx.strokeStyle = "#3B3228";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.44, -hh * 0.28);
  ctx.quadraticCurveTo(-hw * 0.12, -hh * 0.40, hw * 0.24, -hh * 0.26);
  ctx.lineTo(hw * 0.44, -hh * 0.34);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 8. THOR (Armored Asgardian + Beard + Long Blonde Hair + Odinforce Aura)
// =========================================================================
export function drawThorAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.84 + 0.16 * Math.sin(finite(state?.sparkFrame, 0) * 0.65);
  drawSoftAura(ctx, fCx, fHy + 100, 320, [
    [0.0, `rgba(116, 224, 255, ${0.42 * pulse})`],
    [0.50, `rgba(52, 142, 255, ${0.20 * pulse})`],
    [1.0, "rgba(24, 80, 180, 0)"],
  ]);
  // Crisp electric blue Odinforce crackle bolts around shoulders inside bounds
  drawMiniBolt(ctx, fCx - 245, fHy - 40, fCx - 165, fHy + 130, "#46C8FF", 4, "#F0FCFF", 16);
  drawMiniBolt(ctx, fCx + 240, fHy - 30, fCx + 170, fHy + 140, "#46C8FF", 4, "#F0FCFF", -14);
}

export function drawThorComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const expr = state?.expression || "neutral";
  const isBattered =
    state?.cue === "dying" ||
    state?.cue === "battered" ||
    expr === "sad" ||
    expr === "worried" ||
    expr === "sleep" ||
    expr === "scared";

  ctx.save();
  // Subtle battered/dying Thor face scuffs, cheek bruise & under-eye fatigue!
  if (isBattered) {
    oval(ctx, "rgba(72, 42, 68, 0.34)", fCx - hw * 0.25, fCy + hh * 0.11, hw * 0.13, hh * 0.065, -0.20);
    oval(ctx, "rgba(62, 36, 30, 0.26)", fCx + hw * 0.24, fCy + hh * 0.10, hw * 0.12, hh * 0.055, 0.18);
    // Faint dark ash smudge across forehead & temple
    oval(ctx, "rgba(44, 34, 30, 0.22)", fCx - hw * 0.16, fCy - hh * 0.26, hw * 0.16, hh * 0.06, -0.18);
    oval(ctx, "rgba(44, 34, 30, 0.18)", fCx + hw * 0.22, fCy - hh * 0.20, hw * 0.11, hh * 0.05, 0.22);
    // Under-eye exhausted bruise hollows
    oval(ctx, "rgba(68, 38, 56, 0.28)", fCx - hw * 0.17, fCy + hh * 0.08, hw * 0.10, hh * 0.032);
    oval(ctx, "rgba(68, 38, 56, 0.28)", fCx + hw * 0.17, fCy + hh * 0.08, hw * 0.10, hh * 0.032);
    // Small crimson-brown battle scratch across right cheek + brow
    ctx.strokeStyle = "#8C222A";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(fCx + hw * 0.14, fCy + hh * 0.08);
    ctx.lineTo(fCx + hw * 0.29, fCy + hh * 0.15);
    ctx.moveTo(fCx - hw * 0.28, fCy - hh * 0.26);
    ctx.lineTo(fCx - hw * 0.18, fCy - hh * 0.17);
    ctx.stroke();
  }

  // Full rugged Scandinavian dirty-blonde warrior beard framing chin & mouth
  ctx.fillStyle = "#B88B44";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.36, fCy + hh * 0.14);
  ctx.quadraticCurveTo(fCx - hw * 0.42, fCy + hh * 0.48, fCx, fCy + hh * 0.56);
  ctx.quadraticCurveTo(fCx + hw * 0.42, fCy + hh * 0.48, fCx + hw * 0.36, fCy + hh * 0.14);
  ctx.quadraticCurveTo(fCx + hw * 0.18, fCy + hh * 0.28, fCx, fCy + hh * 0.28);
  ctx.quadraticCurveTo(fCx - hw * 0.18, fCy + hh * 0.28, fCx - hw * 0.36, fCy + hh * 0.14);
  ctx.closePath();
  ctx.fill();
  // Mustache arch over mouth
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.22, fCy + hh * 0.23);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.12, fCx + hw * 0.22, fCy + hh * 0.23);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.21, fCx - hw * 0.22, fCy + hh * 0.23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8C652B";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const ox of [-0.14, 0, 0.14]) {
    ctx.beginPath();
    ctx.moveTo(fCx + hw * ox, fCy + hh * 0.34);
    ctx.lineTo(fCx + hw * ox * 0.72, fCy + hh * 0.49);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawThorChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E5B492", "#C29070", 78);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.06);
  const g = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
  g.addColorStop(0.0, "#38414E");
  g.addColorStop(0.55, "#262C36");
  g.addColorStop(1.0, "#1A1E26");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.06);
  ctx.clip();
  // Diagonal Asgardian leather harness strap
  ctx.strokeStyle = "#5C3C26";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(fCx - 165, sy + 20);
  ctx.lineTo(fCx + 150, hipY - 24);
  ctx.stroke();

  // Iconic 6 circular brushed-silver Asgardian armor chest discs!
  const discs = [
    [fCx - 76, sy + 72], [fCx + 76, sy + 72],
    [fCx - 64, sy + 148], [fCx + 64, sy + 148],
    [fCx - 52, sy + 220], [fCx + 52, sy + 220],
  ];
  for (const [dx, dy] of discs) {
    oval(ctx, "#9BA6B6", dx, dy, 28, 28);
    oval(ctx, "#D4DEE8", dx - 3, dy - 3, 18, 18);
    oval(ctx, "#4A5566", dx, dy, 9, 9);
  }
  // Crimson cape anchor clasp pins at collarbones
  oval(ctx, "#C8A03C", fCx - 118, sy + 28, 16, 16);
  oval(ctx, "#C8A03C", fCx + 118, sy + 28, 16, 16);
  // Subtle blue Odinforce chest glint
  oval(ctx, "rgba(104, 224, 255, 0.20)", fCx, sy + 108, 42, 42);

  // Heavy bronze-slate waist belt
  ctx.fillStyle = "#3E2A1C";
  ctx.fillRect(fCx - 200, hipY - 38, 400, 36);
  ctx.fillStyle = "#AEB8C6";
  roundRect(ctx, fCx - 30, hipY - 42, 60, 44, 8);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawThorHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Swept long golden-blonde warrior hair framing face
  ctx.fillStyle = "#D4A852";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.54, hh * 0.36);
  ctx.quadraticCurveTo(-hw * 0.62, -hh * 0.42, -hw * 0.16, -hh * 0.58);
  ctx.quadraticCurveTo(0, -hh * 0.64, hw * 0.16, -hh * 0.58);
  ctx.quadraticCurveTo(hw * 0.62, -hh * 0.42, hw * 0.54, hh * 0.36);
  ctx.lineTo(hw * 0.42, hh * 0.28);
  ctx.quadraticCurveTo(hw * 0.48, -hh * 0.24, 0, -hh * 0.32);
  ctx.quadraticCurveTo(-hw * 0.48, -hh * 0.24, -hw * 0.42, hh * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#F0CE78";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh * 0.42);
  ctx.quadraticCurveTo(0, -hh * 0.52, hw * 0.28, -hh * 0.42);
  ctx.stroke();
  // Subtle leather warrior hair tie accents
  oval(ctx, "#8A6228", -hw * 0.48, hh * 0.10, 12, 8, 0.2);
  oval(ctx, "#8A6228", hw * 0.48, hh * 0.10, 12, 8, -0.2);
  ctx.restore();
}

export function drawThorBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, _torsoW, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  const isBattered = state?.cue === "dying" || state?.cue === "battered";
  ctx.save();
  // Broad crimson cape shoulder yoke gold trim
  ctx.strokeStyle = "#C8A03C";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fCx - 134, sy + 36);
  ctx.quadraticCurveTo(fCx, sy + 72, fCx + 134, sy + 36);
  ctx.stroke();

  // Full sculpted golden-blonde back hair covering ENTIRE cranium dome (ZERO bald peach dome!)
  const hg = ctx.createLinearGradient(fCx - hw * 0.45, hy - hh * 0.56, fCx + hw * 0.45, hy + hh * 0.62);
  hg.addColorStop(0.0, "#E8C46A");
  hg.addColorStop(0.45, "#D4A852");
  hg.addColorStop(1.0, "#A97D30");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.52, hy + hh * 0.04);
  ctx.quadraticCurveTo(fCx - hw * 0.54, hy - hh * 0.50, fCx, hy - hh * 0.56);
  ctx.quadraticCurveTo(fCx + hw * 0.54, hy - hh * 0.50, fCx + hw * 0.52, hy + hh * 0.04);
  ctx.quadraticCurveTo(fCx + hw * 0.58, hy + hh * 0.42, fCx + hw * 0.46, hy + hh * 0.60);
  ctx.quadraticCurveTo(fCx + hw * 0.24, hy + hh * 0.68, fCx, hy + hh * 0.62);
  ctx.quadraticCurveTo(fCx - hw * 0.24, hy + hh * 0.68, fCx - hw * 0.46, hy + hh * 0.60);
  ctx.quadraticCurveTo(fCx - hw * 0.58, hy + hh * 0.42, fCx - hw * 0.52, hy + hh * 0.04);
  ctx.closePath();
  ctx.fill();

  // Soft golden crown volume highlight + layered flowing warrior locks
  oval(ctx, "rgba(255, 236, 168, 0.26)", fCx - hw * 0.12, hy - hh * 0.30, hw * 0.24, hh * 0.12, -0.2);
  ctx.strokeStyle = "#9C7228";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const fx of [-0.28, -0.10, 0.10, 0.28]) {
    ctx.beginPath();
    ctx.moveTo(fCx + hw * fx * 0.85, hy - hh * 0.38);
    ctx.quadraticCurveTo(fCx + hw * fx * 1.08, hy + hh * 0.10, fCx + hw * fx * 0.96, hy + hh * 0.56);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 232, 152, 0.42)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.22, hy - hh * 0.40);
  ctx.quadraticCurveTo(fCx, hy - hh * 0.50, fCx + hw * 0.22, hy - hh * 0.40);
  ctx.stroke();

  if (isBattered) {
    // Very faint soot shade along the lower hair tips only (keeps golden dome clean!)
    oval(ctx, "rgba(48, 34, 24, 0.14)", fCx, hy + hh * 0.50, hw * 0.36, hh * 0.10, 0.0);
  }
  ctx.restore();
}

// =========================================================================
// 9. TOM SPIDEY (Bright Red/Blue Webbed Suit + Expressive White Lenses + Frost Sheen)
// =========================================================================
export function drawSpideyAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 120, 295, [
    [0.0, "rgba(176, 240, 255, 0.34)"],
    [0.58, "rgba(96, 200, 255, 0.14)"],
    [1.0, "rgba(40, 140, 220, 0)"],
  ]);
}

export function drawSpideyComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.50, 0.10, 0.13);
  ctx.save();
  // Bright crimson Spidey fabric mask base
  const mg = ctx.createRadialGradient(fCx - hw * 0.12, fCy - hh * 0.16, 18, fCx, fCy, hw * 0.54);
  mg.addColorStop(0.0, "#EB323E");
  mg.addColorStop(0.68, "#C91C28");
  mg.addColorStop(1.0, "#8E121C");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.49, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();

  // Crisp subtle radial & concentric web grid (interior only, zero outer black ink!)
  ctx.strokeStyle = "rgba(42, 10, 16, 0.52)";
  ctx.lineWidth = 3.5;
  const centerY = fCy + hh * 0.03;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(fCx, centerY);
    ctx.lineTo(fCx + Math.cos(a) * hw * 0.62, centerY + Math.sin(a) * hh * 0.62);
    ctx.stroke();
  }
  for (const frac of [0.20, 0.36, 0.52, 0.68, 0.84]) {
    ctx.beginPath();
    ctx.ellipse(fCx, centerY, hw * 0.52 * frac, hh * 0.54 * frac, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Subtle icy stasis rim sheen along crown edge
  oval(ctx, "rgba(210, 248, 255, 0.22)", fCx - hw * 0.14, fCy - hh * 0.30, hw * 0.24, hh * 0.12, -0.2);
  ctx.restore();
}

export function drawSpideyChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#C91C28", "#96141E", 66);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.98);
  const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  g.addColorStop(0.0, "#1E5BB2");
  g.addColorStop(0.65, "#18468E");
  g.addColorStop(1.0, "#102E60");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.98);
  ctx.clip();

  // Iconic red chest V panel & shoulder yoke
  pathFill(
    ctx,
    "#D41E2B",
    `M${fCx - 180} ${sy - 14} L${fCx + 180} ${sy - 14} L${fCx + 180} ${sy + 54} L${fCx + 96} ${sy + 72} L${fCx + 76} ${hipY - 34} L${fCx - 76} ${hipY - 34} L${fCx - 96} ${sy + 72} L${fCx - 180} ${sy + 54} Z`
  );
  // Subtle red chest web lines
  ctx.strokeStyle = "rgba(48, 10, 16, 0.42)";
  ctx.lineWidth = 2.5;
  for (let yy = sy + 20; yy <= hipY - 36; yy += 34) {
    ctx.beginPath();
    ctx.moveTo(fCx - 110, yy);
    ctx.quadraticCurveTo(fCx, yy + 10, fCx + 110, yy);
    ctx.stroke();
  }
  for (let xx = -60; xx <= 60; xx += 30) {
    ctx.beginPath();
    ctx.moveTo(fCx + xx, sy - 6);
    ctx.lineTo(fCx + xx * 0.85, hipY - 34);
    ctx.stroke();
  }

  // Red pointed belt band
  pathFill(
    ctx,
    "#D41E2B",
    `M${fCx - 190} ${hipY - 40} L${fCx} ${hipY - 12} L${fCx + 190} ${hipY - 40} L${fCx + 190} ${hipY + 20} L${fCx - 190} ${hipY + 20} Z`
  );

  // Crisp black Spider emblem on chest
  const sx = fCx;
  const syMid = sy + 112;
  oval(ctx, "#141822", sx, syMid, 12, 22);
  oval(ctx, "#141822", sx, syMid - 20, 8, 10);
  ctx.strokeStyle = "#141822";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx + side * 8, syMid - 12); ctx.lineTo(sx + side * 28, syMid - 34); ctx.lineTo(sx + side * 34, syMid - 54);
    ctx.moveTo(sx + side * 10, syMid - 4);  ctx.lineTo(sx + side * 36, syMid - 16); ctx.lineTo(sx + side * 46, syMid - 34);
    ctx.moveTo(sx + side * 10, syMid + 6);  ctx.lineTo(sx + side * 36, syMid + 14); ctx.lineTo(sx + side * 44, syMid + 36);
    ctx.moveTo(sx + side * 8, syMid + 14);  ctx.lineTo(sx + side * 26, syMid + 34); ctx.lineTo(sx + side * 28, syMid + 58);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

export function drawSpideyPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const expr = state?.expression || "neutral";
  const squint = expr === "angry" || expr === "stern" || expr === "smug";
  const shock = expr === "shock" || expr === "fear" || expr === "surprised";

  ctx.save();
  // Cleanly re-paint full crimson webbed mask base over human eyes & mouth (zero sclera/mouth leak!)
  drawSpideyComplexion(ctx, fCx, fCy, hw, hh);

  // Huge expressive cream-white South Park Spidey mask lenses with dark frame!
  const eyeY = fCy - hh * 0.04;
  const lensScaleY = shock ? 1.18 : squint ? 0.74 : 1.02;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx + side * hw * 0.20, eyeY);
    ctx.scale(side, lensScaleY);
    // Dark charcoal thick inner lens bezel
    ctx.fillStyle = "#181C26";
    ctx.beginPath();
    ctx.moveTo(-hw * 0.16, hh * 0.10);
    ctx.quadraticCurveTo(-hw * 0.10, -hh * 0.14, hw * 0.21, -hh * 0.19);
    ctx.quadraticCurveTo(hw * 0.23, hh * 0.10, -hw * 0.16, hh * 0.10);
    ctx.closePath();
    ctx.fill();
    // Bright cream-white expressive eye panel
    ctx.fillStyle = "#F6F3E8";
    ctx.beginPath();
    ctx.moveTo(-hw * 0.115, hh * 0.065);
    ctx.quadraticCurveTo(-hw * 0.065, -hh * 0.095, hw * 0.165, -hh * 0.135);
    ctx.quadraticCurveTo(hw * 0.175, hh * 0.065, -hw * 0.115, hh * 0.065);
    ctx.closePath();
    ctx.fill();
    // Subtle icy frost specular highlight inside white lens
    oval(ctx, "rgba(182, 240, 255, 0.35)", hw * 0.06, -hh * 0.045, hw * 0.045, hh * 0.025, -0.35);
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// 10. HULK (Towering Muscular Emerald Silhouette + Torn Purple Shorts + Furious Brow)
// =========================================================================
export function drawHulkAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 120, 320, [
    [0.0, "rgba(76, 224, 96, 0.30)"],
    [0.55, "rgba(38, 152, 56, 0.12)"],
    [1.0, "rgba(18, 72, 26, 0)"],
  ]);
}

export function drawHulkComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Heavy muscular jaw shading + neck-trap flare
  oval(ctx, "rgba(28, 74, 34, 0.24)", fCx, fCy + hh * 0.32, hw * 0.34, hh * 0.18);
  oval(ctx, "rgba(164, 242, 134, 0.20)", fCx - hw * 0.16, fCy - hh * 0.14, hw * 0.18, hh * 0.10, -0.2);
  ctx.restore();
}

export function drawHulkChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#4AA648", "#347832", 104);

  // Broad Hulk muscular chest trapezoid — tuned to 1.04 so arms never disappear behind torso!
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.04);
  const g = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
  g.addColorStop(0.0, "#62BA58");
  g.addColorStop(0.55, "#489642");
  g.addColorStop(1.0, "#2E6A2A");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.04);
  ctx.clip();
  // Sculpted pectoral highlights + interior muscle crease shadows
  oval(ctx, "rgba(160, 236, 126, 0.24)", fCx - 86, sy + 72, 74, 46, -0.14);
  oval(ctx, "rgba(160, 236, 126, 0.18)", fCx + 86, sy + 72, 74, 46, 0.14);
  ctx.strokeStyle = "#2A5E26";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 150, sy + 114);
  ctx.quadraticCurveTo(fCx - 66, sy + 136, fCx - 4, sy + 104);
  ctx.moveTo(fCx + 150, sy + 114);
  ctx.quadraticCurveTo(fCx + 66, sy + 136, fCx + 4, sy + 104);
  ctx.moveTo(fCx, sy + 104);
  ctx.lineTo(fCx, hipY - 58);
  ctx.stroke();

  // Ab block horizontal shadows
  ctx.lineWidth = 5;
  for (const oy of [154, 198]) {
    ctx.beginPath();
    ctx.moveTo(fCx - 64, sy + oy);
    ctx.lineTo(fCx + 64, sy + oy);
    ctx.stroke();
  }

  // Torn ragged iconic purple shorts waistband
  pathFill(
    ctx,
    "#6B3494",
    `M${fCx - 220} ${hipY - 62} L${fCx + 220} ${hipY - 62} L${fCx + 220} ${hipY + 24} L${fCx + 140} ${hipY + 4} L${fCx + 84} ${hipY + 24} L${fCx + 18} ${hipY + 2} L${fCx - 44} ${hipY + 24} L${fCx - 118} ${hipY + 6} L${fCx - 220} ${hipY + 24} Z`
  );
  ctx.restore();
  ctx.restore();
}

export function drawHulkHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Messy tousled thick Hulk hair lifted slightly off pitch black so silhouette pops in dark scenes
  ctx.fillStyle = "#2C3528";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, -hh * 0.04);
  ctx.quadraticCurveTo(-hw * 0.58, -hh * 0.44, -hw * 0.30, -hh * 0.58);
  ctx.lineTo(-hw * 0.22, -hh * 0.68);
  ctx.lineTo(-hw * 0.04, -hh * 0.56);
  ctx.lineTo(hw * 0.12, -hh * 0.68);
  ctx.lineTo(hw * 0.24, -hh * 0.55);
  ctx.quadraticCurveTo(hw * 0.56, -hh * 0.42, hw * 0.52, -hh * 0.04);
  ctx.lineTo(hw * 0.44, -hh * 0.24);
  ctx.lineTo(hw * 0.22, -hh * 0.30);
  ctx.lineTo(hw * 0.04, -hh * 0.18);
  ctx.lineTo(-hw * 0.16, -hh * 0.30);
  ctx.lineTo(-hw * 0.42, -hh * 0.22);
  ctx.closePath();
  ctx.fill();
  // Subtle warm-green top rim highlight on tousled crown
  oval(ctx, "rgba(116, 170, 104, 0.26)", -hw * 0.10, -hh * 0.46, hw * 0.28, hh * 0.09, -0.16);

  // Furious thick dark-emerald furrowed brow bar right above eyes!
  ctx.fillStyle = "#1D4A1B";
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * hw * 0.18, -hh * 0.20);
    ctx.rotate(side * -0.24);
    roundRect(ctx, -hw * 0.19, -14, hw * 0.38, 24, 9);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// 11. DOCTOR STRANGE (Navy Mystic Tunic + Silver Temples + Crimson Cloak + Eye of Agamotto)
// =========================================================================
export function drawStrangeAura(ctx, cx, headCy) {
  drawSoftAura(ctx, finite(cx, TEX_W * 0.5), finite(headCy, 340) + 100, 295, [
    [0.0, "rgba(255, 192, 64, 0.26)"],
    [0.58, "rgba(208, 72, 42, 0.12)"],
    [1.0, "rgba(120, 28, 16, 0)"],
  ]);
}

export function drawStrangeComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Crisp sculpted Van Dyke goatee & mustache
  ctx.fillStyle = "#2E2422";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.17, fCy + hh * 0.21);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.13, fCx + hw * 0.17, fCy + hh * 0.21);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.20, fCx - hw * 0.17, fCy + hh * 0.21);
  ctx.closePath();
  ctx.fill();
  pathFill(
    ctx,
    "#2E2422",
    `M${fCx - hw * 0.08} ${fCy + hh * 0.34} L${fCx + hw * 0.08} ${fCy + hh * 0.34} L${fCx + hw * 0.04} ${fCy + hh * 0.48} L${fCx - hw * 0.04} ${fCy + hh * 0.48} Z`
  );
  ctx.restore();
}

export function drawStrangeChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#DFA986", "#BE8968", 68);

  // High-collared Crimson Cloak of Levitation wings rising behind neck!
  pathFill(
    ctx,
    "#B81E2E",
    `M${fCx - 160} ${sy + 18} L${fCx - 188} ${sy - 96} L${fCx - 86} ${sy - 54} L${fCx + 86} ${sy - 54} L${fCx + 188} ${sy - 96} L${fCx + 160} ${sy + 18} Z`
  );
  ctx.strokeStyle = "#E8B93C";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - 178, sy - 88);
  ctx.lineTo(fCx - 150, sy + 16);
  ctx.moveTo(fCx + 178, sy - 88);
  ctx.lineTo(fCx + 150, sy + 16);
  ctx.stroke();

  // Deep navy Kamar-Taj layered mystic tunic
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.00);
  const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  g.addColorStop(0.0, "#24437A");
  g.addColorStop(0.60, "#19305C");
  g.addColorStop(1.0, "#102040");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.00);
  ctx.clip();
  // Diagonal cross-wrap mystic robe overlap + sky-blue trim
  pathFill(ctx, "#2E5494", `M${fCx - 180} ${sy} L${fCx + 52} ${sy} L${fCx - 88} ${hipY + 20} L${fCx - 180} ${hipY + 20} Z`);
  ctx.strokeStyle = "#5B8CE0";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fCx + 52, sy);
  ctx.lineTo(fCx - 88, hipY + 20);
  ctx.stroke();
  // Wide layered dark-leather waist sash
  ctx.fillStyle = "#3E261C";
  ctx.fillRect(fCx - 190, hipY - 46, 380, 44);
  ctx.fillStyle = "#5C3828";
  ctx.fillRect(fCx - 190, hipY - 30, 380, 12);
  ctx.restore();

  // Golden Eye of Agamotto medallion chain & glowing green Time Stone!
  ctx.strokeStyle = "#DFB344";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - 72, sy + 6);
  ctx.quadraticCurveTo(fCx, sy + 114, fCx + 72, sy + 6);
  ctx.stroke();
  oval(ctx, "#D4A336", fCx, sy + 72, 30, 22);
  oval(ctx, "#1E261F", fCx, sy + 72, 20, 12);
  oval(ctx, "#46FF88", fCx, sy + 72, 10, 10);
  oval(ctx, "#EEFFF4", fCx - 3, sy + 69, 4, 4);
  ctx.restore();
}

export function drawStrangeHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Swept dark-brown hair
  ctx.fillStyle = "#2E2422";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, hh * 0.04);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.16, -hh * 0.58);
  ctx.quadraticCurveTo(hw * 0.18, -hh * 0.64, hw * 0.46, -hh * 0.46);
  ctx.quadraticCurveTo(hw * 0.58, -hh * 0.28, hw * 0.50, hh * 0.04);
  ctx.lineTo(hw * 0.42, -hh * 0.24);
  ctx.quadraticCurveTo(hw * 0.14, -hh * 0.36, -hw * 0.14, -hh * 0.32);
  ctx.quadraticCurveTo(-hw * 0.34, -hh * 0.36, -hw * 0.44, -hh * 0.20);
  ctx.closePath();
  ctx.fill();
  // Signature crisp silver-white Strange temple wings!
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#E8EEF6";
    ctx.beginPath();
    ctx.moveTo(side * hw * 0.49, 0);
    ctx.quadraticCurveTo(side * hw * 0.54, -hh * 0.26, side * hw * 0.34, -hh * 0.40);
    ctx.lineTo(side * hw * 0.28, -hh * 0.28);
    ctx.quadraticCurveTo(side * hw * 0.42, -hh * 0.16, side * hw * 0.42, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// 12. CAPTAIN MARVEL (Crimson/Royal-Blue/Gold Eight-Point Star Flight Suit)
// =========================================================================
export function drawCaptainMarvelAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.86 + 0.14 * Math.sin(finite(state?.sparkFrame, 0) * 0.55);
  drawSoftAura(ctx, fCx, fHy + 100, 310, [
    [0.0, `rgba(255, 232, 128, ${0.44 * pulse})`],
    [0.48, `rgba(255, 168, 42, ${0.22 * pulse})`],
    [1.0, "rgba(255, 92, 24, 0)"],
  ]);
}

export function drawCaptainMarvelChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#ECC0A2", "#CA9C7E", 64);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.96);
  const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  g.addColorStop(0.0, "#2450A4");
  g.addColorStop(0.60, "#1A3D82");
  g.addColorStop(1.0, "#122B5C");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.96);
  ctx.clip();

  // Crimson upper flight-suit chest yoke
  pathFill(
    ctx,
    "#C82230",
    `M${fCx - 180} ${sy - 14} L${fCx + 180} ${sy - 14} L${fCx + 180} ${sy + 116} L${fCx} ${sy + 188} L${fCx - 180} ${sy + 116} Z`
  );
  // Crisp gold chevron stripes outlining red-to-blue seam
  ctx.strokeStyle = "#F0C946";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 178, sy + 114);
  ctx.lineTo(fCx, sy + 186);
  ctx.lineTo(fCx + 178, sy + 114);
  ctx.stroke();

  // Signature golden waist sash
  ctx.fillStyle = "#E8BA3C";
  ctx.fillRect(fCx - 180, hipY - 38, 360, 26);
  ctx.fillStyle = "#B8202C";
  roundRect(ctx, fCx - 24, hipY - 42, 48, 34, 6);
  ctx.fill();
  ctx.restore();

  // Glowing iconic eight-point golden Hala Star emblem!
  drawSoftAura(ctx, fCx, sy + 96, 60, [
    [0.0, "rgba(255, 244, 178, 0.72)"],
    [1.0, "rgba(255, 196, 48, 0)"],
  ]);
  drawEightPointStar(ctx, fCx, sy + 96, 46, 17, "#F5D050");
  drawEightPointStar(ctx, fCx, sy + 96, 26, 10, "#FFF6CE");
  ctx.restore();
}

export function drawCaptainMarvelHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Confident short swept layered golden-blonde hair (rich contrast under cool cyan light!)
  const hg = ctx.createLinearGradient(-hw * 0.48, -hh * 0.62, hw * 0.48, hh * 0.16);
  hg.addColorStop(0.0, "#F5CC58");
  hg.addColorStop(0.55, "#DEB034");
  hg.addColorStop(1.0, "#B8841E");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, hh * 0.14);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.14, -hh * 0.58);
  ctx.quadraticCurveTo(hw * 0.24, -hh * 0.66, hw * 0.52, -hh * 0.42);
  ctx.quadraticCurveTo(hw * 0.60, -hh * 0.14, hw * 0.48, hh * 0.16);
  ctx.lineTo(hw * 0.40, -hh * 0.22);
  ctx.quadraticCurveTo(hw * 0.12, -hh * 0.34, -hw * 0.12, -hh * 0.26);
  ctx.quadraticCurveTo(-hw * 0.32, -hh * 0.34, -hw * 0.42, -hh * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#A9751A";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.34, -hh * 0.34);
  ctx.quadraticCurveTo(-hw * 0.04, -hh * 0.44, hw * 0.26, -hh * 0.28);
  ctx.stroke();
  ctx.strokeStyle = "#FFEBA0";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.22, -hh * 0.44);
  ctx.quadraticCurveTo(hw * 0.06, -hh * 0.54, hw * 0.34, -hh * 0.36);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 13. WONG (Bald Head + Saffron & Burgundy Layered Kamar-Taj Mystic Robes)
// =========================================================================
export function drawWongComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Clean bald head soft crown sheen + subtle goatee stubble
  oval(ctx, "rgba(255, 240, 224, 0.26)", fCx - hw * 0.14, fCy - hh * 0.30, hw * 0.16, hh * 0.08, -0.25);
  oval(ctx, "rgba(74, 54, 44, 0.18)", fCx, fCy + hh * 0.36, hw * 0.16, hh * 0.08);
  oval(ctx, "#322622", fCx, fCy + hh * 0.38, hw * 0.065, hh * 0.045);
  ctx.restore();
}

export function drawWongChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#DBA882", "#B88462", 78);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.06);
  const g = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
  g.addColorStop(0.0, "#C96E24");
  g.addColorStop(0.55, "#A8521A");
  g.addColorStop(1.0, "#7C3812");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.06);
  ctx.clip();
  // Deep burgundy layered over-robe diagonal drape
  pathFill(ctx, "#7A1E2B", `M${fCx - 185} ${sy + 4} L${fCx + 76} ${sy + 148} L${fCx + 185} ${sy + 92} L${fCx + 185} ${hipY + 20} L${fCx - 185} ${hipY + 20} Z`);
  pathFill(ctx, "#5C151F", `M${fCx + 185} ${sy - 10} L${fCx + 96} ${sy - 10} L${fCx - 104} ${hipY + 20} L${fCx - 185} ${hipY + 20} Z`);
  // Gold embroidered saffron collar trim
  ctx.strokeStyle = "#E8B93C";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(fCx - 98, sy - 6);
  ctx.lineTo(fCx + 28, sy + 128);
  ctx.lineTo(fCx + 104, sy - 6);
  ctx.stroke();

  // Wide saffron & burgundy sash belt + brass mystic buckle
  ctx.fillStyle = "#D48828";
  ctx.fillRect(fCx - 195, hipY - 46, 390, 42);
  ctx.fillStyle = "#4B141C";
  roundRect(ctx, fCx - 30, hipY - 50, 60, 48, 8);
  ctx.fill();
  oval(ctx, "#F0CA52", fCx, hipY - 26, 14, 14);
  ctx.restore();
  ctx.restore();
}

export function drawWongHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  // Subtle forehead brow line accent (clean bald silhouette!)
  ctx.save();
  oval(ctx, "rgba(255, 244, 228, 0.22)", fCx - hw * 0.12, fCy - hh * 0.34, hw * 0.15, hh * 0.06, -0.2);
  ctx.restore();
}

// =========================================================================
// 14. THANOS (Towering Purple Titan + Navy/Gold Armor + Infinity Gauntlet Power Stone!)
// =========================================================================
export function drawThanosAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.88 + 0.12 * Math.sin(finite(state?.sparkFrame, 0) * 0.55);
  drawSoftAura(ctx, fCx, fHy + 100, 320, [
    [0.0, `rgba(182, 86, 255, ${0.42 * pulse})`],
    [0.52, `rgba(128, 42, 224, ${0.20 * pulse})`],
    [1.0, "rgba(62, 18, 120, 0)"],
  ]);
}

export function drawThanosComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.49, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.clip();
  // Iconic vertical Mad Titan chin grooves!
  ctx.strokeStyle = "#48305E";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = -3; i <= 3; i++) {
    const x = fCx + i * (hw * 0.045);
    ctx.beginPath();
    ctx.moveTo(x, fCy + hh * 0.30);
    ctx.lineTo(x + i * 2, fCy + hh * 0.48);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawThanosChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#8B66A8", "#65467E", 104);

  // Towering ultra-wide armored Titan cuirass
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.16);
  const g = ctx.createLinearGradient(fCx - 190, sy, fCx + 190, hipY);
  g.addColorStop(0.0, "#24355C");
  g.addColorStop(0.55, "#192544");
  g.addColorStop(1.0, "#101830");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.16);
  ctx.clip();
  // Sculpted burnished gold breastplate wings & shoulder armor trim
  pathFill(
    ctx,
    "#DEB23E",
    `M${fCx - 196} ${sy - 10} L${fCx - 54} ${sy + 18} L${fCx - 42} ${sy + 96} L${fCx - 188} ${sy + 68} Z`
  );
  pathFill(
    ctx,
    "#C89C2E",
    `M${fCx + 196} ${sy - 10} L${fCx + 54} ${sy + 18} L${fCx + 42} ${sy + 96} L${fCx + 188} ${sy + 68} Z`
  );
  // Central vertical gold sternum ridge & V straps
  ctx.fillStyle = "#E8C050";
  roundRect(ctx, fCx - 18, sy + 18, 36, 198, 12);
  ctx.fill();
  ctx.strokeStyle = "#F5D978";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(fCx - 134, sy + 96);
  ctx.lineTo(fCx, sy + 158);
  ctx.lineTo(fCx + 134, sy + 96);
  ctx.stroke();

  // Heavy gold Titan belt + hanging crimson-gold loin tabard
  ctx.fillStyle = "#DEB23E";
  ctx.fillRect(fCx - 210, hipY - 50, 420, 44);
  ctx.fillStyle = "#192544";
  roundRect(ctx, fCx - 46, hipY - 54, 92, 52, 10);
  ctx.fill();
  oval(ctx, "#B650FF", fCx, hipY - 28, 14, 14);
  ctx.restore();
  ctx.restore();
}

export function drawThanosHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.50, 0.10, 0.13);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Iconic burnished-gold Titan horned war helmet!
  const hg = ctx.createLinearGradient(-hw * 0.48, -hh * 0.56, hw * 0.48, hh * 0.10);
  hg.addColorStop(0.0, "#F5D464");
  hg.addColorStop(0.55, "#CCA030");
  hg.addColorStop(1.0, "#8E6A18");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, hh * 0.08);
  ctx.quadraticCurveTo(-hw * 0.58, -hh * 0.46, 0, -hh * 0.58);
  ctx.quadraticCurveTo(hw * 0.58, -hh * 0.46, hw * 0.52, hh * 0.08);
  ctx.lineTo(hw * 0.42, hh * 0.04);
  ctx.quadraticCurveTo(hw * 0.44, -hh * 0.24, 0, -hh * 0.30);
  ctx.quadraticCurveTo(-hw * 0.44, -hh * 0.24, -hw * 0.42, hh * 0.04);
  ctx.closePath();
  ctx.fill();
  // Vertical forehead helmet guard & sweeping brow ridge
  pathFill(
    ctx,
    "#DEB23E",
    `M${-hw * 0.08} ${-hh * 0.56} L${hw * 0.08} ${-hh * 0.56} L${hw * 0.05} ${-hh * 0.10} L${-hw * 0.05} ${-hh * 0.10} Z`
  );
  // Cheek wing guards
  for (const side of [-1, 1]) {
    pathFill(
      ctx,
      "#B88E26",
      `M${side * hw * 0.40} ${-hh * 0.10} L${side * hw * 0.56} ${-hh * 0.14} L${side * hw * 0.52} ${hh * 0.28} L${side * hw * 0.38} ${hh * 0.22} Z`
    );
  }
  ctx.restore();
}

export function drawThanosPalm(ctx, rightHand) {
  if (!rightHand || !Number.isFinite(rightHand.handX) || !Number.isFinite(rightHand.handY)) return;
  const x = rightHand.handX;
  const y = rightHand.handY;
  const ang = finite(rightHand.totalAngle, 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang * 0.35);

  // Soft radiant violet Power Stone glow around Infinity Gauntlet fist
  drawSoftAura(ctx, 0, 0, 96, [
    [0.0, "rgba(255, 224, 255, 0.85)"],
    [0.36, "rgba(182, 68, 255, 0.62)"],
    [1.0, "rgba(116, 20, 210, 0)"],
  ]);

  // Ribbed gold Infinity Gauntlet cuff & armored backhand plate
  const gg = ctx.createLinearGradient(-44, -46, 44, 46);
  gg.addColorStop(0.0, "#F7D96A");
  gg.addColorStop(0.6, "#CCA02E");
  gg.addColorStop(1.0, "#8C6616");
  ctx.fillStyle = gg;
  roundRect(ctx, -40, -44, 80, 88, 20);
  ctx.fill();
  // Ribbed wrist plates
  ctx.strokeStyle = "#8A6214";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-36, -18); ctx.lineTo(36, -18);
  ctx.moveTo(-36, 18); ctx.lineTo(36, 18);
  ctx.stroke();

  // Four glowing knuckle gems (Power Violet huge center + Space Blue, Reality Red, Soul Orange)
  oval(ctx, "#D46EFF", 0, -2, 16, 16);
  oval(ctx, "#FFFFFF", -4, -6, 6, 6);
  oval(ctx, "#3898FF", -24, 26, 7, 7);
  oval(ctx, "#FF3848", -8, 28, 7, 7);
  oval(ctx, "#FF9A28", 8, 28, 7, 7);
  oval(ctx, "#46FF88", 24, 26, 7, 7);
  oval(ctx, "#FFE45C", 0, -28, 8, 8);
  ctx.restore();
}

export function drawThanosBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  ctx.save();
  // Rear burnished-gold Titan helmet dome + center ridge
  ctx.fillStyle = "#C89E2E";
  ctx.beginPath();
  ctx.ellipse(fCx, hy - hh * 0.06, hw * 0.52, hh * 0.50, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  roundRect(ctx, fCx - 16, hy - hh * 0.56, 32, hh * 0.52, 10);
  ctx.fill();
  // Broad navy-gold shoulder pauldron trim across back
  ctx.strokeStyle = "#E8C050";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(fCx - 150, sy + 28);
  ctx.quadraticCurveTo(fCx, sy + 64, fCx + 150, sy + 28);
  ctx.stroke();
  ctx.restore();
}
