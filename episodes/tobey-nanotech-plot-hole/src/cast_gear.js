// Lineless South Park 3D Diorama Cast Gear, Masked Rigs & FK Props for `tobey-nanotech-plot-hole`
// 100% lineless (0 px outer black ink strokes on characters/hands/masks/poses).
// Canvas metrics match engine/rig/cutout_character.js (`1024x1140`, FOOT_Y = 1114).
// Every radial aura strictly fades to alpha 0 inside r <= 325 px (zero hard border seams).

const TEX_W = 1024;
const TEX_H = 1140;
const TORSO_W = 335;
const TORSO_H = 335;
const FOOT_Y = TEX_H - 26;

function finite(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, finite(v, lo)));
}

function hasCue(cue, name) {
  if (!cue || typeof cue !== "string") return false;
  if (cue === name) return true;
  return cue.split(/[,\s|+]+/).includes(name);
}

function pathFill(ctx, color, d) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

function oval(ctx, color, x, y, rx, ry = rx, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

function fourPointStar(ctx, color, x, y, outerR, innerR = outerR * 0.28, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function computeBodyMetrics(state) {
  const seated = state?.view === "seated";
  const legH = seated ? 185 : 275;
  const hipY = FOOT_Y - legH;
  const shoulderY = hipY - TORSO_H + 22;
  return { cx: TEX_W * 0.5, shoulderY, hipY, legH };
}

function computeHandFK(cx, shoulderY, side, armPose) {
  const sx = cx + side * TORSO_W * 0.46;
  const sy = shoulderY + 34;
  const upperLen = TORSO_H * 0.38;
  const foreLen = TORSO_H * 0.34;
  const sh = finite(armPose?.shoulder, side * -0.16);
  const el = finite(armPose?.elbow, side * 0.10);
  const totalAngle = sh + el;
  const elbowX = sx - Math.sin(sh) * upperLen;
  const elbowY = sy + Math.cos(sh) * upperLen;
  const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
  const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
  return { side, elbowX, elbowY, handX, handY, totalAngle, armPose };
}

function withUnTiltedBodyCoords(ctx, cx, state, drawFn) {
  const { shoulderY } = computeBodyMetrics(state);
  const tilt = finite(state?.headTilt, 0);
  ctx.save();
  if (tilt !== 0) {
    ctx.translate(cx, shoulderY - 12);
    ctx.rotate(-tilt);
    ctx.translate(-cx, -(shoulderY - 12));
  }
  drawFn(shoulderY);
  ctx.restore();
}

// Clean base torso polygon matching cutout_character.js `_drawTorso` dimensions
// so masked heroes have crisp zero-button, zero-collar spandex fronts & backs!
function traceTorsoPoly(ctx, cx, shoulderY, hipY) {
  const topW = TORSO_W * 0.92;
  const botW = TORSO_W * 1.06;
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
  ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
  ctx.lineTo(cx + botW * 0.5, hipY + 18);
  ctx.lineTo(cx - botW * 0.5, hipY + 18);
  ctx.closePath();
}

function drawNeckStub(ctx, cx, shoulderY, colorTop, colorBot) {
  const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
  g.addColorStop(0, colorTop);
  g.addColorStop(1, colorBot);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(cx - 38, shoulderY - 34, 76, 56, 18);
  ctx.fill();
}

function drawSubtleWebGrid(ctx, cx, cy, rx, ry, color, lineWidth = 2.4, rings = 4, spokes = 8) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.19;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
    ctx.stroke();
  }
  for (let r = 1; r <= rings; r++) {
    const f = r / rings;
    ctx.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const a0 = (i / spokes) * Math.PI * 2 + 0.19;
      const a1 = ((i + 1) / spokes) * Math.PI * 2 + 0.19;
      const px0 = cx + Math.cos(a0) * rx * f;
      const py0 = cy + Math.sin(a0) * ry * f;
      const px1 = cx + Math.cos(a1) * rx * f;
      const py1 = cy + Math.sin(a1) * ry * f;
      const midA = (a0 + a1) * 0.5;
      const qx = cx + Math.cos(midA) * rx * f * 0.86;
      const qy = cy + Math.sin(midA) * ry * f * 0.86;
      if (i === 0) ctx.moveTo(px0, py0);
      if (i < spokes) ctx.quadraticCurveTo(qx, qy, px1, py1);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawTorsoWebLines(ctx, cx, shoulderY, hipY, color, lw = 2.3) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  const midY = shoulderY + 112;
  // Radiating vertical ribs across red chest panel
  for (const fx of [-0.34, -0.18, 0, 0.18, 0.34]) {
    ctx.beginPath();
    ctx.moveTo(cx + fx * TORSO_W * 0.65, shoulderY - 2);
    ctx.quadraticCurveTo(cx + fx * TORSO_W * 0.90, midY, cx + fx * TORSO_W * 0.72, hipY + 12);
    ctx.stroke();
  }
  // Curved horizontal scalloped webbing arcs
  for (const fy of [0.16, 0.32, 0.48, 0.64, 0.80]) {
    const y = shoulderY + (hipY - shoulderY) * fy;
    const hw = TORSO_W * (0.34 - Math.abs(fy - 0.35) * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx - hw, y - 6);
    ctx.quadraticCurveTo(cx - hw * 0.5, y + 10, cx, y + 2);
    ctx.quadraticCurveTo(cx + hw * 0.5, y + 10, cx + hw, y - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpiderEmblem(ctx, cx, cy, scale, color, highlightColor = null, chunky = false, sleek = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Legs
  ctx.strokeStyle = color;
  ctx.lineWidth = chunky ? 9 : sleek ? 5.5 : 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const paths = sleek
      ? [
          "M10 -12 L34 -26 L58 -58",
          "M13 -3 L46 -12 L74 -34",
          "M13 6 L48 16 L66 56",
          "M9 14 L32 38 L44 82",
        ]
      : chunky
      ? [
          "M14 -14 L38 -28 L46 -56",
          "M16 -2 L48 -14 L62 -36",
          "M16 10 L50 22 L62 48",
          "M12 20 L36 38 L42 66",
        ]
      : [
          "M10 -12 L36 -28 L48 -60",
          "M12 -2 L44 -14 L66 -42",
          "M12 8 L46 20 L62 56",
          "M9 16 L34 36 L44 74",
        ];
    for (const d of paths) ctx.stroke(new Path2D(d));
    ctx.restore();
  }

  // Body (thorax + abdomen)
  if (chunky) {
    oval(ctx, color, 0, -10, 14, 13);
    oval(ctx, color, 0, 18, 22, 24);
  } else if (sleek) {
    pathFill(ctx, color, "M0 -24 L11 -6 L0 8 L-11 -6 Z");
    pathFill(ctx, color, "M0 6 L13 24 L0 56 L-13 24 Z");
  } else {
    oval(ctx, color, 0, -14, 11, 13);
    pathFill(ctx, color, "M0 -2 L13 12 L9 36 L0 48 L-9 36 L-13 12 Z");
  }

  if (highlightColor) {
    oval(ctx, highlightColor, -3, chunky ? 12 : 16, 4.5, chunky ? 8 : 10, -0.15);
  }
  ctx.restore();
}

function drawHexPattern(ctx, x, y, w, h, radius, color, alpha = 0.35, lw = 2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lw;
  const dx = radius * 1.5;
  const dy = radius * Math.sqrt(3);
  for (let row = -1; row * dy < h + dy; row++) {
    for (let col = -1; col * dx < w + dx; col++) {
      const cx = x + col * dx;
      const cy = y + row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Expressive lineless Spider-Man mask lens helper
function drawSpideyLenses(ctx, cx, cy, headW, headH, state, opts = {}) {
  const {
    rimColor = "#C4CCD8",
    lensColor = "#FAF8F4",
    lensGlow = null,
    style = "raimi", // "raimi" | "iron" | "andrew"
    rimWidth = 14,
  } = opts;

  const expr = state?.expression || "neutral";
  const blink = state?.blinkState || 0;
  let squash = 1.0;
  let tilt = 0;
  let scale = 1.0;
  if (blink === 1) squash = 0.14;
  else if (blink === 2) squash = 0.56;

  if (expr === "angry" || expr === "stern") {
    squash *= 0.66;
    tilt = 0.22;
  } else if (expr === "annoyed" || expr === "bored" || expr === "cold") {
    squash *= 0.56;
    tilt = 0.08;
  } else if (expr === "smug") {
    squash *= 0.72;
    tilt = -0.04;
  } else if (expr === "shock" || expr === "shocked" || expr === "scared") {
    squash *= 1.16;
    scale = 1.10;
  } else if (expr === "sad" || expr === "worried") {
    squash *= 0.82;
    tilt = -0.18;
  } else if (expr === "happy" || expr === "happy_closed") {
    squash *= expr === "happy_closed" ? 0.34 : 0.78;
    tilt = -0.06;
  }

  for (const side of [-1, 1]) {
    ctx.save();
    const lx = cx + side * headW * 0.205;
    const ly = cy - headH * 0.04;
    ctx.translate(lx, ly);
    ctx.scale(side * scale, scale * squash);
    ctx.rotate(tilt);

    const traceLens = (pad = 0) => {
      ctx.beginPath();
      if (style === "raimi") {
        // Crisp iconic triangular Tobey Raimi lenses
        ctx.moveTo(-64 - pad, 14 + pad * 0.4);
        ctx.quadraticCurveTo(-8, -50 - pad, 76 + pad, -68 - pad * 0.8);
        ctx.quadraticCurveTo(68 + pad, 18 + pad, -6, 48 + pad);
        ctx.quadraticCurveTo(-50 - pad, 44 + pad * 0.6, -64 - pad, 14 + pad * 0.4);
      } else if (style === "iron") {
        // Sleek armored sharp angular Iron Spider lenses
        ctx.moveTo(-62 - pad, 16 + pad * 0.4);
        ctx.lineTo(-10, -40 - pad);
        ctx.lineTo(74 + pad, -60 - pad * 0.7);
        ctx.lineTo(66 + pad, 10 + pad);
        ctx.lineTo(-4, 44 + pad);
        ctx.closePath();
      } else {
        // Huge expressive rounded-teardrop Andrew lenses
        ctx.moveTo(-66 - pad, 10 + pad * 0.4);
        ctx.quadraticCurveTo(-18, -74 - pad, 78 + pad, -78 - pad * 0.8);
        ctx.quadraticCurveTo(86 + pad, 28 + pad, -2, 62 + pad);
        ctx.quadraticCurveTo(-58 - pad, 54 + pad * 0.6, -66 - pad, 10 + pad * 0.4);
      }
      ctx.closePath();
    };

    // Soft bloom halo behind glowing Iron/Nanotech lenses
    if (lensGlow) {
      const g = ctx.createRadialGradient(8, -10, 6, 8, -10, 88);
      g.addColorStop(0.0, lensGlow);
      g.addColorStop(1.0, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(8, -10, 88, 0, Math.PI * 2);
      ctx.fill();
    }

    // Raised silver/dark rim (lineless fill shape, no ink outline!)
    traceLens(rimWidth);
    ctx.fillStyle = rimColor;
    ctx.fill();

    // Inner white / glowing blue lens
    traceLens(0);
    ctx.fillStyle = lensColor;
    ctx.fill();

    // Subtle diagonal glass specular reflection
    ctx.save();
    traceLens(0);
    ctx.clip();
    ctx.fillStyle = style === "iron" ? "rgba(255,255,255,0.65)" : "rgba(220,234,250,0.52)";
    ctx.beginPath();
    ctx.ellipse(22, -24, 34, 10, -0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}

// Cleanly erase protruding bare human ears left by cutout_character.js before drawing full mask/cowl.
function eraseOuterEars(ctx, cx, cy, headW, headH, outerOffset = 0.505, rxFactor = 0.095, ryFactor = 0.125) {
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

function drawSpideyHeadBase(ctx, cx, cy, headW, headH, redTop, redBot, webColor) {
  // Remove protruding beige/red side ears so every Spider-Man mask has a sleek lineless round head!
  eraseOuterEars(ctx, cx, cy, headW, headH, 0.505, 0.098, 0.128);
  ctx.save();
  // Head oval with rich spherical cel-gradient
  const hg = ctx.createRadialGradient(
    cx - headW * 0.14, cy - headH * 0.18, headW * 0.08,
    cx + headW * 0.05, cy + headH * 0.08, headW * 0.62
  );
  hg.addColorStop(0.0, redTop);
  hg.addColorStop(0.75, redTop);
  hg.addColorStop(1.0, redBot);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, headW * 0.495, headH * 0.505, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clip subtle curved radial webbing cleanly inside head oval
  ctx.clip();
  drawSubtleWebGrid(ctx, cx, cy - headH * 0.02, headW * 0.56, headH * 0.56, webColor, 2.8, 4, 10);
  // Soft top-left sunlit cloth sheen
  oval(ctx, "rgba(255, 224, 210, 0.14)", cx - headW * 0.18, cy - headH * 0.24, headW * 0.24, headH * 0.14, -0.4);
  ctx.restore();
}

function drawSpideyClassicBackBase(ctx, cx, headCy, headW, headH, shoulderY, redTop, redBot, blueTop, blueBot, webColor, emblemColor, chunky = false, sleek = false) {
  const hipY = shoulderY + TORSO_H - 22;
  ctx.save();
  // Back torso base (blue flanks + red center panel)
  traceTorsoPoly(ctx, cx, shoulderY, hipY);
  const bg = ctx.createLinearGradient(cx - 160, shoulderY, cx + 160, hipY);
  bg.addColorStop(0, blueTop);
  bg.addColorStop(1, blueBot);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, cx, shoulderY, hipY);
  ctx.clip();
  const rg = ctx.createLinearGradient(cx, shoulderY, cx, hipY);
  rg.addColorStop(0, redTop);
  rg.addColorStop(1, redBot);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(cx - TORSO_W * 0.38, shoulderY - 12);
  ctx.lineTo(cx + TORSO_W * 0.38, shoulderY - 12);
  ctx.quadraticCurveTo(cx + TORSO_W * 0.28, shoulderY + 135, cx + TORSO_W * 0.24, hipY + 20);
  ctx.lineTo(cx - TORSO_W * 0.24, hipY + 20);
  ctx.quadraticCurveTo(cx - TORSO_W * 0.28, shoulderY + 135, cx - TORSO_W * 0.38, shoulderY - 12);
  ctx.closePath();
  ctx.fill();
  drawTorsoWebLines(ctx, cx, shoulderY, hipY, webColor, 2.2);
  ctx.restore();

  // Iconic back spider emblem
  drawSpiderEmblem(ctx, cx, shoulderY + 148, chunky ? 1.48 : 1.32, emblemColor, null, chunky, sleek);

  // Back of masked head
  drawSpideyHeadBase(ctx, cx, headCy, headW, headH, redTop, redBot, webColor);
  ctx.restore();
}

// Subtle tired eye bags helper (for broke Tobey & stressed MCU writer)
function drawTiredEyeBags(ctx, cx, cy, headW, headH, color = "rgba(116, 78, 92, 0.30)") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  const spacing = headW * 0.195 * 1.84;
  for (const side of [-1, 1]) {
    const ex = cx + side * spacing * 0.5;
    ctx.beginPath();
    ctx.arc(ex, cy + headH * 0.04, headW * 0.12, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

// Swept messy dark hair helper (used by Tobey broke & MCU writer)
function drawMessyHair(ctx, cx, cy, headW, headH, baseCol, hiCol, sideTufts = true) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.moveTo(-headW * 0.51, -headH * 0.02);
  ctx.quadraticCurveTo(-headW * 0.58, -headH * 0.42, -headW * 0.28, -headH * 0.58);
  ctx.lineTo(-headW * 0.16, -headH * 0.67);
  ctx.lineTo(-headW * 0.04, -headH * 0.58);
  ctx.lineTo(headW * 0.10, -headH * 0.68);
  ctx.lineTo(headW * 0.24, -headH * 0.56);
  ctx.quadraticCurveTo(headW * 0.58, -headH * 0.46, headW * 0.52, -headH * 0.02);
  ctx.lineTo(headW * 0.44, -headH * 0.26);
  ctx.quadraticCurveTo(headW * 0.22, -headH * 0.34, headW * 0.02, -headH * 0.26);
  ctx.quadraticCurveTo(-headW * 0.20, -headH * 0.34, -headW * 0.43, -headH * 0.22);
  ctx.closePath();
  ctx.fill();

  if (sideTufts) {
    // Soft drooping bangs slightly over forehead
    ctx.fillStyle = baseCol;
    pathFill(ctx, baseCol, `M${-headW * 0.28} ${-headH * 0.34} Q${-headW * 0.10} ${-headH * 0.18} ${-headW * 0.02} ${-headH * 0.32} Z`);
    pathFill(ctx, baseCol, `M${headW * 0.06} ${-headH * 0.34} Q${headW * 0.22} ${-headH * 0.20} ${headW * 0.32} ${-headH * 0.32} Z`);
  }

  ctx.strokeStyle = hiCol;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-headW * 0.24, -headH * 0.44);
  ctx.quadraticCurveTo(0, -headH * 0.56, headW * 0.26, -headH * 0.42);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 1. TOBEY CLASSIC (Raimi Red/Blue Cloth Suit)
// =========================================================================
export function drawTobeyClassicChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#B8222B", "#8D1820");

  // Blue outer flank suit torso
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const bg = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  bg.addColorStop(0.0, "#1C4278");
  bg.addColorStop(1.0, "#11284B");
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();

  // Warm Raimi crimson center hourglass/V panel
  const rg = ctx.createLinearGradient(fCx, sy, fCx, hipY);
  rg.addColorStop(0.0, "#D32B34");
  rg.addColorStop(0.7, "#BC202A");
  rg.addColorStop(1.0, "#8E161E");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(fCx - TORSO_W * 0.46, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.46, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.28, sy + 146);
  ctx.lineTo(fCx + TORSO_W * 0.23, hipY + 18);
  ctx.lineTo(fCx, hipY + 26);
  ctx.lineTo(fCx - TORSO_W * 0.23, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.28, sy + 146);
  ctx.closePath();
  ctx.fill();

  // Subtle cloth webbing texture (muted silver-maroon, zero harsh black!)
  drawTorsoWebLines(ctx, fCx, sy, hipY, "rgba(218, 224, 234, 0.42)", 2.2);

  // Waist belt V-chevron
  pathFill(ctx, "#C7242E", `M${fCx - 165} ${hipY - 38} L${fCx} ${hipY + 8} L${fCx + 165} ${hipY - 38} L${fCx + 165} ${hipY + 20} L${fCx - 165} ${hipY + 20} Z`);
  // Muscular subtle cel-shading
  oval(ctx, "rgba(255, 226, 220, 0.14)", fCx - 58, sy + 88, 56, 36, -0.15);
  oval(ctx, "rgba(255, 226, 220, 0.14)", fCx + 58, sy + 88, 56, 36, 0.15);
  ctx.restore();

  // Raised metallic-silver Raimi chest spider emblem
  drawSpiderEmblem(ctx, fCx + 2, sy + 122, 1.18, "#262830", null, false, false);
  drawSpiderEmblem(ctx, fCx, sy + 118, 1.18, "#DCE4EE", "#FFFFFF", false, false);
  ctx.restore();
}

export function drawTobeyClassicPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawSpideyHeadBase(ctx, fCx, fCy, hw, hh, "#D32B34", "#911820", "rgba(218, 226, 236, 0.44)");
  drawSpideyLenses(ctx, fCx, fCy, hw, hh, state, {
    rimColor: "#BFC9D6",
    lensColor: "#F6F4EE",
    style: "raimi",
    rimWidth: 14,
  });
}

export function drawTobeyClassicBack(ctx, cx, headCy, headW, headH, shoulderY) {
  drawSpideyClassicBackBase(
    ctx,
    finite(cx, TEX_W * 0.5),
    finite(headCy, 340),
    finite(headW, 405),
    finite(headH, 422),
    finite(shoulderY, 526),
    "#D32B34",
    "#8E161E",
    "#1C4278",
    "#11284B",
    "rgba(218, 224, 234, 0.42)",
    "#DF2C36",
    true,
    false
  );
}

// =========================================================================
// 2. TOBEY BROKE (Peter Parker Civilian, Zip Hoodie, Tired Brows & Sewing Vibes)
// =========================================================================
export function drawTobeyBrokeComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawTiredEyeBags(ctx, fCx, fCy, hw, hh, "rgba(110, 74, 88, 0.32)");
  // Slight stubble/cheek fatigue shadow (zero nose!)
  oval(ctx, "rgba(116, 78, 62, 0.14)", fCx, fCy + hh * 0.34, hw * 0.24, hh * 0.12);
}

export function drawTobeyBrokeChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);
  // Subtle frayed zipper track + worn hoodie drawstrings
  ctx.strokeStyle = "#8C96A4";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.lineTo(-46, 98);
  ctx.moveTo(42, 16);
  ctx.lineTo(44, 114);
  ctx.stroke();
  oval(ctx, "#D4DAE2", -46, 102, 5, 6);
  oval(ctx, "#D4DAE2", 44, 118, 5, 6);

  // Faded red/white sewing patch peeking inside hoodie pocket + thread spool tip!
  ctx.save();
  ctx.translate(78, 178);
  ctx.rotate(-0.18);
  ctx.fillStyle = "#E6E1D6";
  ctx.beginPath();
  ctx.roundRect(-24, -18, 48, 36, 4);
  ctx.fill();
  ctx.fillStyle = "#C92A32";
  ctx.fillRect(-16, -24, 32, 22);
  ctx.fillStyle = "#F0C860";
  ctx.fillRect(-20, -28, 40, 6);
  // Tiny silver needle sticking diagonally out of pocket
  ctx.strokeStyle = "#E6EEF8";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(8, -14);
  ctx.lineTo(30, -48);
  ctx.stroke();
  ctx.restore();

  // Subtle stitched patch on left sleeve/chest corner
  ctx.strokeStyle = "rgba(220, 224, 232, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(-118, 134, 48, 38);
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawTobeyBrokeHair(ctx, cx, cy, headW, headH) {
  drawMessyHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), "#3A281E", "#5B4132", true);
}

export function drawTobeyBrokeBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  ctx.save();
  // Full messy dark-brown hair
  oval(ctx, "#3A281E", fCx, hy - hh * 0.04, hw * 0.51, hh * 0.52);
  oval(ctx, "#523B2D", fCx - hw * 0.14, hy - hh * 0.22, hw * 0.24, hh * 0.16, -0.3);
  // Draped flat hood resting over upper shoulders
  pathFill(ctx, "#323C4C", `M${fCx - 118} ${sy + 2} Q${fCx} ${sy + 116} ${fCx + 118} ${sy + 2} Q${fCx} ${sy - 14} ${fCx - 118} ${sy + 2} Z`);
  pathFill(ctx, "#232A36", `M${fCx - 76} ${sy + 6} Q${fCx} ${sy + 68} ${fCx + 76} ${sy + 6} Z`);
  ctx.restore();
}

// =========================================================================
// 3. TOBEY NANOTECH (Upgraded Raimi Suit w/ Stark Crimson/Gold Armor + Cyan Hex)
// =========================================================================
export function drawTobeyNanotechAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const sf = finite(state?.sparkFrame, 0);
  const t = sf * 0.22;
  const damaged = hasCue(state?.cue, "glitch") || hasCue(state?.cue, "outdated") || hasCue(state?.cue, "damaged");
  const pulse = damaged ? (sf % 3 === 0 ? 0.52 : 0.92) : (0.85 + 0.15 * Math.sin(t * 2.2));
  ctx.save();
  const r = 315; // strictly <= 325 px
  const g = ctx.createRadialGradient(fCx, fHy + 220, 40, fCx, fHy + 220, r);
  if (damaged) {
    g.addColorStop(0.0, `rgba(255, 118, 62, ${0.30 * pulse})`);
    g.addColorStop(0.55, `rgba(92, 220, 255, ${0.14 * pulse})`);
    g.addColorStop(1.0, "rgba(40, 80, 140, 0)");
  } else {
    g.addColorStop(0.0, `rgba(92, 238, 255, ${0.28 * pulse})`);
    g.addColorStop(0.55, `rgba(56, 178, 255, ${0.14 * pulse})`);
    g.addColorStop(1.0, "rgba(40, 120, 220, 0)");
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 220, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTobeyNanotechChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#B8222B", "#7A121A");

  // Metallic dark navy-blue armored flanks
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const bg = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  bg.addColorStop(0.0, "#1D3B6E");
  bg.addColorStop(0.5, "#152B52");
  bg.addColorStop(1.0, "#0D1A33");
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();

  // Metallic Stark crimson armored center breastplate
  const rg = ctx.createLinearGradient(fCx - 80, sy, fCx + 90, hipY);
  rg.addColorStop(0.0, "#E0333F");
  rg.addColorStop(0.5, "#BA1F2B");
  rg.addColorStop(1.0, "#7E1420");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(fCx - TORSO_W * 0.48, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.48, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.30, sy + 160);
  ctx.lineTo(fCx + TORSO_W * 0.22, hipY + 18);
  ctx.lineTo(fCx, hipY + 28);
  ctx.lineTo(fCx - TORSO_W * 0.22, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.30, sy + 160);
  ctx.closePath();
  ctx.fill();

  // Glowing cyan nanotech hex grid overlay across chest plates
  drawHexPattern(ctx, fCx - 170, sy - 10, 340, 340, 22, "#62F0FF", 0.34, 2.0);

  // Sleek gold Stark collar & chest armor trim bands wrapping toward waist
  ctx.strokeStyle = "#F2C64B";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * 46, sy + 4);
    ctx.lineTo(fCx + side * 116, sy + 48);
    ctx.lineTo(fCx + side * 96, sy + 152);
    ctx.lineTo(fCx + side * 74, hipY + 14);
    ctx.stroke();
  }
  // Glowing cyan edge micro-seams inside gold armor
  ctx.strokeStyle = "#7CF6FF";
  ctx.lineWidth = 3.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * 52, sy + 12);
    ctx.lineTo(fCx + side * 108, sy + 52);
    ctx.lineTo(fCx + side * 90, sy + 146);
    ctx.stroke();
  }
  // Glossy metallic armor highlight sweep
  ctx.fillStyle = "rgba(255, 240, 210, 0.20)";
  pathFill(ctx, "rgba(255,244,220,0.18)", `M${fCx - 110} ${sy + 14} L${fCx - 42} ${sy + 6} L${fCx - 74} ${sy + 146} L${fCx - 122} ${sy + 118} Z`);
  ctx.restore();

  // Sleek metallic crimson & gold Stark shoulder pauldrons protruding past shoulders
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx, sy + 18);
    ctx.scale(side, 1);
    pathFill(ctx, "#B61E2A", "M84 -24 L198 4 L212 72 L114 82 Z");
    pathFill(ctx, "#F0C246", "M96 -14 L188 10 L194 34 L106 28 Z");
    oval(ctx, "#72F4FF", 148, 52, 16, 10, 0.12);
    oval(ctx, "#FFFFFF", 145, 50, 6, 4, 0.12);
    ctx.restore();
  }

  // Glowing cyan nanotech chest spider + gold outer core halo
  const sg = ctx.createRadialGradient(fCx, sy + 120, 6, fCx, sy + 120, 88);
  sg.addColorStop(0.0, "rgba(128, 250, 255, 0.72)");
  sg.addColorStop(0.55, "rgba(48, 198, 255, 0.28)");
  sg.addColorStop(1.0, "rgba(48, 198, 255, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(fCx, sy + 120, 88, 0, Math.PI * 2);
  ctx.fill();
  drawSpiderEmblem(ctx, fCx, sy + 122, 1.32, "#F2C64B", null, false, true);
  drawSpiderEmblem(ctx, fCx, sy + 122, 1.05, "#8CFFFF", "#FFFFFF", false, true);
  ctx.restore();
}

