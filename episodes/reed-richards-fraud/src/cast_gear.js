// Lineless South Park 3D Diorama Cast Gear, Masks & Hair/Complexion Hooks for `reed-richards-fraud`
// 100% lineless (0 px outer black ink strokes on characters/masks/hair/props).
// Canvas metrics match engine/rig/cutout_character.js (`1024x1140`, FOOT_Y = 1114).
// Every radial aura strictly fades to alpha 0 inside r <= 320 px (zero hard border seams).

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

function drawFFCircleEmblem(ctx, cx, cy, radius = 44, opts = {}) {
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

function drawFFRetroSuitBase(ctx, cx, sy, hipY, torsoW = TORSO_W, opts = {}) {
  const {
    suitTop = "#3A75B5",
    suitMid = "#2B629E",
    suitBot = "#1F4878",
    stripeColor = "#F0F4F9",
    collarColor = "#F2F6FA",
    beltColor = "#F0F4F9",
    buckleColor = "#1B4472",
    emblem = "4",
    emblemOpts = {},
    ribAlpha = 0.14,
  } = opts;

  traceTorsoPoly(ctx, cx, sy, hipY, torsoW);
  const g = ctx.createLinearGradient(cx - torsoW * 0.5, sy, cx + torsoW * 0.5, hipY);
  g.addColorStop(0.0, suitTop);
  g.addColorStop(0.55, suitMid);
  g.addColorStop(1.0, suitBot);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, cx, sy, hipY, torsoW);
  ctx.clip();

  // Subtle retro knit vertical rib weave lines
  ctx.strokeStyle = `rgba(255, 255, 255, ${ribAlpha})`;
  ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i++) {
    const x = cx + i * (torsoW * 0.082);
    ctx.beginPath();
    ctx.moveTo(x, sy - 6);
    ctx.lineTo(x + i * 2, hipY + 18);
    ctx.stroke();
  }

  // Retro white horizontal shoulder yoke band (iconic Earth-828 Fantastic Four sweater!)
  ctx.fillStyle = stripeColor;
  ctx.fillRect(cx - torsoW * 0.6, sy + 14, torsoW * 1.2, 28);
  ctx.fillStyle = suitBot;
  ctx.fillRect(cx - torsoW * 0.6, sy + 42, torsoW * 1.2, 5);

  // Sculpted upper-chest soft highlight sheen
  oval(ctx, "rgba(225, 240, 255, 0.15)", cx - torsoW * 0.20, sy + 88, torsoW * 0.18, 36, -0.18);
  oval(ctx, "rgba(225, 240, 255, 0.10)", cx + torsoW * 0.20, sy + 88, torsoW * 0.18, 36, 0.18);

  // Clean retro mock-turtleneck white collar band
  ctx.fillStyle = collarColor;
  roundRect(ctx, cx - torsoW * 0.23, sy - 16, torsoW * 0.46, 34, 14);
  ctx.fill();

  // Waist belt band + crisp square buckle
  const by = hipY - 38;
  ctx.fillStyle = beltColor;
  ctx.fillRect(cx - torsoW * 0.56, by, torsoW * 1.12, 34);
  ctx.fillStyle = "rgba(18, 28, 48, 0.18)";
  ctx.fillRect(cx - torsoW * 0.56, by + 30, torsoW * 1.12, 6);
  ctx.fillStyle = buckleColor;
  roundRect(ctx, cx - 28, by - 5, 56, 44, 8);
  ctx.fill();
  ctx.fillStyle = beltColor;
  roundRect(ctx, cx - 14, by + 7, 28, 20, 4);
  ctx.fill();

  // Chin cast shadow under collar
  oval(ctx, "rgba(16, 24, 42, 0.20)", cx, sy + 8, torsoW * 0.30, 18);
  ctx.restore();

  if (emblem === "4") {
    drawFFCircleEmblem(ctx, cx, sy + 124, 45, emblemOpts);
  }
}

// Pedro Pascal swept dark-brown hair with iconic silver-graying temples
function drawReedSweptHair(ctx, cx, cy, headW, headH, opts = {}) {
  const {
    baseCol = "#3B281E",
    highlightCol = "#5C4030",
    grayCol = "#B8BDC6",
    withGray = true,
  } = opts;
  ctx.save();
  ctx.translate(cx, cy);

  // Soft feathered hairline shadow hugging head oval contour (no harsh bar!)
  const fsh = ctx.createRadialGradient(0, -headH * 0.24, headW * 0.08, 0, -headH * 0.22, headW * 0.50);
  fsh.addColorStop(0.0, "rgba(32, 18, 12, 0.14)");
  fsh.addColorStop(0.70, "rgba(32, 18, 12, 0.06)");
  fsh.addColorStop(1.0, "rgba(32, 18, 12, 0)");
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, headW * 0.48, headH * 0.49, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = fsh;
  ctx.beginPath();
  ctx.ellipse(0, -headH * 0.34, headW * 0.52, headH * 0.20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Swept retro-hero crown volume (swept up & slightly right!)
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.moveTo(-headW * 0.50, headH * 0.02);
  ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.44, -headW * 0.22, -headH * 0.60);
  ctx.quadraticCurveTo(headW * 0.12, -headH * 0.72, headW * 0.38, -headH * 0.52);
  ctx.quadraticCurveTo(headW * 0.58, -headH * 0.34, headW * 0.50, headH * 0.02);
  ctx.lineTo(headW * 0.43, -headH * 0.24);
  ctx.quadraticCurveTo(headW * 0.18, -headH * 0.40, -headW * 0.08, -headH * 0.34);
  ctx.quadraticCurveTo(-headW * 0.30, -headH * 0.38, -headW * 0.44, -headH * 0.20);
  ctx.closePath();
  ctx.fill();

  // Warm brown brushed hair wave highlights
  ctx.strokeStyle = highlightCol;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-headW * 0.28, -headH * 0.46);
  ctx.quadraticCurveTo(0, -headH * 0.62, headW * 0.28, -headH * 0.44);
  ctx.moveTo(-headW * 0.14, -headH * 0.38);
  ctx.quadraticCurveTo(headW * 0.08, -headH * 0.50, headW * 0.32, -headH * 0.34);
  ctx.stroke();

  // Signature Mister Fantastic silver-graying temple streaks!
  if (withGray) {
    for (const side of [-1, 1]) {
      ctx.fillStyle = grayCol;
      ctx.beginPath();
      ctx.moveTo(side * headW * 0.48, -headH * 0.02);
      ctx.quadraticCurveTo(side * headW * 0.52, -headH * 0.24, side * headW * 0.36, -headH * 0.38);
      ctx.lineTo(side * headW * 0.30, -headH * 0.28);
      ctx.quadraticCurveTo(side * headW * 0.42, -headH * 0.16, side * headW * 0.41, headH * 0.02);
      ctx.closePath();
      ctx.fill();

      // Secondary crisp silver side-lock feather
      ctx.strokeStyle = "#DCE2EB";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(side * headW * 0.44, -headH * 0.08);
      ctx.quadraticCurveTo(side * headW * 0.47, -headH * 0.22, side * headW * 0.36, -headH * 0.32);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Pedro Pascal neat mustache + light chin goatee (zero nose!)
function drawPedroFacialHair(ctx, cx, cy, headW, headH, color = "#3B281E") {
  ctx.save();
  // Subtle warm stubble jaw tone
  oval(ctx, "rgba(74, 50, 38, 0.13)", cx, cy + headH * 0.34, headW * 0.26, headH * 0.13);

  // Neat trimmed mustache hugging above mouth
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - headW * 0.165, cy + headH * 0.215);
  ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.145, cx, cy + headH * 0.175);
  ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.145, cx + headW * 0.165, cy + headH * 0.215);
  ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.195, cx, cy + headH * 0.205);
  ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.195, cx - headW * 0.165, cy + headH * 0.215);
  ctx.closePath();
  ctx.fill();

  // Trimmed chin goatee + subtle soul patch
  ctx.beginPath();
  ctx.ellipse(cx, cy + headH * 0.395, headW * 0.085, headH * 0.062, 0, 0, Math.PI * 2);
  ctx.fill();
  oval(ctx, "#5E4334", cx, cy + headH * 0.39, headW * 0.036, headH * 0.022);
  ctx.restore();
}

