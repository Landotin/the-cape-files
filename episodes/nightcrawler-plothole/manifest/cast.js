// Canon-accurate 0px-lineless 2.5D cutout cast for episodes/nightcrawler-plothole/
// Exact Rover Explains / South Park paper-theater proportions & zero outer ink strokes.
// Hook contract (engine/rig/cutout_character.js):
//   - drawAura(ctx, cx, headCy, state)
//   - drawChest(ctx, cx, shoulderY)              [no state arg]
//   - drawComplexion(ctx, cx, cy, headW, headH, state)
//   - drawHelmet(ctx, cx, cy, headW, headH)      [no state arg]
//   - drawPostMask(ctx, cx, cy, headW, headH, state)
//   - drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state)

const ADULT_HEAD_W = 405;
const ADULT_HEAD_H = 422;
const ADULT_TORSO_W = 335;
const ADULT_TORSO_H = 335;

function shadeHex(hex, factor = 0.8) {
  const c = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function rrect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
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

function computeHandFK(cx, shoulderY, side, armPose) {
  const sx = cx + side * ADULT_TORSO_W * 0.46;
  const sy = shoulderY + 34;
  const upperLen = ADULT_TORSO_H * 0.38;
  const foreLen = ADULT_TORSO_H * 0.34;
  const sAng = armPose?.shoulder ?? side * -0.16;
  const eAng = armPose?.elbow ?? side * 0.10;
  const elbowX = sx - Math.sin(sAng) * upperLen;
  const elbowY = sy + Math.cos(sAng) * upperLen;
  const totalAngle = sAng + eAng;
  const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
  const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
  return { sx, sy, elbowX, elbowY, handX, handY, totalAngle, side };
}

function undoHeadTilt(ctx, cx, shoulderY, headTilt) {
  if (!headTilt) return;
  ctx.translate(cx, shoulderY - 12);
  ctx.rotate(-headTilt);
  ctx.translate(-cx, -(shoulderY - 12));
}

function drawTallyGroup(ctx, x, y, scale = 1, angle = 0, color = "rgba(224,234,248,0.88)", lineWidth = 3.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const dx of [-12, -4, 4, 12]) {
    ctx.moveTo(dx, -11);
    ctx.lineTo(dx + 1, 11);
  }
  ctx.moveTo(-16, 8);
  ctx.lineTo(16, -8);
  ctx.stroke();
  ctx.restore();
}