export function drawTobeyNanotechPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  // Metallic crimson upgraded mask with gold brow trims & glowing cyan temple hexes
  drawSpideyHeadBase(ctx, fCx, fCy, hw, hh, "#E0333F", "#87141E", "rgba(244, 200, 82, 0.52)");
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.495, hh * 0.505, 0, 0, Math.PI * 2);
  ctx.clip();
  // Cyan hex accents on temples & jaw crest
  drawHexPattern(ctx, fCx - hw * 0.52, fCy - hh * 0.46, hw * 0.34, hh * 0.65, 18, "#6EF5FF", 0.34, 2.0);
  drawHexPattern(ctx, fCx + hw * 0.18, fCy - hh * 0.46, hw * 0.34, hh * 0.65, 18, "#6EF5FF", 0.34, 2.0);
  // Sleek gold forehead crest V-seam
  ctx.strokeStyle = "#F2C64B";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.24, fCy - hh * 0.42);
  ctx.lineTo(fCx, fCy - hh * 0.18);
  ctx.lineTo(fCx + hw * 0.24, fCy - hh * 0.42);
  ctx.stroke();
  ctx.restore();

  drawSpideyLenses(ctx, fCx, fCy, hw, hh, state, {
    rimColor: "#E8BA44",
    lensColor: "#E4FEFF",
    lensGlow: "rgba(96, 238, 255, 0.72)",
    style: "iron",
    rimWidth: 14,
  });

  // Cue-driven short-circuit sparks & cracks when suit is "outdated" / "glitch" / "damaged" (S32/S33!)
  if (hasCue(state?.cue, "glitch") || hasCue(state?.cue, "outdated") || hasCue(state?.cue, "damaged")) {
    const sf = Math.floor(finite(state?.sparkFrame, 0));
    const side = sf % 2 === 0 ? 1 : -1;
    ctx.save();
    // Subtle scorch scuff on cheek & temple
    oval(ctx, "rgba(28, 22, 24, 0.36)", fCx - side * hw * 0.24, fCy + hh * 0.18, hw * 0.13, hh * 0.08, -0.3 * side);
    oval(ctx, "rgba(28, 22, 24, 0.28)", fCx + side * hw * 0.18, fCy - hh * 0.26, hw * 0.10, hh * 0.06, 0.25 * side);
    // Crackling amber/cyan outer spark arcs clear of eyes
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [col, lw] of [["#FF9838", 8], ["#FFF4B0", 3.5]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(fCx + side * hw * 0.42, fCy - hh * 0.18);
      ctx.lineTo(fCx + side * hw * 0.56, fCy - hh * 0.26 - (sf % 3) * 8);
      ctx.lineTo(fCx + side * hw * 0.50, fCy - hh * 0.40);
      ctx.lineTo(fCx + side * hw * 0.64, fCy - hh * 0.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Glowing cyan repulsor gauntlet shimmer on BOTH hands (un-tilted FK coords!)
  withUnTiltedBodyCoords(ctx, fCx, state, (shoulderY) => {
    for (const [side, pose] of [[-1, state?.leftArm], [1, state?.rightArm]]) {
      if (!pose || pose.hidden) continue;
      const hand = computeHandFK(fCx, shoulderY, side, pose);
      const rg = ctx.createRadialGradient(hand.handX, hand.handY, 4, hand.handX, hand.handY, 64);
      rg.addColorStop(0.0, "rgba(210, 255, 255, 0.90)");
      rg.addColorStop(0.45, "rgba(70, 224, 255, 0.48)");
      rg.addColorStop(1.0, "rgba(40, 160, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(hand.handX, hand.handY, 64, 0, Math.PI * 2);
      ctx.fill();
      oval(ctx, "#F2C64B", hand.handX, hand.handY, 20, 20);
      oval(ctx, "#B6FFFF", hand.handX, hand.handY, 13, 13);
      oval(ctx, "#FFFFFF", hand.handX - 3, hand.handY - 3, 5, 5);
    }
  });
}

export function drawTobeyNanotechPalm(ctx, hand) {
  if (!hand) return;
  const x = finite(hand.handX, 0);
  const y = finite(hand.handY, 0);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 4, x, y, 82);
  g.addColorStop(0.0, "rgba(220, 255, 255, 0.92)");
  g.addColorStop(0.42, "rgba(82, 232, 255, 0.50)");
  g.addColorStop(1.0, "rgba(40, 150, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTobeyNanotechBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  drawSpideyClassicBackBase(ctx, fCx, hy, hw, hh, sy, "#D82E3A", "#7E1420", "#1D3B6E", "#0D1A33", "rgba(244, 200, 82, 0.45)", "#F2C64B", false, true);
  // Extra Stark back hex & gold waldo socket core
  ctx.save();
  drawHexPattern(ctx, fCx - 120, sy + 20, 240, 240, 20, "#6EF5FF", 0.30, 2);
  oval(ctx, "#F2C64B", fCx, sy + 148, 34, 34);
  oval(ctx, "#78F6FF", fCx, sy + 148, 22, 22);
  oval(ctx, "#FFFFFF", fCx - 6, sy + 142, 7, 7);
  ctx.restore();
}

// =========================================================================
// 4. TONY STANK (Tailored Suit, Tinted Gold Aviators, Goatee, Arc Reactor!)
// =========================================================================
export function drawTonyStankAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const pulse = 0.88 + 0.12 * Math.sin(finite(state?.sparkFrame, 0) * 0.4);
  ctx.save();
  const r = 240;
  const g = ctx.createRadialGradient(fCx, fHy + 275, 18, fCx, fHy + 275, r);
  g.addColorStop(0.0, `rgba(116, 244, 255, ${0.22 * pulse})`);
  g.addColorStop(1.0, "rgba(40, 170, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(fCx, fHy + 275, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTonyStankChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);

  // Sharp charcoal-navy tailored peak lapels framing sleek dark V-tee
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    pathFill(ctx, "#161A24", "M54 -4 L126 16 L104 128 L52 212 Z");
    pathFill(ctx, "#2E3546", "M60 4 L114 22 L92 108 L56 178 Z");
    ctx.restore();
  }
  // Crisp white pocket square + gold cuff tie-clip flex
  pathFill(ctx, "#F2F5FA", "M84 124 L106 106 L124 124 Z");
  ctx.strokeStyle = "#161A24";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(74, 126);
  ctx.lineTo(132, 126);
  ctx.stroke();

  // Glowing cyan Arc Reactor gleaming cleanly through chest!
  const ay = 104;
  const g = ctx.createRadialGradient(0, ay, 4, 0, ay, 62);
  g.addColorStop(0.0, "rgba(255, 255, 255, 0.98)");
  g.addColorStop(0.35, "rgba(118, 246, 255, 0.88)");
  g.addColorStop(0.7, "rgba(42, 178, 255, 0.34)");
  g.addColorStop(1.0, "rgba(32, 140, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, ay, 62, 0, Math.PI * 2);
  ctx.fill();

  oval(ctx, "#1E2A38", 0, ay, 30, 30);
  oval(ctx, "#7EF6FF", 0, ay, 24, 24);
  ctx.strokeStyle = "#1A3248";
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, ay + Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a) * 24, ay + Math.sin(a) * 24);
    ctx.stroke();
  }
  oval(ctx, "#FFFFFF", 0, ay, 11, 11);
  ctx.restore();
}