// Shared custom riveted Doom mask overlay (used for both classic iron Doom & God Emperor white-gold Doom)
function drawCustomDoomMask(ctx, cx, cy, headW, headH, state, opts = {}) {
  const {
    metalTop = "#C6CCD6",
    metalMid = "#A8B0BC",
    metalBot = "#828A96",
    seamColor = "#5A626E",
    rivetColor = "#4D5460",
    browColor = "#6B727E",
    eyeGlow = "#49FF8A",
    eyeCore = "#E8FFF0",
    goldTrim = false,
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

  // Brushed metallic faceplate base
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

  // Subtle brushed metal directional sheen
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

  // Optional sovereign antique-gold inner trim rim (God Emperor Doom)
  if (goldTrim) {
    ctx.strokeStyle = "#DFB950";
    ctx.lineWidth = 10;
    traceMask();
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

  // Signature trapezoidal Doom nose ridge (3 faceted planes!)
  pathFill(
    ctx,
    goldTrim ? "#EFE3BC" : "#D6DCE6",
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

  // Tilting eye plates & glowing emerald slits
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

    // Recessed darker orbital socket
    ctx.fillStyle = goldTrim ? "#9D8B62" : "#6F7682";
    roundRect(ctx, -plateW * 0.5, -plateH * 0.5, plateW, plateH, 10);
    ctx.fill();

    // Inner dark slit
    ctx.save();
    ctx.rotate(side * -slitTilt * 0.5);
    const sw = plateW * 0.84;
    const sh = plateH * 0.44;
    ctx.fillStyle = "#101614";
    roundRect(ctx, -sw * 0.5, -sh * 0.24 + 4, sw, sh, sh * 0.26);
    ctx.fill();

    // Glowing emerald halo radiating softly inside eye slit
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

    // Crisp glowing emerald eye slit bar + bright pupil core
    ctx.fillStyle = eyeGlow;
    roundRect(ctx, -sw * 0.34 + gazeX * 5, gy - sh * 0.20, sw * 0.68, sh * 0.40, sh * 0.20);
    ctx.fill();
    oval(ctx, eyeCore, gx, gy, sh * 0.24, sh * 0.18);
    ctx.restore();

    // Floating metallic brow plate
    ctx.save();
    ctx.translate(0, -plateH * 0.52 + browDrop);
    ctx.rotate(side * -browTilt);
    ctx.fillStyle = browColor;
    roundRect(ctx, -plateW * 0.48, -10, plateW * 0.96, 18, 7);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // Mouth grille plate + 4 corner rivets + 5 recessed vertical vents
  const gw = w * 0.42;
  const gh = h * 0.165;
  const gy = cy + h * 0.265;
  ctx.fillStyle = goldTrim ? "#DFC478" : "#C9D0DA";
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
// 1. REED RICHARDS (Pedro Pascal Earth-828 Fantastic Four)
// =========================================================================
export function drawReedComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawPedroFacialHair(ctx, fCx, fCy, hw, hh, "#3B281E");
  // Subtle forehead thinker crease (zero nose!)
  ctx.save();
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
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, TORSO_W, {
    suitTop: "#3A74B4",
    suitMid: "#2B629E",
    suitBot: "#1F4878",
    stripeColor: "#F2F5FA",
    collarColor: "#F4F7FC",
    beltColor: "#F2F5FA",
    buckleColor: "#1B4472",
    emblem: "4",
  });
  ctx.restore();
}

export function drawReedHelmet(ctx, cx, cy, headW, headH) {
  drawReedSweptHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), {
    baseCol: "#3B281E",
    highlightCol: "#604232",
    grayCol: "#B8BDC6",
    withGray: true,
  });
}

export function drawReedBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  // Clean back retro blue sweater + white shoulder yoke stripe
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
  ctx.fillStyle = "#EFF3F9";
  roundRect(ctx, fCx - 76, sy - 16, 152, 34, 14);
  ctx.fill();
  ctx.restore();

  // Back of head hair + silver-graying temples
  oval(ctx, "#3B281E", fCx, hy - hh * 0.04, hw * 0.51, hh * 0.52);
  oval(ctx, "#5A3F30", fCx - hw * 0.14, hy - hh * 0.22, hw * 0.24, hh * 0.14, -0.3);
  for (const side of [-1, 1]) {
    oval(ctx, "#B8BDC6", fCx + side * hw * 0.42, hy + hh * 0.04, hw * 0.09, hh * 0.20);
  }
  ctx.restore();
}