function drawElfEars(ctx, cx, cy, headW, headH, skinColor, isBack = false) {
  ctx.save();
  const darkInner = shadeHex(skinColor, 0.72);
  const midShade = shadeHex(skinColor, 0.88);
  for (const side of [-1, 1]) {
    ctx.fillStyle = isBack ? midShade : skinColor;
    ctx.beginPath();
    ctx.moveTo(cx + side * headW * 0.42, cy - headH * 0.05);
    ctx.quadraticCurveTo(cx + side * headW * 0.56, cy - headH * 0.11, cx + side * headW * 0.69, cy - headH * 0.15);
    ctx.quadraticCurveTo(cx + side * headW * 0.62, cy + headH * 0.04, cx + side * headW * 0.52, cy + headH * 0.13);
    ctx.lineTo(cx + side * headW * 0.42, cy + headH * 0.12);
    ctx.closePath();
    ctx.fill();

    if (!isBack) {
      ctx.fillStyle = darkInner;
      ctx.beginPath();
      ctx.moveTo(cx + side * headW * 0.49, cy - headH * 0.02);
      ctx.quadraticCurveTo(cx + side * headW * 0.58, cy - headH * 0.06, cx + side * headW * 0.63, cy - headH * 0.09);
      ctx.quadraticCurveTo(cx + side * headW * 0.58, cy + headH * 0.03, cx + side * headW * 0.51, cy + headH * 0.06);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawNightcrawlerSweptHair(ctx, cx, cy, headW, headH, isBack = false) {
  ctx.save();
  const base = "#282E47";
  const dark = "#1B1F33";
  const silver = "#AEB8CA";
  const silverSoft = "#7B869E";

  if (isBack) {
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.ellipse(cx, cy - headH * 0.04, headW * 0.50, headH * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    // Swept nape curls
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.44, cy + headH * 0.16);
    ctx.quadraticCurveTo(cx - headW * 0.24, cy + headH * 0.52, cx, cy + headH * 0.44);
    ctx.quadraticCurveTo(cx + headW * 0.26, cy + headH * 0.52, cx + headW * 0.44, cy + headH * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = silverSoft;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.36, cy - headH * 0.18);
      ctx.quadraticCurveTo(cx + s * headW * 0.28, cy + headH * 0.04, cx + s * headW * 0.34, cy + headH * 0.22);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Swept-back Alan Cumming hair crown + flared side wings (sharp organic silhouette)
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(cx - headW * 0.46, cy - headH * 0.14);
  ctx.lineTo(cx - headW * 0.52, cy - headH * 0.34);
  ctx.quadraticCurveTo(cx - headW * 0.46, cy - headH * 0.50, cx - headW * 0.30, cy - headH * 0.55);
  ctx.quadraticCurveTo(cx - headW * 0.12, cy - headH * 0.68, cx + headW * 0.06, cy - headH * 0.59);
  ctx.quadraticCurveTo(cx + headW * 0.24, cy - headH * 0.69, cx + headW * 0.42, cy - headH * 0.50);
  ctx.lineTo(cx + headW * 0.52, cy - headH * 0.33);
  ctx.lineTo(cx + headW * 0.46, cy - headH * 0.14);
  ctx.quadraticCurveTo(cx + headW * 0.34, cy - headH * 0.35, cx + headW * 0.06, cy - headH * 0.32);
  ctx.quadraticCurveTo(cx - headW * 0.16, cy - headH * 0.42, cx - headW * 0.34, cy - headH * 0.32);
  ctx.closePath();
  ctx.fill();

  // Subtle dark layered wave tufts inside hair crown
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx - headW * 0.22, cy - headH * 0.46);
  ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.58, cx + headW * 0.16, cy - headH * 0.45);
  ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.51, cx - headW * 0.22, cy - headH * 0.46);
  ctx.closePath();
  ctx.fill();

  // Crisp subtle silver/grey Alan Cumming temple wedges (tapered, never forming a helmet ring!)
  ctx.fillStyle = silver;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * headW * 0.46, cy - headH * 0.16);
    ctx.quadraticCurveTo(cx + s * headW * 0.49, cy - headH * 0.28, cx + s * headW * 0.39, cy - headH * 0.39);
    ctx.quadraticCurveTo(cx + s * headW * 0.42, cy - headH * 0.25, cx + s * headW * 0.41, cy - headH * 0.18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = silverSoft;
  ctx.beginPath();
  ctx.moveTo(cx - headW * 0.24, cy - headH * 0.47);
  ctx.quadraticCurveTo(cx - headW * 0.06, cy - headH * 0.57, cx + headW * 0.08, cy - headH * 0.52);
  ctx.quadraticCurveTo(cx - headW * 0.05, cy - headH * 0.52, cx - headW * 0.24, cy - headH * 0.47);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAdamantiumClaws(ctx, hand) {
  ctx.save();
  ctx.translate(hand.handX, hand.handY);
  ctx.rotate(hand.totalAngle);
  // Subtle knuckle ports on back of hand
  ctx.fillStyle = "#1E2430";
  for (const ox of [-15, 0, 15]) {
    ctx.beginPath();
    ctx.ellipse(ox, 18, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Three gleaming curved metallic adamantium blades projecting forward along forearm axis
  for (const ox of [-15, 0, 15]) {
    const len = ox === 0 ? 154 : 138;
    const sway = ox * 0.25;
    const bGrad = ctx.createLinearGradient(ox - 5, 16, ox + 5, 16 + len);
    bGrad.addColorStop(0, "#94A3B8");
    bGrad.addColorStop(0.55, "#E2E8F0");
    bGrad.addColorStop(1, "#FFFFFF");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(ox - 5, 18);
    ctx.quadraticCurveTo(ox + sway - 4.5, 18 + len * 0.55, ox + sway * 1.4, 18 + len);
    ctx.quadraticCurveTo(ox + sway + 4.5, 18 + len * 0.55, ox + 5, 18);
    ctx.closePath();
    ctx.fill();

    // Sharp metallic bevel ridge highlight
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ox - 1.2, 22);
    ctx.quadraticCurveTo(ox + sway - 1, 18 + len * 0.52, ox + sway * 1.35, 18 + len - 6);
    ctx.stroke();

    // Underside shadow facet
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox + 2.8, 22);
    ctx.quadraticCurveTo(ox + sway + 2.6, 18 + len * 0.52, ox + sway * 1.35, 18 + len - 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBamfSmoke(ctx, cx, shoulderY, headCy, fade = false) {
  ctx.save();
  const alphaMul = fade ? 0.56 : 1.0;
  // Soft radial sulfur puff halo strictly clamped <= 310px so zero hard canvas edge clipping
  const halo = ctx.createRadialGradient(cx, shoulderY - 30, 16, cx, shoulderY - 30, 310);
  halo.addColorStop(0, `rgba(91, 33, 182, ${0.42 * alphaMul})`);
  halo.addColorStop(0.42, `rgba(76, 29, 149, ${0.28 * alphaMul})`);
  halo.addColorStop(0.78, `rgba(59, 7, 100, ${0.12 * alphaMul})`);
  halo.addColorStop(1, "rgba(46, 16, 101, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, shoulderY - 30, 310, 0, Math.PI * 2);
  ctx.fill();

  // Large overlapping wispy sulfur mist plumes (no separated polka-dots!)
  const puffs = [
    [-165, headCy + 45, 138, "rgba(88,28,135,0.34)"],
    [172, headCy + 28, 132, "rgba(107,33,168,0.30)"],
    [-190, shoulderY + 125, 148, "rgba(67,20,126,0.38)"],
    [188, shoulderY + 138, 142, "rgba(76,29,149,0.36)"],
    [-110, shoulderY + 235, 128, "rgba(91,33,182,0.28)"],
    [118, shoulderY + 225, 132, "rgba(109,40,217,0.28)"],
    [0, headCy - 115, 124, "rgba(124,58,237,0.22)"],
  ];
  for (const [dx, py, r, col] of puffs) {
    const pg = ctx.createRadialGradient(cx + dx, py, r * 0.08, cx + dx, py, r);
    pg.addColorStop(0, col);
    pg.addColorStop(0.55, col.replace(/[\d.]+\)$/, "0.14)"));
    pg.addColorStop(1, "rgba(76,29,149,0)");
    ctx.globalAlpha = alphaMul;
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cx + dx, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!fade) {
    // Subtle soft drifting sulfur embers only during full bamf burst
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = "#C4B5FD";
    for (const [dx, dy, sr] of [[-205, -135, 4.5], [212, -108, 4], [-232, 70, 5], [228, 42, 4.5], [-118, -238, 3.8], [132, -226, 3.8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, shoulderY + dy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSpiderWebGrid(ctx, cx, cy, rx, ry, silver = "#CFD8E3", shadow = "rgba(90,14,18,0.52)") {
  const spokes = 14;
  // Pass 1: subtle dark embossed shadow underneath silver raised webbing
  ctx.save();
  ctx.lineCap = "round";
  for (const pass of [
    { offY: 2.2, color: shadow, lw: 4.4 },
    { offY: 0, color: silver, lw: 3.1 },
  ]) {
    ctx.strokeStyle = pass.color;
    ctx.lineWidth = pass.lw;
    // Radial spokes
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 - Math.PI * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14 + pass.offY);
      ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + pass.offY);
      ctx.stroke();
    }
    // Concentric scalloped web rings
    for (const frac of [0.22, 0.42, 0.62, 0.82]) {
      ctx.beginPath();
      for (let i = 0; i <= spokes; i++) {
        const a0 = (i / spokes) * Math.PI * 2 - Math.PI * 0.5;
        const a1 = ((i + 1) / spokes) * Math.PI * 2 - Math.PI * 0.5;
        const am = (a0 + a1) * 0.5;
        const px = cx + Math.cos(a0) * rx * frac;
        const py = cy + Math.sin(a0) * ry * frac + pass.offY;
        const cpx = cx + Math.cos(am) * rx * (frac * 0.90);
        const cpy = cy + Math.sin(am) * ry * (frac * 0.90) + pass.offY;
        const nx = cx + Math.cos(a1) * rx * frac;
        const ny = cy + Math.sin(a1) * ry * frac + pass.offY;
        if (i === 0) ctx.moveTo(px, py);
        if (i < spokes) ctx.quadraticCurveTo(cpx, cpy, nx, ny);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRaimiSpiderEmblem(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  // Subtle highlight bevel shadow under gunmetal/black spider
  for (const pass of [
    { ox: 0, oy: 2, fill: "#64748B", stroke: "#64748B", sw: 2.5 },
    { ox: 0, oy: 0, fill: "#181B22", stroke: "#181B22", sw: 1.5 },
  ]) {
    ctx.fillStyle = pass.fill;
    ctx.strokeStyle = pass.stroke;
    ctx.lineCap = "round";
    ctx.lineJoin = "miter";

    // Angular faceted Raimi thorax + elongated diamond abdomen
    ctx.beginPath();
    ctx.moveTo(pass.ox, -28 + pass.oy);
    ctx.lineTo(pass.ox + 10, -14 + pass.oy);
    ctx.lineTo(pass.ox + 7, -2 + pass.oy);
    ctx.lineTo(pass.ox + 14, 16 + pass.oy);
    ctx.lineTo(pass.ox, 44 + pass.oy);
    ctx.lineTo(pass.ox - 14, 16 + pass.oy);
    ctx.lineTo(pass.ox - 7, -2 + pass.oy);
    ctx.lineTo(pass.ox - 10, -14 + pass.oy);
    ctx.closePath();
    ctx.fill();

    // 4 sharp jagged swept legs per side
    ctx.lineWidth = 6.4 + pass.sw;
    const upperLegs = [
      [[8, -14], [30, -34], [24, -64]],
      [[9, -8], [46, -24], [54, -56]],
    ];
    const lowerLegs = [
      [[9, -1], [48, 8], [62, 46]],
      [[10, 6], [34, 24], [34, 62]],
    ];
    for (const s of [-1, 1]) {
      for (const pts of [...upperLegs, ...lowerLegs]) {
        ctx.beginPath();
        ctx.moveTo(s * pts[0][0] + pass.ox, pts[0][1] + pass.oy);
        ctx.lineTo(s * pts[1][0] + pass.ox, pts[1][1] + pass.oy);
        ctx.lineTo(s * pts[2][0] + pass.ox, pts[2][1] + pass.oy);
        ctx.stroke();
      }
    }
  }
  // Tiny subtle metallic ridge gleam on center spider body
  ctx.fillStyle = "rgba(180,196,216,0.45)";
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 26);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const CAST = {
  nightcrawler: {
    height: 1.75,
    skinColor: "#2D448E",
    eyeColor: "#F6D43D",
    browColor: "#1E2238",
    hair: { style: "swept", color: "#282E47" },
    torsoColor: "#1E212E",
    beltColor: "#8A1F28",
    buckleColor: "#C9A652",
    sleeveColor: "#1E212E",
    pantsColor: "#181B26",
    bootColor: "#11131A",
    emissiveLift: 0.03,
    drawAura(ctx, cx, headCy, state) {
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      const hipY = shoulderY + ADULT_TORSO_H - 22;
      const isLimp = state.cue === "limp_tail" || state.expression === "sleep";

      // Optional sulfur bamf smoke behind Kurt
      if (state.cue === "bamf" || state.cue === "bamf_smoke" || state.cue === "bamf_fade") {
        drawBamfSmoke(ctx, cx, shoulderY, headCy, state.cue === "bamf_fade");
      }

      // Curled spade-tipped prehensile indigo-blue tail rising cleanly behind lower torso
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (isLimp) {
        // Sad limp resting tail curving downward onto floor (kept fully inside canvas)
        ctx.strokeStyle = "#1D2C61";
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.moveTo(cx + 36, hipY - 12);
        ctx.bezierCurveTo(cx + 140, hipY + 18, cx + 198, hipY + 120, cx + 236, hipY + 188);
        ctx.stroke();

        ctx.strokeStyle = "#2D448E";
        ctx.lineWidth = 20;
        ctx.stroke();

        ctx.fillStyle = "#2D448E";
        ctx.beginPath();
        ctx.moveTo(cx + 228, hipY + 178);
        ctx.lineTo(cx + 278, hipY + 178);
        ctx.lineTo(cx + 272, hipY + 216);
        ctx.lineTo(cx + 234, hipY + 202);
        ctx.closePath();
        ctx.fill();
      } else {
        // Lively curling acrobatic tail rising behind right side of torso
        ctx.strokeStyle = "#1D2C61";
        ctx.lineWidth = 30;
        ctx.beginPath();
        ctx.moveTo(cx + 30, hipY - 18);
        ctx.bezierCurveTo(cx + 195, hipY + 8, cx + 268, hipY - 140, cx + 208, hipY - 295);
        ctx.bezierCurveTo(cx + 184, hipY - 350, cx + 248, hipY - 388, cx + 286, hipY - 344);
        ctx.stroke();

        ctx.strokeStyle = "#2D448E";
        ctx.lineWidth = 22;
        ctx.stroke();

        // Subtle bright highlight along upper tail curve
        ctx.strokeStyle = "#4865BF";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx + 62, hipY - 18);
        ctx.bezierCurveTo(cx + 190, hipY - 20, cx + 252, hipY - 145, cx + 204, hipY - 292);
        ctx.stroke();

        // Sharp iconic spade tip at end of tail
        ctx.save();
        ctx.translate(cx + 288, hipY - 340);
        ctx.rotate(1.18);
        ctx.fillStyle = "#2D448E";
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.quadraticCurveTo(28, -4, 18, 22);
        ctx.quadraticCurveTo(6, 12, 0, 26);
        ctx.quadraticCurveTo(-6, 12, -18, 22);
        ctx.quadraticCurveTo(-28, -4, 0, -34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#1D2C61";
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(10, 12);
        ctx.lineTo(0, 20);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      const topW = ADULT_TORSO_W * 0.92;
      // Cover default civilian shirt collar/buttons with matte charcoal suit panel
      ctx.fillStyle = "#1E212E";
      rrect(ctx, cx - 58, shoulderY - 2, 116, 210, 14);
      ctx.fill();

      // Subtle white Catholic clerical collar notch beneath chin
      ctx.fillStyle = "#E8EEF5";
      rrect(ctx, cx - 30, shoulderY - 6, 60, 24, 6);
      ctx.fill();
      ctx.fillStyle = "#1E212E";
      ctx.fillRect(cx - 26, shoulderY + 12, 52, 10);

      // Iconic classic crimson V-trim sweeping from both shoulders to waist center point
      ctx.shadowColor = "rgba(10,12,20,0.22)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = "#A31C2A";
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.48, shoulderY + 14);
      ctx.lineTo(cx - topW * 0.16, shoulderY + 12);
      ctx.lineTo(cx, shoulderY + 150);
      ctx.lineTo(cx + topW * 0.16, shoulderY + 12);
      ctx.lineTo(cx + topW * 0.48, shoulderY + 14);
      ctx.lineTo(cx + topW * 0.48, shoulderY + 74);
      ctx.lineTo(cx, shoulderY + 266);
      ctx.lineTo(cx - topW * 0.48, shoulderY + 74);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";

      // Crisp inner highlight & seam inside crimson V-trim
      ctx.strokeStyle = "#CF2E3E";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.42, shoulderY + 28);
      ctx.lineTo(cx, shoulderY + 236);
      ctx.lineTo(cx + topW * 0.42, shoulderY + 28);
      ctx.stroke();

      ctx.strokeStyle = "#6F111B";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, shoulderY + 152);
      ctx.lineTo(cx, shoulderY + 264);
      ctx.stroke();

      // Subtle tactical brushed-steel vest badge (where shrapnel embeds cleanly!)
      ctx.fillStyle = "#334155";
      rrect(ctx, cx - 80, shoulderY + 106, 48, 34, 6);
      ctx.fill();
      ctx.fillStyle = "#64748B";
      ctx.fillRect(cx - 72, shoulderY + 114, 32, 6);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(cx - 72, shoulderY + 126, 20, 4);

      // Subtle crimson shoulder pip strips
      ctx.fillStyle = "#A31C2A";
      rrect(ctx, cx - topW * 0.46, shoulderY + 18, 28, 12, 4);
      ctx.fill();
      rrect(ctx, cx + topW * 0.46 - 28, shoulderY + 18, 28, 12, 4);
      ctx.fill();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH, state) {
      // Pointed elf ears blended invisibly over rounded side ears
      drawElfEars(ctx, cx, cy, headW, headH, "#2D448E", false);

      ctx.save();
      // Subtle Alan Cumming grey/silver sideburn streaks at outer cheek edge
      ctx.fillStyle = "rgba(176,188,208,0.68)";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.42, cy - headH * 0.16);
        ctx.quadraticCurveTo(cx + s * headW * 0.48, cy - headH * 0.04, cx + s * headW * 0.43, cy + headH * 0.12);
        ctx.lineTo(cx + s * headW * 0.39, cy + headH * 0.04);
        ctx.closePath();
        ctx.fill();
      }

      if (state.cue === "tattoos_max") {
        // Hilarious S11 gag: blanket forehead, temples, cheeks & chin in neat silver tally marks!
        const spots = [
          // Forehead rows
          [-0.24, -0.34, 0.85, -0.06], [-0.08, -0.37, 0.85, 0.04], [0.08, -0.37, 0.85, -0.03], [0.24, -0.34, 0.85, 0.07],
          [-0.31, -0.24, 0.78, -0.10], [-0.15, -0.27, 0.80, 0.02], [0.01, -0.28, 0.80, -0.04], [0.17, -0.27, 0.80, 0.05], [0.32, -0.24, 0.78, 0.10],
          // Temple flanks (clear of cream sclera)
          [-0.40, -0.10, 0.72, -0.18], [-0.41, 0.02, 0.72, -0.08], [0.40, -0.10, 0.72, 0.16], [0.41, 0.02, 0.72, 0.09],
          // Full cheeks
          [-0.34, 0.16, 0.84, -0.08], [-0.18, 0.18, 0.84, 0.05], [0.18, 0.18, 0.84, -0.05], [0.34, 0.16, 0.84, 0.09],
          [-0.29, 0.29, 0.82, -0.05], [-0.19, 0.34, 0.78, 0.08], [0.19, 0.34, 0.78, -0.07], [0.29, 0.29, 0.82, 0.05],
          // Chin row
          [-0.09, 0.40, 0.78, -0.03], [0.08, 0.40, 0.78, 0.04], [0.0, 0.46, 0.68, 0.02],
        ];
        for (const [ox, oy, sc, ang] of spots) {
          drawTallyGroup(ctx, cx + headW * ox, cy + headH * oy, sc, ang, "rgba(235,243,255,0.92)");
        }
      } else {
        // Subtle noble engraved X2 sin-mark tally lines on cheeks & brow center
        ctx.strokeStyle = "rgba(218, 228, 248, 0.72)";
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        for (const s of [-1, 1]) {
          // Delicate cheekbone arcs
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.28, cy + headH * 0.16);
          ctx.lineTo(cx + s * headW * 0.30, cy + headH * 0.25);
          ctx.moveTo(cx + s * headW * 0.33, cy + headH * 0.15);
          ctx.lineTo(cx + s * headW * 0.35, cy + headH * 0.23);
          ctx.moveTo(cx + s * headW * 0.25, cy + headH * 0.22);
          ctx.lineTo(cx + s * headW * 0.38, cy + headH * 0.19);
          ctx.stroke();
        }
        // Subtle brow center diamond notches
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy - headH * 0.33);
        ctx.lineTo(cx - 9, cy - headH * 0.27);
        ctx.moveTo(cx + 10, cy - headH * 0.33);
        ctx.lineTo(cx + 9, cy - headH * 0.27);
        ctx.stroke();
      }
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      const shoulderY = cy + headH * 0.44;
      // Rich Alan Cumming swept hair with silver streaks over default _drawHair cap
      drawNightcrawlerSweptHair(ctx, cx, cy, headW, headH, false);

      // Extra high forehead tally marks over hair edges when tattoos_max is active
      if (state.cue === "tattoos_max") {
        drawTallyGroup(ctx, cx - headW * 0.18, cy - headH * 0.32, 0.72, -0.06, "rgba(241,245,255,0.95)");
        drawTallyGroup(ctx, cx + headW * 0.18, cy - headH * 0.32, 0.72, 0.06, "rgba(241,245,255,0.95)");
        drawTallyGroup(ctx, cx, cy - headH * 0.33, 0.76, 0.01, "rgba(241,245,255,0.95)");
        drawTallyGroup(ctx, cx - headW * 0.41, cy + headH * 0.06, 0.65, -0.14, "rgba(235,243,255,0.92)");
        drawTallyGroup(ctx, cx + headW * 0.41, cy + headH * 0.06, 0.65, 0.14, "rgba(235,243,255,0.92)");
      }

      // Optional golden angelic halo ring for the sunlit chapel shot (S10–S11)
      if (state.cue === "angel") {
        ctx.save();
        const hy = cy - headH * 0.68;
        const glow = ctx.createRadialGradient(cx, hy, 18, cx, hy, 200);
        glow.addColorStop(0, "rgba(245, 158, 11, 0.44)");
        glow.addColorStop(0.50, "rgba(217, 119, 6, 0.20)");
        glow.addColorStop(1, "rgba(180, 83, 9, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(cx, hy, 200, 78, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle soft dark-amber rim for sharp contrast against bright rose window
        ctx.strokeStyle = "rgba(146, 64, 14, 0.72)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.ellipse(cx, hy + 1, headW * 0.37, 21, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Rich warm gold core
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.ellipse(cx, hy, headW * 0.37, 20, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Bright amber-gold upper sheen highlight
        ctx.strokeStyle = "#FBBF24";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(cx, hy - 2, headW * 0.37, 19, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Torso-anchored state overlays (undo headTilt so props stay locked to chest/forearm!)
      if (state.cue === "shrapnel" || state.cue === "sin_arm") {
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state.headTilt);

        if (state.cue === "shrapnel") {
          // Enlarged (~1.4x) metallic silver shrapnel shard embedded in chest vest badge (S23/S25-S27!)
          const sx = cx - 54;
          const sy = shoulderY + 124;

          // Subtle jagged dark crimson tunic tear ring
          ctx.fillStyle = "#5E0E14";
          ctx.beginPath();
          ctx.moveTo(sx - 24, sy - 6);
          ctx.lineTo(sx - 10, sy - 16);
          ctx.lineTo(sx + 14, sy - 12);
          ctx.lineTo(sx + 25, sy + 4);
          ctx.lineTo(sx + 12, sy + 18);
          ctx.lineTo(sx - 14, sy + 15);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#991B1B";
          ctx.beginPath();
          ctx.ellipse(sx + 1, sy + 1, 18, 9.5, -0.30, 0, Math.PI * 2);
          ctx.fill();

          // Dark clean entry notch right under metal base
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.ellipse(sx - 1, sy, 14, 6.5, -0.32, 0, Math.PI * 2);
          ctx.fill();

          // Upper bright beveled silver blade facet (~1.4x bigger!)
          const sg = ctx.createLinearGradient(sx - 80, sy - 56, sx + 10, sy + 6);
          sg.addColorStop(0, "#FFFFFF");
          sg.addColorStop(0.45, "#CBD5E1");
          sg.addColorStop(1, "#64748B");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx - 2, sy + 3);
          ctx.lineTo(sx - 82, sy - 54);
          ctx.lineTo(sx - 28, sy - 44);
          ctx.lineTo(sx + 13, sy - 5);
          ctx.closePath();
          ctx.fill();

          // Crisp dark steel lower facet for razor 3D read under red X-Jet beacon
          ctx.fillStyle = "#1E293B";
          ctx.beginPath();
          ctx.moveTo(sx - 2, sy + 3);
          ctx.lineTo(sx - 82, sy - 54);
          ctx.lineTo(sx - 34, sy + 1);
          ctx.lineTo(sx - 4, sy + 10);
          ctx.closePath();
          ctx.fill();

          // Bright crisp edge specular highlight
          ctx.strokeStyle = "#F8FAFC";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(sx - 78, sy - 51);
          ctx.lineTo(sx + 1, sy - 1);
          ctx.stroke();
        }

        if (state.cue === "sin_arm" && !state.hideRightArm && !state.rightArm?.hidden) {
          // S12 closeup: rolled-up bare indigo forearm with bold thick white/silver ||||/ tally marks!
          const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
          ctx.save();
          ctx.translate(rh.elbowX, rh.elbowY);
          ctx.rotate(rh.totalAngle);

          // Bare blue forearm skin patch
          const aGrad = ctx.createLinearGradient(-25, 0, 25, 0);
          aGrad.addColorStop(0, "#3552A8");
          aGrad.addColorStop(0.7, "#2D448E");
          aGrad.addColorStop(1, "#1E2E66");
          ctx.fillStyle = aGrad;
          rrect(ctx, -24.5, 16, 49, 98, 12);
          ctx.fill();

          // Rolled charcoal sleeve cuff fold
          ctx.fillStyle = "#131620";
          rrect(ctx, -26, 6, 52, 16, 6);
          ctx.fill();

          // Engraved subtle shadow + bold bright-white/silver ||||/ tally marks
          drawTallyGroup(ctx, 0, 42, 0.90, -0.05, "#111A3D", 7.2);
          drawTallyGroup(ctx, 0, 40, 0.90, -0.05, "#F8FAFC", 4.8);
          drawTallyGroup(ctx, 0, 74, 0.92, 0.06, "#111A3D", 7.2);
          drawTallyGroup(ctx, 0, 72, 0.92, 0.06, "#FFFFFF", 4.8);
          drawTallyGroup(ctx, 0, 102, 0.78, -0.03, "#111A3D", 6.2);
          drawTallyGroup(ctx, 0, 100, 0.78, -0.03, "#E2E8F0", 4.0);
          ctx.restore();
        }
        ctx.restore();
      }
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
      ctx.save();
      ctx.fillStyle = "#1E212E";
      rrect(ctx, cx - 56, shoulderY - 2, 112, 210, 12);
      ctx.fill();
      ctx.restore();
      drawElfEars(ctx, cx, headCy, headW, headH, "#2D448E", true);
      drawNightcrawlerSweptHair(ctx, cx, headCy, headW, headH, true);
    },
  },

  cyclops: {
    height: 1.83,
    skinColor: "#D89570",
    eyeColor: "#D92626",
    browColor: "#4A2E1E",
    hair: { style: "short", color: "#5C3A26" },
    torsoColor: "#1E3A6D",
    beltColor: "#D9A929",
    buckleColor: "#E5B93B",
    sleeveColor: "#1E3A6D",
    pantsColor: "#192F59",
    bootColor: "#D9A929",
    gloveColor: "#D9A929",
    emissiveLift: 0.03,
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      const topW = ADULT_TORSO_W * 0.92;
      const botW = ADULT_TORSO_W * 1.06;
      // Cover default civilian shirt collar/buttons with navy suit base
      ctx.fillStyle = "#1E3A6D";
      rrect(ctx, cx - 60, shoulderY - 2, 120, 220, 14);
      ctx.fill();

      // Subtle sculpted armor pec shading
      ctx.fillStyle = "#172E58";
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.38, shoulderY + 110);
      ctx.quadraticCurveTo(cx, shoulderY + 128, cx + topW * 0.38, shoulderY + 110);
      ctx.lineTo(cx + topW * 0.32, shoulderY + 146);
      ctx.quadraticCurveTo(cx, shoulderY + 158, cx - topW * 0.32, shoulderY + 146);
      ctx.closePath();
      ctx.fill();

      // Gold neck collar rim
      ctx.fillStyle = "#D9A929";
      rrect(ctx, cx - 44, shoulderY - 4, 88, 22, 10);
      ctx.fill();
      ctx.fillStyle = "#1E3A6D";
      rrect(ctx, cx - 34, shoulderY + 10, 68, 12, 5);
      ctx.fill();

      // Bold gold diagonal X-harness bandolier straps
      ctx.shadowColor = "rgba(10,14,28,0.22)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      const drawStrap = (x0, y0, x1, y1) => {
        ctx.strokeStyle = "#A97D16";
        ctx.lineWidth = 42;
        ctx.lineCap = "butt";
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        ctx.strokeStyle = "#E5B93B";
        ctx.lineWidth = 30;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      };
      drawStrap(cx - topW * 0.36, shoulderY + 10, cx + botW * 0.34, shoulderY + 266);
      drawStrap(cx + topW * 0.36, shoulderY + 10, cx - botW * 0.34, shoulderY + 266);
      ctx.shadowColor = "transparent";

      // Small strap utility buckle clips on flanks
      ctx.fillStyle = "#B91C1C";
      rrect(ctx, cx - 96, shoulderY + 190, 26, 36, 5);
      ctx.fill();
      rrect(ctx, cx + 70, shoulderY + 190, 26, 36, 5);
      ctx.fill();

      // Circular red/gold X emblem centered at upper-mid chest
      const ey = shoulderY + 124;
      ctx.shadowColor = "rgba(10,14,28,0.28)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = "#E5B93B";
      ctx.beginPath();
      ctx.arc(cx, ey, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.arc(cx, ey, 35, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#F5D042";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 21, ey - 21);
      ctx.lineTo(cx + 21, ey + 21);
      ctx.moveTo(cx + 21, ey - 21);
      ctx.lineTo(cx - 21, ey + 21);
      ctx.stroke();

      // Crisp gold X emblem over belt buckle too
      const by = shoulderY + 294;
      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.arc(cx, by, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#F5D042";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(cx - 12, by - 12);
      ctx.lineTo(cx + 12, by + 12);
      ctx.moveTo(cx + 12, by - 12);
      ctx.lineTo(cx - 12, by + 12);
      ctx.stroke();
      ctx.restore();
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      const vy = cy - headH * 0.04;
      const vw = headW * 1.03;
      const vh = 104;

      // Mask any peeking lower cream sclera oval beneath the sleek visor (zero eye leak!)
      ctx.fillStyle = "#D89570";
      rrect(ctx, cx - headW * 0.39, cy + 28, headW * 0.78, 56, 20);
      ctx.fill();

      // Subtle brow shadow grounding visor directly against face
      ctx.shadowColor = "rgba(18, 12, 22, 0.30)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;

      // Sleek metallic silver-blue housing wrapping temple-to-temple
      const hGrad = ctx.createLinearGradient(cx, vy - vh * 0.5, cx, vy + vh * 0.5);
      hGrad.addColorStop(0, "#CBD5E1");
      hGrad.addColorStop(0.28, "#8FA1B8");
      hGrad.addColorStop(0.75, "#5A6B82");
      hGrad.addColorStop(1, "#3B4759");
      ctx.fillStyle = hGrad;
      rrect(ctx, cx - vw * 0.5, vy - vh * 0.5, vw, vh, 26);
      ctx.fill();
      ctx.shadowColor = "transparent";

      // Temple mount caps + gold activator dial buttons
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#475569";
        rrect(ctx, cx + s * vw * 0.45 - 16, vy - vh * 0.40, 32, vh * 0.80, 10);
        ctx.fill();
        ctx.fillStyle = "#D9A929";
        ctx.beginPath();
        ctx.arc(cx + s * vw * 0.46, vy, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp upper metallic bevel specular strip
      ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
      rrect(ctx, cx - vw * 0.40, vy - vh * 0.43, vw * 0.80, 10, 5);
      ctx.fill();

      // Recessed dark ruby housing slot
      const sw = vw * 0.82;
      const sh = 46;
      ctx.fillStyle = "#3D0812";
      rrect(ctx, cx - sw * 0.5, vy - sh * 0.5, sw, sh, 12);
      ctx.fill();

      // Glowing crimson ruby-quartz laser-slit bar (zero sloppy bleed!)
      const lGrad = ctx.createLinearGradient(cx, vy - sh * 0.36, cx, vy + sh * 0.36);
      lGrad.addColorStop(0, "#FF6B7B");
      lGrad.addColorStop(0.42, "#FF2E43");
      lGrad.addColorStop(0.75, "#D11127");
      lGrad.addColorStop(1, "#FF4A5C");
      ctx.fillStyle = lGrad;
      rrect(ctx, cx - sw * 0.46, vy - sh * 0.34, sw * 0.92, sh * 0.68, 8);
      ctx.fill();

      // Crisp hot horizontal core + single clean specular highlight dot
      ctx.fillStyle = "rgba(255, 214, 220, 0.78)";
      rrect(ctx, cx - sw * 0.42, vy - 5, sw * 0.84, 8, 4);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx - sw * 0.28, vy - 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#64748B";
      rrect(ctx, cx - headW * 0.51, headCy - headH * 0.14, headW * 1.02, 46, 12);
      ctx.fill();
      ctx.fillStyle = "#3B4759";
      ctx.fillRect(cx - headW * 0.49, headCy - headH * 0.14 + 32, headW * 0.98, 10);
      ctx.restore();
    },
  },

  wolverine: {
    height: 1.68,
    skinColor: "#D99C79",
    eyeColor: "#2C1F1A",
    browColor: "#1A1B20",
    hair: { style: "spiky", color: "#1A1B20" },
    torsoColor: "#EAB308",
    beltColor: "#B91C1C",
    buckleColor: "#EAB308",
    sleeveColor: "#1D4ED8",
    pantsColor: "#EAB308",
    bootColor: "#1D4ED8",
    gloveColor: "#1D4ED8",
    emissiveLift: 0.03,
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      const topW = ADULT_TORSO_W * 0.92;
      const botW = ADULT_TORSO_W * 1.06;
      // Cover default civilian shirt collar/buttons with weathered golden-yellow torso
      ctx.fillStyle = "#EAB308";
      rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
      ctx.fill();

      // Blue tactical neck yoke + center seam rib
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.40, shoulderY + 4);
      ctx.lineTo(cx + topW * 0.40, shoulderY + 4);
      ctx.lineTo(cx + 42, shoulderY + 34);
      ctx.lineTo(cx - 42, shoulderY + 34);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#CA8A04";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, shoulderY + 34);
      ctx.lineTo(cx, shoulderY + 266);
      ctx.stroke();

      // Iconic black tiger-stripe V-chevron ribs flanking torso sides
      ctx.fillStyle = "#171920";
      for (const s of [-1, 1]) {
        const stripes = [
          [74, 102, 118, 92],
          [130, 158, 174, 146],
          [186, 214, 226, 200],
        ];
        for (const [oyOuter, oyInner, oyBot, reachX] of stripes) {
          ctx.beginPath();
          ctx.moveTo(cx + s * (topW * 0.48), shoulderY + oyOuter);
          ctx.lineTo(cx + s * (botW * 0.48 - reachX * 0.85), shoulderY + oyInner);
          ctx.lineTo(cx + s * (botW * 0.48 - reachX * 0.55), shoulderY + oyBot);
          ctx.lineTo(cx + s * (botW * 0.49), shoulderY + oyOuter + 30);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Chunky blue armored shoulder pads flanking upper chest
      ctx.shadowColor = "rgba(15,18,32,0.28)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#1D4ED8";
        ctx.beginPath();
        ctx.ellipse(cx + s * 150, shoulderY + 22, 62, 42, s * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = "transparent";
        // Darker under-lip trim
        ctx.fillStyle = "#1E3A8A";
        ctx.beginPath();
        ctx.ellipse(cx + s * 154, shoulderY + 42, 54, 18, s * 0.28, 0, Math.PI * 2);
        ctx.fill();

        // Crisp upper specular ridge
        ctx.strokeStyle = "#60A5FA";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx + s * 144, shoulderY + 18, 36, s < 0 ? Math.PI * 0.95 : -0.35, s < 0 ? Math.PI * 1.5 : 0.35);
        ctx.stroke();
        ctx.shadowColor = "rgba(15,18,32,0.28)";
      }
      ctx.shadowColor = "transparent";

      // Classic X-Men belt buckle emblem at waist
      const by = shoulderY + 294;
      ctx.fillStyle = "#171920";
      ctx.beginPath();
      ctx.arc(cx, by, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.arc(cx, by, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#EAB308";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 10, by - 10);
      ctx.lineTo(cx + 10, by + 10);
      ctx.moveTo(cx + 10, by - 10);
      ctx.lineTo(cx - 10, by + 10);
      ctx.stroke();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      ctx.save();
      // Subtle jaw stubble wash framing lower face
      ctx.fillStyle = "rgba(42, 32, 28, 0.16)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + headH * 0.30, headW * 0.38, headH * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fierce iconic swept dark mutton chops framing cheeks & chin
      ctx.fillStyle = "#1A1B20";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.45, cy - headH * 0.18);
        ctx.quadraticCurveTo(cx + s * headW * 0.56, cy + headH * 0.10, cx + s * headW * 0.48, cy + headH * 0.34);
        ctx.lineTo(cx + s * headW * 0.25, cy + headH * 0.44);
        ctx.lineTo(cx + s * headW * 0.31, cy + headH * 0.24);
        ctx.quadraticCurveTo(cx + s * headW * 0.34, cy + headH * 0.04, cx + s * headW * 0.36, cy - headH * 0.16);
        ctx.closePath();
        ctx.fill();

        // Sharp outward cheek flare tuft
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.46, cy + headH * 0.10);
        ctx.lineTo(cx + s * headW * 0.58, cy + headH * 0.04);
        ctx.lineTo(cx + s * headW * 0.52, cy + headH * 0.22);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      const shoulderY = cy + headH * 0.44;
      const expr = state.expression || "neutral";

      if (state.cue === "unmasked") {
        // Iconic wild twin-winged spiky dark Logan hair over default _drawHair cap
        ctx.save();
        ctx.fillStyle = "#1A1B20";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.46, cy - headH * 0.14);
        ctx.lineTo(cx - headW * 0.65, cy - headH * 0.38);
        ctx.lineTo(cx - headW * 0.48, cy - headH * 0.44);
        ctx.lineTo(cx - headW * 0.54, cy - headH * 0.66);
        ctx.lineTo(cx - headW * 0.26, cy - headH * 0.52);
        ctx.lineTo(cx - headW * 0.10, cy - headH * 0.62);
        ctx.lineTo(cx, cy - headH * 0.46);
        ctx.lineTo(cx + headW * 0.12, cy - headH * 0.62);
        ctx.lineTo(cx + headW * 0.28, cy - headH * 0.52);
        ctx.lineTo(cx + headW * 0.54, cy - headH * 0.66);
        ctx.lineTo(cx + headW * 0.48, cy - headH * 0.44);
        ctx.lineTo(cx + headW * 0.65, cy - headH * 0.38);
        ctx.lineTo(cx + headW * 0.46, cy - headH * 0.14);
        ctx.quadraticCurveTo(cx, cy - headH * 0.42, cx - headW * 0.46, cy - headH * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // Masked default: iconic yellow & black-winged Wolverine cowl!
        ctx.save();
        // Mask any peeking lower cream sclera oval beneath the cowl cheek opening
        ctx.fillStyle = "#D99C79";
        rrect(ctx, cx - headW * 0.34, cy + 20, headW * 0.68, 66, 20);
        ctx.fill();

        ctx.shadowColor = "rgba(18, 14, 24, 0.26)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;

        // Upper yellow cowl dome curving cleanly over brow & leaving mouth/chops exposed!
        const cGrad = ctx.createLinearGradient(cx - headW * 0.4, cy - headH * 0.5, cx + headW * 0.4, cy + headH * 0.12);
        cGrad.addColorStop(0, "#FACC15");
        cGrad.addColorStop(0.65, "#EAB308");
        cGrad.addColorStop(1, "#CA8A04");
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.52, cy + headH * 0.08);
        ctx.quadraticCurveTo(cx - headW * 0.54, cy - headH * 0.54, cx, cy - headH * 0.56);
        ctx.quadraticCurveTo(cx + headW * 0.54, cy - headH * 0.54, cx + headW * 0.52, cy + headH * 0.08);
        // Sculpted cowl opening framing exposed nose-less lower face & mouth
        ctx.lineTo(cx + headW * 0.34, cy + headH * 0.06);
        ctx.quadraticCurveTo(cx + headW * 0.22, cy + headH * 0.02, cx, cy + headH * 0.14);
        ctx.quadraticCurveTo(cx - headW * 0.22, cy + headH * 0.02, cx - headW * 0.34, cy + headH * 0.06);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";

        // Twin sweeping black cowl wing fins flaring dramatically upward left & right
        ctx.fillStyle = "#15171E";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          // Eye-mask black cheek wedge transitioning seamlessly into soaring cowl fin
          ctx.moveTo(cx + s * headW * 0.11, cy - headH * 0.01);
          ctx.lineTo(cx + s * headW * 0.34, cy + headH * 0.08);
          ctx.quadraticCurveTo(cx + s * headW * 0.56, cy - headH * 0.06, cx + s * headW * 0.69, cy - headH * 0.72);
          ctx.quadraticCurveTo(cx + s * headW * 0.44, cy - headH * 0.44, cx + s * headW * 0.26, cy - headH * 0.22);
          ctx.quadraticCurveTo(cx + s * headW * 0.14, cy - headH * 0.14, cx + s * headW * 0.11, cy - headH * 0.01);
          ctx.closePath();
          ctx.fill();

          // Subtle charcoal fin sheen crease
          ctx.strokeStyle = "#33394A";
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.43, cy - headH * 0.10);
          ctx.quadraticCurveTo(cx + s * headW * 0.54, cy - headH * 0.38, cx + s * headW * 0.62, cy - headH * 0.58);
          ctx.stroke();
        }

        // Sharp expressive white comic cowl eye lenses tucked inside black wings
        const eyeY = cy - headH * 0.06;
        const eyeClosed = state.blinkState === 1 || expr === "sleep";
        const isShock = expr === "shock" || expr === "shocked" || expr === "scared";
        const isBored = expr === "bored" || expr === "cold";
        const isSad = expr === "sad" || expr === "worried";
        const isHappy = expr === "happy" || expr === "happy_closed";

        for (const s of [-1, 1]) {
          const ex = cx + s * headW * 0.24 + (state.gazeX || 0) * 6;
          const ey = eyeY + (state.gazeY || 0) * 4;
          ctx.save();
          ctx.translate(ex, ey);
          ctx.fillStyle = "#F8FAFC";
          if (eyeClosed) {
            ctx.fillRect(-30, -3, 60, 7);
          } else if (isHappy) {
            ctx.beginPath();
            ctx.moveTo(-s * 24, 10);
            ctx.quadraticCurveTo(0, -24, s * 30, 6);
            ctx.quadraticCurveTo(0, -6, -s * 24, 10);
            ctx.closePath();
            ctx.fill();
          } else {
            const topOut = isShock ? -38 : isBored ? -8 : isSad ? -10 : -26;
            const topIn = isShock ? -26 : isBored ? -6 : isSad ? -26 : -10;
            const botY = isShock ? 20 : isBored ? 12 : 14;
            ctx.beginPath();
            ctx.moveTo(-s * 30, topIn);
            ctx.lineTo(s * 36, topOut);
            ctx.quadraticCurveTo(s * 26, botY, -s * 28, botY);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      }

      // Gleaming triple metallic adamantium claws across hands when state.cue === "claws"
      if (state.cue === "claws") {
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state.headTilt);
        if (!state.hideLeftArm && !state.leftArm?.hidden) {
          drawAdamantiumClaws(ctx, computeHandFK(cx, shoulderY, -1, state.leftArm));
        }
        if (!state.hideRightArm && !state.rightArm?.hidden) {
          drawAdamantiumClaws(ctx, computeHandFK(cx, shoulderY, 1, state.rightArm));
        }
        ctx.restore();
      }
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, _torsoW, state) {
      ctx.save();
      // Cover default civilian shirt collar/buttons on back torso
      ctx.fillStyle = "#EAB308";
      rrect(ctx, cx - 58, shoulderY - 2, 116, 210, 12);
      ctx.fill();
      if (state.cue === "unmasked") {
        ctx.fillStyle = "#1A1B20";
        ctx.beginPath();
        ctx.ellipse(cx, headCy, headW * 0.50, headH * 0.50, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#EAB308";
        ctx.beginPath();
        ctx.ellipse(cx, headCy - headH * 0.02, headW * 0.57, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#15171E";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.36, headCy + headH * 0.08);
          ctx.quadraticCurveTo(cx + s * headW * 0.58, headCy - headH * 0.08, cx + s * headW * 0.69, headCy - headH * 0.72);
          ctx.quadraticCurveTo(cx + s * headW * 0.44, headCy - headH * 0.44, cx + s * headW * 0.28, headCy - headH * 0.14);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    },
  },

  deadpool: {
    height: 1.82,
    skinColor: "#C11F2A",
    eyeColor: "#FFFFFF",
    browColor: "#16181F",
    hair: { style: "bald", color: "#C11F2A" },
    torsoColor: "#B91C1C",
    beltColor: "#24262E",
    buckleColor: "#DC2626",
    sleeveColor: "#B91C1C",
    pantsColor: "#1E2028",
    bootColor: "#1A1C22",
    gloveColor: "#1E2028",
    emissiveLift: 0.03,
    drawAura(ctx, cx, headCy) {
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      // Twin crossed silver katana hilts + scabbards angled cleanly behind shoulders!
      ctx.save();
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(cx, shoulderY + 12);
        ctx.rotate(s * 0.68);

        // Matte-black scabbard shaft down behind waist
        ctx.fillStyle = "#1E222B";
        rrect(ctx, -13, -245, 26, 460, 7);
        ctx.fill();

        // Glimmer of silver blade neck just above sheath collar
        ctx.fillStyle = "#CBD5E1";
        ctx.fillRect(-10, -270, 20, 25);
        ctx.fillStyle = "#F8FAFC";
        ctx.fillRect(-8, -270, 7, 25);

        // Gunmetal/silver oval tsuba guard
        ctx.fillStyle = "#94A3B8";
        rrect(ctx, -36, -284, 72, 16, 7);
        ctx.fill();

        // Diamond-wrapped dark katana hilt rising boldly past head width
        ctx.fillStyle = "#262933";
        rrect(ctx, -12, -438, 24, 154, 6);
        ctx.fill();
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 4.5;
        for (let wy = -426; wy <= -298; wy += 24) {
          ctx.beginPath();
          ctx.moveTo(-11, wy);
          ctx.lineTo(11, wy + 12);
          ctx.moveTo(11, wy);
          ctx.lineTo(-11, wy + 12);
          ctx.stroke();
        }
        // Silver pommel cap
        ctx.fillStyle = "#F1F5F9";
        rrect(ctx, -15, -450, 30, 15, 5);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      const topW = ADULT_TORSO_W * 0.92;
      const botW = ADULT_TORSO_W * 1.06;
      // Cover default civilian shirt collar/buttons with crimson tactical fabric
      ctx.fillStyle = "#B91C1C";
      rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
      ctx.fill();

      // Matte-black side armor panels / ribs flanking torso
      ctx.fillStyle = "#1E2028";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * (topW * 0.28), shoulderY + 12);
        ctx.lineTo(cx + s * (topW * 0.50), shoulderY + 14);
        ctx.lineTo(cx + s * (botW * 0.50), shoulderY + 270);
        ctx.lineTo(cx + s * (botW * 0.28), shoulderY + 270);
        ctx.quadraticCurveTo(cx + s * (topW * 0.22), shoulderY + 145, cx + s * (topW * 0.28), shoulderY + 12);
        ctx.closePath();
        ctx.fill();
        // Subtle rib segment crease
        ctx.strokeStyle = "#333846";
        ctx.lineWidth = 3.5;
        for (const ry of [88, 138, 188]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * 100, shoulderY + ry);
          ctx.lineTo(cx + s * 150, shoulderY + ry - 8);
          ctx.stroke();
        }
      }

      // Matte-black cross-chest harness straps + center sternum clip
      ctx.fillStyle = "#1C1F26";
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + s * 58, shoulderY + 142);
        ctx.rotate(s * -0.10);
        rrect(ctx, -18, -142, 36, 286, 6);
        ctx.fill();
        ctx.restore();
      }
      rrect(ctx, cx - 72, shoulderY + 96, 144, 24, 6);
      ctx.fill();
      ctx.fillStyle = "#64748B";
      rrect(ctx, cx - 18, shoulderY + 92, 36, 32, 6);
      ctx.fill();
      ctx.fillStyle = "#1E2028";
      rrect(ctx, cx - 10, shoulderY + 100, 20, 16, 3);
      ctx.fill();

      // Waist utility pouches flanking Deadpool buckle
      const by = shoulderY + 294;
      for (const px of [-130, -78, 50, 102]) {
        ctx.fillStyle = "#2F3440";
        rrect(ctx, cx + px, by - 22, 34, 42, 6);
        ctx.fill();
        ctx.strokeStyle = "#16181F";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + px + 3, by - 6);
        ctx.lineTo(cx + px + 31, by - 6);
        ctx.stroke();
      }

      // Iconic circular red/black Deadpool belt buckle!
      ctx.fillStyle = "#14161C";
      ctx.beginPath();
      ctx.arc(cx, by, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(cx, by, 23, Math.PI * 0.56, Math.PI * 1.44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, by, 23, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.closePath();
      ctx.fill();
      // Tiny white eyes on buckle!
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.ellipse(cx - 11, by - 2, 6, 3.5, 0.35, 0, Math.PI * 2);
      ctx.ellipse(cx + 11, by - 2, 6, 3.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      // Base subtle crimson hood shading underneath eyes/mouth
      ctx.save();
      const grad = ctx.createRadialGradient(cx - headW * 0.1, cy - headH * 0.15, 24, cx, cy, headW * 0.54);
      grad.addColorStop(0, "#D42A36");
      grad.addColorStop(1, "#9B151F");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      const expr = state.expression || "neutral";
      const closed = state.blinkState === 1 || expr === "sleep";

      ctx.save();
      // Full seamless crimson hood covering vanilla human eyes, mouth & ears completely
      const fGrad = ctx.createRadialGradient(
        cx - headW * 0.14, cy - headH * 0.18, headW * 0.08,
        cx + headW * 0.04, cy + headH * 0.06, headW * 0.62
      );
      fGrad.addColorStop(0, "#D12632");
      fGrad.addColorStop(0.68, "#C11F2A");
      fGrad.addColorStop(1, "#8D121B");
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle back-of-hood pointed seam nub at crown
      ctx.fillStyle = "#9D1620";
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy - headH * 0.48);
      ctx.quadraticCurveTo(cx, cy - headH * 0.56, cx + 26, cy - headH * 0.48);
      ctx.closePath();
      ctx.fill();

      // Subtle fabric seam crease along temples
      ctx.strokeStyle = "rgba(100,12,18,0.28)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy - headH * 0.46);
      ctx.lineTo(cx, cy - headH * 0.24);
      ctx.stroke();

      // Subtle expressive mouth-under-mask ripple hint on shouts/smiles
      if (state.mouth === "shout" || state.mouth === "shock_o" || state.mouth === "open_happy") {
        ctx.fillStyle = "rgba(110, 14, 22, 0.34)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + headH * 0.26, 38, state.mouth === "shout" ? 26 : 18, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (state.mouth === "smile" || state.mouth === "smug") {
        ctx.strokeStyle = "rgba(110, 14, 22, 0.30)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy + headH * 0.22, 42, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
      }

      // Iconic teardrop black eye-mask patches + expressive animated white Deadpool eyes!
      const gx = (state.gazeX || 0) * 10;
      const gy = (state.gazeY || 0) * 7;

      const patchTilts = {
        neutral: [0, 0],
        angry: [0.22, -0.22],
        stern: [0.18, -0.18],
        annoyed: [0.18, -0.04],
        sad: [-0.22, 0.22],
        worried: [-0.18, 0.18],
        smug: [-0.08, 0.16],
        curious: [-0.14, 0.08],
        happy: [0, 0],
        happy_closed: [0, 0],
        shock: [0, 0],
        shocked: [0, 0],
        scared: [0, 0],
        bored: [0, 0],
        cold: [0, 0],
        sleep: [0, 0],
      };
      const [tL, tR] = patchTilts[expr] || [0, 0];

      for (const s of [-1, 1]) {
        const px = cx + s * headW * 0.21;
        const py = cy - headH * 0.03;
        const tilt = s < 0 ? tL : tR;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);

        // Iconic matte-black teardrop eye patch (wider outer top, rounded cheek bottom)
        ctx.fillStyle = "#16181F";
        ctx.beginPath();
        ctx.moveTo(0, -headH * 0.22);
        ctx.bezierCurveTo(s * headW * 0.18, -headH * 0.22, s * headW * 0.22, headH * 0.04, s * headW * 0.12, headH * 0.20);
        ctx.quadraticCurveTo(0, headH * 0.26, -s * headW * 0.10, headH * 0.15);
        ctx.bezierCurveTo(-s * headW * 0.16, 0, -s * headW * 0.14, -headH * 0.20, 0, -headH * 0.22);
        ctx.closePath();
        ctx.fill();

        // Expressive animated white Deadpool lens inside patch
        ctx.translate(gx * 0.65, gy * 0.65);
        ctx.fillStyle = "#FFFFFF";
        if (closed) {
          rrect(ctx, -38, -5, 76, 10, 5);
          ctx.fill();
        } else if (expr === "happy" || expr === "happy_closed") {
          ctx.beginPath();
          ctx.moveTo(-40, 12);
          ctx.quadraticCurveTo(0, -40, 40, 12);
          ctx.quadraticCurveTo(0, -10, -40, 12);
          ctx.closePath();
          ctx.fill();
        } else if (expr === "shock" || expr === "shocked" || expr === "scared") {
          ctx.beginPath();
          ctx.ellipse(0, -2, 36, 48, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (expr === "smug" && s > 0) {
          // Iconic raised skeptical right lens paired with sly narrow left
          ctx.beginPath();
          ctx.moveTo(-38, -6);
          ctx.quadraticCurveTo(0, -22, 42, -16);
          ctx.quadraticCurveTo(22, 18, -32, 14);
          ctx.closePath();
          ctx.fill();
        } else if (expr === "smug" && s < 0) {
          ctx.beginPath();
          ctx.ellipse(0, -8, 36, 36, -0.08, 0, Math.PI * 2);
          ctx.fill();
        } else if (expr === "bored" || expr === "cold") {
          ctx.beginPath();
          ctx.moveTo(-38, -6);
          ctx.lineTo(38, -6);
          ctx.quadraticCurveTo(28, 22, 0, 22);
          ctx.quadraticCurveTo(-28, 22, -38, -6);
          ctx.closePath();
          ctx.fill();
        } else if (expr === "annoyed" && s < 0) {
          ctx.beginPath();
          ctx.moveTo(-36, -10);
          ctx.lineTo(40, 2);
          ctx.quadraticCurveTo(20, 22, -28, 18);
          ctx.closePath();
          ctx.fill();
        } else if (expr === "curious" && s < 0) {
          ctx.beginPath();
          ctx.ellipse(0, -6, 35, 42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (expr === "angry" || expr === "stern") {
          ctx.beginPath();
          ctx.moveTo(-s * 34, 4);
          ctx.lineTo(s * 42, -26);
          ctx.quadraticCurveTo(s * 24, 22, -s * 28, 18);
          ctx.closePath();
          ctx.fill();
        } else if (expr === "sad" || expr === "worried") {
          ctx.beginPath();
          ctx.moveTo(-s * 32, -22);
          ctx.lineTo(s * 38, 6);
          ctx.quadraticCurveTo(s * 14, 24, -s * 28, 16);
          ctx.closePath();
          ctx.fill();
        } else {
          // Classic expressive Wade almond oval
          ctx.beginPath();
          ctx.moveTo(-s * 34, -8);
          ctx.quadraticCurveTo(0, -32, s * 42, -18);
          ctx.quadraticCurveTo(s * 26, 24, -s * 24, 20);
          ctx.quadraticCurveTo(-s * 42, 6, -s * 34, -8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.ellipse(cx, headCy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8D121B";
      ctx.beginPath();
      ctx.moveTo(cx - 26, headCy + headH * 0.34);
      ctx.lineTo(cx, headCy + headH * 0.58);
      ctx.lineTo(cx + 26, headCy + headH * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  },

  spiderman_tobey: {
    height: 1.76,
    skinColor: "#C22929",
    eyeColor: "#F8FAFC",
    browColor: "#64748B",
    hair: { style: "bald", color: "#C22929" },
    torsoColor: "#C22929",
    beltColor: "#C22929",
    sleeveColor: "#C22929",
    pantsColor: "#1E3A8A",
    bootColor: "#C22929",
    gloveColor: "#C22929",
    emissiveLift: 0.03,
    drawAura(ctx, cx, headCy, state) {
      if (state.cue !== "web_shot") return;
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
      const lh = computeHandFK(cx, shoulderY, -1, state.leftArm);
      ctx.save();
      ctx.lineCap = "round";
      // Crisp braided silver-white web-streams shooting outward (kept safely within canvas!)
      const streams = [
        [rh.handX, rh.handY, Math.min(972, rh.handX + 205), Math.max(90, rh.handY - 190)],
        [lh.handX, lh.handY, Math.max(52, lh.handX - 205), Math.max(90, lh.handY - 165)],
      ];
      for (const [x0, y0, x1, y1] of streams) {
        const cpx = (x0 + x1) * 0.5;
        const cpy = (y0 + y1) * 0.5 - 32;
        ctx.strokeStyle = "rgba(148,163,184,0.60)";
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cpx, cpy, x1, y1);
        ctx.stroke();

        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 8.5;
        ctx.stroke();

        // Cross-braid glint ticks
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 3;
        for (let i = 1; i <= 6; i++) {
          const t = i / 7;
          const inv = 1 - t;
          const px = inv * inv * x0 + 2 * inv * t * cpx + t * t * x1;
          const py = inv * inv * y0 + 2 * inv * t * cpy + t * t * y1;
          ctx.beginPath();
          ctx.moveTo(px - 10, py - 11);
          ctx.lineTo(px + 10, py + 11);
          ctx.stroke();
        }
        // Web-splat burst at stream tip
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 4.5;
        for (const [dx, dy] of [[-24, -18], [22, -20], [28, 12], [-20, 22], [0, -30]]) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + dx, y1 + dy);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      const topW = ADULT_TORSO_W * 0.92;
      const botW = ADULT_TORSO_W * 1.06;
      // Cover default civilian shirt collar/buttons with crimson base
      ctx.fillStyle = "#C22929";
      rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
      ctx.fill();

      // Deep navy-blue Raimi flank side panels curving down ribs to waist V-point
      ctx.fillStyle = "#1E3A8A";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * (topW * 0.34), shoulderY + 14);
        ctx.lineTo(cx + s * (topW * 0.51), shoulderY + 16);
        ctx.lineTo(cx + s * (botW * 0.51), shoulderY + 286);
        ctx.lineTo(cx + s * (botW * 0.20), shoulderY + 286);
        ctx.quadraticCurveTo(cx + s * (topW * 0.28), shoulderY + 145, cx + s * (topW * 0.34), shoulderY + 14);
        ctx.closePath();
        ctx.fill();
      }

      // Clipped raised silver webbing grid strictly across red chest & waist section
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.34, shoulderY + 6);
      ctx.lineTo(cx + topW * 0.34, shoulderY + 6);
      ctx.quadraticCurveTo(cx + topW * 0.28, shoulderY + 145, cx + botW * 0.20, shoulderY + 292);
      ctx.lineTo(cx, shoulderY + 320);
      ctx.lineTo(cx - botW * 0.20, shoulderY + 292);
      ctx.quadraticCurveTo(cx - topW * 0.28, shoulderY + 145, cx - topW * 0.34, shoulderY + 6);
      ctx.closePath();
      ctx.clip();

      ctx.strokeStyle = "rgba(92,16,20,0.45)";
      ctx.lineWidth = 4.2;
      for (const ry of [38, 86, 134, 182, 230, 278]) {
        ctx.beginPath();
        ctx.moveTo(cx - 170, shoulderY + ry + 10);
        ctx.quadraticCurveTo(cx, shoulderY + ry - 12, cx + 170, shoulderY + ry + 10);
        ctx.stroke();
      }
      for (const rx of [-90, -54, -22, 0, 22, 54, 90]) {
        ctx.beginPath();
        ctx.moveTo(cx + rx, shoulderY);
        ctx.quadraticCurveTo(cx + rx * 0.55, shoulderY + 170, cx + rx * 0.42, shoulderY + 325);
        ctx.stroke();
      }

      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2.8;
      for (const ry of [36, 84, 132, 180, 228, 276]) {
        ctx.beginPath();
        ctx.moveTo(cx - 170, shoulderY + ry + 10);
        ctx.quadraticCurveTo(cx, shoulderY + ry - 12, cx + 170, shoulderY + ry + 10);
        ctx.stroke();
      }
      for (const rx of [-90, -54, -22, 0, 22, 54, 90]) {
        ctx.beginPath();
        ctx.moveTo(cx + rx, shoulderY);
        ctx.quadraticCurveTo(cx + rx * 0.55, shoulderY + 170, cx + rx * 0.42, shoulderY + 325);
        ctx.stroke();
      }
      ctx.restore();

      // Sleek sharp-legged black/gunmetal Raimi chest spider emblem!
      drawRaimiSpiderEmblem(ctx, cx, shoulderY + 116);
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      ctx.save();
      const grad = ctx.createRadialGradient(cx - headW * 0.1, cy - headH * 0.14, 24, cx, cy, headW * 0.54);
      grad.addColorStop(0, "#D43333");
      grad.addColorStop(1, "#9E1B1B");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    drawPostMask(ctx, cx, cy, headW, headH, state) {
      const expr = state.expression || "neutral";
      const closed = state.blinkState === 1 || expr === "sleep";

      ctx.save();
      // Full red Raimi Spider-Man mask completely covering human eyes, mouth & ears
      const fGrad = ctx.createRadialGradient(
        cx - headW * 0.14, cy - headH * 0.18, headW * 0.08,
        cx + headW * 0.04, cy + headH * 0.06, headW * 0.62
      );
      fGrad.addColorStop(0, "#D63636");
      fGrad.addColorStop(0.68, "#C22929");
      fGrad.addColorStop(1, "#921919");
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clip raised silver radial webbing cleanly inside head mask silhouette
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.clip();
      drawSpiderWebGrid(ctx, cx, cy - headH * 0.02, headW * 0.56, headH * 0.56);
      ctx.restore();

      // Iconic sharp angular triangular silver-rimmed white Raimi lenses!
      // Subtle disciplined tilt/squint keeps lenses unmistakably Tobey (distinct from rubbery Deadpool!)
      const isAngry = expr === "angry" || expr === "stern" || expr === "annoyed";
      const isShock = expr === "shock" || expr === "shocked" || expr === "scared";
      const isSmug = expr === "smug" || expr === "bored" || expr === "cold";
      const isSad = expr === "sad" || expr === "worried";
      const squintY = closed ? 0.18 : isSmug ? 0.78 : isShock ? 1.12 : expr === "happy" || expr === "happy_closed" ? 0.72 : 1.0;

      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + s * headW * 0.21, cy - headH * 0.02);
        const tilt = isAngry ? s * -0.14 : isSad ? s * 0.12 : 0;
        ctx.rotate(tilt);
        ctx.scale(1, squintY);

        // Beveled metallic brushed-silver outer angular Raimi rim
        const rGrad = ctx.createLinearGradient(0, -68, 0, 44);
        rGrad.addColorStop(0, "#E2E8F0");
        rGrad.addColorStop(0.5, "#94A3B8");
        rGrad.addColorStop(1, "#64748B");
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.moveTo(-s * 68, -2);
        ctx.quadraticCurveTo(s * 6, -42, s * 86, -80);
        ctx.quadraticCurveTo(s * 90, -10, s * 56, 40);
        ctx.quadraticCurveTo(-s * 8, 52, -s * 68, -2);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous cool-white Raimi inner lens triangle
        const wGrad = ctx.createLinearGradient(0, -56, 0, 34);
        wGrad.addColorStop(0, "#FFFFFF");
        wGrad.addColorStop(0.75, "#F8FAFC");
        wGrad.addColorStop(1, "#CBD5E1");
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(-s * 48, 0);
        ctx.quadraticCurveTo(s * 12, -32, s * 68, -58);
        ctx.quadraticCurveTo(s * 70, -6, s * 44, 28);
        ctx.quadraticCurveTo(-s * 4, 36, -s * 48, 0);
        ctx.closePath();
        ctx.fill();

        // Tiny crisp diagonal glass glint on upper lens
        if (!closed) {
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.beginPath();
          ctx.ellipse(s * 16, -18, 12, 5, s * -0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#C22929";
      ctx.beginPath();
      ctx.ellipse(cx, headCy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.clip();
      drawSpiderWebGrid(ctx, cx, headCy, headW * 0.56, headH * 0.56);
      ctx.restore();
      ctx.restore();
    },
  },

  magneto: {
    height: 1.85,
    skinColor: "#D2A17E",
    eyeColor: "#4B5563",
    browColor: "#E2E8F0",
    hair: { style: "short", color: "#E5E7EB" },
    cape: { color: "#6B1A4A", backColor: "#3D0E2B", frontDrapes: true, clasps: true, claspColor: "#9B6BB8" },
    torsoColor: "#8C1D35",
    beltColor: "#4E2A6E",
    buckleColor: "#A879CC",
    sleeveColor: "#7E1B30",
    pantsColor: "#5C1426",
    bootColor: "#3D2258",
    gloveColor: "#4E2A6E",
    emissiveLift: 0.03,
    drawAura(ctx, cx, headCy, state) {
      if (state.cue !== "mag_power") return;
      const shoulderY = headCy + ADULT_HEAD_H * 0.44;
      const cy = shoulderY + 18;
      ctx.save();
      // Soft radial violet/magenta magnetic field aura (strictly <= 335px!)
      const glow = ctx.createRadialGradient(cx, cy, 32, cx, cy, 330);
      glow.addColorStop(0, "rgba(217, 70, 239, 0.44)");
      glow.addColorStop(0.50, "rgba(168, 85, 247, 0.28)");
      glow.addColorStop(0.85, "rgba(107, 33, 168, 0.10)");
      glow.addColorStop(1, "rgba(88, 28, 135, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 330, 0, Math.PI * 2);
      ctx.fill();

      // Bold wide concentric orbital magnetic energy rings visible past his billowing cape
      for (const [rx, ry, rot, col, lw] of [
        [365, 132, -0.24, "rgba(240,171,252,0.90)", 9],
        [330, 118, 0.24, "rgba(192,132,252,0.82)", 7.5],
        [385, 172, 0.04, "rgba(217,70,239,0.62)", 5.5],
      ]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Levitating silver metallic debris shards orbiting Erik
      ctx.fillStyle = "#CBD5E1";
      for (const [dx, dy, s, rot] of [
        [-315, -90, 12, 0.4], [322, -72, 14, -0.5], [-348, 42, 10, 0.9], [344, 58, 11, -0.8],
        [-228, -190, 9, 0.3], [242, -176, 10, -0.4],
      ]) {
        ctx.save();
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(rot);
        rrect(ctx, -s, -s * 0.45, s * 2, s * 0.9, 2);
        ctx.fill();
        ctx.restore();
      }

      // Magnetic sparks glowing around both hands when raised
      if (!state.hideLeftArm && !state.leftArm?.hidden) {
        const lh = computeHandFK(cx, shoulderY, -1, state.leftArm);
        const lg = ctx.createRadialGradient(lh.handX, lh.handY, 6, lh.handX, lh.handY, 76);
        lg.addColorStop(0, "rgba(255,255,255,0.92)");
        lg.addColorStop(0.45, "rgba(217,70,239,0.62)");
        lg.addColorStop(1, "rgba(168,85,247,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lh.handX, lh.handY, 76, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!state.hideRightArm && !state.rightArm?.hidden) {
        const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
        const rg = ctx.createRadialGradient(rh.handX, rh.handY, 6, rh.handX, rh.handY, 76);
        rg.addColorStop(0, "rgba(255,255,255,0.92)");
        rg.addColorStop(0.45, "rgba(217,70,239,0.62)");
        rg.addColorStop(1, "rgba(168,85,247,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(rh.handX, rh.handY, 76, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    drawChest(ctx, cx, shoulderY) {
      ctx.save();
      // Cover default civilian collar/buttons with armored crimson breastplate
      ctx.fillStyle = "#8C1D35";
      rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
      ctx.fill();

      // Segmented chest armor plates positioned below front cape clasps!
      const pGrad = ctx.createLinearGradient(cx, shoulderY + 86, cx, shoulderY + 256);
      pGrad.addColorStop(0, "#A82442");
      pGrad.addColorStop(0.65, "#7E1B30");
      pGrad.addColorStop(1, "#5E1223");
      ctx.fillStyle = pGrad;
      rrect(ctx, cx - 96, shoulderY + 88, 192, 168, 20);
      ctx.fill();

      ctx.strokeStyle = "#521020";
      ctx.lineWidth = 4;
      for (const ry of [136, 182, 226]) {
        ctx.beginPath();
        ctx.moveTo(cx - 84, shoulderY + ry);
        ctx.quadraticCurveTo(cx, shoulderY + ry + 14, cx + 84, shoulderY + ry);
        ctx.stroke();
      }

      // Subtle lilac-violet metallic trim along breastplate crest & belt medallion
      ctx.fillStyle = "#9B6BB8";
      ctx.beginPath();
      ctx.moveTo(cx, shoulderY + 82);
      ctx.lineTo(cx + 22, shoulderY + 114);
      ctx.lineTo(cx, shoulderY + 132);
      ctx.lineTo(cx - 22, shoulderY + 114);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    drawComplexion(ctx, cx, cy, headW, headH) {
      ctx.save();
      // Dignified weathered elder Ian McKellen forehead & cheek age lines
      ctx.strokeStyle = "rgba(150, 110, 86, 0.34)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.22, cy - headH * 0.27);
      ctx.quadraticCurveTo(cx, cy - headH * 0.29, cx + headW * 0.22, cy - headH * 0.27);
      ctx.moveTo(cx - headW * 0.16, cy - headH * 0.22);
      ctx.quadraticCurveTo(cx, cy - headH * 0.23, cx + headW * 0.16, cy - headH * 0.22);
      ctx.stroke();

      // Neat short white/silver beard & stubble framing jawline & chin
      ctx.fillStyle = "rgba(218, 222, 230, 0.85)";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.44, cy + headH * 0.08);
      ctx.quadraticCurveTo(cx - headW * 0.24, cy + headH * 0.24, cx, cy + headH * 0.24);
      ctx.quadraticCurveTo(cx + headW * 0.24, cy + headH * 0.24, cx + headW * 0.44, cy + headH * 0.08);
      ctx.quadraticCurveTo(cx + headW * 0.46, cy + headH * 0.48, cx, cy + headH * 0.51);
      ctx.quadraticCurveTo(cx - headW * 0.46, cy + headH * 0.48, cx - headW * 0.44, cy + headH * 0.08);
      ctx.closePath();
      ctx.fill();

      // Subtle brighter silver trim edge on chin beard & neat elder mustache
      ctx.fillStyle = "#F1F5F9";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.18, cy + headH * 0.23);
      ctx.quadraticCurveTo(cx, cy + headH * 0.16, cx + headW * 0.18, cy + headH * 0.23);
      ctx.quadraticCurveTo(cx, cy + headH * 0.20, cx - headW * 0.18, cy + headH * 0.23);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(156,163,175,0.45)";
      for (const ox of [-0.14, -0.05, 0.05, 0.14]) {
        ctx.beginPath();
        ctx.arc(cx + headW * ox, cy + headH * 0.39, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    drawHelmet(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.shadowColor = "rgba(22, 10, 32, 0.30)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;

      // Iconic rounded purple Magneto helmet with curved temple cutouts!
      const hGrad = ctx.createLinearGradient(cx - headW * 0.46, cy - headH * 0.56, cx + headW * 0.46, cy + headH * 0.30);
      hGrad.addColorStop(0, "#8E3B82");
      hGrad.addColorStop(0.50, "#6B2158");
      hGrad.addColorStop(1, "#451238");
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - headH * 0.08, headW * 0.56, Math.PI * 1.00, Math.PI * 2.00);
      // Right curved cheek guard
      ctx.lineTo(cx + headW * 0.55, cy + headH * 0.28);
      ctx.quadraticCurveTo(cx + headW * 0.42, cy + headH * 0.36, cx + headW * 0.37, cy + headH * 0.24);
      // Curved temple cutout arching above right eye
      ctx.quadraticCurveTo(cx + headW * 0.39, cy - headH * 0.18, cx + headW * 0.22, cy - headH * 0.24);
      ctx.quadraticCurveTo(cx + headW * 0.08, cy - headH * 0.24, cx, cy - headH * 0.10);
      // Mirror curved temple cutout above left eye
      ctx.quadraticCurveTo(cx - headW * 0.08, cy - headH * 0.24, cx - headW * 0.22, cy - headH * 0.24);
      ctx.quadraticCurveTo(cx - headW * 0.39, cy - headH * 0.18, cx - headW * 0.37, cy + headH * 0.24);
      ctx.quadraticCurveTo(cx - headW * 0.42, cy + headH * 0.36, cx - headW * 0.55, cy + headH * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";

      // Bold lilac metallic rim highlight tracing temple cutouts & brow peak!
      ctx.strokeStyle = "#C084FC";
      ctx.lineWidth = 8.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.40, cy + headH * 0.24);
      ctx.quadraticCurveTo(cx - headW * 0.40, cy - headH * 0.19, cx - headW * 0.22, cy - headH * 0.25);
      ctx.quadraticCurveTo(cx - headW * 0.08, cy - headH * 0.25, cx, cy - headH * 0.11);
      ctx.quadraticCurveTo(cx + headW * 0.08, cy - headH * 0.25, cx + headW * 0.22, cy - headH * 0.25);
      ctx.quadraticCurveTo(cx + headW * 0.40, cy - headH * 0.19, cx + headW * 0.40, cy + headH * 0.24);
      ctx.stroke();

      // Central vertical plum/lilac helmet crest ridge
      ctx.fillStyle = "#A879CC";
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - headH * 0.62);
      ctx.lineTo(cx + 14, cy - headH * 0.62);
      ctx.lineTo(cx + 8, cy - headH * 0.14);
      ctx.lineTo(cx, cy - headH * 0.08);
      ctx.lineTo(cx - 8, cy - headH * 0.14);
      ctx.closePath();
      ctx.fill();

      // Soft curved metallic specular glint on dome crown
      ctx.strokeStyle = "rgba(243, 232, 255, 0.45)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx - 14, cy - headH * 0.14, headW * 0.42, Math.PI * 1.16, Math.PI * 1.42);
      ctx.stroke();
      ctx.restore();
    },
    drawBackHelmet(ctx, cx, headCy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#6B2158";
      ctx.beginPath();
      ctx.ellipse(cx, headCy - headH * 0.04, headW * 0.59, headH * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      // Flared rear neck guard rim
      ctx.fillStyle = "#451238";
      rrect(ctx, cx - headW * 0.56, headCy + headH * 0.20, headW * 1.12, 48, 14);
      ctx.fill();
      ctx.fillStyle = "#A879CC";
      rrect(ctx, cx - 12, headCy - headH * 0.58, 24, headH * 0.82, 8);
      ctx.fill();
      ctx.restore();
    },
  },
};