export function drawTonyStankHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Slicked-back sculpted espresso billionaire hair
  ctx.fillStyle = "#221814";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.49, fCy - hh * 0.14);
  ctx.quadraticCurveTo(fCx - hw * 0.52, fCy - hh * 0.58, fCx - hw * 0.08, fCy - hh * 0.60);
  ctx.quadraticCurveTo(fCx + hw * 0.36, fCy - hh * 0.62, fCx + hw * 0.49, fCy - hh * 0.14);
  ctx.quadraticCurveTo(fCx + hw * 0.18, fCy - hh * 0.38, fCx - hw * 0.12, fCy - hh * 0.36);
  ctx.quadraticCurveTo(fCx - hw * 0.36, fCy - hh * 0.32, fCx - hw * 0.49, fCy - hh * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#48362D";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.24, fCy - hh * 0.46);
  ctx.quadraticCurveTo(fCx + hw * 0.06, fCy - hh * 0.54, fCx + hw * 0.32, fCy - hh * 0.42);
  ctx.stroke();

  // Iconic gold-rimmed amber-tinted designer sunglasses (translucent so eyes shine behind!)
  const gy = fCy - hh * 0.04;
  for (const side of [-1, 1]) {
    const gx = fCx + side * hw * 0.185;
    ctx.fillStyle = "rgba(220, 146, 52, 0.34)";
    ctx.beginPath();
    ctx.roundRect(gx - 68, gy - 50, 136, 102, 28);
    ctx.fill();
    ctx.strokeStyle = "#E8BC48";
    ctx.lineWidth = 9;
    ctx.stroke();
    // Cool diagonal lens reflection
    ctx.fillStyle = "rgba(255, 248, 224, 0.42)";
    ctx.beginPath();
    ctx.ellipse(gx - 22, gy - 18, 28, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#E8BC48";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(fCx - 16, gy - 12);
  ctx.lineTo(fCx + 16, gy - 12);
  ctx.stroke();
  ctx.restore();
}

export function drawTonyStankBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  ctx.save();
  oval(ctx, "#221814", fCx, hy - hh * 0.04, hw * 0.50, hh * 0.51);
  oval(ctx, "#3E2E26", fCx - hw * 0.12, hy - hh * 0.24, hw * 0.24, hh * 0.14, -0.2);
  // Crisp suit back vent seam
  ctx.strokeStyle = "#10141C";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fCx, sy + 24);
  ctx.lineTo(fCx, sy + 290);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 5. TOM IRONBOY (Metallic Crimson/Navy/Gold Iron Spider)
// =========================================================================
export function drawTomIronboyChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#B82032", "#7C1222");

  // Glossy deep navy-blue metallic armor flanks
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const bg = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  bg.addColorStop(0.0, "#1C2E56");
  bg.addColorStop(1.0, "#0E172E");
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Shiny candy-apple crimson Iron Spider armor plate
  const rg = ctx.createLinearGradient(fCx - 90, sy, fCx + 90, hipY);
  rg.addColorStop(0.0, "#E62E44");
  rg.addColorStop(0.5, "#BE1830");
  rg.addColorStop(1.0, "#860E20");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(fCx - TORSO_W * 0.44, sy - 8);
  ctx.lineTo(fCx + TORSO_W * 0.44, sy - 8);
  ctx.lineTo(fCx + TORSO_W * 0.30, sy + 148);
  ctx.lineTo(fCx + TORSO_W * 0.24, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.24, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.30, sy + 148);
  ctx.closePath();
  ctx.fill();

  // Giant bold metallic gold Iron Spider emblem wrapping across torso!
  ctx.strokeStyle = "#F5CA4E";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + side * 20, sy + 92);
    ctx.lineTo(fCx + side * 86, sy + 32);
    ctx.lineTo(fCx + side * 144, sy - 6);
    ctx.moveTo(fCx + side * 22, sy + 114);
    ctx.lineTo(fCx + side * 102, sy + 76);
    ctx.lineTo(fCx + side * 168, sy + 38);
    ctx.moveTo(fCx + side * 22, sy + 132);
    ctx.lineTo(fCx + side * 110, sy + 162);
    ctx.lineTo(fCx + side * 160, sy + 240);
    ctx.moveTo(fCx + side * 16, sy + 146);
    ctx.lineTo(fCx + side * 78, sy + 220);
    ctx.lineTo(fCx + side * 108, hipY + 24);
    ctx.stroke();
  }
  pathFill(ctx, "#F5CA4E", `M${fCx} ${sy + 58} L${fCx + 28} ${sy + 110} L${fCx} ${sy + 166} L${fCx - 28} ${sy + 110} Z`);
  // Glossy candy-metal specular slash
  pathFill(ctx, "rgba(255,244,230,0.24)", `M${fCx - 120} ${sy + 20} L${fCx - 70} ${sy + 10} L${fCx - 110} ${sy + 130} L${fCx - 140} ${sy + 110} Z`);
  ctx.restore();
  ctx.restore();
}