// =========================================================================
// 2. REED HYPEMAN (Brainwashed Battleworld Reed w/ "#1 DOOM" Badge!)
// =========================================================================
export function drawReedHypemanAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const sf = finite(state?.sparkFrame, 0);
  const pulse = 0.86 + 0.14 * Math.sin(sf * 0.5);
  ctx.save();
  const r = 315; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 10, 22, fCx, fHy + 10, r);
  g.addColorStop(0.0, `rgba(98, 255, 198, ${0.42 * pulse})`);
  g.addColorStop(0.42, `rgba(56, 228, 178, ${0.20 * pulse})`);
  g.addColorStop(1.0, "rgba(40, 160, 120, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 10, r, 0, Math.PI * 2);
  ctx.fill();
  // Faint hypnotic ring halo strictly BEHIND head/shoulders (never over eyes!)
  ctx.strokeStyle = `rgba(110, 255, 202, ${0.26 * pulse})`;
  ctx.lineWidth = 4;
  for (const hr of [228, 268]) {
    ctx.beginPath();
    ctx.arc(fCx, fHy, hr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawReedHypemanComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawPedroFacialHair(ctx, fCx, fCy, hw, hh, "#3B281E");
  // Subtle eerie emerald-cyan iris bounce tint on upper cheeks (below eyes, zero lid clutter!)
  const gL = ctx.createRadialGradient(fCx - hw * 0.19, fCy + hh * 0.12, 4, fCx - hw * 0.19, fCy + hh * 0.12, hw * 0.14);
  gL.addColorStop(0.0, "rgba(88, 255, 192, 0.22)");
  gL.addColorStop(1.0, "rgba(88, 255, 192, 0)");
  ctx.fillStyle = gL;
  oval(ctx, gL, fCx - hw * 0.19, fCy + hh * 0.12, hw * 0.14, hh * 0.08);
  const gR = ctx.createRadialGradient(fCx + hw * 0.19, fCy + hh * 0.12, 4, fCx + hw * 0.19, fCy + hh * 0.12, hw * 0.14);
  gR.addColorStop(0.0, "rgba(88, 255, 192, 0.22)");
  gR.addColorStop(1.0, "rgba(88, 255, 192, 0)");
  oval(ctx, gR, fCx + hw * 0.19, fCy + hh * 0.12, hw * 0.14, hh * 0.08);
}

export function drawReedHypemanHelmet(ctx, cx, cy, headW, headH) {
  // Zero rings drawn over eyes/eyelids! Clean swept hair so open emerald-tinted eyes stay 100% legible.
  drawReedSweptHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), {
    baseCol: "#3B281E",
    highlightCol: "#604232",
    grayCol: "#B8BDC6",
    withGray: true,
  });
}

export function drawReedHypemanChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#D9A280", "#B98262");
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, TORSO_W, {
    suitTop: "#275E4B",
    suitMid: "#1E4B3C",
    suitBot: "#15362B",
    stripeColor: "#E4C462",
    collarColor: "#E4C462",
    beltColor: "#E4C462",
    buckleColor: "#1B4432",
    emblem: "none",
    ribAlpha: 0.12,
  });
  // Crisp gold-emerald "#1 DOOM" badge stamped across chest!
  const bw = 208;
  const bh = 74;
  const by = sy + 92;
  oval(ctx, "rgba(10, 26, 20, 0.25)", fCx, by + bh * 0.5 + 5, bw * 0.52, bh * 0.52);
  ctx.fillStyle = "#16382C";
  roundRect(ctx, fCx - bw * 0.5, by, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#F0CE5C";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#7DFFAF";
  ctx.font = '900 40px "Poppins", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("#1 DOOM", fCx, by + bh * 0.52);
  ctx.restore();
}

// =========================================================================
// 3. MIT REED YOUNG (College Flashback — Clean-Shaven, Maroon/Gray MIT Hoodie)
// =========================================================================
export function drawMitReedChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#D9A280", "#BA8464");

  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  g.addColorStop(0.0, "#8B2635");
  g.addColorStop(0.65, "#741F2C");
  g.addColorStop(1.0, "#551620");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();

  // Gray heather hoodie shoulder collar + pocket panel
  ctx.fillStyle = "#9BA1AB";
  ctx.beginPath();
  ctx.moveTo(fCx - 120, sy - 4);
  ctx.quadraticCurveTo(fCx, sy + 72, fCx + 120, sy - 4);
  ctx.lineTo(fCx + 120, sy - 20);
  ctx.lineTo(fCx - 120, sy - 20);
  ctx.closePath();
  ctx.fill();

  // Kangaroo pocket
  ctx.fillStyle = "#621823";
  roundRect(ctx, fCx - 102, hipY - 96, 204, 88, 20);
  ctx.fill();

  // Backpack straps over shoulders!
  ctx.fillStyle = "#2E3540";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * 108, sy - 10);
    ctx.lineTo(fCx + side * 146, sy - 10);
    ctx.lineTo(fCx + side * 134, hipY + 18);
    ctx.lineTo(fCx + side * 98, hipY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5B6472";
    roundRect(ctx, fCx + side * 103 - 4, sy + 148, 36, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#2E3540";
  }

  // Hoodie drawstrings
  ctx.strokeStyle = "#ECEFF4";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 30, sy + 24);
  ctx.lineTo(fCx - 34, sy + 92);
  ctx.moveTo(fCx + 30, sy + 24);
  ctx.lineTo(fCx + 32, sy + 100);
  ctx.stroke();

  // Bold collegiate "MIT" lettering
  ctx.fillStyle = "#E8ECEF";
  ctx.font = '900 72px "Poppins", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MIT", fCx, sy + 132);
  ctx.fillStyle = "#B8BEC8";
  ctx.font = '800 18px "Poppins", Arial, sans-serif';
  ctx.fillText("CLASS OF '99", fCx, sy + 178);
  ctx.restore();
  ctx.restore();
}

