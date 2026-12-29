// Canon-accurate 0px-lineless 2.5D cutout cast for episodes/doom-becomes-iron-man/
// Exact Rover Explains / South Park paper-theater proportions & ZERO outer black ink strokes.
// Hook contract (engine/rig/cutout_character.js):
//   - drawAura(ctx, cx, headCy, state)
//   - drawChest(ctx, cx, shoulderY)              [no state arg]
//   - drawComplexion(ctx, cx, cy, headW, headH, state)
//   - drawHelmet(ctx, cx, cy, headW, headH)      [no state arg]
//   - drawPostMask(ctx, cx, cy, headW, headH, state)
//   - drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state)

const TEX_W = 1024;
const TEX_H = 1140;
const ADULT_HEAD_W = 405;
const ADULT_HEAD_H = 422;
const ADULT_TORSO_W = 335;
const ADULT_TORSO_H = 335;

// =========================================================================
// Shared lineless Canvas2D helpers
// =========================================================================
function finite(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function shadeHex(hex, factor = 0.8) {
  const c = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function rrect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function oval(ctx, fill, x, y, rx, ry = rx, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

function pathFill(ctx, fill, d) {
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(d));
}

function traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW = ADULT_TORSO_W) {
  const topW = torsoW * 0.92;
  const botW = torsoW * 1.06;
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
  ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
  ctx.lineTo(cx + botW * 0.5, hipY + 18);
  ctx.lineTo(cx - botW * 0.5, hipY + 18);
  ctx.closePath();
}

function drawNeckStub(ctx, cx, shoulderY, topCol, botCol, w = 72) {
  const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  rrect(ctx, cx - w * 0.5, shoulderY - 34, w, 56, 18);
  ctx.fill();
}

function eraseOuterEars(ctx, cx, cy, headW, headH, outerOffset = 0.495, rxF = 0.095, ryF = 0.125) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + side * headW * outerOffset,
      cy + headH * 0.04,
      headW * rxF,
      headH * ryF,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

function computeHandFK(cx, shoulderY, side, armPose, isBack = false) {
  const sx = cx + side * ADULT_TORSO_W * (isBack ? 0.44 : 0.46);
  const sy = shoulderY + (isBack ? 42 : 34);
  const upperLen = ADULT_TORSO_H * 0.38;
  const foreLen = ADULT_TORSO_H * 0.34;
  const sAng = finite(armPose?.shoulder, side * -0.16);
  const eAng = finite(armPose?.elbow, side * 0.10);
  const elbowX = sx - Math.sin(sAng) * upperLen;
  const elbowY = sy + Math.cos(sAng) * upperLen;
  const totalAngle = sAng + eAng;
  const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
  const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
  return { sx, sy, elbowX, elbowY, handX, handY, totalAngle, side };
}

function undoHeadTilt(ctx, cx, shoulderY, headTilt) {
  const ht = finite(headTilt, 0);
  if (!ht) return;
  ctx.translate(cx, shoulderY - 12);
  ctx.rotate(-ht);
  ctx.translate(-cx, -(shoulderY - 12));
}

function hasCue(state, name) {
  const c = state?.cue;
  if (!c) return false;
  if (Array.isArray(c)) return c.some((item) => String(item).includes(name));
  return String(c).includes(name);
}

function drawFFCircleEmblem(ctx, cx, cy, radius = 44, opts = {}) {
  const {
    bg = "#F4F8FC",
    ring = "#17202C",
    text = "4",
    textColor = "#17202C",
    fontPx = 60,
  } = opts;
  ctx.save();
  oval(ctx, "rgba(10, 16, 28, 0.24)", cx, cy + 4, radius + 3, radius + 3);
  oval(ctx, ring, cx, cy, radius + 5, radius + 5);
  oval(ctx, bg, cx, cy, radius - 2, radius - 2);
  ctx.fillStyle = textColor;
  ctx.font = `900 ${fontPx}px "Poppins", "Montserrat", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx - 1, cy + 3);
  ctx.restore();
}

function drawTriArcReactor(ctx, cx, cy, radius = 48, glowAlpha = 1.0) {
  ctx.save();
  // Soft cyan chest halo
  const rg = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, radius * 2.1);
  rg.addColorStop(0.0, `rgba(220, 252, 255, ${0.95 * glowAlpha})`);
  rg.addColorStop(0.32, `rgba(71, 230, 255, ${0.65 * glowAlpha})`);
  rg.addColorStop(0.7, `rgba(38, 178, 255, ${0.22 * glowAlpha})`);
  rg.addColorStop(1.0, "rgba(24, 130, 220, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy + 4, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Gunmetal inverted-triangle armor bezel
  const traceTri = (sc, dy = 0) => {
    ctx.beginPath();
    ctx.moveTo(cx - radius * 1.02 * sc, cy - radius * 0.56 * sc + dy);
    ctx.lineTo(cx + radius * 1.02 * sc, cy - radius * 0.56 * sc + dy);
    ctx.lineTo(cx, cy + radius * 0.96 * sc + dy);
    ctx.closePath();
  };
  traceTri(1.16, 4);
  ctx.fillStyle = "rgba(18, 24, 34, 0.36)";
  ctx.fill();

  traceTri(1.10, 0);
  const bg = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  bg.addColorStop(0.0, "#A9B5C2");
  bg.addColorStop(0.5, "#606B78");
  bg.addColorStop(1.0, "#3D4652");
  ctx.fillStyle = bg;
  ctx.fill();

  traceTri(0.84, 2);
  ctx.fillStyle = "#102836";
  ctx.fill();

  traceTri(0.72, 2);
  ctx.fillStyle = "#47E6FF";
  ctx.fill();

  traceTri(0.46, 0);
  ctx.fillStyle = "#ECFDFF";
  ctx.fill();

  // Crisp metallic divider notches inside reactor
  ctx.strokeStyle = "#5B6978";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius * 0.44);
  ctx.lineTo(cx, cy - radius * 0.20);
  ctx.moveTo(cx - radius * 0.56, cy + radius * 0.14);
  ctx.lineTo(cx - radius * 0.34, cy + radius * 0.04);
  ctx.moveTo(cx + radius * 0.56, cy + radius * 0.14);
  ctx.lineTo(cx + radius * 0.34, cy + radius * 0.04);
  ctx.stroke();
  ctx.restore();
}

function drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, opts = {}) {
  const {
    baseCol = "#33231C",
    highlightCol = "#583E30",
    templeCol = "#CFD7E2",
    back = false,
  } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  if (back) {
    oval(ctx, baseCol, 0, -headH * 0.04, headW * 0.505, headH * 0.515);
    oval(ctx, highlightCol, -headW * 0.14, -headH * 0.22, headW * 0.22, headH * 0.14, -0.3);
    for (const s of [-1, 1]) {
      oval(ctx, templeCol, s * headW * 0.41, headH * 0.04, headW * 0.088, headH * 0.21);
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.moveTo(-headW * 0.50, headH * 0.02);
  ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.44, -headW * 0.22, -headH * 0.60);
  ctx.quadraticCurveTo(headW * 0.10, -headH * 0.72, headW * 0.38, -headH * 0.52);
  ctx.quadraticCurveTo(headW * 0.58, -headH * 0.34, headW * 0.50, headH * 0.02);
  ctx.lineTo(headW * 0.43, -headH * 0.24);
  ctx.quadraticCurveTo(headW * 0.16, -headH * 0.40, -headW * 0.08, -headH * 0.34);
  ctx.quadraticCurveTo(-headW * 0.30, -headH * 0.38, -headW * 0.44, -headH * 0.20);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = highlightCol;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-headW * 0.26, -headH * 0.47);
  ctx.quadraticCurveTo(0, -headH * 0.61, headW * 0.28, -headH * 0.44);
  ctx.moveTo(-headW * 0.14, -headH * 0.38);
  ctx.quadraticCurveTo(headW * 0.08, -headH * 0.50, headW * 0.32, -headH * 0.34);
  ctx.stroke();

  // Iconic silver temple streaks
  for (const s of [-1, 1]) {
    ctx.fillStyle = templeCol;
    ctx.beginPath();
    ctx.moveTo(s * headW * 0.48, -headH * 0.01);
    ctx.quadraticCurveTo(s * headW * 0.53, -headH * 0.25, s * headW * 0.35, -headH * 0.39);
    ctx.lineTo(s * headW * 0.29, -headH * 0.29);
    ctx.quadraticCurveTo(s * headW * 0.42, -headH * 0.16, s * headW * 0.41, headH * 0.02);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGoateeSet(ctx, cx, cy, headW, headH, color = "#241916", pointed = false) {
  ctx.save();
  ctx.fillStyle = color;
  // Neat mustache arching cleanly above mouth line (no nose!)
  ctx.beginPath();
  ctx.moveTo(cx - headW * 0.175, cy + headH * 0.215);
  ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.145, cx, cy + headH * 0.175);
  ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.145, cx + headW * 0.175, cy + headH * 0.215);
  ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.195, cx, cy + headH * 0.205);
  ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.195, cx - headW * 0.175, cy + headH * 0.215);
  ctx.closePath();
  ctx.fill();

  if (pointed) {
    // Classic sharp sorcerer / alchemist Van Dyke goatee
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.095, cy + headH * 0.355);
    ctx.lineTo(cx + headW * 0.095, cy + headH * 0.355);
    ctx.lineTo(cx + headW * 0.04, cy + headH * 0.46);
    ctx.lineTo(cx, cy + headH * 0.515);
    ctx.lineTo(cx - headW * 0.04, cy + headH * 0.46);
    ctx.closePath();
    ctx.fill();
  } else {
    // Tony Stark trimmed box-goatee + jaw connector lines
    rrect(ctx, cx - headW * 0.09, cy + headH * 0.355, headW * 0.18, headH * 0.095, headW * 0.045);
    ctx.fill();
    oval(ctx, color, cx, cy + headH * 0.335, headW * 0.032, headH * 0.022);
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.165, cy + headH * 0.22);
      ctx.quadraticCurveTo(cx + s * headW * 0.145, cy + headH * 0.32, cx + s * headW * 0.085, cy + headH * 0.39);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGoldClasps(ctx, cx, claspY, claspX = 94, color = "#E2B942") {
  ctx.save();
  // Soft shadow under chain & twin clasps
  ctx.strokeStyle = "rgba(8, 22, 14, 0.34)";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - claspX, claspY + 6);
  ctx.quadraticCurveTo(cx, claspY + 34, cx + claspX, claspY + 6);
  ctx.stroke();

  // Connecting gold chain
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - claspX, claspY + 2);
  ctx.quadraticCurveTo(cx, claspY + 28, cx + claspX, claspY + 2);
  ctx.stroke();

  ctx.strokeStyle = "#FFF0A8";
  ctx.lineWidth = 3.5;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(cx - claspX + 12, claspY + 2);
  ctx.quadraticCurveTo(cx, claspY + 26, cx + claspX - 12, claspY + 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const s of [-1, 1]) {
    const gx = cx + s * claspX;
    oval(ctx, "rgba(8, 20, 12, 0.30)", gx, claspY + 4, 24, 24);
    oval(ctx, color, gx, claspY, 22, 22);
    oval(ctx, "#9E7822", gx, claspY, 16, 16);
    oval(ctx, "#F0CE62", gx, claspY, 11.5, 11.5);
    oval(ctx, "#FFF7CA", gx - 4, claspY - 4, 4.5, 4.5);
  }
  ctx.restore();
}

// Hand-FK silver pistol (for The Hood on panic / hip cues)
function drawSilverPistol(ctx, hand, side) {
  ctx.save();
  ctx.translate(hand.handX, hand.handY);
  // Point barrel cleanly outward/upward based on side & forearm
  ctx.rotate(hand.totalAngle * 0.35 + (side < 0 ? -0.35 : 0.35));
  const dir = side < 0 ? -1 : 1;
  ctx.scale(dir, 1);

  // Drop shadow
  ctx.fillStyle = "rgba(10, 10, 18, 0.25)";
  rrect(ctx, -18, -32, 112, 34, 6);
  ctx.fill();

  // Grip handle sitting inside palm
  ctx.fillStyle = "#2A2C34";
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(14, -10);
  ctx.lineTo(6, 46);
  ctx.lineTo(-28, 42);
  ctx.closePath();
  ctx.fill();

  // Trigger guard
  ctx.strokeStyle = "#5B6472";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(18, 2, 12, 0, Math.PI);
  ctx.stroke();

  // Sleek brushed-silver slide & barrel
  const sg = ctx.createLinearGradient(0, -36, 0, -2);
  sg.addColorStop(0.0, "#F1F5F9");
  sg.addColorStop(0.55, "#CBD5E1");
  sg.addColorStop(1.0, "#64748B");
  ctx.fillStyle = sg;
  rrect(ctx, -20, -36, 114, 28, 5);
  ctx.fill();

  // Dark muzzle bore & slide serrations
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(88, -30, 7, 16);
  for (const sx of [-10, -2, 6]) {
    ctx.fillRect(sx, -33, 3, 22);
  }
  // Tiny specular highlight along top slide
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(-16, -34, 96, 4);

  // Curled skin thumb/knuckles gripping frame
  oval(ctx, "#D49B7A", -4, -4, 16, 12, -0.2);
  oval(ctx, "#D49B7A", 4, 8, 15, 10, -0.1);
  ctx.restore();
}

// Hand-FK Eldritch spinning orange geometric mandala shield (Doctor Strange)
function drawEldritchMandala(ctx, x, y, radius = 108, spin = 0) {
  ctx.save();
  ctx.translate(x, y);

  // Warm fiery amber-orange glow strictly clamped inside canvas
  const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, radius * 1.45);
  rg.addColorStop(0.0, "rgba(255, 250, 200, 0.92)");
  rg.addColorStop(0.32, "rgba(255, 152, 32, 0.62)");
  rg.addColorStop(0.68, "rgba(255, 92, 16, 0.24)");
  rg.addColorStop(1.0, "rgba(255, 60, 0, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(spin);
  ctx.lineCap = "round";

  // Outer dashed rune ring
  ctx.strokeStyle = "#FFD058";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#FF8C1A";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.80, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Interlocked rotated geometric squares (8-point star!)
  for (const ang of [0, Math.PI * 0.25]) {
    ctx.save();
    ctx.rotate(ang);
    const s = radius * 0.56;
    ctx.strokeStyle = "#FFF0A8";
    ctx.lineWidth = 4.5;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }

  // Inner luminous ring + spokes
  ctx.strokeStyle = "#FFAB36";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.20, Math.sin(a) * radius * 0.20);
    ctx.lineTo(Math.cos(a) * radius * 0.80, Math.sin(a) * radius * 0.80);
    ctx.stroke();
  }

  // Crisp glowing core
  oval(ctx, "#FFFDE0", 0, 0, radius * 0.17, radius * 0.17);
  ctx.restore();
}

// Chunky wide rocky orange-ochre forearm sleeve & oversized cracked stone fist anchored via Hand-FK (The Thing)
function drawThingRockyArm(ctx, hand, side, isOpen = false) {
  const { sx, sy, elbowX, elbowY, handX, handY, totalAngle } = hand;
  ctx.save();

  // 1. Massive rounded rocky shoulder boulder cap
  const shX = sx + side * 12;
  const shY = sy + 2;
  oval(ctx, "#8E3E10", shX, shY + 6, 54, 48);
  const shG = ctx.createRadialGradient(shX - side * 12, shY - 14, 6, shX, shY, 56);
  shG.addColorStop(0.0, "#F2A14B");
  shG.addColorStop(0.60, "#D97828");
  shG.addColorStop(1.0, "#A64E15");
  oval(ctx, shG, shX, shY, 52, 46);
  ctx.strokeStyle = "#5C2A0E";
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(shX - 30, shY - 12);
  ctx.lineTo(shX + 4, shY + 4);
  ctx.lineTo(shX + 32, shY - 10);
  ctx.stroke();

  // Helper to draw thick chunky rocky capsule segment between two points
  const drawRockSeg = (x0, y0, x1, y1, w0, w1, cLit, cMid, cDark) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, -w1 * 0.5, 0, w1 * 0.5);
    g.addColorStop(0.0, cLit);
    g.addColorStop(0.55, cMid);
    g.addColorStop(1.0, cDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-14, -w0 * 0.48);
    ctx.lineTo(len + 10, -w1 * 0.50);
    ctx.quadraticCurveTo(len + 26, 0, len + 10, w1 * 0.50);
    ctx.lineTo(-14, w0 * 0.48);
    ctx.quadraticCurveTo(-28, 0, -14, -w0 * 0.48);
    ctx.closePath();
    ctx.fill();

    // Subtle interior stone mortar cracks & bevel highlight
    ctx.strokeStyle = "#5C2A0E";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(len * 0.28, -w0 * 0.38);
    ctx.lineTo(len * 0.38, w0 * 0.06);
    ctx.lineTo(len * 0.24, w0 * 0.42);
    ctx.moveTo(len * 0.68, -w1 * 0.40);
    ctx.lineTo(len * 0.62, w1 * 0.38);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 224, 178, 0.24)";
    rrect(ctx, len * 0.14, -w0 * 0.36, len * 0.42, 13, 5);
    ctx.fill();
    ctx.restore();
  };

  // 2. Thick upper-arm stone sleeve & flared Popeye/Thing forearm sleeve
  drawRockSeg(sx, sy, elbowX, elbowY, 78, 86, "#EE9A48", "#D97828", "#A64E15");
  drawRockSeg(elbowX, elbowY, handX, handY, 86, 108, "#F2A14B", "#D97828", "#9D4712");

  // Chunky stone elbow ridge cap
  oval(ctx, "#B85918", elbowX, elbowY, 44, 42);
  oval(ctx, "#EA913C", elbowX - side * 6, elbowY - 8, 28, 22);

  // 3. Oversized cracked stone fist / heavy stone hand anchored cleanly at palm
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(totalAngle);
  if (side > 0) ctx.scale(-1, 1);

  if (isOpen) {
    // Wide chunky rocky open palm with 4 thick blocky stone fingers + thumb
    const pg = ctx.createRadialGradient(-16, -8, 10, 0, 12, 74);
    pg.addColorStop(0.0, "#F2A14B");
    pg.addColorStop(0.65, "#D97828");
    pg.addColorStop(1.0, "#A24B14");
    ctx.fillStyle = pg;
    rrect(ctx, -56, -34, 112, 92, 26);
    ctx.fill();

    // 4 heavy blocky stone fingers splayed slightly downward
    for (const [fx, fy, fw, fh, rot] of [
      [-48, 36, 26, 44, 0.12],
      [-20, 44, 27, 48, 0.04],
      [9, 44, 27, 46, -0.04],
      [36, 36, 24, 40, -0.14],
    ]) {
      ctx.save();
      ctx.translate(fx + fw * 0.5, fy);
      ctx.rotate(rot);
      ctx.fillStyle = "#D47324";
      rrect(ctx, -fw * 0.5, -8, fw, fh, 10);
      ctx.fill();
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-fw * 0.36, fh * 0.35);
      ctx.lineTo(fw * 0.36, fh * 0.35);
      ctx.stroke();
      ctx.restore();
    }
    // Chunky side stone thumb
    ctx.save();
    ctx.translate(54, -4);
    ctx.rotate(-0.55);
    ctx.fillStyle = "#E68934";
    rrect(ctx, -16, -12, 32, 48, 12);
    ctx.fill();
    ctx.restore();
  } else {
    // Massive iconic 4-knuckle cracked stone fist!
    const fg = ctx.createRadialGradient(-18, -14, 10, 0, 12, 78);
    fg.addColorStop(0.0, "#F4A652");
    fg.addColorStop(0.58, "#D97828");
    fg.addColorStop(1.0, "#9B4510");
    ctx.fillStyle = fg;
    rrect(ctx, -60, -40, 120, 106, 28);
    ctx.fill();

    // Bright beveled top knuckle pads
    for (const kx of [-38, -12, 14, 38]) {
      oval(ctx, "#F3A350", kx, 22, 13, 18);
    }
    // Deep cracked knuckle mortar lines
    ctx.strokeStyle = "#5C2A0E";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    for (const lx of [-26, 0, 26]) {
      ctx.beginPath();
      ctx.moveTo(lx, -6);
      ctx.lineTo(lx, 56);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-54, -6);
    ctx.lineTo(54, -6);
    ctx.stroke();

    // Heavy stone thumb slab wrapped cleanly across curled knuckles
    ctx.fillStyle = "#E88B36";
    rrect(ctx, 18, -22, 48, 32, 12);
    ctx.fill();
    ctx.strokeStyle = "#5C2A0E";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(18, -10);
    ctx.lineTo(56, -10);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

// Sculpted chrome Infamous Iron Man faceplate (overwrites default tin Doom mask cleanly)
function drawInfamousChromeFaceplate(ctx, cx, cy, headW, headH, state) {
  const maskAlpha = finite(state?.maskAlpha, 1.0);
  if (maskAlpha <= 0.01) return;

  const expr = state?.expression || "neutral";
  const gazeX = finite(state?.gazeX, 0);
  const gazeY = finite(state?.gazeY, 0);

  ctx.save();
  ctx.globalAlpha *= maskAlpha;

  const w = headW * 0.98;
  const h = headH * 0.96;
  const mcy = cy + headH * 0.01;
  const topY = mcy - h * 0.50;
  const botY = mcy + h * 0.50;

  // Classic angular sleek Iron Man faceplate silhouette inside emerald hood
  const tracePlate = () => {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.34, topY + h * 0.01);
    ctx.lineTo(cx - w * 0.11, topY + h * 0.05);
    ctx.lineTo(cx + w * 0.11, topY + h * 0.05);
    ctx.lineTo(cx + w * 0.34, topY + h * 0.01);
    ctx.quadraticCurveTo(cx + w * 0.52, topY + h * 0.10, cx + w * 0.49, mcy + h * 0.08);
    ctx.lineTo(cx + w * 0.39, botY - h * 0.10);
    ctx.lineTo(cx + w * 0.19, botY);
    ctx.lineTo(cx - w * 0.19, botY);
    ctx.lineTo(cx - w * 0.39, botY - h * 0.10);
    ctx.lineTo(cx - w * 0.49, mcy + h * 0.08);
    ctx.quadraticCurveTo(cx - w * 0.52, topY + h * 0.10, cx - w * 0.34, topY + h * 0.01);
    ctx.closePath();
  };

  // Brushed silver-chrome base metal (#D4DCE4 -> #8A96A3)
  tracePlate();
  const mg = ctx.createLinearGradient(cx - w * 0.45, topY, cx + w * 0.45, botY);
  mg.addColorStop(0.0, "#EDF2F7");
  mg.addColorStop(0.28, "#D4DCE4");
  mg.addColorStop(0.66, "#A6B2BF");
  mg.addColorStop(1.0, "#76828F");
  ctx.fillStyle = mg;
  ctx.fill();

  ctx.save();
  tracePlate();
  ctx.clip();

  // Sharp chrome cheek/temple sculptural planes (pure lineless shading!)
  pathFill(ctx, "#8A96A3", `M${cx + w * 0.10} ${topY + h * 0.04} L${cx + w * 0.52} ${topY + h * 0.04} L${cx + w * 0.52} ${botY} L${cx + w * 0.18} ${botY} L${cx + w * 0.30} ${mcy + h * 0.06} Z`);
  pathFill(ctx, "#F8FBFF", `M${cx - w * 0.42} ${topY + h * 0.05} L${cx - w * 0.16} ${topY + h * 0.08} L${cx - w * 0.24} ${mcy - h * 0.04} L${cx - w * 0.45} ${mcy + h * 0.02} Z`);
  // Vertical specular chrome forehead highlight
  const fg = ctx.createLinearGradient(cx - w * 0.16, topY, cx + w * 0.16, mcy - h * 0.10);
  fg.addColorStop(0.0, "rgba(255,255,255,0.62)");
  fg.addColorStop(0.55, "rgba(255,255,255,0.16)");
  fg.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = fg;
  ctx.fillRect(cx - w * 0.18, topY, w * 0.36, h * 0.38);

  // Subtle recessed Iron Man brow & cheek panel seams
  ctx.strokeStyle = "#5B6775";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  // Cheekbone sweeping V-seams
  ctx.moveTo(cx - w * 0.47, mcy + h * 0.04);
  ctx.lineTo(cx - w * 0.25, mcy + h * 0.10);
  ctx.lineTo(cx - w * 0.20, mcy + h * 0.38);
  ctx.moveTo(cx + w * 0.47, mcy + h * 0.04);
  ctx.lineTo(cx + w * 0.25, mcy + h * 0.10);
  ctx.lineTo(cx + w * 0.20, mcy + h * 0.38);
  // Subtle forehead center crease
  ctx.moveTo(cx, topY + h * 0.06);
  ctx.lineTo(cx, mcy - h * 0.16);
  ctx.stroke();

  // Sharp beveled nose bridge / forehead crest
  pathFill(ctx, "#E4ECF4", `M${cx - w * 0.06} ${mcy - h * 0.22} L${cx + w * 0.06} ${mcy - h * 0.22} L${cx + w * 0.04} ${mcy + h * 0.08} L${cx} ${mcy + h * 0.12} L${cx - w * 0.04} ${mcy + h * 0.08} Z`);

  // Iconic stern horizontal Iron Man mouth slit & chin plate
  const mw = w * 0.40;
  const my = mcy + h * 0.265;
  pathFill(ctx, "#BAC5D1", `M${cx - mw * 0.56} ${my - 14} L${cx + mw * 0.56} ${my - 14} L${cx + mw * 0.44} ${my + 44} L${cx - mw * 0.44} ${my + 44} Z`);
  // Recessed dark jaw slit (slightly arched smug/stern!)
  ctx.fillStyle = "#2A3442";
  if (expr === "smug") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.46, my + 2);
    ctx.quadraticCurveTo(cx, my + 6, cx + mw * 0.48, my - 10);
    ctx.lineTo(cx + mw * 0.46, my + 2);
    ctx.quadraticCurveTo(cx, my + 16, cx - mw * 0.44, my + 10);
    ctx.closePath();
    ctx.fill();
  } else {
    rrect(ctx, cx - mw * 0.46, my - 4, mw * 0.92, 13, 4);
    ctx.fill();
  }
  // Subtle lower chin vent bevel
  ctx.fillStyle = "#6C7887";
  rrect(ctx, cx - w * 0.13, botY - h * 0.11, w * 0.26, 12, 4);
  ctx.fill();

  // Expressive glowing cyan faceplate eye slits (#47E6FF)
  const eyeY = mcy - h * 0.065;
  const eyeW = w * 0.295;
  const eyeH = expr === "shock" || expr === "shocked" ? h * 0.105 : expr === "angry" || expr === "stern" ? h * 0.072 : h * 0.082;
  for (const s of [-1, 1]) {
    ctx.save();
    let tilt = s * -0.10;
    let dy = 0;
    if (expr === "angry" || expr === "stern") {
      tilt = s * -0.22;
      dy = 6;
    } else if (expr === "smug") {
      tilt = s < 0 ? 0.16 : -0.05;
      dy = s < 0 ? 8 : -8;
    } else if (expr === "sad" || expr === "worried") {
      tilt = s * 0.16;
    } else if (expr === "shock" || expr === "shocked") {
      tilt = 0;
      dy = -4;
    }
    ctx.translate(cx + s * w * 0.215, eyeY + dy);
    ctx.rotate(tilt);

    // Dark recessed eye socket
    ctx.fillStyle = "#162634";
    ctx.beginPath();
    ctx.moveTo(-eyeW * 0.54, -eyeH * 0.62);
    ctx.lineTo(eyeW * 0.54, -eyeH * 0.44);
    ctx.lineTo(eyeW * 0.44, eyeH * 0.62);
    ctx.lineTo(-eyeW * 0.46, eyeH * 0.54);
    ctx.closePath();
    ctx.fill();

    // Soft cyan optic glow bloom
    const eg = ctx.createRadialGradient(gazeX * 10, gazeY * 4, 2, 0, 0, eyeW * 0.72);
    eg.addColorStop(0.0, "#FFFFFF");
    eg.addColorStop(0.35, "#47E6FF");
    eg.addColorStop(1.0, "rgba(71, 230, 255, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(0, 0, eyeW * 0.72, eyeH * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glowing cyan eye slit bar
    ctx.fillStyle = "#47E6FF";
    ctx.beginPath();
    ctx.moveTo(-eyeW * 0.44, -eyeH * 0.36);
    ctx.lineTo(eyeW * 0.44, -eyeH * 0.24);
    ctx.lineTo(eyeW * 0.36, eyeH * 0.38);
    ctx.lineTo(-eyeW * 0.36, eyeH * 0.32);
    ctx.closePath();
    ctx.fill();

    // Inner blinding white core glint
    ctx.fillStyle = "#ECFDFF";
    rrect(ctx, -eyeW * 0.24 + gazeX * 7, -eyeH * 0.14 + gazeY * 3, eyeW * 0.48, eyeH * 0.28, 4);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// =========================================================================
// EXPORTED CAST (11 canon characters)
// =========================================================================
export const CAST = {
  // 1. INFAMOUS IRON MAN (Doctor Doom in Silver-Chrome Iron Man Suit + Emerald Hooded Cape)
  infamous_doom: {
    height: 1.84,
    hasMask: true,
    scarred: false,
    emissiveLift: 0.14,
    skinColor: "#C89B7E",
    eyeColor: "#47E6FF",
    browColor: "#5B6775",
    hood: { color: "#1B6B3A", innerShadow: "#0B2414" },
    cape: {
      color: "#1B6B3A",
      backColor: "#104022",
      frontDrapes: true,
      clasps: false, // drawn manually above reactor inside drawChest so zero overlap
    },
    torsoColor: "#C2CBD4",
    beltColor: "#8A96A3",
    buckleColor: "#47E6FF",
    sleeveColor: "#B8C2CC",
    gloveColor: "#D4DCE4",
    pantsColor: "#9BA7B4",
    armorLegs: true,
    bootColor: "#7A8694",
    drawAura(ctx, cx, headCy, state) {
      if (state?.view === "back") return;
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      if (hasCue(state, "teleport_spark")) {
        // Swirling jade teleport ring aura behind Doom (<= 330px!)
        const rg = ctx.createRadialGradient(cx, shoulderY + 40, 26, cx, shoulderY + 40, 325);
        rg.addColorStop(0.0, "rgba(116, 255, 168, 0.44)");
        rg.addColorStop(0.55, "rgba(38, 200, 108, 0.24)");
        rg.addColorStop(1.0, "rgba(18, 120, 62, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, shoulderY + 40, 325, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(118, 255, 168, 0.85)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(cx, shoulderY + 25, 290, 96, -0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(220, 255, 232, 0.72)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, shoulderY + 45, 268, 84, 0.14, 0, Math.PI * 2);
        ctx.stroke();
      } else if (hasCue(state, "tri_beam") || hasCue(state, "repulsor_glow")) {
        const rg = ctx.createRadialGradient(cx, shoulderY + 120, 20, cx, shoulderY + 120, 325);
        rg.addColorStop(0.0, "rgba(160, 248, 255, 0.56)");
        rg.addColorStop(0.45, "rgba(71, 230, 255, 0.26)");
        rg.addColorStop(1.0, "rgba(24, 130, 220, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, shoulderY + 120, 325, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Subtle cool emerald-chrome rim aura
        const rg = ctx.createRadialGradient(cx, shoulderY + 90, 24, cx, shoulderY + 90, 290);
        rg.addColorStop(0.0, "rgba(71, 230, 255, 0.16)");
        rg.addColorStop(0.6, "rgba(27, 107, 58, 0.12)");
        rg.addColorStop(1.0, "rgba(14, 58, 30, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, shoulderY + 90, 290, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();

      // Brushed silver-chrome sculpted Iron Man chestplate
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.98);
      const cg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      cg.addColorStop(0.0, "#EDF2F7");
      cg.addColorStop(0.35, "#D4DCE4");
      cg.addColorStop(0.75, "#9DA9B6");
      cg.addColorStop(1.0, "#76828F");
      ctx.fillStyle = cg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.98);
      ctx.clip();

      // Angular pectoral & abdominal silver armor plates
      pathFill(ctx, "#8A96A3", `M${fCx - 160} ${sy + 14} L${fCx - 10} ${sy + 68} L${fCx - 10} ${sy + 142} L${fCx - 150} ${sy + 124} Z`);
      pathFill(ctx, "#EBF1F6", `M${fCx - 148} ${sy + 26} L${fCx - 20} ${sy + 72} L${fCx - 20} ${sy + 132} L${fCx - 140} ${sy + 116} Z`);
      pathFill(ctx, "#7E8A98", `M${fCx + 160} ${sy + 14} L${fCx + 10} ${sy + 68} L${fCx + 10} ${sy + 142} L${fCx + 150} ${sy + 124} Z`);
      pathFill(ctx, "#C7D2DC", `M${fCx + 148} ${sy + 26} L${fCx + 20} ${sy + 72} L${fCx + 20} ${sy + 132} L${fCx + 140} ${sy + 116} Z`);

      // Subtle segmented abs plates
      ctx.fillStyle = "#8A96A3";
      for (const ay of [190, 224]) {
        rrect(ctx, fCx - 66, sy + ay, 58, 24, 6);
        ctx.fill();
        rrect(ctx, fCx + 8, sy + ay, 58, 24, 6);
        ctx.fill();
      }
      // Subtle cool chrome specular highlight left rib
      pathFill(ctx, "rgba(255,255,255,0.40)", `M${fCx - 135} ${sy + 148} L${fCx - 85} ${sy + 148} L${fCx - 98} ${hipY - 36} L${fCx - 145} ${hipY - 36} Z`);

      // Waist armor belt + glowing cyan micro-buckle
      const by = hipY - 38;
      ctx.fillStyle = "#697582";
      ctx.fillRect(fCx - 180, by, 360, 36);
      ctx.fillStyle = "#B8C4D0";
      rrect(ctx, fCx - 30, by - 4, 60, 44, 8);
      ctx.fill();
      ctx.fillStyle = "#47E6FF";
      rrect(ctx, fCx - 14, by + 10, 28, 16, 4);
      ctx.fill();
      ctx.restore();

      // Draped emerald shoulder mantle + twin iconic gold clasps cleanly ABOVE arc reactor
      ctx.fillStyle = "#1B6B3A";
      ctx.beginPath();
      ctx.moveTo(fCx - 182, sy - 6);
      ctx.lineTo(fCx + 182, sy - 6);
      ctx.lineTo(fCx + 194, sy + 64);
      ctx.quadraticCurveTo(fCx + 124, sy + 42, fCx, sy + 52);
      ctx.quadraticCurveTo(fCx - 124, sy + 42, fCx - 194, sy + 64);
      ctx.closePath();
      ctx.fill();
      drawGoldClasps(ctx, fCx, sy + 40, 102, "#E4BE46");

      // Iconic glowing cyan triangular Arc Reactor!
      drawTriArcReactor(ctx, fCx, sy + 140, 44, 1.0);
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;
      drawInfamousChromeFaceplate(ctx, cx, cy, headW, headH, state);

      const shoulderY = cy + headH * 0.44;
      const sf = finite(state?.sparkFrame, 0);
      const anyCue =
        hasCue(state, "repulsor_glow") ||
        hasCue(state, "tri_beam") ||
        hasCue(state, "teleport_spark") ||
        hasCue(state, "fork_hand") ||
        hasCue(state, "cloche_hand") ||
        hasCue(state, "hologram_swipe") ||
        hasCue(state, "seated_chill");
      if (!anyCue) return;

      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);

      const lh = (!state?.hideLeftArm && !state?.leftArm?.hidden)
        ? computeHandFK(cx, shoulderY, -1, state?.leftArm)
        : null;
      const rh = (!state?.hideRightArm && !state?.rightArm?.hidden)
        ? computeHandFK(cx, shoulderY, 1, state?.rightArm)
        : null;

      if (hasCue(state, "tri_beam")) {
        // Blinding white-cyan triangular chest unibeam burst!
        const ry = shoulderY + 142;
        const glow = ctx.createRadialGradient(cx, ry, 10, cx, ry, 250);
        glow.addColorStop(0.0, "#FFFFFF");
        glow.addColorStop(0.28, "rgba(180, 252, 255, 0.92)");
        glow.addColorStop(0.58, "rgba(71, 230, 255, 0.48)");
        glow.addColorStop(1.0, "rgba(24, 160, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, ry, 250, 0, Math.PI * 2);
        ctx.fill();

        // Crisp radiant lens flare spikes radiating from triangular core
        ctx.fillStyle = "#ECFDFF";
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + 0.1;
          const len = i % 2 === 0 ? 225 : 145;
          ctx.save();
          ctx.translate(cx, ry);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(len, 0);
          ctx.lineTo(0, 10);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        drawTriArcReactor(ctx, cx, ry, 52, 1.0);
      }

      if (hasCue(state, "repulsor_glow")) {
        for (const h of [rh, lh]) {
          if (!h) continue;
          const pulse = 0.92 + 0.08 * Math.sin(sf * 1.1);
          const ox = h.handX;
          const oy = h.handY;
          const rg = ctx.createRadialGradient(ox, oy, 4, ox, oy, 112 * pulse);
          rg.addColorStop(0.0, "#FFFFFF");
          rg.addColorStop(0.25, "#E0FBFF");
          rg.addColorStop(0.52, "rgba(71, 230, 255, 0.80)");
          rg.addColorStop(1.0, "rgba(71, 230, 255, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(ox, oy, 112 * pulse, 0, Math.PI * 2);
          ctx.fill();
          oval(ctx, "#FFFFFF", ox, oy, 22, 22);
        }
      }

      if (hasCue(state, "teleport_spark")) {
        // Crisp green arcane sparks drifting across right hand & torso perimeter
        const spots = [
          [cx - 210, shoulderY - 30, 12],
          [cx + 225, shoulderY - 12, 14],
          [cx - 235, shoulderY + 135, 10],
          [cx + 230, shoulderY + 125, 12],
          [cx - 120, shoulderY - 140, 9],
          [cx + 150, shoulderY - 120, 11],
        ];
        for (const [sx, sy, sr] of spots) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = "#B8FFD0";
          ctx.beginPath();
          ctx.moveTo(0, -sr * 1.6);
          ctx.lineTo(sr * 0.45, -sr * 0.45);
          ctx.lineTo(sr * 1.6, 0);
          ctx.lineTo(sr * 0.45, sr * 0.45);
          ctx.lineTo(0, sr * 1.6);
          ctx.lineTo(-sr * 0.45, sr * 0.45);
          ctx.lineTo(-sr * 1.6, 0);
          ctx.lineTo(-sr * 0.45, -sr * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        if (rh) {
          const g = ctx.createRadialGradient(rh.handX, rh.handY, 4, rh.handX, rh.handY, 96);
          g.addColorStop(0.0, "#FFFFFF");
          g.addColorStop(0.35, "rgba(86, 255, 148, 0.85)");
          g.addColorStop(1.0, "rgba(28, 190, 92, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(rh.handX, rh.handY, 96, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (hasCue(state, "fork_hand") && rh) {
        ctx.save();
        ctx.translate(rh.handX, rh.handY);
        ctx.rotate(-0.22);
        // Silver dinner fork handle & gleaming tines
        const fg = ctx.createLinearGradient(-10, -100, 10, 40);
        fg.addColorStop(0.0, "#FFFFFF");
        fg.addColorStop(0.55, "#CBD5E1");
        fg.addColorStop(1.0, "#64748B");
        ctx.fillStyle = fg;
        rrect(ctx, -6, -34, 12, 86, 6);
        ctx.fill();
        rrect(ctx, -18, -56, 36, 28, 10);
        ctx.fill();
        for (const tx of [-14, -5, 5, 14]) {
          rrect(ctx, tx - 2.6, -104, 5.2, 56, 2.5);
          ctx.fill();
        }
        // Armored knuckle cap gripping stem
        oval(ctx, "#D4DCE4", 0, 6, 17, 13);
        ctx.restore();
      }

      if (hasCue(state, "cloche_hand") && rh) {
        ctx.save();
        // Offset lifted silver serving dome cleanly to the right of Doom's hand & clear of helmet/eyes
        const domeX = Math.min(TEX_W - 118, Math.max(rh.handX + 46, cx + headW * 0.64));
        const domeY = Math.max(cy + headH * 0.28, rh.handY - 6);
        const shiftX = domeX - rh.handX;

        // Subtle curved silver lifter handle arm linking Doom's armored hand to finial knob when offset
        if (shiftX > 18) {
          ctx.strokeStyle = "#CBD5E1";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(rh.handX, rh.handY);
          ctx.quadraticCurveTo(rh.handX + shiftX * 0.45, rh.handY - 22, domeX, domeY - 2);
          ctx.stroke();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(rh.handX + 4, rh.handY - 3);
          ctx.quadraticCurveTo(rh.handX + shiftX * 0.45, rh.handY - 25, domeX - 2, domeY - 5);
          ctx.stroke();
        }

        ctx.translate(domeX, domeY);
        ctx.rotate(shiftX > 24 ? 0.14 : 0.04);

        // Finial knob atop gleaming lifted silver cloche
        oval(ctx, "#94A3B8", 0, 2, 17, 15);
        oval(ctx, "#F8FBFF", -4, -3, 9, 8);

        // Bright brushed-silver domed serving lid
        const dg = ctx.createLinearGradient(-96, 8, 96, 98);
        dg.addColorStop(0.0, "#FFFFFF");
        dg.addColorStop(0.28, "#DCE5EE");
        dg.addColorStop(0.62, "#8796A6");
        dg.addColorStop(0.88, "#C6D2DE");
        dg.addColorStop(1.0, "#F8FBFF");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(0, 92, 94, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        // Crisp high-contrast curved metallic specular window gleam!
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.beginPath();
        ctx.ellipse(-38, 44, 22, 34, 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(220,248,255,0.52)";
        ctx.beginPath();
        ctx.ellipse(26, 42, 10, 24, -0.45, 0, Math.PI * 2);
        ctx.fill();

        // Rolled gleaming silver tray rim lip
        rrect(ctx, -106, 88, 212, 18, 8);
        ctx.fillStyle = "#7E8D9C";
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        rrect(ctx, -102, 90, 204, 6, 3);
        ctx.fill();

        // Crisp 4-point chrome sparkle gleam star on upper-left dome curve
        ctx.save();
        ctx.translate(-52, 24);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 18 : 4.5;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.restore();

        // Armored fingers firmly gripping handle origin
        oval(ctx, "#D4DCE4", rh.handX, rh.handY - 2, 19, 13);
      }

      if (hasCue(state, "hologram_swipe") && rh) {
        ctx.save();
        ctx.translate(rh.handX + 26, rh.handY - 12);
        // Curved cyan swipe motion arc trailing off hand
        ctx.strokeStyle = "rgba(71, 230, 255, 0.85)";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-36, 12, 92, -0.75, 0.55);
        ctx.stroke();
        ctx.strokeStyle = "rgba(220, 252, 255, 0.90)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-36, 12, 78, -0.60, 0.45);
        ctx.stroke();

        // Dismissed floating holographic RESUME card flicked offscreen
        ctx.translate(78, -46);
        ctx.rotate(0.26);
        ctx.fillStyle = "rgba(71, 230, 255, 0.30)";
        rrect(ctx, -58, -74, 116, 148, 10);
        ctx.fill();
        ctx.strokeStyle = "#8DF2FF";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.fillStyle = "#E6FCFF";
        ctx.font = '900 20px "Poppins", Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("RESUME", 0, -40);
        ctx.fillStyle = "rgba(210, 250, 255, 0.78)";
        for (const ly of [-18, 2, 22, 42]) {
          ctx.fillRect(-40, ly, 80, 6);
        }
        ctx.restore();
      }

      if (hasCue(state, "seated_chill")) {
        const hipY = shoulderY + ADULT_TORSO_H - 22;

        // 1. Subtle seated-knee armor humps & emerald cape-drape lap fold across lower torso
        ctx.save();
        // Rounded silver-chrome foreshortened knee plates catching warm office top-light
        for (const s of [-1, 1]) {
          const kx = cx + s * 108;
          const ky = hipY + 34;
          oval(ctx, "rgba(18, 26, 36, 0.34)", kx, ky + 14, 72, 26);
          const kg = ctx.createLinearGradient(kx - 66, ky - 28, kx + 66, ky + 28);
          kg.addColorStop(0.0, "#EDF2F7");
          kg.addColorStop(0.50, "#B8C4D0");
          kg.addColorStop(1.0, "#647282");
          oval(ctx, kg, kx, ky, 68, 30);
          oval(ctx, "rgba(255, 255, 255, 0.56)", kx - s * 12, ky - 11, 34, 9, s * -0.08);
          ctx.strokeStyle = "#485463";
          ctx.lineWidth = 4.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(kx, ky + 6, 56, 0.16 * Math.PI, 0.84 * Math.PI);
          ctx.stroke();
        }

        // Draped emerald cape lap fold sweeping lazily across waist & seated thighs
        const cg = ctx.createLinearGradient(cx - 178, hipY - 26, cx + 178, hipY + 46);
        cg.addColorStop(0.0, "#268249");
        cg.addColorStop(0.52, "#1B6B3A");
        cg.addColorStop(1.0, "#0F4022");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(cx - 182, hipY - 12);
        ctx.quadraticCurveTo(cx - 86, hipY + 36, cx, hipY + 18);
        ctx.quadraticCurveTo(cx + 86, hipY + 36, cx + 182, hipY - 12);
        ctx.lineTo(cx + 174, hipY + 26);
        ctx.quadraticCurveTo(cx + 78, hipY + 58, cx, hipY + 38);
        ctx.quadraticCurveTo(cx - 78, hipY + 58, cx - 174, hipY + 26);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#3AA862";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx - 164, hipY - 2);
        ctx.quadraticCurveTo(cx - 78, hipY + 38, cx, hipY + 22);
        ctx.quadraticCurveTo(cx + 78, hipY + 38, cx + 164, hipY - 2);
        ctx.stroke();
        ctx.restore();

        // 2. Left silver-armored gauntlet lazily cradling gleaming chrome-and-gold "#1 BOSS" mug
        const mugX = cx - 208;
        const mugY = shoulderY + 162;
        ctx.save();
        // Forearm chrome cuff bridging left torso/armrest casually toward mug base
        ctx.strokeStyle = "#7D8B99";
        ctx.lineWidth = 48;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 150, shoulderY + 216);
        ctx.quadraticCurveTo(cx - 182, shoulderY + 222, mugX + 8, mugY + 52);
        ctx.stroke();
        ctx.strokeStyle = "#CFD9E3";
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(cx - 150, shoulderY + 212);
        ctx.quadraticCurveTo(cx - 182, shoulderY + 218, mugX + 8, mugY + 48);
        ctx.stroke();

        ctx.translate(mugX, mugY);
        ctx.rotate(-0.08);

        // Soft ambient shadow behind mug
        oval(ctx, "rgba(10, 16, 26, 0.30)", 4, 58, 56, 18);

        // Rising smug steam wisps above coffee rim
        const steamShift = Math.sin(sf * 0.45) * 6;
        ctx.strokeStyle = "rgba(235, 248, 255, 0.72)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        for (const sx of [-18, 6, 26]) {
          ctx.beginPath();
          ctx.moveTo(sx, -56);
          ctx.quadraticCurveTo(sx - 10 + steamShift, -78, sx + 6 - steamShift * 0.5, -100);
          ctx.stroke();
        }

        // Gold curved mug handle on outer left
        ctx.strokeStyle = "#B88A24";
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.arc(-48, 2, 27, Math.PI * 0.55, Math.PI * 1.45);
        ctx.stroke();
        ctx.strokeStyle = "#F0C84D";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(-48, 2, 27, Math.PI * 0.58, Math.PI * 1.42);
        ctx.stroke();

        // Gleaming brushed-chrome mug cylinder
        const mg = ctx.createLinearGradient(-48, -50, 48, 54);
        mg.addColorStop(0.0, "#F8FBFF");
        mg.addColorStop(0.28, "#D4DCE4");
        mg.addColorStop(0.68, "#8A96A3");
        mg.addColorStop(1.0, "#E2EAF2");
        ctx.fillStyle = mg;
        rrect(ctx, -48, -50, 96, 104, 14);
        ctx.fill();

        // Polished gold trim bands top & bottom
        ctx.fillStyle = "#E5B940";
        ctx.fillRect(-48, -42, 96, 10);
        ctx.fillRect(-48, 36, 96, 10);
        ctx.fillStyle = "#FFF1B0";
        ctx.fillRect(-44, -40, 46, 4);

        // Dark coffee ellipse & gold rim lip
        oval(ctx, "#D4A432", 0, -48, 48, 12);
        oval(ctx, "#3A2218", 0, -49, 41, 8.5);
        oval(ctx, "rgba(255, 255, 255, 0.45)", -14, -50, 14, 3);

        // High-contrast vertical chrome sheen strip
        ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
        rrect(ctx, -36, -30, 14, 62, 6);
        ctx.fill();

        // Crisp "#1 BOSS" label cleanly centered on front face
        ctx.fillStyle = "#1E293B";
        ctx.font = '900 32px "Poppins", Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("#1", 4, -8);
        ctx.fillStyle = "#A16207";
        ctx.font = '900 21px "Poppins", Arial, sans-serif';
        ctx.fillText("BOSS", 4, 20);

        // Silver-armored fingers lazily cradling lower mug rim
        for (const [fx, fy, fw] of [[-12, 46, 20], [10, 48, 20], [31, 44, 18]]) {
          oval(ctx, "#76828F", fx, fy + 3, fw * 0.65, 11);
          oval(ctx, "#DCE5EE", fx, fy, fw * 0.6, 9.5);
        }
        // Thumb resting casually along upper-right handle/rim edge
        oval(ctx, "#D4DCE4", -44, -10, 14, 10, -0.35);
        ctx.restore();

        // 3. Right silver-armored gauntlet casually spinning a glowing cyan mini Arc Reactor coin
        const coinX = cx + 216;
        const coinY = shoulderY + 94;
        const spinScaleX = 0.62 + 0.38 * Math.abs(Math.cos(sf * 0.55));
        ctx.save();
        // Casual lifted right chrome forearm cuff
        ctx.strokeStyle = "#707D8C";
        ctx.lineWidth = 48;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + 150, shoulderY + 214);
        ctx.quadraticCurveTo(cx + 188, shoulderY + 206, coinX - 2, coinY + 86);
        ctx.stroke();
        ctx.strokeStyle = "#CFD9E3";
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(cx + 150, shoulderY + 210);
        ctx.quadraticCurveTo(cx + 188, shoulderY + 202, coinX - 2, coinY + 82);
        ctx.stroke();

        // Relaxed palm-up silver gauntlet fingers beneath spinning coin
        oval(ctx, "#8A96A3", coinX - 2, coinY + 84, 34, 18);
        oval(ctx, "#E4ECF4", coinX - 2, coinY + 78, 30, 14);
        for (const [fx, fy, rot] of [[-24, 68, -0.38], [-8, 62, -0.10], [10, 62, 0.14], [24, 70, 0.42]]) {
          ctx.save();
          ctx.translate(coinX + fx, coinY + fy);
          ctx.rotate(rot);
          oval(ctx, "#D4DCE4", 0, 0, 9, 17);
          oval(ctx, "#F8FBFF", -2, -5, 4, 7);
          ctx.restore();
        }
        // Subtle cyan palm repulsor bounce glow reflecting coin onto fingertips
        oval(ctx, "rgba(71, 230, 255, 0.52)", coinX - 2, coinY + 74, 22, 7);

        // Soft glowing cyan coin halo
        const hg = ctx.createRadialGradient(coinX, coinY, 6, coinX, coinY, 82);
        hg.addColorStop(0.0, "rgba(224, 253, 255, 0.92)");
        hg.addColorStop(0.38, "rgba(71, 230, 255, 0.62)");
        hg.addColorStop(0.75, "rgba(38, 178, 255, 0.22)");
        hg.addColorStop(1.0, "rgba(24, 130, 220, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(coinX, coinY, 82, 0, Math.PI * 2);
        ctx.fill();

        // Crisp smug spin motion arcs flanking coin
        ctx.strokeStyle = "rgba(180, 248, 255, 0.90)";
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(coinX, coinY, 56, -0.62, 0.62);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(coinX, coinY, 56, Math.PI - 0.62, Math.PI + 0.62);
        ctx.stroke();
        ctx.strokeStyle = "#47E6FF";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(coinX, coinY, 68, -0.40, 0.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(coinX, coinY, 68, Math.PI - 0.40, Math.PI + 0.35);
        ctx.stroke();

        // Foreshortened spinning miniature Arc Reactor coin
        ctx.save();
        ctx.translate(coinX, coinY);
        ctx.rotate(-0.14);
        ctx.scale(spinScaleX, 1);
        oval(ctx, "#606E7D", 5, 0, 38, 38);
        const coinG = ctx.createLinearGradient(-34, -34, 34, 34);
        coinG.addColorStop(0.0, "#F8FBFF");
        coinG.addColorStop(0.5, "#B2C0CE");
        coinG.addColorStop(1.0, "#6E7C8B");
        oval(ctx, coinG, 0, 0, 36, 36);
        oval(ctx, "#102836", 0, 0, 27, 27);
        oval(ctx, "#47E6FF", 0, 0, 22, 22);
        // Glowing miniature inverted triangle core
        pathFill(ctx, "#ECFDFF", "M-16 -8 L16 -8 L0 17 Z");
        ctx.restore();

        // Crisp 4-point chrome glint sparkle upper-left of spinning coin
        ctx.save();
        ctx.translate(coinX - 38, coinY - 40);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 15 : 4;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.restore();
      }

      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW = ADULT_TORSO_W) {
      ctx.save();
      const hw = headW * 1.24;
      const hh = headH * 1.24;

      // 1. Rich layered emerald cloak back folds (deep troughs + raised sunlit fold ridges)
      for (const fx of [-138, -72, 0, 72, 138]) {
        ctx.strokeStyle = "#0B2E18";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + fx * 0.72, shoulderY + 56);
        ctx.quadraticCurveTo(cx + fx * 1.12, shoulderY + 235, cx + fx * 1.38, shoulderY + 485);
        ctx.stroke();

        ctx.strokeStyle = "#268249";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx + fx * 0.72 - 9, shoulderY + 62);
        ctx.quadraticCurveTo(cx + fx * 1.12 - 12, shoulderY + 235, cx + fx * 1.38 - 14, shoulderY + 482);
        ctx.stroke();
      }

      // 2. Sculpted silver-chrome shoulder pauldron arcs protruding cleanly beyond cloak shoulders!
      for (const s of [-1, 1]) {
        const px = cx + s * torsoW * 0.62;
        const py = shoulderY + 44;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s * 0.34);

        // Soft cast shadow underneath pauldron edge
        oval(ctx, "rgba(6, 20, 12, 0.42)", s * -4, 12, 74, 46);

        // Outer heavy silver-chrome curved pauldron shell
        const pg = ctx.createLinearGradient(-72, -38, 72, 42);
        pg.addColorStop(0.0, "#F8FBFF");
        pg.addColorStop(0.30, "#CFD9E3");
        pg.addColorStop(0.70, "#8694A3");
        pg.addColorStop(1.0, "#515E6C");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 74, 44, 0, Math.PI * 0.88, Math.PI * 2.12);
        ctx.quadraticCurveTo(0, 42, -70, 16);
        ctx.closePath();
        ctx.fill();

        // Stepped inner beveled armor ridge plate
        ctx.strokeStyle = "#485463";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 4, 52, 27, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();

        // Bright top chrome specular sweep + subtle cyan Stark edge glint
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.ellipse(-16, -20, 34, 9, -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(71, 230, 255, 0.75)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, -2, 68, 38, 0, Math.PI * 1.15, Math.PI * 1.55);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Sculpted layered metallic neck-plate / gorget collar trim peeking beneath back hood!
      const gw = hw * 0.60;
      const gy = shoulderY + 46;
      // Dark collar shadow nest
      pathFill(ctx, "#0B2C16", `M${cx - gw * 0.56} ${gy - 4} Q${cx} ${gy + 44} ${cx + gw * 0.56} ${gy - 4} L${cx + gw * 0.48} ${gy + 48} Q${cx} ${gy + 72} ${cx - gw * 0.48} ${gy + 48} Z`);

      // Main sculpted silver-chrome back gorget band
      const ng = ctx.createLinearGradient(cx - gw * 0.5, gy, cx + gw * 0.5, gy + 48);
      ng.addColorStop(0.0, "#F1F5F9");
      ng.addColorStop(0.32, "#CBD5E1");
      ng.addColorStop(0.68, "#8895A5");
      ng.addColorStop(1.0, "#5C6978");
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.moveTo(cx - gw * 0.50, gy + 2);
      ctx.quadraticCurveTo(cx, gy + 30, cx + gw * 0.50, gy + 2);
      ctx.lineTo(cx + gw * 0.42, gy + 42);
      ctx.quadraticCurveTo(cx, gy + 64, cx - gw * 0.42, gy + 42);
      ctx.closePath();
      ctx.fill();

      // Gorget center spine ridge, metallic bevel highlight, rivets & faint cyan power slit
      ctx.strokeStyle = "#485463";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, gy + 16);
      ctx.lineTo(cx, gy + 54);
      ctx.stroke();
      ctx.fillStyle = "#47E6FF";
      rrect(ctx, cx - 22, gy + 28, 44, 7, 3.5);
      ctx.fill();
      for (const s of [-1, 1]) {
        oval(ctx, "#4A5666", cx + s * gw * 0.30, gy + 28, 6, 6);
        oval(ctx, "#F8FBFF", cx + s * gw * 0.30 - 1.5, gy + 26.5, 2.5, 2.5);
      }

      // 4. Rich layered emerald hood fold shading (sculpts away the plain green pear silhouette!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.50, shoulderY + 46);
      ctx.quadraticCurveTo(cx - hw * 0.53, headCy - hh * 0.43, cx, headCy - hh * 0.51);
      ctx.quadraticCurveTo(cx + hw * 0.53, headCy - hh * 0.43, cx + hw * 0.50, shoulderY + 46);
      ctx.quadraticCurveTo(cx, shoulderY + 72, cx - hw * 0.50, shoulderY + 46);
      ctx.closePath();
      ctx.clip();

      // Right-side cool deep emerald cast shadow plane
      pathFill(
        ctx,
        "rgba(9, 36, 20, 0.46)",
        `M${cx + hw * 0.06} ${headCy - hh * 0.54} L${cx + hw * 0.58} ${headCy - hh * 0.54} L${cx + hw * 0.58} ${shoulderY + 84} L${cx + hw * 0.04} ${shoulderY + 84} Q${cx + hw * 0.24} ${headCy} ${cx + hw * 0.06} ${headCy - hh * 0.54} Z`
      );
      // Deep central draped cowl fold trough
      ctx.strokeStyle = "#0D371D";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.19, headCy - hh * 0.40);
      ctx.quadraticCurveTo(cx - hw * 0.28, headCy + 6, cx - hw * 0.30, shoulderY + 44);
      ctx.moveTo(cx + hw * 0.19, headCy - hh * 0.40);
      ctx.quadraticCurveTo(cx + hw * 0.28, headCy + 6, cx + hw * 0.30, shoulderY + 44);
      ctx.stroke();

      // Raised lighter emerald crown & left fold highlights
      ctx.strokeStyle = "#2E9254";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.13, headCy - hh * 0.38);
      ctx.quadraticCurveTo(cx - hw * 0.18, headCy + 8, cx - hw * 0.18, shoulderY + 42);
      ctx.stroke();
      ctx.strokeStyle = "#42B46E";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, headCy + hh * 0.04, hw * 0.44, Math.PI * 1.12, Math.PI * 1.56);
      ctx.stroke();
      // Subtle lower gathered cowl fold crease resting above chrome gorget
      ctx.strokeStyle = "#0C311A";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.42, shoulderY + 18);
      ctx.quadraticCurveTo(cx, shoulderY + 58, cx + hw * 0.42, shoulderY + 18);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    },
  },

  // 2. TONY STARK / TONY A.I. (Goatee, swept dark hair, cues: coma_gown, hologram)
  tony_ai: {
    height: 1.76,
    emissiveLift: 0.14,
    skinColor: "#E0AE88",
    eyeColor: "#4A3222",
    browColor: "#1F1714",
    torsoColor: "#252A34",
    sleeveColor: "#252A34",
    gloveColor: "#E0AE88",
    pantsColor: "#1F232C",
    bootColor: "#16181E",
    drawAura(ctx, cx, headCy, state) {
      if (!hasCue(state, "hologram")) return;
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      // Subtle translucent cyan hologram projector glow cone strictly inside bounds
      const hg = ctx.createRadialGradient(cx, shoulderY + 40, 28, cx, shoulderY + 40, 320);
      hg.addColorStop(0.0, "rgba(120, 244, 255, 0.48)");
      hg.addColorStop(0.55, "rgba(56, 208, 255, 0.22)");
      hg.addColorStop(1.0, "rgba(18, 128, 208, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, shoulderY + 40, 320, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#E0AE88", "#BE8D68", 68);
      traceTorsoPoly(ctx, fCx, sy, hipY);
      const sg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      sg.addColorStop(0.0, "#333A48");
      sg.addColorStop(0.65, "#252A34");
      sg.addColorStop(1.0, "#171B22");
      ctx.fillStyle = sg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      ctx.clip();
      // Dark casual tee beneath open zip jacket with subtle crimson/gold trim piping
      pathFill(ctx, "#3A4252", `M${fCx - 54} ${sy} L${fCx + 54} ${sy} L${fCx + 42} ${hipY + 18} L${fCx - 42} ${hipY + 18} Z`);
      // Tiny glowing circular Stark arc reactor hint behind shirt collar
      const ag = ctx.createRadialGradient(fCx, sy + 112, 2, fCx, sy + 112, 42);
      ag.addColorStop(0.0, "#FFFFFF");
      ag.addColorStop(0.38, "#47E6FF");
      ag.addColorStop(1.0, "rgba(71, 230, 255, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(fCx, sy + 112, 42, 0, Math.PI * 2);
      ctx.fill();
      oval(ctx, "#D4FBFF", fCx, sy + 112, 16, 16);

      // Subtle sleek leather jacket lapel stripes
      ctx.fillStyle = "#9C2C32";
      ctx.fillRect(fCx - 60, sy + 6, 8, hipY - sy + 10);
      ctx.fillRect(fCx + 52, sy + 6, 8, hipY - sy + 10);
      ctx.restore();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      drawGoateeSet(ctx, cx, cy, headW, headH, "#221814", false);
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.translate(cx, cy);
      // Iconic swept Tony Stark dark espresso hair with sharp sculpted front wave
      ctx.fillStyle = "#221814";
      ctx.beginPath();
      ctx.moveTo(-headW * 0.50, -headH * 0.02);
      ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.44, -headW * 0.24, -headH * 0.59);
      ctx.lineTo(-headW * 0.06, -headH * 0.68);
      ctx.quadraticCurveTo(headW * 0.22, -headH * 0.68, headW * 0.42, -headH * 0.48);
      ctx.quadraticCurveTo(headW * 0.56, -headH * 0.30, headW * 0.50, -headH * 0.02);
      ctx.lineTo(headW * 0.42, -headH * 0.24);
      ctx.quadraticCurveTo(headW * 0.14, -headH * 0.36, -headW * 0.14, -headH * 0.30);
      ctx.quadraticCurveTo(-headW * 0.34, -headH * 0.36, -headW * 0.44, -headH * 0.20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#4A362C";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-headW * 0.24, -headH * 0.46);
      ctx.quadraticCurveTo(headW * 0.02, -headH * 0.60, headW * 0.28, -headH * 0.42);
      ctx.stroke();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;
      const shoulderY = cy + headH * 0.44;
      const hipY = shoulderY + ADULT_TORSO_H - 22;

      if (hasCue(state, "coma_gown")) {
        // 1. Peaceful closed sleeping eyes painted cleanly over open eye zone
        ctx.save();
        const eyeY = cy - headH * 0.04;
        const eyeRx = headW * 0.195;
        const eyeRy = eyeRx * 1.18;
        const spacing = eyeRx * 1.84;
        const leftX = cx - spacing * 0.5;
        const rightX = cx + spacing * 0.5;
        for (const ex of [leftX, rightX]) {
          oval(ctx, "#E0AE88", ex, eyeY, eyeRx * 1.06, eyeRy * 1.06);
          ctx.strokeStyle = "#3A2218";
          ctx.lineWidth = 7;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(ex, eyeY - eyeRy * 0.05, eyeRx * 0.58, 0.18 * Math.PI, 0.82 * Math.PI);
          ctx.stroke();
        }
        // Subtle calm brows & peaceful faint snoring mouth oval
        ctx.fillStyle = "#1F1714";
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(cx + s * spacing * 0.5, eyeY - eyeRy * 1.05);
          ctx.rotate(s * 0.14);
          rrect(ctx, -eyeRx * 0.44, -8, eyeRx * 0.88, 16, 7);
          ctx.fill();
          ctx.restore();
        }
        // Cover mouth area with calm relaxed oval mouth
        oval(ctx, "#E0AE88", cx, cy + headH * 0.275, headW * 0.15, headH * 0.075);
        oval(ctx, "#6A3230", cx, cy + headH * 0.275, headW * 0.055, headH * 0.036);

        // 2. Light-blue hospital gown draped over torso (undo headTilt!)
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        traceTorsoPoly(ctx, cx, shoulderY, hipY + 95, ADULT_TORSO_W * 1.06);
        const gg = ctx.createLinearGradient(cx - 170, shoulderY, cx + 170, hipY + 95);
        gg.addColorStop(0.0, "#A9D8F2");
        gg.addColorStop(0.55, "#88BFE0");
        gg.addColorStop(1.0, "#649CC2");
        ctx.fillStyle = gg;
        ctx.fill();

        ctx.save();
        traceTorsoPoly(ctx, cx, shoulderY, hipY + 95, ADULT_TORSO_W * 1.06);
        ctx.clip();
        // Hospital gown V-neck cutout showing soft collarbone skin
        pathFill(ctx, "#E0AE88", `M${cx - 56} ${shoulderY - 8} L${cx + 56} ${shoulderY - 8} L${cx} ${shoulderY + 56} Z`);
        // Light-blue fabric seam dots & soft drape creases
        ctx.strokeStyle = "#5B92B8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 56, shoulderY - 4);
        ctx.lineTo(cx, shoulderY + 56);
        ctx.lineTo(cx + 56, shoulderY - 4);
        ctx.moveTo(cx - 72, shoulderY + 130);
        ctx.quadraticCurveTo(cx - 66, shoulderY + 250, cx - 86, hipY + 86);
        ctx.moveTo(cx + 72, shoulderY + 130);
        ctx.quadraticCurveTo(cx + 66, shoulderY + 250, cx + 86, hipY + 86);
        ctx.stroke();
        // Tiny hospital ECG patch dots on chest
        for (const [px, py, col] of [[cx - 52, shoulderY + 114, "#E85656"], [cx + 52, shoulderY + 118, "#4CC46E"]]) {
          oval(ctx, "#F8FAFC", px, py, 14, 14);
          oval(ctx, col, px, py, 6, 6);
        }
        ctx.restore();
        ctx.restore();
      }

      if (hasCue(state, "hologram")) {
        // Apply cohesive cyan hologram tint & crisp horizontal scanlines strictly INSIDE character silhouette!
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-atop";

        // Base cyan holographic wash (preserves face/goatee/eyes contrast!)
        ctx.fillStyle = "rgba(42, 206, 255, 0.56)";
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Bright additive shimmer vertical sheen
        const flicker = 0.08 + 0.06 * Math.sin(finite(state?.sparkFrame, 0) * 1.3);
        const vg = ctx.createLinearGradient(0, 0, 0, TEX_H);
        vg.addColorStop(0.0, `rgba(210, 252, 255, ${0.34 + flicker})`);
        vg.addColorStop(0.55, "rgba(71, 230, 255, 0.14)");
        vg.addColorStop(1.0, "rgba(18, 124, 188, 0.48)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Crisp horizontal CRT hologram scanlines
        const offset = (finite(state?.sparkFrame, 0) * 3) % 14;
        ctx.fillStyle = "rgba(14, 72, 112, 0.30)";
        for (let y = offset; y < TEX_H; y += 14) {
          ctx.fillRect(0, y, TEX_W, 4);
        }
        ctx.fillStyle = "rgba(218, 252, 255, 0.24)";
        for (let y = offset + 5; y < TEX_H; y += 28) {
          ctx.fillRect(0, y, TEX_W, 2.5);
        }
        ctx.restore();
      }
    },
  },

  // 3. MARIA HILL (S.H.I.E.L.D. Dark Navy Tactical Suit, Silver Eagle Badge, Dark Brunette Bob)
  maria_hill: {
    height: 1.70,
    skinColor: "#E6B494",
    eyeColor: "#3B5E78",
    browColor: "#241C1A",
    torsoColor: "#1E2B3D",
    beltColor: "#141C28",
    buckleColor: "#9BA7B4",
    sleeveColor: "#1E2B3D",
    gloveColor: "#2A3442",
    pantsColor: "#182232",
    bootColor: "#111722",
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#E6B494", "#C69274", 62);
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
      const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      g.addColorStop(0.0, "#2A3C54");
      g.addColorStop(0.55, "#1E2B3D");
      g.addColorStop(1.0, "#121B28");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
      ctx.clip();

      // Tactical high collar + subtle center zipper seam
      ctx.fillStyle = "#16202E";
      rrect(ctx, fCx - 66, sy - 14, 132, 34, 12);
      ctx.fill();
      ctx.strokeStyle = "#485C75";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fCx, sy + 18);
      ctx.lineTo(fCx, hipY - 34);
      ctx.stroke();

      // Tactical harness straps & armored shoulder yokes
      ctx.fillStyle = "#2E3F56";
      for (const s of [-1, 1]) {
        pathFill(ctx, "#2E3F56", `M${fCx + s * 165} ${sy + 6} L${fCx + s * 76} ${sy + 14} L${fCx + s * 66} ${sy + 64} L${fCx + s * 168} ${sy + 52} Z`);
        // Silver S.H.I.E.L.D. shoulder tab piping
        ctx.fillStyle = "#CBD5E1";
        rrect(ctx, fCx + s * 116 - 14, sy + 20, 28, 12, 4);
        ctx.fill();
        // Strap heading to belt
        ctx.fillStyle = "#151F2D";
        ctx.fillRect(fCx + s * 74 - 10, sy + 52, 20, hipY - sy - 80);
      }

      // Utility pouches on waist belt
      const by = hipY - 38;
      ctx.fillStyle = "#101722";
      ctx.fillRect(fCx - 175, by, 350, 38);
      ctx.fillStyle = "#2D394A";
      for (const px of [-114, -68, 48, 94]) {
        rrect(ctx, fCx + px, by - 4, 34, 42, 6);
        ctx.fill();
      }
      ctx.fillStyle = "#CBD5E1";
      rrect(ctx, fCx - 24, by - 4, 48, 42, 6);
      ctx.fill();

      // Iconic silver S.H.I.E.L.D. eagle circular badge on left chest!
      const bx = fCx + 52;
      const bcy = sy + 108;
      oval(ctx, "#CBD5E1", bx, bcy, 28, 28);
      oval(ctx, "#1E2B3D", bx, bcy, 23, 23);
      // Stylized eagle wings silhouette
      pathFill(
        ctx,
        "#F1F5F9",
        `M${bx} ${bcy - 14} L${bx + 4} ${bcy - 6} L${bx + 18} ${bcy - 4} L${bx + 10} ${bcy + 2} L${bx + 15} ${bcy + 10} L${bx} ${bcy + 5} L${bx - 15} ${bcy + 10} L${bx - 10} ${bcy + 2} L${bx - 18} ${bcy - 4} L${bx - 4} ${bcy - 6} Z`
      );
      ctx.restore();
      ctx.restore();
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.translate(cx, cy);
      // Cropped sleek dark brunette asymmetrical bob hair
      const hCol = "#261B18";
      const hLit = "#4A362E";
      ctx.fillStyle = hCol;
      ctx.beginPath();
      ctx.moveTo(-headW * 0.54, headH * 0.24);
      ctx.quadraticCurveTo(-headW * 0.59, -headH * 0.44, -headW * 0.08, -headH * 0.57);
      ctx.quadraticCurveTo(headW * 0.58, -headH * 0.54, headW * 0.55, headH * 0.14);
      ctx.lineTo(headW * 0.44, headH * 0.16);
      ctx.quadraticCurveTo(headW * 0.46, -headH * 0.24, headW * 0.16, -headH * 0.34);
      // Side-swept fringe crossing brow
      ctx.quadraticCurveTo(-headW * 0.12, -headH * 0.22, -headW * 0.40, -headH * 0.28);
      ctx.lineTo(-headW * 0.44, headH * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hLit;
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-headW * 0.30, -headH * 0.44);
      ctx.quadraticCurveTo(0, -headH * 0.54, headW * 0.26, -headH * 0.42);
      ctx.stroke();

      // Subtle tactical comms earpiece curving onto cheek
      ctx.strokeStyle = "#485C75";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(headW * 0.46, headH * 0.08);
      ctx.quadraticCurveTo(headW * 0.38, headH * 0.24, headW * 0.24, headH * 0.27);
      ctx.stroke();
      oval(ctx, "#47E6FF", headW * 0.24, headH * 0.27, 4.5, 4.5);
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#261B18";
      rrect(ctx, cx - headW * 0.52, headCy - headH * 0.50, headW * 1.04, headH * 0.78, headW * 0.32);
      ctx.fill();
      ctx.restore();
    },
  },

  // 4. DIABLO (Emerald & Plum High-Collared Alchemist Robe, Vial Bandolier, Pointed Goatee)
  diablo: {
    height: 1.78,
    skinColor: "#D6A17E",
    eyeColor: "#46A85C",
    browColor: "#241918",
    torsoColor: "#2A5936",
    beltColor: "#592A5E",
    buckleColor: "#D8B044",
    sleeveColor: "#2A5936",
    gloveColor: "#592A5E",
    pantsColor: "#1E3F27",
    bootColor: "#3D1D42",
    drawAura(ctx, cx, headCy, state) {
      if (state?.view === "back") return;
      const sy = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      // Iconic flared high plum & emerald alchemist collar behind head!
      pathFill(
        ctx,
        "#592A5E",
        `M${cx - 210} ${sy + 48} L${cx - 255} ${sy - 135} L${cx - 115} ${sy - 46} L${cx + 115} ${sy - 46} L${cx + 255} ${sy - 135} L${cx + 210} ${sy + 48} Z`
      );
      pathFill(
        ctx,
        "#2A5936",
        `M${cx - 188} ${sy + 44} L${cx - 224} ${sy - 104} L${cx - 98} ${sy - 34} L${cx + 98} ${sy - 34} L${cx + 224} ${sy - 104} L${cx + 188} ${sy + 44} Z`
      );
      ctx.strokeStyle = "#D8B044";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 250, sy - 130);
      ctx.lineTo(cx - 115, sy - 46);
      ctx.moveTo(cx + 250, sy - 130);
      ctx.lineTo(cx + 115, sy - 46);
      ctx.stroke();
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#D6A17E", "#B88462", 64);
      traceTorsoPoly(ctx, fCx, sy, hipY);
      const rg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      rg.addColorStop(0.0, "#346D42");
      rg.addColorStop(0.6, "#2A5936");
      rg.addColorStop(1.0, "#1C3B24");
      ctx.fillStyle = rg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      ctx.clip();

      // Dramatic plum center vest tabard with gold trim
      pathFill(ctx, "#592A5E", `M${fCx - 76} ${sy} L${fCx + 76} ${sy} L${fCx + 52} ${hipY + 20} L${fCx - 52} ${hipY + 20} Z`);
      ctx.strokeStyle = "#D8B044";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fCx - 76, sy + 4);
      ctx.lineTo(fCx - 52, hipY + 18);
      ctx.moveTo(fCx + 76, sy + 4);
      ctx.lineTo(fCx + 52, hipY + 18);
      ctx.stroke();

      // Diagonal leather bandolier packed with glowing green alchemist vials!
      ctx.save();
      ctx.translate(fCx, sy + 132);
      ctx.rotate(-0.62);
      ctx.fillStyle = "#3E261B";
      rrect(ctx, -220, -18, 440, 36, 8);
      ctx.fill();
      for (const vx of [-110, -55, 0, 55, 110]) {
        // Glass vial cylinder
        ctx.fillStyle = "#1E3A2A";
        rrect(ctx, vx - 12, -32, 24, 58, 9);
        ctx.fill();
        ctx.fillStyle = "#4CFF7A";
        rrect(ctx, vx - 8, -10, 16, 32, 6);
        ctx.fill();
        oval(ctx, "#DCFFE4", vx - 3, 2, 3, 11);
        // Cork stopper
        ctx.fillStyle = "#B88A52";
        rrect(ctx, vx - 9, -39, 18, 11, 3);
        ctx.fill();
      }
      ctx.restore();

      // Plum waist sash + ornate gold medallion buckle
      const by = hipY - 38;
      ctx.fillStyle = "#481F4D";
      ctx.fillRect(fCx - 180, by, 360, 40);
      oval(ctx, "#D8B044", fCx, by + 18, 24, 24);
      oval(ctx, "#4CFF7A", fCx, by + 18, 10, 10);
      ctx.restore();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      drawGoateeSet(ctx, cx, cy, headW, headH, "#221818", true);
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.translate(cx, cy);
      // Slick dramatic dark widow's-peak alchemist hair
      ctx.fillStyle = "#221818";
      ctx.beginPath();
      ctx.moveTo(-headW * 0.50, -headH * 0.04);
      ctx.quadraticCurveTo(-headW * 0.54, -headH * 0.50, 0, -headH * 0.58);
      ctx.quadraticCurveTo(headW * 0.54, -headH * 0.50, headW * 0.50, -headH * 0.04);
      ctx.lineTo(headW * 0.42, -headH * 0.24);
      ctx.quadraticCurveTo(headW * 0.16, -headH * 0.40, 0, -headH * 0.22);
      ctx.quadraticCurveTo(-headW * 0.16, -headH * 0.40, -headW * 0.42, -headH * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back" || !hasCue(state, "green_vial")) return;
      const shoulderY = cy + headH * 0.44;
      const rh = (!state?.hideRightArm && !state?.rightArm?.hidden)
        ? computeHandFK(cx, shoulderY, 1, state?.rightArm)
        : null;
      if (!rh) return;

      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
      ctx.translate(rh.handX, rh.handY - 12);
      ctx.rotate(-0.18);

      // Radiant toxic-green aura around held vial
      const gg = ctx.createRadialGradient(0, -18, 6, 0, -18, 86);
      gg.addColorStop(0.0, "rgba(216, 255, 224, 0.90)");
      gg.addColorStop(0.45, "rgba(76, 255, 122, 0.55)");
      gg.addColorStop(1.0, "rgba(24, 180, 68, 0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(0, -18, 86, 0, Math.PI * 2);
      ctx.fill();

      // Round-bottom glass alchemist flask
      oval(ctx, "#1B442A", 0, -8, 34, 34);
      oval(ctx, "#4CFF7A", 0, -4, 28, 28);
      // Bubbling lime meniscus
      oval(ctx, "#C8FFD4", -8, -14, 7, 7);
      oval(ctx, "#DCFFE4", 9, -6, 5, 5);
      // Glass neck & cork
      ctx.fillStyle = "#2E6A44";
      rrect(ctx, -11, -56, 22, 26, 5);
      ctx.fill();
      ctx.fillStyle = "#C49558";
      rrect(ctx, -10, -68, 20, 14, 4);
      ctx.fill();
      // Specular highlight arc
      oval(ctx, "rgba(255,255,255,0.65)", -12, -14, 7, 13, 0.35);
      // Plum glove fingers wrapped cleanly around lower flask neck
      oval(ctx, "#592A5E", -10, 6, 17, 11, -0.2);
      oval(ctx, "#592A5E", 10, 6, 15, 10, 0.2);
      ctx.restore();
    },
  },

  // 5. THE THING (Wide Cracked Rocky Orange-Ochre Plates, Blue Trunks w/ Black Belt, Full Rocky Back)
  the_thing: {
    height: 1.94,
    skinColor: "#D97828",
    eyeColor: "#4D9EFF",
    browColor: "#632B0C",
    torsoColor: "#D97828",
    sleeveColor: "#C86A1E",
    gloveColor: "#A64E15",
    pantsColor: "#23599C",
    bootColor: "#A64E15",
    drawAura(ctx, cx, headCy, state) {
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      // Broad rocky deltoid bulk behind shoulder joints so arms never look pinched
      for (const s of [-1, 1]) {
        oval(ctx, "#A64E15", cx + s * (ADULT_TORSO_W * 0.54), shoulderY + 38, 60, 52);
        oval(ctx, "#D97828", cx + s * (ADULT_TORSO_W * 0.53), shoulderY + 34, 52, 44);
      }
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      eraseOuterEars(ctx, cx, cy, headW, headH, 0.50, 0.11, 0.14);
      ctx.save();
      const rg = ctx.createRadialGradient(cx - headW * 0.14, cy - headH * 0.18, headW * 0.06, cx, cy, headW * 0.58);
      rg.addColorStop(0.0, "#F09B44");
      rg.addColorStop(0.62, "#D97828");
      rg.addColorStop(1.0, "#A64E15");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.53, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();

      // Chunky craggy orange-ochre polygonal rock plates (upper brow plates raised clear of eye zone!)
      const facets = [
        [-0.48, -0.44, -0.14, -0.54, 0.06, -0.30, -0.34, -0.29, "#EE9A48"],
        [0.10, -0.52, 0.48, -0.42, 0.34, -0.29, 0.04, -0.30, "#C4631D"],
        [-0.50, 0.16, -0.26, 0.12, -0.18, 0.42, -0.46, 0.38, "#B85918"],
        [0.24, 0.12, 0.50, 0.16, 0.44, 0.40, 0.18, 0.46, "#A64E15"],
        [-0.18, 0.32, 0.20, 0.32, 0.24, 0.54, -0.22, 0.54, "#E28430"],
      ];
      for (const [x1, y1, x2, y2, x3, y3, x4, y4, col] of facets) {
        pathFill(
          ctx,
          col,
          `M${cx + headW * x1} ${cy + headH * y1} L${cx + headW * x2} ${cy + headH * y2} L${cx + headW * x3} ${cy + headH * y3} L${cx + headW * x4} ${cy + headH * y4} Z`
        );
      }

      // Deep cracked rock mortar lines (forehead crack raised cleanly to -0.29 above eyes!)
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.50, cy - headH * 0.29);
      ctx.lineTo(cx + headW * 0.50, cy - headH * 0.29);
      ctx.moveTo(cx - headW * 0.04, cy - headH * 0.54);
      ctx.lineTo(cx + headW * 0.02, cy - headH * 0.29);
      ctx.moveTo(cx - headW * 0.34, cy + headH * 0.26);
      ctx.lineTo(cx - headW * 0.14, cy + headH * 0.50);
      ctx.moveTo(cx + headW * 0.32, cy + headH * 0.24);
      ctx.lineTo(cx + headW * 0.14, cy + headH * 0.50);
      ctx.stroke();
      ctx.restore();
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      // Signature heavy overhanging rocky brow ridge raised WELL above eyes (bottom edge ~ cy - headH * 0.27..-0.31)
      // so open, squinted, and closed blink eyelids are NEVER swallowed or hidden!
      pathFill(
        ctx,
        "#A64E15",
        `M${cx - headW * 0.48} ${cy - headH * 0.31} L${cx - headW * 0.32} ${cy - headH * 0.50} L${cx} ${cy - headH * 0.43} L${cx + headW * 0.32} ${cy - headH * 0.50} L${cx + headW * 0.48} ${cy - headH * 0.31} L${cx + headW * 0.34} ${cy - headH * 0.28} L${cx} ${cy - headH * 0.27} L${cx - headW * 0.34} ${cy - headH * 0.28} Z`
      );
      pathFill(
        ctx,
        "#EE9A48",
        `M${cx - headW * 0.38} ${cy - headH * 0.37} L${cx - headW * 0.22} ${cy - headH * 0.46} L${cx + headW * 0.22} ${cy - headH * 0.46} L${cx + headW * 0.38} ${cy - headH * 0.37} L${cx} ${cy - headH * 0.32} Z`
      );
      // Interior rocky brow crease crack
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.02, cy - headH * 0.45);
      ctx.lineTo(cx + headW * 0.02, cy - headH * 0.29);
      ctx.stroke();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;

      // Ensure closed/blink frames ALWAYS show unmistakable squinted eyelids & brows (never eyeless rock!)
      if (state?.blinkState === 1) {
        const eyeY = cy - headH * 0.04;
        const eyeRx = headW * 0.195;
        const eyeRy = eyeRx * 1.18;
        const spacing = eyeRx * 1.84;
        ctx.save();
        for (const s of [-1, 1]) {
          const ex = cx + s * spacing * 0.5;
          oval(ctx, "#EE9A48", ex, eyeY + 2, eyeRx * 0.88, eyeRy * 0.58);
          ctx.strokeStyle = "#4A2008";
          ctx.lineWidth = 9;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ex - eyeRx * 0.72, eyeY + eyeRy * 0.04);
          ctx.quadraticCurveTo(ex, eyeY + eyeRy * 0.24, ex + eyeRx * 0.72, eyeY + eyeRy * 0.04);
          ctx.stroke();
          // Crisp chunky angry/squinted brow slab above closed lid
          ctx.save();
          ctx.translate(ex, eyeY - eyeRy * 0.62);
          ctx.rotate(s * (state?.expression === "angry" ? 0.20 : -0.05));
          ctx.fillStyle = "#5C2A0E";
          rrect(ctx, -eyeRx * 0.56, -11, eyeRx * 1.12, 22, 8);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Chunky rocky orange-ochre forearm sleeves & oversized cracked stone fists via Hand-FK!
      const shoulderY = cy + headH * 0.44;
      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
      if (!state?.hideLeftArm && !state?.leftArm?.hidden) {
        const lh = computeHandFK(cx, shoulderY, -1, state?.leftArm);
        const lOpen = state?.leftArm?.hand === "open" || state?.leftArm?.hand === "panic";
        drawThingRockyArm(ctx, lh, -1, lOpen);
      }
      if (!state?.hideRightArm && !state?.rightArm?.hidden) {
        const rh = computeHandFK(cx, shoulderY, 1, state?.rightArm);
        const rOpen = state?.rightArm?.hand === "open" || state?.rightArm?.hand === "panic";
        drawThingRockyArm(ctx, rh, 1, rOpen);
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.12);
      const g = ctx.createLinearGradient(fCx - 190, sy, fCx + 190, hipY);
      g.addColorStop(0.0, "#EE9944");
      g.addColorStop(0.55, "#D97828");
      g.addColorStop(1.0, "#A64E15");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.12);
      ctx.clip();

      // Heavy chunky rocky chest & abdominal stone slabs
      const plates = [
        [-174, 14, 162, 94, "#E28332"],
        [10, 14, 162, 94, "#C7691E"],
        [-154, 120, 142, 62, "#D47524"],
        [10, 120, 142, 62, "#B85918"],
        [-142, 194, 130, 56, "#BE601C"],
        [10, 194, 130, 56, "#A64E15"],
      ];
      for (const [ox, oy, pw, ph, col] of plates) {
        ctx.fillStyle = col;
        rrect(ctx, fCx + ox, sy + oy, pw, ph, 16);
        ctx.fill();
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 6.5;
        ctx.stroke();
      }
      // Subtle highlight edges inside top stone plates
      ctx.fillStyle = "rgba(255, 224, 180, 0.25)";
      rrect(ctx, fCx - 154, sy + 24, 96, 18, 6);
      ctx.fill();
      rrect(ctx, fCx + 28, sy + 24, 96, 18, 6);
      ctx.fill();

      // Cobalt blue trunks + crisp black belt + silver buckle
      ctx.fillStyle = "#23599C";
      ctx.fillRect(fCx - 210, hipY - 48, 420, 74);
      ctx.fillStyle = "#161A22";
      ctx.fillRect(fCx - 210, hipY - 54, 420, 26);
      ctx.fillStyle = "#CBD5E1";
      rrect(ctx, fCx - 28, hipY - 58, 56, 34, 6);
      ctx.fill();
      ctx.fillStyle = "#161A22";
      rrect(ctx, fCx - 14, hipY - 48, 28, 14, 3);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW = ADULT_TORSO_W, state = {}) {
      const hipY = shoulderY + ADULT_TORSO_H - 22;
      ctx.save();
      // Full rocky orange back torso slabs for OTS S14!
      traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW * 1.12);
      const bg = ctx.createLinearGradient(cx - 190, shoulderY, cx + 190, hipY);
      bg.addColorStop(0.0, "#E48532");
      bg.addColorStop(0.6, "#C86A1E");
      bg.addColorStop(1.0, "#9A4712");
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.save();
      traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW * 1.12);
      ctx.clip();
      const backPlates = [
        [-174, 16, 160, 108, "#D97828"],
        [14, 16, 160, 108, "#BE601C"],
        [-162, 138, 148, 102, "#C4631D"],
        [14, 138, 148, 102, "#A64E15"],
      ];
      for (const [ox, oy, pw, ph, col] of backPlates) {
        ctx.fillStyle = col;
        rrect(ctx, cx + ox, shoulderY + oy, pw, ph, 16);
        ctx.fill();
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 6.5;
        ctx.stroke();
      }
      // Cobalt blue trunks + black belt from behind
      ctx.fillStyle = "#23599C";
      ctx.fillRect(cx - 210, hipY - 48, 420, 74);
      ctx.fillStyle = "#161A22";
      ctx.fillRect(cx - 210, hipY - 54, 420, 26);
      ctx.restore();

      // Chunky rocky sleeves & fists in back view (consistent silhouette with front!)
      if (!state?.hideLeftArm && !state?.leftArm?.hidden && state?.leftArm) {
        const lh = computeHandFK(cx, shoulderY, -1, state.leftArm, true);
        drawThingRockyArm(ctx, lh, -1, state.leftArm.hand === "open" || state.leftArm.hand === "panic");
      }
      if (!state?.hideRightArm && !state?.rightArm?.hidden && state?.rightArm) {
        const rh = computeHandFK(cx, shoulderY, 1, state.rightArm, true);
        drawThingRockyArm(ctx, rh, 1, state.rightArm.hand === "open" || state.rightArm.hand === "panic");
      }

      // Craggy rocky back of skull (covers human ears!)
      eraseOuterEars(ctx, cx, headCy, headW, headH, 0.50, 0.11, 0.14);
      oval(ctx, "#C86A1E", cx, headCy, headW * 0.54, headH * 0.52);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, headCy, headW * 0.54, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.50, headCy - headH * 0.10);
      ctx.lineTo(cx + headW * 0.50, headCy - headH * 0.04);
      ctx.moveTo(cx - headW * 0.06, headCy - headH * 0.52);
      ctx.lineTo(cx + headW * 0.04, headCy + headH * 0.52);
      ctx.moveTo(cx - headW * 0.42, headCy + headH * 0.24);
      ctx.lineTo(cx + headW * 0.44, headCy + headH * 0.18);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    },
  },

  // 6. THE HOOD (Crimson Mystic Hooded Cloak #A61C24, Charcoal Jacket, Stubble, Twin Silver Pistols)
  the_hood: {
    height: 1.76,
    skinColor: "#D8A180",
    eyeColor: "#4A2E20",
    browColor: "#241914",
    hood: { color: "#A61C24", innerShadow: "#320A0E" },
    cape: {
      color: "#A61C24",
      backColor: "#631016",
      frontDrapes: true,
      clasps: false,
    },
    torsoColor: "#2D3138",
    beltColor: "#1D1F24",
    buckleColor: "#8A94A0",
    sleeveColor: "#2D3138",
    gloveColor: "#D8A180",
    pantsColor: "#242A36",
    bootColor: "#16181C",
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      const jg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      jg.addColorStop(0.0, "#3A404A");
      jg.addColorStop(0.65, "#2D3138");
      jg.addColorStop(1.0, "#1E2228");
      ctx.fillStyle = jg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      ctx.clip();
      // White-gray street tee inside open charcoal zip jacket
      pathFill(ctx, "#525864", `M${fCx - 48} ${sy} L${fCx + 48} ${sy} L${fCx + 38} ${hipY + 18} L${fCx - 38} ${hipY + 18} Z`);
      // Jacket collar zippers & chest pockets
      ctx.strokeStyle = "#8C96A3";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fCx - 48, sy + 6);
      ctx.lineTo(fCx - 38, hipY - 34);
      ctx.moveTo(fCx + 48, sy + 6);
      ctx.lineTo(fCx + 38, hipY - 34);
      ctx.stroke();
      ctx.fillStyle = "#22262C";
      rrect(ctx, fCx - 114, sy + 114, 52, 16, 4);
      ctx.fill();
      rrect(ctx, fCx + 62, sy + 114, 52, 16, 4);
      ctx.fill();
      // Crimson cloak mantle clasp band
      pathFill(ctx, "#A61C24", `M${fCx - 180} ${sy - 10} L${fCx + 180} ${sy - 10} L${fCx + 190} ${sy + 48} L${fCx + 80} ${sy + 32} L${fCx} ${sy + 48} L${fCx - 80} ${sy + 32} L${fCx - 190} ${sy + 48} Z`);
      ctx.fillStyle = "#D4A63E";
      oval(ctx, "#D4A63E", fCx, sy + 36, 15, 15);
      ctx.restore();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      ctx.save();
      // Street stubble tone around lower cheeks/jawline + tiny whisker dots
      oval(ctx, "rgba(44, 30, 22, 0.24)", cx, cy + headH * 0.30, headW * 0.36, headH * 0.17);
      ctx.fillStyle = "rgba(38, 24, 18, 0.42)";
      for (const [ox, oy] of [
        [-0.24, 0.28], [-0.16, 0.35], [-0.08, 0.40], [0.0, 0.42],
        [0.08, 0.40], [0.16, 0.35], [0.24, 0.28], [-0.18, 0.24], [0.18, 0.24],
      ]) {
        oval(ctx, ctx.fillStyle, cx + headW * ox, cy + headH * oy, 3.2, 3.2);
      }
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;

      // Guarantee crisp closed eyelids & raised worried brows on blink frames (never a blank tan oval!)
      if (state?.blinkState === 1) {
        const eyeY = cy - headH * 0.04;
        const eyeRx = headW * 0.195;
        const eyeRy = eyeRx * 1.18;
        const spacing = eyeRx * 1.84;
        ctx.save();
        for (const s of [-1, 1]) {
          const ex = cx + s * spacing * 0.5;
          // Clean skin patches over default faint lid crease & brow band so zero double-brow artifact appears
          oval(ctx, "#D8A180", ex, eyeY + eyeRy * 0.08, eyeRx * 0.90, eyeRy * 0.54);
          rrect(ctx, ex - eyeRx * 0.62, eyeY - eyeRy * 1.50, eyeRx * 1.24, eyeRy * 0.74, 18);
          ctx.fillStyle = "#D8A180";
          ctx.fill();

          // Soft lid warmth highlight above bold closed-eyelid crease
          oval(ctx, "rgba(255, 226, 200, 0.28)", ex, eyeY - eyeRy * 0.02, eyeRx * 0.54, eyeRy * 0.16);

          // Crisp bold curved closed-eyelid crease (#2B1810, lineWidth=9)
          ctx.strokeStyle = "#2B1810";
          ctx.lineWidth = 9;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ex - eyeRx * 0.72, eyeY + eyeRy * 0.04);
          ctx.quadraticCurveTo(ex, eyeY + eyeRy * 0.28, ex + eyeRx * 0.72, eyeY + eyeRy * 0.04);
          ctx.stroke();

          // Bold raised worried eyebrow angled inward-up above closed lid
          ctx.save();
          ctx.translate(ex, eyeY - eyeRy * 1.04);
          ctx.rotate(s * 0.28);
          ctx.fillStyle = "#241914";
          ctx.beginPath();
          ctx.moveTo(-eyeRx * 0.54, 4);
          ctx.quadraticCurveTo(0, -18, eyeRx * 0.54, 4);
          ctx.quadraticCurveTo(0, -2, -eyeRx * 0.54, 15);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Never draw pistols when explicitly suppressed or during face_cover poses!
      if (state?.cue === "no_gun" || hasCue(state, "no_gun") || state?.arms === "face_cover") return;
      const isFaceCoverPose =
        Math.abs(finite(state?.leftArm?.elbow, 0)) > 1.4 &&
        Math.abs(finite(state?.rightArm?.elbow, 0)) > 1.4;
      if (isFaceCoverPose) return;

      const lHandPose = state?.leftArm?.hand;
      const rHandPose = state?.rightArm?.hand;
      const forceBoth = hasCue(state, "pistol") || hasCue(state, "gun") || hasCue(state, "hip");
      const showL = forceBoth || lHandPose === "hip";
      const showR = forceBoth || rHandPose === "hip";
      if (!showL && !showR) return;

      const shoulderY = cy + headH * 0.44;
      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
      if (showL && !state?.hideLeftArm && !state?.leftArm?.hidden) {
        const lh = computeHandFK(cx, shoulderY, -1, state?.leftArm);
        drawSilverPistol(ctx, lh, -1);
      }
      if (showR && !state?.hideRightArm && !state?.rightArm?.hidden) {
        const rh = computeHandFK(cx, shoulderY, 1, state?.rightArm);
        drawSilverPistol(ctx, rh, 1);
      }
      ctx.restore();
    },
  },

  // 7. THE WRECKER (Tall Green Full-Face Mask #27823B w/ Yellow Eye Cutouts, Purple/Green Armor Vest)
  wrecker: {
    height: 1.92,
    skinColor: "#27823B",
    eyeColor: "#F7D93C",
    browColor: "#144A20",
    torsoColor: "#662C85",
    beltColor: "#27823B",
    buckleColor: "#D8B044",
    sleeveColor: "#662C85",
    gloveColor: "#27823B",
    pantsColor: "#662C85",
    bootColor: "#27823B",
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.06);
      const pg = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
      pg.addColorStop(0.0, "#7C38A1");
      pg.addColorStop(0.6, "#662C85");
      pg.addColorStop(1.0, "#461C5E");
      ctx.fillStyle = pg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.06);
      ctx.clip();

      // Chunky green armored chest harness vest over purple bodysuit
      pathFill(
        ctx,
        "#27823B",
        `M${fCx - 175} ${sy + 10} L${fCx - 80} ${sy + 10} L${fCx - 74} ${sy + 124} L${fCx - 102} ${hipY - 34} L${fCx + 102} ${hipY - 34} L${fCx + 74} ${sy + 124} L${fCx + 80} ${sy + 10} L${fCx + 175} ${sy + 10} L${fCx + 175} ${sy + 86} L${fCx + 122} ${sy + 96} L${fCx + 122} ${hipY - 34} L${fCx - 122} ${hipY - 34} L${fCx - 122} ${sy + 96} L${fCx - 175} ${sy + 86} Z`
      );
      // Darker green rib armor stripes
      ctx.fillStyle = "#195826";
      for (const ry of [136, 178, 220]) {
        rrect(ctx, fCx - 76, sy + ry, 152, 20, 6);
        ctx.fill();
      }
      // Broad green shoulder armor pads
      for (const s of [-1, 1]) {
        oval(ctx, "#32A04A", fCx + s * 138, sy + 24, 52, 34);
      }
      // Green waist belt & rectangular buckle
      const by = hipY - 38;
      ctx.fillStyle = "#1D662D";
      ctx.fillRect(fCx - 185, by, 370, 38);
      ctx.fillStyle = "#D8B044";
      rrect(ctx, fCx - 28, by - 4, 56, 46, 7);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;
      const expr = state?.expression || "neutral";

      // Tall sculpted full-face green Wrecker mask (covers ears & chin cleanly!)
      ctx.save();
      const mw = headW * 0.51;
      const mh = headH * 0.55;
      const mg = ctx.createLinearGradient(cx - mw, cy - mh, cx + mw, cy + mh);
      mg.addColorStop(0.0, "#3AA350");
      mg.addColorStop(0.55, "#27823B");
      mg.addColorStop(1.0, "#175224");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(cx, cy - headH * 0.04, mw, mh, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lighter mask brow ridge & dark center vertical seam
      ctx.strokeStyle = "#154A20";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - headH * 0.56);
      ctx.lineTo(cx, cy - headH * 0.16);
      ctx.stroke();

      // Expressive yellow eye cutouts inside green mask!
      const eyeY = cy - headH * 0.05;
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + s * headW * 0.19, eyeY);
        const tilt = expr === "scared" || expr === "shock" || expr === "shocked" ? s * 0.10 : expr === "angry" ? s * -0.22 : s * -0.10;
        const openH = expr === "scared" || expr === "shock" || expr === "shocked" ? 42 : 28;
        ctx.rotate(tilt);
        ctx.fillStyle = "#102E16";
        rrect(ctx, -48, -openH * 0.5 - 5, 96, openH + 10, 12);
        ctx.fill();
        ctx.fillStyle = "#F7D93C";
        rrect(ctx, -42, -openH * 0.5, 84, openH, 10);
        ctx.fill();
        // Tiny pupil dot inside yellow cutout for hilarious panic/dread acting!
        oval(ctx, "#2C2414", finite(state?.gazeX, 0) * 14, finite(state?.gazeY, 0) * 6, 8, 8);
        ctx.restore();
      }

      // Open mask mouth slit showing expressive teeth/frown
      const my = cy + headH * 0.24;
      ctx.fillStyle = "#2A1214";
      if (expr === "shock" || expr === "shocked" || expr === "scared") {
        oval(ctx, "#2A1214", cx, my, 46, 32);
        oval(ctx, "#F8FAFC", cx, my - 16, 30, 8);
      } else {
        rrect(ctx, cx - 50, my - 12, 100, 26, 10);
        ctx.fill();
        ctx.fillStyle = "#F2EFE8";
        rrect(ctx, cx - 38, my - 8, 76, 9, 3);
        ctx.fill();
      }
      ctx.restore();

      // Hand-FK props: surrender wrists-out, enchanted steel crowbar, OR surrender clipboard!
      const shoulderY = cy + headH * 0.44;
      if (hasCue(state, "surrender_wrists")) {
        const sf = finite(state?.sparkFrame, 0);
        const trembleX = sf ? ((sf % 2 === 0 ? 1 : -1) * 3) : 0;
        const wx = cx + trembleX;
        const wy = shoulderY + 145;

        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);

        // Subtle cool steel-cyan anticipation halo behind pressed wrists so silhouette pops in 0.2s
        const hg = ctx.createRadialGradient(wx, wy, 10, wx, wy, 118);
        hg.addColorStop(0.0, "rgba(220, 248, 255, 0.72)");
        hg.addColorStop(0.42, "rgba(130, 196, 255, 0.34)");
        hg.addColorStop(1.0, "rgba(80, 130, 210, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(wx, wy, 118, 0, Math.PI * 2);
        ctx.fill();

        // Foreshortened chunky purple sleeves thrust forward from both sides toward center chest
        for (const s of [-1, 1]) {
          ctx.strokeStyle = "#461C5E";
          ctx.lineWidth = 66;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx + s * 150, wy + 34);
          ctx.lineTo(wx + s * 58, wy + 12);
          ctx.stroke();

          ctx.strokeStyle = "#7C38A1";
          ctx.lineWidth = 50;
          ctx.beginPath();
          ctx.moveTo(cx + s * 148, wy + 28);
          ctx.lineTo(wx + s * 56, wy + 8);
          ctx.stroke();

          // Subtle top sleeve specular highlight
          ctx.strokeStyle = "rgba(228, 190, 255, 0.32)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(cx + s * 136, wy + 10);
          ctx.lineTo(wx + s * 62, wy - 8);
          ctx.stroke();
        }

        // Twin chunky emerald-green gloved wrists & curled fists pressed tightly together
        for (const s of [-1, 1]) {
          const gx = wx + s * 33;
          // Flared wrist cuff collar facing forward
          oval(ctx, "#144A20", gx + s * 18, wy + 8, 34, 42, s * -0.14);
          const cg = ctx.createLinearGradient(gx - 30, wy - 36, gx + 30, wy + 40);
          cg.addColorStop(0.0, "#3FB85A");
          cg.addColorStop(0.58, "#27823B");
          cg.addColorStop(1.0, "#175224");
          oval(ctx, cg, gx, wy + 2, 33, 39, s * -0.10);

          // Chunky rounded fist knuckles tucked cleanly beside inner wrist seam
          for (const ky of [-18, -3, 12, 26]) {
            oval(ctx, "#32A04A", wx + s * 22, wy + ky, 15, 9.5);
          }
          // Bright trembling highlight along upper edge of each green gauntlet
          oval(ctx, "rgba(205, 255, 214, 0.50)", gx + s * 8, wy - 20, 18, 8, s * 0.18);
        }

        // Crisp dark inner crease emphasizing both wrists pressed tightly side-by-side
        ctx.strokeStyle = "#0F3818";
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy - 34);
        ctx.lineTo(wx, wy + 38);
        ctx.stroke();

        // Gleaming chrome-steel handcuff-ready shimmer loops resting cleanly across pressed wrists
        for (const s of [-1, 1]) {
          const rx = wx + s * 34;
          ctx.save();
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.arc(rx, wy - 4, 34, Math.PI * 1.12, Math.PI * 1.92);
          ctx.stroke();

          const sg = ctx.createLinearGradient(rx - 36, wy - 42, rx + 36, wy + 8);
          sg.addColorStop(0.0, "#FFFFFF");
          sg.addColorStop(0.45, "#CBD5E1");
          sg.addColorStop(1.0, "#64748B");
          ctx.strokeStyle = sg;
          ctx.lineWidth = 8.5;
          ctx.beginPath();
          ctx.arc(rx, wy - 4, 34, Math.PI * 1.14, Math.PI * 1.90);
          ctx.stroke();

          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(rx, wy - 4, 35, Math.PI * 1.24, Math.PI * 1.62);
          ctx.stroke();
          ctx.restore();
        }
        // Linking gleaming steel cuff chain bead right over pressed center seam
        oval(ctx, "#475569", wx, wy - 36, 15, 11);
        oval(ctx, "#E2E8F0", wx, wy - 37, 10, 7);
        oval(ctx, "#FFFFFF", wx - 3, wy - 39, 4, 3);

        // Two crisp 4-point steel glint sparkle stars
        for (const [sx, sy, sr] of [[wx - 56, wy - 38, 17], [wx + 60, wy - 34, 14]]) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? sr : sr * 0.28;
            const a = (i * Math.PI) / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Crisp double-curved trembling motion highlight arcs flanking wrists
        ctx.strokeStyle = "rgba(235, 250, 255, 0.90)";
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(wx + s * 78, wy, 24, s < 0 ? Math.PI * 0.68 : -Math.PI * 0.32, s < 0 ? Math.PI * 1.32 : Math.PI * 0.32);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wx + s * 96, wy, 32, s < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, s < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
          ctx.stroke();
        }

        ctx.restore();
      }

      const rh = (!state?.hideRightArm && !state?.rightArm?.hidden)
        ? computeHandFK(cx, shoulderY, 1, state?.rightArm)
        : null;
      if (!rh) return;

      if (hasCue(state, "crowbar")) {
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        ctx.translate(rh.handX, rh.handY);
        ctx.rotate(rh.totalAngle * 0.4 - 0.55);

        // Subtle enchanted steel energy glow
        const cg = ctx.createRadialGradient(0, -135, 10, 0, -135, 96);
        cg.addColorStop(0.0, "rgba(180, 232, 255, 0.55)");
        cg.addColorStop(1.0, "rgba(80, 150, 255, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, -135, 96, 0, Math.PI * 2);
        ctx.fill();

        // Heavy hexagonal steel shaft + iconic curved pry hook at top
        ctx.strokeStyle = "#525D6A";
        ctx.lineWidth = 24;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(0, 72);
        ctx.lineTo(0, -132);
        ctx.arc(36, -132, 36, Math.PI, Math.PI * 1.92);
        ctx.stroke();

        ctx.strokeStyle = "#CFD8E3";
        ctx.lineWidth = 14;
        ctx.stroke();

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-4, 62);
        ctx.lineTo(-4, -130);
        ctx.stroke();

        // Curved flat claw notch highlight
        pathFill(ctx, "#8A96A3", `M58 -150 L82 -118 L70 -114 L56 -136 Z`);
        // Green glove fist wrapped cleanly around shaft
        oval(ctx, "#27823B", 0, 2, 22, 16);
        ctx.restore();
      } else if (hasCue(state, "clipboard")) {
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        ctx.translate(rh.handX, rh.handY - 40);
        ctx.rotate(0.08);
        // Brown backing board + metal spring clip
        ctx.fillStyle = "#6E4C2E";
        rrect(ctx, -64, -84, 128, 168, 10);
        ctx.fill();
        ctx.fillStyle = "#F7F9FC";
        rrect(ctx, -54, -70, 108, 142, 4);
        ctx.fill();
        ctx.fillStyle = "#9BA7B4";
        rrect(ctx, -26, -90, 52, 22, 6);
        ctx.fill();
        // Bold surrender lettering!
        ctx.fillStyle = "#B81D24";
        ctx.font = '900 18px "Poppins", Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("PLEASE", 0, -34);
        ctx.fillText("LOCK", 0, -10);
        ctx.fillText("ME UP", 0, 14);
        // Signature check line
        ctx.fillStyle = "#475569";
        ctx.fillRect(-38, 36, 76, 4);
        ctx.fillRect(-38, 52, 54, 4);
        // Green glove hand gripping side rim
        oval(ctx, "#27823B", 46, 26, 18, 14);
        ctx.restore();
      }
    },
  },

  // 8. CYNTHIA VON DOOM (Spectral Pale-Emerald Hooded Cloak #234C38, Gold Hoops, Ethereal Glow)
  cynthia_doom: {
    height: 1.68,
    skinColor: "#C8E2D6",
    eyeColor: "#52FFAA",
    browColor: "#1B3B2B",
    hood: { color: "#234C38", innerShadow: "#0C1E15" },
    cape: {
      color: "#234C38",
      backColor: "#132E21",
      frontDrapes: true,
      clasps: false,
    },
    torsoColor: "#2C5E46",
    skirtColor: "#1E4231",
    skirtTrim: "#64C896",
    sleeveColor: "#2C5E46",
    gloveColor: "#C8E2D6",
    pantsColor: "#163024",
    bootColor: "#12241C",
    drawAura(ctx, cx, headCy, state) {
      if (state?.view === "back") return;
      const sy = headCy + ADULT_HEAD_H * 0.44;
      const isGlow = hasCue(state, "spectral_glow");
      ctx.save();
      const r = isGlow ? 330 : 280;
      const g = ctx.createRadialGradient(cx, sy + 20, 20, cx, sy + 20, r);
      if (isGlow) {
        g.addColorStop(0.0, "rgba(182, 255, 218, 0.62)");
        g.addColorStop(0.45, "rgba(72, 232, 152, 0.34)");
        g.addColorStop(0.78, "rgba(35, 130, 88, 0.14)");
        g.addColorStop(1.0, "rgba(20, 76, 52, 0)");
      } else {
        g.addColorStop(0.0, "rgba(116, 238, 178, 0.30)");
        g.addColorStop(0.65, "rgba(42, 132, 88, 0.12)");
        g.addColorStop(1.0, "rgba(18, 60, 40, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, sy + 20, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
      const g = ctx.createLinearGradient(fCx - 150, sy, fCx + 150, hipY);
      g.addColorStop(0.0, "#3A785A");
      g.addColorStop(0.6, "#2C5E46");
      g.addColorStop(1.0, "#193A2B");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
      ctx.clip();
      // Pale-emerald draped inner shawl & mystic Romani gold pendant
      pathFill(ctx, "#3F7C5D", `M${fCx - 165} ${sy + 4} L${fCx + 165} ${sy + 4} L${fCx} ${sy + 132} Z`);
      ctx.strokeStyle = "#88E2B4";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fCx - 140, sy + 22);
      ctx.lineTo(fCx, sy + 128);
      ctx.lineTo(fCx + 140, sy + 22);
      ctx.stroke();

      // Gold chain & Romani coin medallion
      ctx.strokeStyle = "#E8B93A";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fCx - 42, sy + 10);
      ctx.quadraticCurveTo(fCx, sy + 96, fCx + 42, sy + 10);
      ctx.stroke();
      oval(ctx, "#E8B93A", fCx, sy + 72, 18, 18);
      oval(ctx, "#52FFAA", fCx, sy + 72, 8, 8);
      ctx.restore();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      ctx.save();
      // Iconic Romani gold hoop earrings visible neatly inside hood shadow beside cheeks!
      for (const s of [-1, 1]) {
        const ex = cx + s * headW * 0.43;
        const ey = cy + headH * 0.16;
        ctx.strokeStyle = "#E8B93A";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(ex, ey, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#FFF0A8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex, ey, 26, Math.PI * 1.1, Math.PI * 1.7);
        ctx.stroke();
      }
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back" || !hasCue(state, "spectral_glow")) return;
      // Soft ethereal spectral-green shimmer overlay + drifting pale wisps inside silhouette
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(96, 255, 174, 0.24)";
      ctx.fillRect(0, 0, TEX_W, TEX_H);
      ctx.restore();

      ctx.save();
      const sy = cy + headH * 0.44;
      for (const [ox, oy, r] of [[-190, -80, 7], [202, -40, 8], [-220, 130, 6], [216, 150, 7], [0, -210, 6]]) {
        oval(ctx, "rgba(182, 255, 218, 0.88)", cx + ox, sy + oy, r, r);
      }
      ctx.restore();
    },
  },

  // 9. FAKE REED (Classic Blue FF Suit #2B6CB0, Black Collar/Belt, White Circle "4", Silver Temples)
  fake_reed: {
    height: 1.80,
    skinColor: "#DCA682",
    eyeColor: "#4A3222",
    browColor: "#33231C",
    torsoColor: "#2B6CB0",
    beltColor: "#14181F",
    buckleColor: "#9BA7B4",
    sleeveColor: "#2B6CB0",
    gloveColor: "#14181F",
    pantsColor: "#235A96",
    bootColor: "#14181F",
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#DCA682", "#BE8966", 68);
      traceTorsoPoly(ctx, fCx, sy, hipY);
      const sg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      sg.addColorStop(0.0, "#387EC6");
      sg.addColorStop(0.58, "#2B6CB0");
      sg.addColorStop(1.0, "#1D4B7D");
      ctx.fillStyle = sg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      ctx.clip();
      // Classic black mock-turtleneck collar & shoulder yoke trim
      ctx.fillStyle = "#14181F";
      rrect(ctx, fCx - 76, sy - 16, 152, 36, 14);
      ctx.fill();
      ctx.fillRect(fCx - 180, sy + 14, 360, 14);

      // Subtle upper chest highlight
      oval(ctx, "rgba(220, 240, 255, 0.14)", fCx - 66, sy + 88, 56, 32, -0.18);
      oval(ctx, "rgba(220, 240, 255, 0.10)", fCx + 66, sy + 88, 56, 32, 0.18);

      // Classic black belt + brushed steel buckle
      const by = hipY - 38;
      ctx.fillStyle = "#14181F";
      ctx.fillRect(fCx - 185, by, 370, 36);
      ctx.fillStyle = "#9BA7B4";
      rrect(ctx, fCx - 28, by - 4, 56, 44, 7);
      ctx.fill();
      ctx.fillStyle = "#14181F";
      rrect(ctx, fCx - 14, by + 8, 28, 20, 3);
      ctx.fill();
      ctx.restore();

      // White circle "4" chest badge
      drawFFCircleEmblem(ctx, fCx, sy + 124, 45, {
        bg: "#F8FBFF",
        ring: "#14181F",
        text: "4",
        textColor: "#1B4472",
        fontPx: 62,
      });
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      drawGoateeSet(ctx, cx, cy, headW, headH, "#33231C", false);
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, {
        baseCol: "#3B281E",
        highlightCol: "#5E4232",
        templeCol: "#C8D0DC",
      });
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;
      // Unmistakable bright glowing demonic yellow eyes (#FFE438) with crimson outer aura rings cleanly over pupils!
      if (!hasCue(state, "mephisto_eyes") && !hasCue(state, "yellow_eyes")) return;
      ctx.save();
      const eyeY = cy - headH * 0.04;
      const eyeRx = headW * 0.195;
      const eyeRy = eyeRx * 1.18;
      const spacing = eyeRx * 1.84;
      const maxGazeX = eyeRx * 0.32;
      const maxGazeY = eyeRy * 0.22;
      const gazeX = finite(state?.gazeX, 0);
      const gazeY = finite(state?.gazeY, 0);

      for (const s of [-1, 1]) {
        const ex = cx + s * spacing * 0.5 + gazeX * maxGazeX;
        const ey = eyeY + eyeRy * 0.06 + gazeY * maxGazeY;

        // Wide blazing crimson outer hellfire aura bloom
        const outer = ctx.createRadialGradient(ex, ey, 14, ex, ey, 68);
        outer.addColorStop(0.0, "rgba(255, 228, 56, 0.95)");
        outer.addColorStop(0.45, "rgba(224, 24, 30, 0.85)");
        outer.addColorStop(0.80, "rgba(184, 16, 22, 0.42)");
        outer.addColorStop(1.0, "rgba(120, 8, 12, 0)");
        ctx.fillStyle = outer;
        ctx.beginPath();
        ctx.arc(ex, ey, 68, 0, Math.PI * 2);
        ctx.fill();

        // Crisp crimson outer aura ring framing each demonic yellow pupil
        ctx.strokeStyle = "#E01A22";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(ex, ey, 34, 0, Math.PI * 2);
        ctx.stroke();

        // Bright demonic yellow (#FFE438) glowing eye core + white-gold pinpoint glint
        oval(ctx, "#FFE438", ex, ey, 28, 28);
        oval(ctx, "#FFFDE0", ex, ey, 12, 12);
      }
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      drawSweptSilverTempleHair(ctx, cx, headCy, headW, headH, {
        baseCol: "#3B281E",
        highlightCol: "#5E4232",
        templeCol: "#C8D0DC",
        back: true,
      });
    },
  },

  // 10. MEPHISTO (Towering Crimson Demon #B81D24, Jagged Black Hair, Yellow Eyes, Tattered Cape, Claws)
  mephisto: {
    height: 2.04,
    emissiveLift: 0.16,
    skinColor: "#B81D24",
    eyeColor: "#FFE44D",
    browColor: "#18141A",
    cape: {
      color: "#8C1018",
      backColor: "#52080E",
      frontDrapes: true,
      clasps: false,
    },
    torsoColor: "#B81D24",
    beltColor: "#1E1418",
    buckleColor: "#52080E",
    sleeveColor: "#B81D24",
    gloveColor: "#18141A",
    pantsColor: "#1A1216",
    bootColor: "#120C10",
    drawAura(ctx, cx, headCy, state) {
      if (state?.view === "back") return;
      const sy = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      // Blistering hellfire rim aura behind towering demon (strictly <= 335px!)
      const hg = ctx.createRadialGradient(cx, sy + 40, 26, cx, sy + 40, 330);
      hg.addColorStop(0.0, "rgba(255, 118, 28, 0.48)");
      hg.addColorStop(0.45, "rgba(184, 29, 36, 0.28)");
      hg.addColorStop(1.0, "rgba(82, 8, 14, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, sy + 40, 330, 0, Math.PI * 2);
      ctx.fill();

      // Dramatic jagged tattered blood-red cape wings flaring behind shoulders
      pathFill(
        ctx,
        "#6B0C12",
        `M${cx - 210} ${sy - 20} L${cx - 335} ${sy + 140} L${cx - 265} ${sy + 210} L${cx - 315} ${sy + 340} L${cx - 220} ${sy + 430} L${cx + 220} ${sy + 430} L${cx + 315} ${sy + 340} L${cx + 265} ${sy + 210} L${cx + 335} ${sy + 140} L${cx + 210} ${sy - 20} Z`
      );
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#B81D24", "#7E1016", 78);
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.04);
      const cg = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
      cg.addColorStop(0.0, "#D6333A");
      cg.addColorStop(0.55, "#B81D24");
      cg.addColorStop(1.0, "#7A1015");
      ctx.fillStyle = cg;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.04);
      ctx.clip();
      // Sculpted demon pectoral & rib shadows
      oval(ctx, "#8A1218", fCx - 68, sy + 72, 62, 42);
      oval(ctx, "#8A1218", fCx + 68, sy + 72, 62, 42);
      oval(ctx, "#DE3A42", fCx - 72, sy + 64, 48, 28);
      oval(ctx, "#DE3A42", fCx + 64, sy + 64, 48, 28);
      ctx.strokeStyle = "#6E0E14";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(fCx, sy + 42);
      ctx.lineTo(fCx, hipY - 40);
      ctx.stroke();
      for (const ay of [154, 198, 238]) {
        ctx.beginPath();
        ctx.moveTo(fCx - 58, sy + ay);
        ctx.quadraticCurveTo(fCx, sy + ay + 12, fCx + 58, sy + ay);
        ctx.stroke();
      }
      // Torn high blood-red Mephisto collar lapels over shoulders
      pathFill(ctx, "#8C1018", `M${fCx - 180} ${sy - 14} L${fCx - 92} ${sy + 54} L${fCx - 148} ${sy + 108} L${fCx - 186} ${sy + 48} Z`);
      pathFill(ctx, "#8C1018", `M${fCx + 180} ${sy - 14} L${fCx + 92} ${sy + 54} L${fCx + 148} ${sy + 108} L${fCx + 186} ${sy + 48} Z`);
      // Dark obsidian loin-belt & jagged red center sash
      const by = hipY - 38;
      ctx.fillStyle = "#18141A";
      ctx.fillRect(fCx - 185, by, 370, 38);
      pathFill(ctx, "#52080E", `M${fCx - 42} ${by + 6} L${fCx + 42} ${by + 6} L${fCx + 28} ${by + 74} L${fCx} ${by + 58} L${fCx - 28} ${by + 78} Z`);
      ctx.restore();
      ctx.restore();
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.translate(cx, cy);
      // Wild jagged black demonic swept hair flaring high like horns/flames!
      ctx.fillStyle = "#18141A";
      ctx.beginPath();
      ctx.moveTo(-headW * 0.50, headH * 0.06);
      ctx.lineTo(-headW * 0.62, -headH * 0.24);
      ctx.lineTo(-headW * 0.48, -headH * 0.34);
      ctx.lineTo(-headW * 0.58, -headH * 0.68);
      ctx.lineTo(-headW * 0.28, -headH * 0.50);
      ctx.lineTo(-headW * 0.16, -headH * 0.78);
      ctx.lineTo(0, -headH * 0.54);
      ctx.lineTo(headW * 0.18, -headH * 0.80);
      ctx.lineTo(headW * 0.30, -headH * 0.48);
      ctx.lineTo(headW * 0.60, -headH * 0.66);
      ctx.lineTo(headW * 0.48, -headH * 0.32);
      ctx.lineTo(headW * 0.62, -headH * 0.22);
      ctx.lineTo(headW * 0.50, headH * 0.06);
      ctx.lineTo(headW * 0.42, -headH * 0.26);
      ctx.quadraticCurveTo(headW * 0.16, -headH * 0.36, 0, -headH * 0.22);
      ctx.quadraticCurveTo(-headW * 0.16, -headH * 0.36, -headW * 0.42, -headH * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back") return;
      const expr = state?.expression || "smug";

      // Glowing yellow demonic eyes overriding standard sclera!
      ctx.save();
      const eyeY = cy - headH * 0.04;
      const eyeRx = headW * 0.195;
      const spacing = eyeRx * 1.84;
      for (const s of [-1, 1]) {
        const ex = cx + s * spacing * 0.5;
        // Dark crimson recessed socket
        oval(ctx, "#52080E", ex, eyeY, eyeRx * 0.98, eyeRx * 1.12);
        const eg = ctx.createRadialGradient(ex, eyeY, 4, ex, eyeY, 68);
        eg.addColorStop(0.0, "#FFFDE0");
        eg.addColorStop(0.45, "#FFE44D");
        eg.addColorStop(1.0, "rgba(255, 80, 12, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, eyeY, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(ex, eyeY);
        ctx.rotate(s * (expr === "smug" ? -0.14 : -0.22));
        pathFill(ctx, "#FFE44D", "M-48 -6 L0 -26 L48 -6 L0 26 Z");
        oval(ctx, "#FFFDE0", 0, -2, 16, 12);
        ctx.restore();
      }
      // Sharp jagged grin fangs
      if (expr === "smug" || expr === "happy" || expr === "angry") {
        const my = cy + headH * 0.26;
        ctx.fillStyle = "#2E060A";
        ctx.beginPath();
        ctx.moveTo(cx - 72, my - 6);
        ctx.quadraticCurveTo(cx, my + 24, cx + 72, my - 6);
        ctx.quadraticCurveTo(cx, my + 48, cx - 72, my - 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#FFF5D6";
        for (const fx of [-42, 42]) {
          pathFill(ctx, "#FFF5D6", `M${cx + fx - 8} ${my + 6} L${cx + fx + 8} ${my + 6} L${cx + fx} ${my + 26} Z`);
        }
      }
      ctx.restore();

      const shoulderY = cy + headH * 0.44;
      const lh = (!state?.hideLeftArm && !state?.leftArm?.hidden)
        ? computeHandFK(cx, shoulderY, -1, state?.leftArm)
        : null;
      const rh = (!state?.hideRightArm && !state?.rightArm?.hidden)
        ? computeHandFK(cx, shoulderY, 1, state?.rightArm)
        : null;

      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);

      // Sharp obsidian black claws on both hands
      for (const h of [lh, rh]) {
        if (!h) continue;
        ctx.save();
        ctx.translate(h.handX, h.handY);
        ctx.rotate(h.totalAngle);
        ctx.fillStyle = "#18141A";
        for (const ox of [-20, -6, 8, 22]) {
          ctx.beginPath();
          ctx.moveTo(ox - 5, 10);
          ctx.quadraticCurveTo(ox + (ox * 0.25), 42, ox + (ox * 0.45), 62);
          ctx.quadraticCurveTo(ox + 6, 36, ox + 5, 10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Cue: hellfire_hands (glowing red/gold hellfire palms!)
      if (hasCue(state, "hellfire_hands")) {
        for (const h of [lh, rh]) {
          if (!h) continue;
          const x = h.handX;
          const y = h.handY;
          const fg = ctx.createRadialGradient(x, y, 8, x, y, 118);
          fg.addColorStop(0.0, "#FFF7B8");
          fg.addColorStop(0.32, "rgba(255, 152, 24, 0.88)");
          fg.addColorStop(0.68, "rgba(210, 28, 24, 0.46)");
          fg.addColorStop(1.0, "rgba(120, 8, 12, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(x, y, 118, 0, Math.PI * 2);
          ctx.fill();

          pathFill(
            ctx,
            "#FF6E1A",
            `M${x - 42} ${y + 10} L${x - 36} ${y - 48} L${x - 16} ${y - 24} L${x} ${y - 84} L${x + 18} ${y - 28} L${x + 40} ${y - 52} L${x + 42} ${y + 10} Z`
          );
          pathFill(
            ctx,
            "#FFE468",
            `M${x - 24} ${y + 6} L${x - 18} ${y - 26} L${x} ${y - 56} L${x + 18} ${y - 22} L${x + 24} ${y + 6} Z`
          );
        }
      }

      // Cue: reed_mask_prop (2.2x oversized Reed Richards illusion mask clearly positioned at chest/shoulder height!)
      if (hasCue(state, "reed_mask_prop")) {
        const rx = 125;
        const ry = 138;
        const anchorX = rh ? rh.handX : cx + 290;
        const anchorY = rh ? rh.handY : shoulderY + 120;
        const mx = Math.min(TEX_W - 154, Math.max(cx + 215, anchorX - 48));
        const my = Math.min(shoulderY + 54, Math.max(cy + 145, anchorY - 125));

        ctx.save();
        // Glowing crimson-orange hellfire tether linking right claw cleanly up to the floating puppet mask
        ctx.strokeStyle = "rgba(255, 92, 24, 0.72)";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.quadraticCurveTo(anchorX + 26, (anchorY + my + ry * 0.55) * 0.5, mx, my + ry * 0.65);
        ctx.stroke();
        ctx.strokeStyle = "#FFD66E";
        ctx.lineWidth = 4.5;
        ctx.stroke();

        ctx.translate(mx, my);
        ctx.rotate(0.10);

        // Wide blazing crimson-orange outer halo so mask pops off dark courtyard sky at phone size
        const mg = ctx.createRadialGradient(0, 0, rx * 0.62, 0, 0, ry * 1.38);
        mg.addColorStop(0.0, "rgba(255, 138, 42, 0.72)");
        mg.addColorStop(0.62, "rgba(224, 42, 24, 0.42)");
        mg.addColorStop(1.0, "rgba(184, 29, 36, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(0, 0, ry * 1.38, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing crimson-orange rim outline around collar + mask silhouette!
        ctx.strokeStyle = "#FF5A1A";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx + 4, ry + 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#FFC15E";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Unmistakable classic blue Fantastic Four collar edge draped beneath chin!
        pathFill(ctx, "#2B6CB0", `M${-rx * 0.78} ${ry * 0.66} L${rx * 0.78} ${ry * 0.66} L${rx * 0.62} ${ry * 1.12} L${-rx * 0.62} ${ry * 1.12} Z`);
        pathFill(ctx, "#14181F", `M${-rx * 0.60} ${ry * 0.66} L${rx * 0.60} ${ry * 0.66} L${rx * 0.50} ${ry * 0.84} L${-rx * 0.50} ${ry * 0.84} Z`);
        // Tiny crisp white "4" badge peek at bottom of collar
        drawFFCircleEmblem(ctx, 0, ry * 1.00, 21, {
          bg: "#F8FBFF",
          ring: "#14181F",
          text: "4",
          textColor: "#1B4472",
          fontPx: 29,
        });

        // Pale limp Reed Richards face oval (2.2x scale!)
        const fg = ctx.createRadialGradient(-30, -28, 16, 0, 0, ry * 1.05);
        fg.addColorStop(0.0, "#F0BE9C");
        fg.addColorStop(0.65, "#DCA682");
        fg.addColorStop(1.0, "#B47A5A");
        oval(ctx, fg, 0, 0, rx, ry);

        // Swept dark brown hair + BIG unmistakable white-silver temple streaks
        pathFill(ctx, "#3B281E", `M${-rx * 0.96} ${-ry * 0.24} Q${-rx * 1.04} ${-ry * 1.12} 0 ${-ry * 1.16} Q${rx * 1.04} ${-ry * 1.12} ${rx * 0.96} ${-ry * 0.24} L${rx * 0.78} ${-ry * 0.58} Q0 ${-ry * 0.88} ${-rx * 0.78} ${-ry * 0.58} Z`);
        ctx.strokeStyle = "#6B4C3B";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-rx * 0.52, -ry * 0.86);
        ctx.quadraticCurveTo(0, -ry * 1.06, rx * 0.52, -ry * 0.86);
        ctx.stroke();
        // Bold crisp white-silver Reed temple streaks
        pathFill(ctx, "#EAF0F7", `M${-rx * 0.96} ${-ry * 0.22} Q${-rx * 1.02} ${-ry * 0.62} ${-rx * 0.68} ${-ry * 0.84} L${-rx * 0.54} ${-ry * 0.66} Q${-rx * 0.80} ${-ry * 0.46} ${-rx * 0.78} ${-ry * 0.16} Z`);
        pathFill(ctx, "#EAF0F7", `M${rx * 0.96} ${-ry * 0.22} Q${rx * 1.02} ${-ry * 0.62} ${rx * 0.68} ${-ry * 0.84} L${rx * 0.54} ${-ry * 0.66} Q${rx * 0.80} ${-ry * 0.46} ${rx * 0.78} ${-ry * 0.16} Z`);

        // Hollow lifeless dark eye sockets (instantly readable puppet mask!)
        oval(ctx, "#260E12", -rx * 0.36, -ry * 0.14, 28, 24);
        oval(ctx, "#260E12", rx * 0.36, -ry * 0.14, 28, 24);
        // Subtle fiery orange glow leaking through hollow eyeholes
        oval(ctx, "rgba(255, 118, 36, 0.42)", -rx * 0.36, -ry * 0.14, 15, 12);
        oval(ctx, "rgba(255, 118, 36, 0.42)", rx * 0.36, -ry * 0.14, 15, 12);

        // Slack limp mouth slit + Reed's trimmed mustache & goatee!
        ctx.strokeStyle = "#4A231E";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-36, ry * 0.34);
        ctx.quadraticCurveTo(0, ry * 0.44, 36, ry * 0.34);
        ctx.stroke();
        drawGoateeSet(ctx, 0, -6, rx * 2.0, ry * 1.85, "#33231C", false);

        // Obsidian demon claws pinching top hair tuft mockingly!
        for (const [fx, fy, fr] of [[-28, -ry * 1.06, -0.2], [0, -ry * 1.12, 0.0], [28, -ry * 1.04, 0.22]]) {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(fr);
          oval(ctx, "#18141A", 0, 0, 18, 24);
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.restore();
    },
  },

  // 11. DOCTOR STRANGE (Scarlet Cloak of Levitation #B82328, Gold Trim, Navy Tunic, Eye of Agamotto, Eldritch Shields)
  doctor_strange: {
    height: 1.82,
    skinColor: "#E0AE8A",
    eyeColor: "#466E88",
    browColor: "#241916",
    cape: {
      color: "#B82328",
      backColor: "#6E1216",
      frontDrapes: true,
      clasps: false,
    },
    torsoColor: "#1E345A",
    beltColor: "#D9AF3E",
    buckleColor: "#E8C148",
    sleeveColor: "#1E345A",
    gloveColor: "#E0AE8A",
    pantsColor: "#16243E",
    bootColor: "#141820",
    drawAura(ctx, cx, headCy, state) {
      if (state?.view === "back") return;
      const sy = headCy + ADULT_HEAD_H * 0.44;
      ctx.save();
      // Subtle warm gold arcane aura behind Cloak
      const ag = ctx.createRadialGradient(cx, sy + 40, 26, cx, sy + 40, 315);
      ag.addColorStop(0.0, "rgba(255, 178, 56, 0.30)");
      ag.addColorStop(0.55, "rgba(184, 35, 40, 0.16)");
      ag.addColorStop(1.0, "rgba(80, 14, 18, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(cx, sy + 40, 315, 0, Math.PI * 2);
      ctx.fill();

      // Iconic soaring high-collared scarlet Cloak of Levitation framing head!
      pathFill(
        ctx,
        "#B82328",
        `M${cx - 196} ${sy + 52} L${cx - 266} ${sy - 208} Q${cx - 170} ${sy - 148} ${cx - 102} ${sy - 40} L${cx + 102} ${sy - 40} Q${cx + 170} ${sy - 148} ${cx + 266} ${sy - 208} L${cx + 196} ${sy + 52} Z`
      );
      // Darker crimson inner wing fold shadow
      pathFill(
        ctx,
        "#7D1418",
        `M${cx - 170} ${sy + 48} L${cx - 222} ${sy - 150} Q${cx - 148} ${sy - 104} ${cx - 88} ${sy - 24} L${cx + 88} ${sy - 24} Q${cx + 148} ${sy - 104} ${cx + 222} ${sy - 150} L${cx + 170} ${sy + 48} Z`
      );
      // Ornate gold trim lining Cloak of Levitation collar wings
      ctx.strokeStyle = "#E6BD45";
      ctx.lineWidth = 8;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 262, sy - 202);
      ctx.quadraticCurveTo(cx - 170, sy - 144, cx - 100, sy - 38);
      ctx.moveTo(cx + 262, sy - 202);
      ctx.quadraticCurveTo(cx + 170, sy - 144, cx + 100, sy - 38);
      ctx.stroke();
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      const fCx = finite(cx, TEX_W * 0.5);
      const sy = finite(shoulderY, 526);
      const hipY = sy + ADULT_TORSO_H - 22;
      ctx.save();
      drawNeckStub(ctx, fCx, sy, "#E0AE8A", "#BE8D6A", 66);
      traceTorsoPoly(ctx, fCx, sy, hipY);
      const ng = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
      ng.addColorStop(0.0, "#2A477A");
      ng.addColorStop(0.6, "#1E345A");
      ng.addColorStop(1.0, "#12213B");
      ctx.fillStyle = ng;
      ctx.fill();

      ctx.save();
      traceTorsoPoly(ctx, fCx, sy, hipY);
      ctx.clip();

      // Diagonal mystic sorcerer tunic wrap seam & gold cross-belt straps
      ctx.strokeStyle = "#3E629C";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(fCx - 110, sy + 16);
      ctx.lineTo(fCx + 96, hipY - 36);
      ctx.stroke();

      // Scarlet cloak front collar clasps resting at shoulders
      pathFill(ctx, "#B82328", `M${fCx - 176} ${sy - 10} L${fCx - 72} ${sy + 52} L${fCx - 134} ${sy + 96} L${fCx - 180} ${sy + 48} Z`);
      pathFill(ctx, "#B82328", `M${fCx + 176} ${sy - 10} L${fCx + 72} ${sy + 52} L${fCx + 134} ${sy + 96} L${fCx + 180} ${sy + 48} Z`);

      // Layered ornate golden sorcerer sash belt
      const by = hipY - 44;
      ctx.fillStyle = "#C99628";
      ctx.fillRect(fCx - 185, by, 370, 48);
      ctx.fillStyle = "#E8C148";
      ctx.fillRect(fCx - 185, by + 10, 370, 14);
      ctx.fillStyle = "#9C721A";
      rrect(ctx, fCx - 30, by - 4, 60, 56, 8);
      ctx.fill();

      // Gold Eye of Agamotto medallion hanging on chest!
      ctx.strokeStyle = "#E8C148";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(fCx - 54, sy + 10);
      ctx.quadraticCurveTo(fCx, sy + 96, fCx + 54, sy + 10);
      ctx.stroke();

      const ey = sy + 98;
      oval(ctx, "rgba(10, 16, 28, 0.30)", fCx, ey + 4, 34, 24);
      oval(ctx, "#E8C148", fCx, ey, 32, 22);
      oval(ctx, "#9E781E", fCx, ey, 24, 16);
      // Glowing emerald Time Stone Eye core
      const tg = ctx.createRadialGradient(fCx, ey, 2, fCx, ey, 22);
      tg.addColorStop(0.0, "#EAFFF4");
      tg.addColorStop(0.45, "#3AFF9C");
      tg.addColorStop(1.0, "#0F7A46");
      oval(ctx, tg, fCx, ey, 16, 11);
      ctx.restore();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      drawGoateeSet(ctx, cx, cy, headW, headH, "#221816", true);
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, {
        baseCol: "#221816",
        highlightCol: "#4A3832",
        templeCol: "#DDE4EE",
      });
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      if (state?.view === "back" || !hasCue(state, "eldritch_shields")) return;
      const shoulderY = cy + headH * 0.44;
      const spin = finite(state?.sparkFrame, 0) * 0.22;
      const lh = (!state?.hideLeftArm && !state?.leftArm?.hidden)
        ? computeHandFK(cx, shoulderY, -1, state?.leftArm)
        : null;
      const rh = (!state?.hideRightArm && !state?.rightArm?.hidden)
        ? computeHandFK(cx, shoulderY, 1, state?.rightArm)
        : null;

      ctx.save();
      undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
      if (lh) drawEldritchMandala(ctx, lh.handX, lh.handY, 102, spin);
      if (rh) drawEldritchMandala(ctx, rh.handX, rh.handY, 102, -spin);
      ctx.restore();
    },
  },
};