export function drawTomIronboyPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawSpideyHeadBase(ctx, fCx, fCy, hw, hh, "#E62E44", "#8D1022", "rgba(245, 202, 78, 0.36)");
  drawSpideyLenses(ctx, fCx, fCy, hw, hh, state, {
    rimColor: "#1B2230",
    lensColor: "#D8F8FF",
    lensGlow: "rgba(92, 224, 255, 0.68)",
    style: "iron",
    rimWidth: 15,
  });
}

export function drawTomIronboyBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  drawSpideyClassicBackBase(ctx, fCx, hy, hw, hh, sy, "#E62E44", "#860E20", "#1C2E56", "#0E172E", "rgba(245, 202, 78, 0.36)", "#F5CA4E", false, true);
  // 4 metallic gold waldo socket hubs
  for (const [ox, oy] of [[-54, 88], [54, 88], [-64, 198], [64, 198]]) {
    oval(ctx, "#F5CA4E", fCx + ox, sy + oy, 16, 16);
    oval(ctx, "#6EF0FF", fCx + ox, sy + oy, 7, 7);
  }
}

// =========================================================================
// 6. ANDREW BUM (Taller Lanky Darker Navy/Crimson, Huge White Eyes)
// =========================================================================
export function drawAndrewBumChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#9A1C2C", "#68101C");

  traceTorsoPoly(ctx, fCx, sy, hipY);
  const bg = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  bg.addColorStop(0.0, "#1A2942");
  bg.addColorStop(1.0, "#0F192A");
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  const rg = ctx.createLinearGradient(fCx, sy, fCx, hipY);
  rg.addColorStop(0.0, "#B82436");
  rg.addColorStop(1.0, "#7C1624");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(fCx - TORSO_W * 0.42, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.42, sy - 10);
  ctx.lineTo(fCx + TORSO_W * 0.24, sy + 146);
  ctx.lineTo(fCx + TORSO_W * 0.19, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.19, hipY + 18);
  ctx.lineTo(fCx - TORSO_W * 0.24, sy + 146);
  ctx.closePath();
  ctx.fill();
  drawTorsoWebLines(ctx, fCx, sy, hipY, "rgba(62, 16, 26, 0.42)", 2.2);
  ctx.restore();

  // Elongated sleek spider emblem
  drawSpiderEmblem(ctx, fCx, sy + 132, 1.32, "#1C1A24", null, false, true);
  ctx.restore();
}