export function drawMitReedHair(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Messy floppy college-boy dark brown hair (zero gray temples!)
  ctx.fillStyle = "#3A261C";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.51, -hh * 0.01);
  ctx.quadraticCurveTo(-hw * 0.58, -hh * 0.44, -hw * 0.24, -hh * 0.60);
  ctx.lineTo(-hw * 0.12, -hh * 0.68);
  ctx.lineTo(hw * 0.02, -hh * 0.59);
  ctx.lineTo(hw * 0.16, -hh * 0.66);
  ctx.quadraticCurveTo(hw * 0.56, -hh * 0.48, hw * 0.51, -hh * 0.01);
  ctx.lineTo(hw * 0.43, -hh * 0.26);
  ctx.quadraticCurveTo(hw * 0.16, -hh * 0.34, -hw * 0.04, -hh * 0.24);
  ctx.quadraticCurveTo(-hw * 0.24, -hh * 0.36, -hw * 0.44, -hh * 0.22);
  ctx.closePath();
  ctx.fill();
  // Floppy forehead bangs
  pathFill(ctx, "#3A261C", `M${-hw * 0.32} ${-hh * 0.36} Q${-hw * 0.12} ${-hh * 0.14} ${hw * 0.02} ${-hh * 0.30} Z`);
  pathFill(ctx, "#3A261C", `M${hw * 0.04} ${-hh * 0.34} Q${hw * 0.22} ${-hh * 0.18} ${hw * 0.34} ${-hh * 0.34} Z`);
  ctx.strokeStyle = "#5D4030";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.22, -hh * 0.48);
  ctx.quadraticCurveTo(0, -hh * 0.58, hw * 0.24, -hh * 0.44);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 4. MIT VICTOR YOUNG (College Flashback — Slicked Hair, Turtleneck & Blazer)
// =========================================================================
export function drawMitVictorChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#DFAC8A", "#BD8B6A");

  // Dark olive-charcoal turtleneck base
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const tg = ctx.createLinearGradient(fCx - 120, sy, fCx + 120, hipY);
  tg.addColorStop(0.0, "#313B32");
  tg.addColorStop(1.0, "#1E241F");
  ctx.fillStyle = tg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();

  // High turtleneck collar
  ctx.fillStyle = "#2A342B";
  roundRect(ctx, fCx - 58, sy - 20, 116, 48, 16);
  ctx.fill();

  // Tailored charcoal-olive blazer lapels
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#3E4348";
    ctx.beginPath();
    ctx.moveTo(fCx + side * 46, sy + 2);
    ctx.lineTo(fCx + side * 172, sy + 10);
    ctx.lineTo(fCx + side * 184, hipY + 20);
    ctx.lineTo(fCx + side * 32, hipY + 20);
    ctx.lineTo(fCx + side * 36, sy + 120);
    ctx.closePath();
    ctx.fill();

    // Crisp notched lapel highlight plane
    ctx.fillStyle = "#4E545B";
    ctx.beginPath();
    ctx.moveTo(fCx + side * 46, sy + 2);
    ctx.lineTo(fCx + side * 98, sy + 44);
    ctx.lineTo(fCx + side * 78, sy + 72);
    ctx.lineTo(fCx + side * 96, sy + 96);
    ctx.lineTo(fCx + side * 36, sy + 126);
    ctx.closePath();
    ctx.fill();
  }

  // Silver lapel pin (subtle nod to future iron mask!)
  oval(ctx, "#D2D9E2", fCx + 68, sy + 64, 9, 9);
  oval(ctx, "#58D47C", fCx + 68, sy + 64, 4, 4);

  // Subtle dark belt line
  ctx.fillStyle = "#1D2024";
  ctx.fillRect(fCx - 180, hipY - 34, 360, 30);
  ctx.fillStyle = "#B8C0CA";
  roundRect(ctx, fCx - 22, hipY - 38, 44, 38, 6);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawMitVictorHair(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Sharp slicked-back aristocratic dark hair
  ctx.fillStyle = "#1C1718";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.49, -hh * 0.04);
  ctx.quadraticCurveTo(-hw * 0.54, -hh * 0.50, -hw * 0.14, -hh * 0.60);
  ctx.quadraticCurveTo(hw * 0.24, -hh * 0.62, hw * 0.50, -hh * 0.40);
  ctx.quadraticCurveTo(hw * 0.55, -hh * 0.22, hw * 0.49, -hh * 0.04);
  ctx.lineTo(hw * 0.42, -hh * 0.30);
  ctx.quadraticCurveTo(hw * 0.08, -hh * 0.44, -hw * 0.42, -hh * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3E383C";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh * 0.44);
  ctx.quadraticCurveTo(hw * 0.04, -hh * 0.58, hw * 0.36, -hh * 0.42);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 5. DOCTOR DOOM (RDJ Classic Doomsday Forest-Emerald + Brushed Iron Mask)
// =========================================================================
export function drawDoomAura(ctx, cx, headCy) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  ctx.save();
  const r = 305; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 100, 30, fCx, fHy + 100, r);
  g.addColorStop(0.0, "rgba(44, 214, 114, 0.22)");
  g.addColorStop(0.55, "rgba(24, 128, 68, 0.09)");
  g.addColorStop(1.0, "rgba(12, 60, 32, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 100, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDoomChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  // Subtle metallic armor breastplate glint + riveted brass belt buckle accent
  oval(ctx, "rgba(218, 228, 240, 0.14)", fCx, sy + 118, 72, 54);
  // Twin vertical forest-emerald tabard seams
  ctx.strokeStyle = "rgba(14, 46, 28, 0.42)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fCx - 76, sy + 64);
  ctx.lineTo(fCx - 86, sy + 286);
  ctx.moveTo(fCx + 76, sy + 64);
  ctx.lineTo(fCx + 86, sy + 286);
  ctx.stroke();
  // Brass medallion emblem on cloak chain center
  oval(ctx, "#C89F3C", fCx, sy + 80, 18, 18);
  oval(ctx, "#46F08A", fCx, sy + 80, 8, 8);
  ctx.restore();
}

export function drawDoomPostMask(ctx, cx, cy, headW, headH, state) {
  drawCustomDoomMask(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), state, {
    metalTop: "#C6CCD6",
    metalMid: "#A8B0BC",
    metalBot: "#7D8592",
    seamColor: "#545B66",
    rivetColor: "#484F5A",
    browColor: "#636A76",
    eyeGlow: "#46FF88",
    eyeCore: "#EEFFF4",
    goldTrim: false,
  });
}

export function drawDoomBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  // Subtle hammered brass back shoulder mantle trim matching front clasps
  ctx.strokeStyle = "#B89336";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - 118, sy + 52);
  ctx.quadraticCurveTo(fCx, sy + 88, fCx + 118, sy + 52);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 6. DOCTOR DOOM GOD EMPEROR (All-White Sovereign Cloak + Antique Gold)
// =========================================================================
export function drawDoomGodAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const sf = finite(state?.sparkFrame, 0);
  const pulse = 0.88 + 0.12 * Math.sin(sf * 0.4);
  ctx.save();
  const r = 318; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 80, 30, fCx, fHy + 80, r);
  g.addColorStop(0.0, `rgba(255, 232, 152, ${0.42 * pulse})`);
  g.addColorStop(0.52, `rgba(232, 194, 96, ${0.18 * pulse})`);
  g.addColorStop(1.0, "rgba(218, 174, 68, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 80, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDoomGodChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  // Sovereign antique-gold tunic border trim
  ctx.strokeStyle = "#D9B44C";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fCx - 78, sy + 64);
  ctx.lineTo(fCx - 88, sy + 290);
  ctx.moveTo(fCx + 78, sy + 64);
  ctx.lineTo(fCx + 88, sy + 290);
  ctx.stroke();
  // Gold crest medallion with glowing emerald core
  oval(ctx, "#D9B44C", fCx, sy + 80, 22, 22);
  oval(ctx, "#FFF2B2", fCx, sy + 80, 14, 14);
  oval(ctx, "#4BFF8E", fCx, sy + 80, 7, 7);
  ctx.restore();
}

export function drawDoomGodPostMask(ctx, cx, cy, headW, headH, state) {
  drawCustomDoomMask(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), state, {
    metalTop: "#ECE6D4",
    metalMid: "#CFC8B4",
    metalBot: "#A89E82",
    seamColor: "#8A7C58",
    rivetColor: "#756642",
    browColor: "#9E8D62",
    eyeGlow: "#4EFF90",
    eyeCore: "#FFFFFF",
    goldTrim: true,
  });
}

// =========================================================================
// 7. SUE STORM (Vanessa Kirby Earth-828 — Retro Flipped Blonde Bob)
// =========================================================================
function drawSueBobHair(ctx, cx, cy, headW, headH, baseCol, hiCol, shadowCol) {
  ctx.save();
  ctx.translate(cx, cy);
  // Classic 1960s retro flipped blonde bob bangs framing cheeks cleanly
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.moveTo(-headW * 0.52, headH * 0.14);
  ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.48, 0, -headH * 0.56);
  ctx.quadraticCurveTo(headW * 0.56, -headH * 0.48, headW * 0.52, headH * 0.14);
  ctx.lineTo(headW * 0.43, -headH * 0.24);
  ctx.quadraticCurveTo(headW * 0.18, -headH * 0.36, -headW * 0.04, -headH * 0.30);
  ctx.quadraticCurveTo(-headW * 0.22, -headH * 0.38, -headW * 0.43, -headH * 0.24);
  ctx.closePath();
  ctx.fill();

  // Retro flipped-out side tips framing jawline
  for (const side of [-1, 1]) {
    pathFill(
      ctx,
      baseCol,
      `M${side * headW * 0.44} ${headH * 0.02} Q${side * headW * 0.54} ${headH * 0.36} ${side * headW * 0.64} ${headH * 0.42} Q${side * headW * 0.48} ${headH * 0.54} ${side * headW * 0.36} ${headH * 0.34} Z`
    );
    ctx.strokeStyle = shadowCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(side * headW * 0.44, headH * 0.08);
    ctx.quadraticCurveTo(side * headW * 0.50, headH * 0.30, side * headW * 0.56, headH * 0.38);
    ctx.stroke();
  }

  // Soft crown highlight ribbon
  ctx.strokeStyle = hiCol;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-headW * 0.26, -headH * 0.40);
  ctx.quadraticCurveTo(0, -headH * 0.52, headW * 0.28, -headH * 0.38);
  ctx.stroke();
  ctx.restore();
}

export function drawSueChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#EBC0A4", "#C89B7E", 64);
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, TORSO_W, {
    suitTop: "#3A74B4",
    suitMid: "#2B629E",
    suitBot: "#1F4878",
    stripeColor: "#F2F5FA",
    collarColor: "#F4F7FC",
    beltColor: "#F2F5FA",
    buckleColor: "#1B4472",
    emblem: "4",
  });
  ctx.restore();
}

export function drawSueHair(ctx, cx, cy, headW, headH) {
  drawSueBobHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), "#E8C66A", "#F7E39E", "#C4A048");
}

export function drawSueBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  // Retro blue suit back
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
  ctx.restore();

  // Golden flipped blonde bob back silhouette
  oval(ctx, "#E8C66A", fCx, hy - hh * 0.04, hw * 0.53, hh * 0.52);
  pathFill(
    ctx,
    "#E8C66A",
    `M${fCx - hw * 0.48} ${hy} L${fCx + hw * 0.48} ${hy} Q${fCx + hw * 0.58} ${hy + hh * 0.46} ${fCx + hw * 0.64} ${hy + hh * 0.48} L${fCx - hw * 0.64} ${hy + hh * 0.48} Q${fCx - hw * 0.58} ${hy + hh * 0.46} ${fCx - hw * 0.48} ${hy} Z`
  );
  ctx.strokeStyle = "#C4A048";
  ctx.lineWidth = 4;
  for (const fx of [-0.22, 0, 0.22]) {
    ctx.beginPath();
    ctx.moveTo(fCx + hw * fx, hy - hh * 0.28);
    ctx.lineTo(fCx + hw * fx * 1.15, hy + hh * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 8. SUE INVISIBLE (Shimmering Translucent Cyan Stealth Silhouette)
// =========================================================================
export function drawSueInvisibleAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const sf = finite(state?.sparkFrame, 0);
  const pulse = 0.85 + 0.15 * Math.sin(sf * 0.55);
  ctx.save();
  const r = 315; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 160, 26, fCx, fHy + 160, r);
  g.addColorStop(0.0, `rgba(182, 246, 255, ${0.40 * pulse})`);
  g.addColorStop(0.55, `rgba(116, 224, 255, ${0.16 * pulse})`);
  g.addColorStop(1.0, "rgba(80, 198, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 160, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric refraction shimmer wave arcs signaling stealth invisibility!
  ctx.strokeStyle = `rgba(220, 252, 255, ${0.52 * pulse})`;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([16, 12]);
  for (const rad of [215, 255, 290]) {
    ctx.beginPath();
    ctx.arc(fCx, fHy + 160, rad, -Math.PI * 0.82, Math.PI * 0.82);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawSueInvisibleChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#B8F2FF", "#88DBF2", 64);
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, TORSO_W, {
    suitTop: "#C6F5FF",
    suitMid: "#9BE6FA",
    suitBot: "#73CFE8",
    stripeColor: "#ECFCFF",
    collarColor: "#ECFCFF",
    beltColor: "#ECFCFF",
    buckleColor: "#5EB8D6",
    emblem: "4",
    emblemOpts: { bg: "#ECFCFF", ring: "#5EB8D6", textColor: "#48A6C8" },
    ribAlpha: 0.25,
  });
  // Horizontal optical refraction scan bands
  ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
  ctx.fillRect(fCx - 165, sy + 52, 330, 9);
  ctx.fillRect(fCx - 165, sy + 188, 330, 7);
  ctx.restore();
}

export function drawSueInvisibleHair(ctx, cx, cy, headW, headH) {
  drawSueBobHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), "#BCEFFF", "#ECFCFF", "#7ACBE4");
}