export function drawAndrewBumPostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawSpideyHeadBase(ctx, fCx, fCy, hw, hh, "#B82436", "#7A1522", "rgba(58, 16, 26, 0.40)");
  drawSpideyLenses(ctx, fCx, fCy, hw, hh, state, {
    rimColor: "#24222A",
    lensColor: "#FAF9F5",
    style: "andrew",
    rimWidth: 12,
  });
}

export function drawAndrewBumBack(ctx, cx, headCy, headW, headH, shoulderY) {
  drawSpideyClassicBackBase(
    ctx,
    finite(cx, TEX_W * 0.5),
    finite(headCy, 340),
    finite(headW, 405),
    finite(headH, 422),
    finite(shoulderY, 526),
    "#B82436",
    "#7A1522",
    "#1A2942",
    "#0F192A",
    "rgba(58, 16, 26, 0.40)",
    "#D43246",
    false,
    true
  );
}

// =========================================================================
// 7. WOLVERINE SHORT (Yellow/Blue X-Men Suit, Winged Cowl, Adamantium Claws!)
// =========================================================================
function drawClawTriplet(ctx, x, y, angle, side, length = 165) {
  ctx.save();
  ctx.translate(x, y);
  // Fan outward naturally from knuckles
  ctx.rotate(angle + (side < 0 ? 0.52 : -0.52));
  for (const [ox, lenScale, tilt] of [
    [-16, 0.90, -0.07],
    [0, 1.00, 0.0],
    [16, 0.90, 0.07],
  ]) {
    ctx.save();
    ctx.translate(ox, -10);
    ctx.rotate(tilt);
    const L = length * lenScale;
    // Cool brushed steel blade body (0 px black ink stroke!)
    pathFill(ctx, "#B6C4D4", `M-6 0 L6 0 L2.5 ${L * 0.72} L0 ${L} L-2.5 ${L * 0.72} Z`);
    // Bright razor-edge highlight ridge
    pathFill(ctx, "#F2F8FF", `M-1 0 L5.5 0 L2 ${L * 0.72} L0 ${L} Z`);
    // Subtle metallic knuckle socket
    oval(ctx, "#7D8B9E", 0, 2, 7, 5);
    ctx.restore();
  }
  ctx.restore();
}

export function drawWolverineShortChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E2A67E", "#BA825E");

  // Yellow X-Men armored tank torso
  traceTorsoPoly(ctx, fCx, sy, hipY);
  const yg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
  yg.addColorStop(0.0, "#F5CC32");
  yg.addColorStop(0.7, "#E6B420");
  yg.addColorStop(1.0, "#BE8C14");
  ctx.fillStyle = yg;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  // Royal blue side panels & tiger-stripe V wedges
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    pathFill(ctx, "#1E5298", "M108 -10 L185 -10 L185 340 L92 340 L118 190 Z");
    // Iconic sleek black/navy tiger stripes
    pathFill(ctx, "#1C2028", "M118 68 L34 94 L112 114 Z");
    pathFill(ctx, "#1C2028", "M114 146 L42 168 L108 188 Z");
    pathFill(ctx, "#1C2028", "M104 224 L50 240 L96 258 Z");
    ctx.restore();
  }
  // Subtle muscular pec shadow
  oval(ctx, "rgba(140, 88, 12, 0.16)", fCx - 48, sy + 96, 48, 28);
  oval(ctx, "rgba(140, 88, 12, 0.16)", fCx + 48, sy + 96, 48, 28);
  ctx.restore();

  // Flared blue shoulder pads framing sleeveless arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx, sy + 18);
    ctx.scale(side, 1);
    pathFill(ctx, "#1E5298", "M94 -22 L198 -2 L210 66 L108 58 Z");
    pathFill(ctx, "#3472C4", "M104 -14 L186 2 L192 22 L108 16 Z");
    ctx.restore();
  }

  // Iconic Red & Black X-Belt Buckle
  ctx.fillStyle = "#1E222A";
  ctx.fillRect(fCx - 178, hipY - 22, 356, 40);
  oval(ctx, "#C8222C", fCx, hipY - 2, 36, 30);
  ctx.strokeStyle = "#161A20";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - 18, hipY - 18);
  ctx.lineTo(fCx + 18, hipY + 14);
  ctx.moveTo(fCx + 18, hipY - 18);
  ctx.lineTo(fCx - 18, hipY + 14);
  ctx.stroke();
  ctx.restore();
}