// =========================================================================
// 9. SUE TWISTED (Battleworld Darkened Malice-Inspired Sue)
// =========================================================================
export function drawSueTwistedAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.88 + 0.12 * Math.sin(finite(state?.sparkFrame, 0) * 0.45);
  ctx.save();
  const r = 305; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 120, 26, fCx, fHy + 120, r);
  g.addColorStop(0.0, `rgba(148, 86, 255, ${0.28 * pulse})`);
  g.addColorStop(0.55, `rgba(56, 214, 146, ${0.14 * pulse})`);
  g.addColorStop(1.0, "rgba(26, 20, 48, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 120, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSueTwistedChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#DFB8A0", "#B8907A", 64);
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#1D243C");
  g.addColorStop(0.6, "#141828");
  g.addColorStop(1.0, "#0C0E18");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Jagged Battleworld high-collar spikes in midnight-navy & violet-emerald sheen
  pathFill(ctx, "#2C1E46", `M${fCx - 175} ${sy + 4} L${fCx - 108} ${sy + 72} L${fCx} ${sy + 36} L${fCx + 108} ${sy + 72} L${fCx + 175} ${sy + 4} L${fCx + 175} ${sy - 24} L${fCx - 175} ${sy - 24} Z`);
  ctx.strokeStyle = "#5CF0A6";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fCx - 110, sy + 72);
  ctx.lineTo(fCx, sy + 36);
  ctx.lineTo(fCx + 110, sy + 72);
  ctx.stroke();

  // Sharp inverted "4" crest in violet/silver
  drawFFCircleEmblem(ctx, fCx, sy + 132, 38, {
    bg: "#121524",
    ring: "#8D5CFF",
    text: "4",
    textColor: "#6EFFAE",
    fontPx: 50,
  });
  ctx.restore();
  ctx.restore();
}

export function drawSueTwistedHair(ctx, cx, cy, headW, headH) {
  drawSueBobHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), "#CFC6B8", "#EDE8DC", "#8C8292");
}

// =========================================================================
// 10. WANDA MAXIMOFF (Scarlet Witch — Frozen Pod Cyan Rim + Horned Tiara)
// =========================================================================
export function drawWandaAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.88 + 0.12 * Math.sin(finite(state?.sparkFrame, 0) * 0.5);
  ctx.save();
  const r = 310; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 100, 30, fCx, fHy + 100, r);
  g.addColorStop(0.0, `rgba(148, 240, 255, ${0.34 * pulse})`);
  g.addColorStop(0.55, `rgba(255, 72, 108, ${0.14 * pulse})`);
  g.addColorStop(1.0, "rgba(80, 180, 220, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 100, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWandaChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E6B496", "#C28E72", 64);

  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  g.addColorStop(0.0, "#A81E30");
  g.addColorStop(0.5, "#8A1624");
  g.addColorStop(1.0, "#520E18");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Dark burgundy structured corset seams
  pathFill(ctx, "#4A0C16", `M${fCx - 165} ${sy + 14} L${fCx - 72} ${sy + 18} L${fCx - 64} ${hipY + 20} L${fCx - 175} ${hipY + 20} Z`);
  pathFill(ctx, "#4A0C16", `M${fCx + 165} ${sy + 14} L${fCx + 72} ${sy + 18} L${fCx + 64} ${hipY + 20} L${fCx + 175} ${hipY + 20} Z`);
  // Subtle crimson glowing chest V seam
  ctx.strokeStyle = "#FF5A72";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fCx - 58, sy + 18);
  ctx.lineTo(fCx, sy + 112);
  ctx.lineTo(fCx + 58, sy + 18);
  ctx.stroke();
  // Silver-crimson belt
  ctx.fillStyle = "#3A0D14";
  ctx.fillRect(fCx - 175, hipY - 36, 350, 32);
  ctx.fillStyle = "#D4485E";
  roundRect(ctx, fCx - 24, hipY - 40, 48, 40, 8);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawWandaHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Rich auburn wavy parted hair framing cheeks
  ctx.fillStyle = "#7C2D1E";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, hh * 0.16);
  ctx.quadraticCurveTo(-hw * 0.58, -hh * 0.48, 0, -hh * 0.56);
  ctx.quadraticCurveTo(hw * 0.58, -hh * 0.48, hw * 0.52, hh * 0.16);
  ctx.lineTo(hw * 0.42, -hh * 0.24);
  ctx.quadraticCurveTo(hw * 0.14, -hh * 0.34, 0, -hh * 0.40);
  ctx.quadraticCurveTo(-hw * 0.14, -hh * 0.34, -hw * 0.42, -hh * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#A84732";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh * 0.40);
  ctx.quadraticCurveTo(-hw * 0.08, -hh * 0.52, 0, -hh * 0.46);
  ctx.quadraticCurveTo(hw * 0.08, -hh * 0.52, hw * 0.28, -hh * 0.40);
  ctx.stroke();

  // Iconic Scarlet Witch horned crimson tiara centerpiece!
  const tg = ctx.createLinearGradient(0, -hh * 0.80, 0, -hh * 0.22);
  tg.addColorStop(0.0, "#F2445C");
  tg.addColorStop(0.55, "#B81C30");
  tg.addColorStop(1.0, "#6E0E1C");
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.44, -hh * 0.24);
  ctx.lineTo(-hw * 0.34, -hh * 0.56);
  ctx.lineTo(-hw * 0.22, -hh * 0.78);
  ctx.lineTo(-hw * 0.08, -hh * 0.46);
  ctx.lineTo(0, -hh * 0.34);
  ctx.lineTo(hw * 0.08, -hh * 0.46);
  ctx.lineTo(hw * 0.22, -hh * 0.78);
  ctx.lineTo(hw * 0.34, -hh * 0.56);
  ctx.lineTo(hw * 0.44, -hh * 0.24);
  ctx.quadraticCurveTo(0, -hh * 0.32, -hw * 0.44, -hh * 0.24);
  ctx.closePath();
  ctx.fill();
  // Inner crisp ruby bevel
  oval(ctx, "#FF8A9A", 0, -hh * 0.38, 12, 16);
  ctx.restore();
}