export function drawWolverinePostMask(ctx, cx, cy, headW, headH, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);

  // Erase protruding side ear lobes cleanly behind black winged cowl cheek-guards
  eraseOuterEars(ctx, fCx, fCy, hw, hh, 0.525, 0.082, 0.115);

  // Subtle jaw stubble right underneath exposed cowl opening
  ctx.save();
  oval(ctx, "rgba(62, 46, 38, 0.24)", fCx, fCy + hh * 0.34, hw * 0.28, hh * 0.14);

  // Sweeping Wolverine winged black cowl fins (outside silhouette!)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx, fCy);
    ctx.scale(side, 1);
    pathFill(ctx, "#1B202A", "M84 -190 L228 -256 L248 -140 L188 -26 L124 -84 Z");
    pathFill(ctx, "#2C3442", "M110 -184 L214 -232 L220 -168 L138 -110 Z");
    ctx.restore();
  }

  // Yellow cowl crown helmet covering top & temples, leaving lower chin/mouth completely open!
  ctx.fillStyle = "#F5CC32";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.50, fCy + hh * 0.08);
  ctx.quadraticCurveTo(fCx - hw * 0.56, fCy - hh * 0.54, fCx, fCy - hh * 0.54);
  ctx.quadraticCurveTo(fCx + hw * 0.56, fCy - hh * 0.54, fCx + hw * 0.50, fCy + hh * 0.08);
  ctx.lineTo(fCx + hw * 0.36, fCy + hh * 0.12);
  ctx.quadraticCurveTo(fCx, fCy - hh * 0.04, fCx - hw * 0.36, fCy + hh * 0.12);
  ctx.closePath();
  ctx.fill();

  // Sharp black center cheek mask frame (extended subtly downward to cleanly cover temple edges!)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx, fCy);
    ctx.scale(side, 1);
    pathFill(ctx, "#1B202A", "M16 -24 L204 -108 L212 54 L136 108 L82 32 L16 -24 Z");
    ctx.restore();
  }

  // Fierce sharp triangular white X-Men eye slits reacting to expression
  const expr = state?.expression || "angry";
  const squash = (expr === "shock" || expr === "shocked") ? 1.18 : (expr === "annoyed" ? 0.72 : 0.92);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx + side * hw * 0.21, fCy - hh * 0.04);
    ctx.scale(side, squash);
    pathFill(ctx, "#FAF8F2", "M-58 14 L64 -42 L48 16 L-14 26 Z");
    ctx.restore();
  }
  ctx.restore();

  // FK-locked razor-sharp triple silver adamantium claws on BOTH hands!
  withUnTiltedBodyCoords(ctx, fCx, state, (shoulderY) => {
    for (const [side, pose] of [[-1, state?.leftArm], [1, state?.rightArm]]) {
      if (!pose || pose.hidden) continue;
      const hand = computeHandFK(fCx, shoulderY, side, pose);
      drawClawTriplet(ctx, hand.handX, hand.handY, hand.totalAngle, side, 168);
    }
  });
}