// =========================================================================
// 11. FRANKLIN RICHARDS (Toddler — isChild: true, torsoW=275, torsoH=275)
// =========================================================================
export function drawFranklinAura(ctx, cx, headCy) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  ctx.save();
  const r = 270; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 40, 20, fCx, fHy + 40, r);
  g.addColorStop(0.0, "rgba(116, 224, 255, 0.36)");
  g.addColorStop(0.6, "rgba(72, 180, 255, 0.14)");
  g.addColorStop(1.0, "rgba(60, 140, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 40, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFranklinChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const cTW = 275;
  const cTH = 275;
  const hipY = sy + cTH - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#F0C3A4", "#CE9B7A", 56);
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, cTW, {
    suitTop: "#5EA4E8",
    suitMid: "#3E80C8",
    suitBot: "#2B60A2",
    stripeColor: "#F6FAFF",
    collarColor: "#F6FAFF",
    beltColor: "#F6FAFF",
    buckleColor: "#2B60A2",
    emblem: "none",
    ribAlpha: 0.16,
  });
  drawFFCircleEmblem(ctx, fCx, sy + 98, 34, {
    bg: "#F8FBFF",
    ring: "#2B60A2",
    text: "4",
    textColor: "#2B60A2",
    fontPx: 44,
  });
  ctx.restore();
}

export function drawFranklinHair(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 395);
  const hh = finite(headH, 410);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Messy bright blond toddler tuft hair!
  ctx.fillStyle = "#F0CE6E";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.44, -hh * 0.16);
  ctx.quadraticCurveTo(-hw * 0.50, -hh * 0.50, -hw * 0.18, -hh * 0.58);
  ctx.quadraticCurveTo(-hw * 0.08, -hh * 0.72, hw * 0.04, -hh * 0.62);
  ctx.quadraticCurveTo(hw * 0.16, -hh * 0.70, hw * 0.24, -hh * 0.54);
  ctx.quadraticCurveTo(hw * 0.50, -hh * 0.46, hw * 0.44, -hh * 0.16);
  ctx.quadraticCurveTo(0, -hh * 0.34, -hw * 0.44, -hh * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FCE6A2";
  oval(ctx, "#FCE6A2", -hw * 0.10, -hh * 0.48, hw * 0.16, hh * 0.08, -0.2);
  ctx.restore();
}

// =========================================================================
// 12. BEN GRIMM / THE THING (Chunky Orange-Amber Rock Plates + Magma Veins)
// =========================================================================
export function drawThingComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  // Erase human outer ears so his silhouette reads as massive craggy Thing rock!
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.50, 0.10, 0.13);
  ctx.save();
  // Faceted rocky cranium plates
  const rg = ctx.createRadialGradient(fCx - hw * 0.14, fCy - hh * 0.18, hw * 0.06, fCx, fCy, hw * 0.58);
  rg.addColorStop(0.0, "#E08E44");
  rg.addColorStop(0.68, "#C46E28");
  rg.addColorStop(1.0, "#8B4616");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.51, hh * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();

  // Craggy amber-terracotta stone facet polygons
  const facets = [
    [-0.45, -0.35, -0.15, -0.50, 0.05, -0.25, -0.30, -0.18, "#E89B54"],
    [0.10, -0.48, 0.46, -0.34, 0.34, -0.16, 0.04, -0.24, "#B55D1E"],
    [-0.48, 0.12, -0.24, 0.08, -0.18, 0.42, -0.44, 0.36, "#AE581C"],
    [0.22, 0.10, 0.48, 0.12, 0.42, 0.38, 0.18, 0.44, "#9A4A16"],
    [-0.18, 0.30, 0.20, 0.30, 0.24, 0.52, -0.22, 0.52, "#D67E32"],
  ];
  for (const [x1, y1, x2, y2, x3, y3, x4, y4, col] of facets) {
    pathFill(
      ctx,
      col,
      `M${fCx + hw * x1} ${fCy + hh * y1} L${fCx + hw * x2} ${fCy + hh * y2} L${fCx + hw * x3} ${fCy + hh * y3} L${fCx + hw * x4} ${fCy + hh * y4} Z`
    );
  }
  // Subtle dark rock-plate mortar lines (interior only!)
  ctx.strokeStyle = "#5C2A0E";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.48, fCy - hh * 0.18);
  ctx.lineTo(fCx + hw * 0.48, fCy - hh * 0.18);
  ctx.moveTo(fCx - hw * 0.04, fCy - hh * 0.52);
  ctx.lineTo(fCx + hw * 0.02, fCy - hh * 0.22);
  ctx.moveTo(fCx - hw * 0.34, fCy + hh * 0.24);
  ctx.lineTo(fCx - hw * 0.14, fCy + hh * 0.48);
  ctx.moveTo(fCx + hw * 0.32, fCy + hh * 0.22);
  ctx.lineTo(fCx + hw * 0.14, fCy + hh * 0.48);
  ctx.stroke();
  ctx.restore();
}

export function drawThingHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Heavy overhanging signature stone brow ridge right ABOVE eyes
  pathFill(
    ctx,
    "#B65E20",
    `M${fCx - hw * 0.48} ${fCy - hh * 0.22} L${fCx - hw * 0.32} ${fCy - hh * 0.42} L${fCx} ${fCy - hh * 0.36} L${fCx + hw * 0.32} ${fCy - hh * 0.42} L${fCx + hw * 0.48} ${fCy - hh * 0.22} L${fCx + hw * 0.36} ${fCy - hh * 0.18} L${fCx} ${fCy - hh * 0.21} L${fCx - hw * 0.36} ${fCy - hh * 0.18} Z`
  );
  pathFill(
    ctx,
    "#E5974E",
    `M${fCx - hw * 0.38} ${fCy - hh * 0.29} L${fCx - hw * 0.24} ${fCy - hh * 0.38} L${fCx + hw * 0.24} ${fCy - hh * 0.38} L${fCx + hw * 0.38} ${fCy - hh * 0.29} L${fCx} ${fCy - hh * 0.25} Z`
  );
  ctx.restore();
}

export function drawThingChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.08);
  const g = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
  g.addColorStop(0.0, "#DE8B40");
  g.addColorStop(0.6, "#BD6824");
  g.addColorStop(1.0, "#854214");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 1.08);
  ctx.clip();
  // Chunky stone pec plates & abs
  const plates = [
    [-162, 16, 152, 92, "#D47A30"],
    [10, 16, 152, 92, "#BA6320"],
    [-144, 120, 134, 62, "#C46B24"],
    [10, 120, 134, 62, "#A8541A"],
    [-132, 196, 122, 56, "#B05A1C"],
    [10, 196, 122, 56, "#9B4B16"],
  ];
  for (const [ox, oy, pw, ph, col] of plates) {
    ctx.fillStyle = col;
    roundRect(ctx, fCx + ox, sy + oy, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = "#56280E";
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  // Dark-cracked Battleworld magma veins along shoulders!
  ctx.strokeStyle = "#FF862E";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 150, sy + 24);
  ctx.lineTo(fCx - 118, sy + 56);
  ctx.lineTo(fCx - 134, sy + 92);
  ctx.moveTo(fCx + 152, sy + 26);
  ctx.lineTo(fCx + 114, sy + 64);
  ctx.lineTo(fCx + 132, sy + 98);
  ctx.stroke();
  ctx.strokeStyle = "#FFE084";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Slate-blue FF trunks band at bottom waist
  ctx.fillStyle = "#2A588C";
  ctx.fillRect(fCx - 200, hipY - 52, 400, 74);
  ctx.fillStyle = "#F0F4FA";
  ctx.fillRect(fCx - 200, hipY - 58, 400, 14);
  ctx.fillStyle = "#1D3F68";
  roundRect(ctx, fCx - 28, hipY - 64, 56, 26, 5);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// =========================================================================
// 13. JOHNNY STORM / HUMAN TORCH (Spiked Flame Hair + Molten Rim Aura)
// =========================================================================
export function drawJohnnyAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.86 + 0.14 * Math.sin(finite(state?.sparkFrame, 0) * 0.65);
  ctx.save();
  const r = 315; // strictly <= 320 px
  const g = ctx.createRadialGradient(fCx, fHy + 60, 26, fCx, fHy + 60, r);
  g.addColorStop(0.0, `rgba(255, 224, 96, ${0.44 * pulse})`);
  g.addColorStop(0.45, `rgba(255, 118, 28, ${0.24 * pulse})`);
  g.addColorStop(1.0, "rgba(218, 42, 12, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 60, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawJohnnyChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#FFAE42", "#D96A1C", 66);
  drawFFRetroSuitBase(ctx, fCx, sy, hipY, TORSO_W, {
    suitTop: "#FF9B26",
    suitMid: "#E66816",
    suitBot: "#AD3A0C",
    stripeColor: "#FFE278",
    collarColor: "#FFE278",
    beltColor: "#FFE278",
    buckleColor: "#AD3A0C",
    emblem: "4",
    emblemOpts: { bg: "#FFF6CC", ring: "#C4460E", textColor: "#D94E0E" },
    ribAlpha: 0.22,
  });
  // Rising molten flame streaks across chest
  ctx.strokeStyle = "rgba(255, 240, 148, 0.72)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 110, hipY - 56);
  ctx.quadraticCurveTo(fCx - 86, sy + 160, fCx - 102, sy + 64);
  ctx.moveTo(fCx + 108, hipY - 52);
  ctx.quadraticCurveTo(fCx + 84, sy + 150, fCx + 104, sy + 58);
  ctx.stroke();
  ctx.restore();
}

export function drawJohnnyHair(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Outer crimson-orange spiked flame tongues
  pathFill(
    ctx,
    "#EB5614",
    `M${-hw * 0.48} ${-hh * 0.14} L${-hw * 0.54} ${-hh * 0.48} L${-hw * 0.30} ${-hh * 0.44} L${-hw * 0.22} ${-hh * 0.78} L${-hw * 0.04} ${-hh * 0.56} L${hw * 0.08} ${-hh * 0.86} L${hw * 0.24} ${-hh * 0.54} L${hw * 0.46} ${-hh * 0.72} L${hw * 0.52} ${-hh * 0.14} Q0 ${-hh * 0.36} ${-hw * 0.48} ${-hh * 0.14} Z`
  );
  // Bright golden inner flame crown
  pathFill(
    ctx,
    "#FFD644",
    `M${-hw * 0.36} ${-hh * 0.22} L${-hw * 0.34} ${-hh * 0.44} L${-hw * 0.16} ${-hh * 0.38} L${-hw * 0.10} ${-hh * 0.62} L${hw * 0.04} ${-hh * 0.44} L${hw * 0.12} ${-hh * 0.68} L${hw * 0.24} ${-hh * 0.42} L${hw * 0.38} ${-hh * 0.52} L${hw * 0.36} ${-hh * 0.22} Q0 ${-hh * 0.36} ${-hw * 0.36} ${-hh * 0.22} Z`
  );
  ctx.restore();
}

// =========================================================================
// 14. COMMENT GLAZER (Angry Fanboy Commenter — Round Glasses + "FF" Hoodie)
// =========================================================================
export function drawCommentGlazerChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E5B492", "#C49172", 68);
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#2E64A8");
  g.addColorStop(1.0, "#1D3F6E");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Hoodie drawstrings + collar
  ctx.strokeStyle = "#F0F4FA";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 34, sy + 20);
  ctx.lineTo(fCx - 36, sy + 92);
  ctx.moveTo(fCx + 34, sy + 20);
  ctx.lineTo(fCx + 38, sy + 88);
  ctx.stroke();

  // Giant blue fan hoodie "FF" emblem
  drawFFCircleEmblem(ctx, fCx, sy + 136, 48, {
    bg: "#FFFFFF",
    ring: "#183962",
    text: "FF",
    textColor: "#245C9E",
    fontPx: 50,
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
  // Messy nerdy dark hair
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

  // Thick round fanboy glasses (glossy glare streaks!)
  const rx = hw * 0.205;
  const ey = -hh * 0.04;
  const spacing = hw * 0.195 * 1.84;
  ctx.strokeStyle = "#2C303C";
  ctx.lineWidth = 12;
  for (const side of [-1, 1]) {
    const lx = side * spacing * 0.5;
    ctx.beginPath();
    ctx.arc(lx, ey, rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(lx, ey, rx * 0.72, -Math.PI * 0.85, -Math.PI * 0.55);
    ctx.stroke();
    ctx.strokeStyle = "#2C303C";
    ctx.lineWidth = 12;
  }
  ctx.beginPath();
  ctx.moveTo(-14, ey - 4);
  ctx.lineTo(14, ey - 4);
  ctx.stroke();
  ctx.restore();
}