export function drawWolverineShortPalm(ctx, hand) {
  if (!hand) return;
  fourPointStar(ctx, "#FFFFFF", finite(hand.handX, 0) + 18, finite(hand.handY, 0) + 74, 22, 5, 0.2);
}

export function drawWolverineShortBack(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  // Yellow back w/ blue shoulder flanks & tiger stripes
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.fillStyle = "#E6B420";
  ctx.fill();
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY);
  ctx.clip();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    pathFill(ctx, "#1E5298", "M108 -10 L185 -10 L185 340 L92 340 Z");
    pathFill(ctx, "#1C2028", "M116 74 L38 98 L110 116 Z");
    pathFill(ctx, "#1C2028", "M112 152 L44 174 L106 192 Z");
    ctx.restore();
  }
  ctx.restore();
  // Erase protruding side ear lobes on Wolverine back view
  eraseOuterEars(ctx, fCx, hy, hw, hh, 0.525, 0.082, 0.115);
  // Winged cowl fins back
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fCx, hy);
    ctx.scale(side, 1);
    pathFill(ctx, "#1B202A", "M84 -190 L228 -256 L248 -140 L188 -26 L124 -84 Z");
    ctx.restore();
  }
  oval(ctx, "#F5CC32", fCx, hy - hh * 0.04, hw * 0.50, hh * 0.50);
  ctx.restore();
}

// =========================================================================
// 8. SUPPORTING CAST (Mr. Ditkovich, Marvel Glazers, MCU Writer, Studio Exec)
// =========================================================================
export function drawDitkovichChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);
  // Subtle rumpled plaid shirt grid underneath cardigan vest
  ctx.save();
  ctx.beginPath();
  ctx.rect(-46, 20, 92, 260);
  ctx.clip();
  ctx.strokeStyle = "rgba(116, 46, 38, 0.35)";
  ctx.lineWidth = 6;
  for (let gx = -40; gx <= 40; gx += 26) {
    ctx.beginPath(); ctx.moveTo(gx, 20); ctx.lineTo(gx, 280); ctx.stroke();
  }
  for (let gy = 48; gy <= 270; gy += 32) {
    ctx.beginPath(); ctx.moveTo(-48, gy); ctx.lineTo(48, gy); ctx.stroke();
  }
  ctx.restore();
  // Cardigan wooden buttons & brass landlord key peeking from pocket!
  for (const by of [118, 178, 238]) {
    oval(ctx, "#4A3222", 62, by, 8, 8);
  }
  oval(ctx, "#D4A638", 104, 152, 11, 11);
  ctx.fillStyle = "#D4A638";
  ctx.fillRect(101, 160, 6, 24);
  ctx.restore();
}

export function drawDitkovichComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Forehead annoyed crease lines & cheek stubble
  ctx.strokeStyle = "rgba(146, 98, 74, 0.38)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.20, fCy - hh * 0.34);
  ctx.lineTo(fCx + hw * 0.20, fCy - hh * 0.34);
  ctx.stroke();
  drawTiredEyeBags(ctx, fCx, fCy, hw, hh, "rgba(130, 88, 70, 0.28)");
  ctx.restore();
}

export function drawMarvelGlazerChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy + 132);
  // Subtle parody MCU fanboy chest emblem ("A" circle)
  oval(ctx, "#C92A2A", 0, 0, 56, 56);
  oval(ctx, "#1B2E4E", 0, 0, 42, 42);
  ctx.fillStyle = "#F5EFE4";
  ctx.font = "900 58px Poppins, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", 0, 3);
  ctx.restore();
}

export function drawGlazerBHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Subtle thin round tortoiseshell fanboy glasses (transparent so huge eyes pop!)
  const gy = fCy - hh * 0.04;
  const rx = hw * 0.20;
  const sp = hw * 0.195 * 1.84;
  ctx.strokeStyle = "#4E3422";
  ctx.lineWidth = 10;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(fCx + side * sp * 0.5, gy, rx, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(fCx - 12, gy - 4);
  ctx.lineTo(fCx + 12, gy - 4);
  ctx.stroke();
  ctx.restore();
}

export function drawGlazerBChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);
  // Hoodie strings + tiny yellow "MCU #1" fan pin
  ctx.strokeStyle = "#AEB8C8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-36, 18); ctx.lineTo(-40, 108);
  ctx.moveTo(36, 18); ctx.lineTo(38, 96);
  ctx.stroke();
  oval(ctx, "#F2C64B", 76, 98, 20, 20);
  ctx.fillStyle = "#1A2230";
  ctx.font = "900 18px Poppins, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("1", 76, 100);
  ctx.restore();
}

export function drawMcuWriterComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  drawTiredEyeBags(ctx, fCx, fCy, hw, hh, "rgba(104, 72, 92, 0.36)");
  // 5 o'clock coffee stubble
  oval(ctx, "rgba(74, 58, 48, 0.22)", fCx, fCy + hh * 0.34, hw * 0.26, hh * 0.13);
}

export function drawMcuWriterChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);
  // Coffee ring stain + pocket pens!
  oval(ctx, "rgba(116, 72, 42, 0.20)", -66, 178, 32, 24, 0.2);
  ctx.fillStyle = "#F0ECE4";
  ctx.strokeStyle = "#C9C0B0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(68, 114, 52, 58, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2A5E9E";
  ctx.fillRect(80, 90, 8, 28);
  ctx.fillStyle = "#C92A2A";
  ctx.fillRect(96, 86, 8, 32);
  ctx.restore();
}

export function drawMcuWriterHair(ctx, cx, cy, headW, headH) {
  drawMessyHair(ctx, finite(cx, TEX_W * 0.5), finite(cy, 340), finite(headW, 405), finite(headH, 422), "#4A3628", "#6C503C", true);
}

export function drawStudioExecChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  ctx.save();
  ctx.translate(fCx, sy);
  // Crisp executive suit lapels + gold tie bar + gold pocket square
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    pathFill(ctx, "#20242E", "M48 -2 L120 18 L96 130 L50 202 Z");
    pathFill(ctx, "#353C4C", "M54 6 L108 24 L86 112 L52 174 Z");
    ctx.restore();
  }
  ctx.fillStyle = "#F9E076";
  ctx.fillRect(-18, 134, 36, 7);
  pathFill(ctx, "#E8BA44", "M84 122 L106 102 L124 122 Z");
  ctx.restore();
}

export function drawStudioExecHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Slicked-back salt-and-pepper Hollywood exec hair
  ctx.fillStyle = "#2E323C";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.49, fCy - hh * 0.14);
  ctx.quadraticCurveTo(fCx - hw * 0.52, fCy - hh * 0.60, fCx, fCy - hh * 0.60);
  ctx.quadraticCurveTo(fCx + hw * 0.52, fCy - hh * 0.60, fCx + hw * 0.49, fCy - hh * 0.14);
  ctx.quadraticCurveTo(fCx + hw * 0.14, fCy - hh * 0.36, fCx - hw * 0.14, fCy - hh * 0.36);
  ctx.closePath();
  ctx.fill();
  for (const side of [-1, 1]) {
    oval(ctx, "#C8CFD8", fCx + side * hw * 0.44, fCy - hh * 0.14, 15, 34, side * -0.15);
  }
  ctx.restore();
}
