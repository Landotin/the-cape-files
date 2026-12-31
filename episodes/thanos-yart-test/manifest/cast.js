// Full 7-Character Canon-Accurate 0px-Lineless 2.5D Cutout Cast for `episodes/thanos-yart-test/`
// Matches our 9.4/10 Pure Bob v1.3.3 thumbnails 1:1 (ZERO outer black ink strokes).
// Cast IDs: thanos_chill, thanos_back, ebony_maw, tony_stark, tony_back, thor, thor_back,
//           gamora, nebula, chitauri_minion

const TEX_W = 1024;
const TEX_H = 1140;
const TORSO_W = 335;
const TORSO_H = 335;
const MAX_CHEST_W = TORSO_W * 1.035;

function finite(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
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

function roundRect(ctx, x, y, w, h, r) {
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

function drawSoftAura(ctx, cx, cy, r, stops) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  for (const [p, col] of stops) g.addColorStop(p, col);
  oval(ctx, g, cx, cy, r, r);
}

function traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW = TORSO_W) {
  const w = Math.min(torsoW, MAX_CHEST_W);
  const topW = w * 0.92;
  const botW = Math.min(w * 1.02, MAX_CHEST_W);
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
  ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
  ctx.lineTo(cx + botW * 0.5, hipY + 18);
  ctx.lineTo(cx - botW * 0.5, hipY + 18);
  ctx.closePath();
}

function drawNeckStub(ctx, cx, shoulderY, topCol, botCol, w = 78) {
  const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  roundRect(ctx, cx - w * 0.5, shoulderY - 34, w, 56, 18);
  ctx.fill();
}

function computeHandFK(cx, shoulderY, side, armPose) {
  const sx = cx + side * TORSO_W * 0.46;
  const sy = shoulderY + 34;
  const upperLen = TORSO_H * 0.38;
  const foreLen = TORSO_H * 0.34;
  const sAng = finite(armPose?.shoulder, side * -0.14);
  const eAng = finite(armPose?.elbow, side * 0.08);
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
  if (Array.isArray(c)) return c.some((x) => String(x).includes(name));
  return String(c).includes(name);
}

// =========================================================================
// SHARED PROPS (Yart, Gauntlet, Garlic Bottle, Shawarma, Stormbreaker, Blades, Clipboard)
// =========================================================================
function drawSixStoneGauntlet(ctx, hx, hy, angle = 0, scaleMul = 1.38) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle * 0.42 + 0.14);
  ctx.scale(scaleMul, scaleMul);

  drawSoftAura(ctx, 0, -4, 96, [
    [0.0, "rgba(255, 244, 175, 0.88)"],
    [0.42, "rgba(255, 192, 54, 0.44)"],
    [1.0, "rgba(255, 150, 20, 0)"],
  ]);

  const cuffG = ctx.createLinearGradient(-42, 12, 42, 66);
  cuffG.addColorStop(0.0, "#F2CA58");
  cuffG.addColorStop(0.5, "#C89422");
  cuffG.addColorStop(1.0, "#7C540C");
  ctx.fillStyle = cuffG;
  ctx.beginPath();
  ctx.moveTo(-36, 16);
  ctx.lineTo(36, 16);
  ctx.lineTo(42, 62);
  ctx.quadraticCurveTo(0, 70, -42, 62);
  ctx.closePath();
  ctx.fill();

  const gg = ctx.createLinearGradient(-46, -58, 46, 42);
  gg.addColorStop(0.0, "#FCE484");
  gg.addColorStop(0.48, "#DFA82C");
  gg.addColorStop(1.0, "#8B5E10");
  ctx.fillStyle = gg;
  roundRect(ctx, -44, -46, 88, 84, 20);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const fx = -33 + i * 22;
    ctx.fillStyle = i % 2 === 0 ? "#F9DC72" : "#E8BD46";
    roundRect(ctx, fx - 9.5, -62, 19, 28, 8);
    ctx.fill();
  }
  ctx.fillStyle = "#E6B83E";
  roundRect(ctx, -56, -8, 22, 34, 9);
  ctx.fill();

  ctx.fillStyle = "#F5D062";
  roundRect(ctx, -45, -39, 90, 24, 10);
  ctx.fill();
  ctx.strokeStyle = "#7D540E";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-38, -12); ctx.lineTo(38, -12);
  ctx.moveTo(-34, 24); ctx.lineTo(34, 24);
  ctx.stroke();

  oval(ctx, "#7A520A", 0, 6, 18.5, 18.5);
  oval(ctx, "#FFE858", 0, 6, 15.5, 15.5);
  oval(ctx, "#FFFFFF", -4, 2, 5.5, 5.5);

  const knuckles = [
    [-29, -27, "#C848FF", "#5A1288"],
    [-9.5, -27, "#2E9BFF", "#0E4288"],
    [9.5, -27, "#FF3244", "#8A0E18"],
    [29, -27, "#FF941E", "#8A4208"],
  ];
  for (const [kx, ky, col, rim] of knuckles) {
    oval(ctx, rim, kx, ky, 9.8, 9.8);
    oval(ctx, col, kx, ky, 7.8, 7.8);
    oval(ctx, "#FFFFFF", kx - 2.2, ky - 2.2, 3.0, 3.0);
  }

  oval(ctx, "#0E6830", -45, 8, 9.8, 9.8);
  oval(ctx, "#3EFF82", -45, 8, 7.8, 7.8);
  oval(ctx, "#FFFFFF", -47, 6, 2.8, 2.8);
  ctx.restore();
}

function drawSilkySmokePolygon(ctx, spinePts, widths, blurPx, topAlpha, midAlpha) {
  const [p0, c1, c2, p3] = spinePts;
  const N = 28;
  const leftEdge = [];
  const rightEdge = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
    const dx = 3 * u * u * (c1[0] - p0[0]) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (p3[0] - c2[0]);
    const dy = 3 * u * u * (c1[1] - p0[1]) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (p3[1] - c2[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const swell = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92);
    const halfW = widths[0] * (1 - t) + widths[1] * swell;
    leftEdge.push([x + nx * halfW, y + ny * halfW]);
    rightEdge.push([x - nx * halfW, y - ny * halfW]);
  }

  ctx.save();
  if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
  const g = ctx.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
  g.addColorStop(0.0, `rgba(240, 252, 255, ${topAlpha})`);
  g.addColorStop(0.35, `rgba(218, 246, 255, ${midAlpha})`);
  g.addColorStop(0.76, `rgba(190, 232, 255, ${(midAlpha * 0.42).toFixed(3)})`);
  g.addColorStop(1.0, "rgba(180, 224, 255, 0)");

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(leftEdge[0][0], leftEdge[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(leftEdge[i][0], leftEdge[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(rightEdge[i][0], rightEdge[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCyanLedYartWithSmoke(ctx, hx, hy, angle = 0, opts = {}) {
  const { smoke = true, phase = 0, leanRight = false } = opts;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle * 0.18 - (leanRight ? 0.08 : 0.22));
  ctx.scale(1.42, 1.42);

  if (smoke) {
    const sway = Math.sin(phase * 2.4) * 14;
    const bend = (leanRight ? 42 : -6) + sway;
    drawSilkySmokePolygon(
      ctx,
      [[0, -106], [bend - 30, -162], [bend + 52, -238], [bend + 10, -328]],
      [5, 32],
      9,
      0.48,
      0.34
    );
    drawSilkySmokePolygon(
      ctx,
      [[0, -106], [bend + 24, -156], [bend - 28, -220], [bend + 30, -298]],
      [3.5, 18],
      3.5,
      0.66,
      0.46
    );
  }

  drawSoftAura(ctx, 0, 32, 58, [
    [0.0, "rgba(210, 255, 255, 0.96)"],
    [0.42, "rgba(42, 232, 255, 0.64)"],
    [1.0, "rgba(18, 160, 255, 0)"],
  ]);

  const bg = ctx.createLinearGradient(-15, 0, 15, 0);
  bg.addColorStop(0.0, "#424C5E");
  bg.addColorStop(0.5, "#202634");
  bg.addColorStop(1.0, "#0E121A");
  ctx.fillStyle = bg;
  roundRect(ctx, -14, -18, 28, 68, 8);
  ctx.fill();

  ctx.fillStyle = "#4CF4FF";
  roundRect(ctx, -14, 24, 28, 11, 4);
  ctx.fill();
  ctx.fillStyle = "#F0FFFF";
  roundRect(ctx, -10, 26.5, 20, 5.5, 2.5);
  ctx.fill();

  ctx.fillStyle = "#E8BE48";
  roundRect(ctx, -15, -28, 30, 11, 3);
  ctx.fill();

  const tg = ctx.createLinearGradient(-13, -76, 13, -28);
  tg.addColorStop(0.0, "#FFE986");
  tg.addColorStop(0.5, "#F5B226");
  tg.addColorStop(1.0, "#B86E10");
  ctx.fillStyle = tg;
  roundRect(ctx, -13, -76, 26, 48, 5);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  roundRect(ctx, -9, -71, 5.5, 38, 2.5);
  ctx.fill();

  ctx.fillStyle = "#222834";
  ctx.beginPath();
  ctx.moveTo(-13, -76);
  ctx.lineTo(13, -76);
  ctx.lineTo(8.5, -106);
  ctx.quadraticCurveTo(0, -110, -8.5, -106);
  ctx.closePath();
  ctx.fill();
  oval(ctx, "rgba(255,255,255,0.32)", -3.5, -90, 2.8, 9);

  // Curled purple Titan fingers gripping yart barrel
  ctx.fillStyle = "#8862A8";
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, -18, -14 + i * 11, 24, 9.5, 4.5);
    ctx.fill();
    ctx.fillStyle = "#6C4A8A";
    roundRect(ctx, -18, -7 + i * 11, 22, 2.5, 1.2);
    ctx.fill();
    ctx.fillStyle = "#8862A8";
  }
  oval(ctx, "#956FB6", 13, -6, 9.5, 13, -0.25);
  ctx.restore();
}

function drawGarlicBottleProp(ctx, hx, hy, angle = 0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle * 0.20 + 0.14);
  drawSoftAura(ctx, 0, -45, 130, [
    [0.0, "rgba(255, 246, 178, 0.86)"],
    [0.48, "rgba(255, 202, 74, 0.42)"],
    [1.0, "rgba(255, 180, 40, 0)"],
  ]);
  // Translucent cream bottle body
  const bg = ctx.createLinearGradient(-44, 0, 44, 0);
  bg.addColorStop(0.0, "#FFF9DF");
  bg.addColorStop(0.6, "#F7E9B8");
  bg.addColorStop(1.0, "#D8C58E");
  ctx.fillStyle = bg;
  roundRect(ctx, -42, -96, 84, 136, 22);
  ctx.fill();
  // Crimson & gold label band
  ctx.fillStyle = "#C41E22";
  ctx.fillRect(-43, -56, 86, 56);
  ctx.fillStyle = "#F5CA46";
  ctx.fillRect(-43, -60, 86, 6);
  ctx.fillRect(-43, -2, 86, 6);
  ctx.fillStyle = "#FFE88E";
  ctx.font = '900 18px "Poppins", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GARLIC", 0, -28);
  // Tapered gold squeeze nozzle
  ctx.fillStyle = "#F5CE52";
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.lineTo(26, -96);
  ctx.lineTo(8, -148);
  ctx.lineTo(-8, -148);
  ctx.closePath();
  ctx.fill();
  oval(ctx, "#FFFBE8", 0, -154, 7, 10);
  ctx.restore();
}

function drawShawarmaProp(ctx, hx, hy, angle = 0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle * 0.25 - 0.18);
  // Crinkled aluminum foil wrap bottom
  const fg = ctx.createLinearGradient(-28, 0, 28, 0);
  fg.addColorStop(0.0, "#E0E8F2");
  fg.addColorStop(0.5, "#B0BCCB");
  fg.addColorStop(1.0, "#7E8B9C");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-24, 52);
  ctx.lineTo(24, 52);
  ctx.lineTo(32, -22);
  ctx.lineTo(-32, -22);
  ctx.closePath();
  ctx.fill();
  // Toasted golden pita wrap top
  ctx.fillStyle = "#D89A4E";
  roundRect(ctx, -31, -74, 62, 56, 16);
  ctx.fill();
  // Seared meat + emerald lettuce + creamy garlic sauce drizzle
  oval(ctx, "#5E2E14", -6, -68, 16, 12);
  oval(ctx, "#4A2210", 12, -64, 14, 10);
  oval(ctx, "#42A836", -14, -72, 13, 8);
  oval(ctx, "#FFF6DA", 2, -74, 18, 9);
  ctx.restore();
}

function drawClipboardProp(ctx, hx, hy, label = "2x FOOD?", scaleMul = 1.0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(-0.14);
  ctx.scale(scaleMul, scaleMul);
  ctx.fillStyle = "#8C5A2B";
  roundRect(ctx, -56, -82, 112, 138, 12);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, -47, -68, 94, 112, 6);
  ctx.fill();
  ctx.fillStyle = "#9BA6B6";
  roundRect(ctx, -24, -90, 48, 20, 6);
  ctx.fill();
  ctx.fillStyle = "#0F141E";
  ctx.font = '800 20px "Poppins", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(label, 0, -28);
  ctx.fillStyle = "#2EA44F";
  roundRect(ctx, -34, -10, 68, 12, 4);
  ctx.fill();
  ctx.fillStyle = "#BAC4D2";
  ctx.fillRect(-34, 10, 56, 7);
  ctx.fillRect(-34, 24, 46, 7);
  ctx.restore();
}

// =========================================================================
// SHARED: Glossy Bloodshot Half-Lidded Chilled Eyes (Seamless Shading!)
// =========================================================================
function drawChilledRedEyes(ctx, cx, cy, headW, headH, state) {
  const lidColor = "#8862A8";
  const lidCrease = "#51326E";
  const blushColor = "rgba(222, 64, 102, 0.34)";
  const eyeCy = cy - headH * 0.04;
  const eyeRx = headW * 0.198;
  const eyeRy = eyeRx * 1.18;
  const spacing = eyeRx * 1.84;
  const leftX = cx - spacing * 0.5;
  const rightX = cx + spacing * 0.5;
  const gazeX = finite(state?.gazeX, 0);
  const gazeY = finite(state?.gazeY, 0.10);
  const maxGX = eyeRx * 0.24;
  const maxGY = eyeRy * 0.16;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, headW * 0.495, headH * 0.50, 0, 0, Math.PI * 2);
  ctx.clip();
  const maskG = ctx.createLinearGradient(cx, cy - headH * 0.50, cx, cy + headH * 0.14);
  maskG.addColorStop(0.0, "#8862A8");
  maskG.addColorStop(0.82, "#8862A8");
  maskG.addColorStop(1.0, "rgba(136, 98, 168, 0)");
  ctx.fillStyle = maskG;
  ctx.fillRect(cx - headW * 0.52, cy - headH * 0.52, headW * 1.04, headH * 0.68);

  drawSoftAura(ctx, cx - headW * 0.08, cy - headH * 0.30, headW * 0.34, [
    [0.0, "rgba(218, 186, 248, 0.28)"],
    [0.55, "rgba(186, 146, 224, 0.10)"],
    [1.0, "rgba(136, 98, 168, 0)"],
  ]);
  ctx.restore();

  const expr = state?.expression || "smug";
  const isAngry = expr === "angry";
  const isSad = expr === "sad" || expr === "worried";
  const isShock = expr === "shock" || expr === "shocked";
  const droop = isShock ? -0.32 : isAngry ? -0.04 : 0.05;
  const lowerRise = isShock ? 0.05 : 0.32;

  ctx.save();
  for (const [idx, ex] of [leftX, rightX].entries()) {
    const side = idx === 0 ? -1 : 1;
    oval(ctx, blushColor, ex, eyeCy + eyeRy * 0.72, eyeRx * 0.90, eyeRy * 0.34);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, eyeCy, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    const sg = ctx.createLinearGradient(ex, eyeCy - eyeRy, ex, eyeCy + eyeRy);
    sg.addColorStop(0.0, "#FFC2CA");
    sg.addColorStop(0.45, "#FFF2F4");
    sg.addColorStop(1.0, "#FFD2D8");
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.clip();

    const innerR = ctx.createRadialGradient(ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.14, 4, ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.14, eyeRx * 0.80);
    innerR.addColorStop(0.0, "rgba(232, 34, 58, 0.68)");
    innerR.addColorStop(1.0, "rgba(232, 34, 58, 0)");
    ctx.fillStyle = innerR;
    ctx.fillRect(ex - eyeRx, eyeCy - eyeRy, eyeRx * 2, eyeRy * 2);

    const outerR = ctx.createRadialGradient(ex + side * eyeRx * 0.72, eyeCy + eyeRy * 0.08, 4, ex + side * eyeRx * 0.72, eyeCy + eyeRy * 0.08, eyeRx * 0.78);
    outerR.addColorStop(0.0, "rgba(232, 34, 58, 0.62)");
    outerR.addColorStop(1.0, "rgba(232, 34, 58, 0)");
    ctx.fillStyle = outerR;
    ctx.fillRect(ex - eyeRx, eyeCy - eyeRy, eyeRx * 2, eyeRy * 2);

    ctx.strokeStyle = "rgba(220, 30, 54, 0.82)";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ex + side * eyeRx * 0.94, eyeCy + eyeRy * 0.02);
    ctx.quadraticCurveTo(ex + side * eyeRx * 0.65, eyeCy - eyeRy * 0.04, ex + side * eyeRx * 0.48, eyeCy + eyeRy * 0.12);
    ctx.moveTo(ex + side * eyeRx * 0.90, eyeCy + eyeRy * 0.28);
    ctx.quadraticCurveTo(ex + side * eyeRx * 0.66, eyeCy + eyeRy * 0.20, ex + side * eyeRx * 0.52, eyeCy + eyeRy * 0.34);
    ctx.moveTo(ex - side * eyeRx * 0.90, eyeCy + eyeRy * 0.14);
    ctx.quadraticCurveTo(ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.06, ex - side * eyeRx * 0.54, eyeCy + eyeRy * 0.20);
    ctx.stroke();

    const ix = ex + gazeX * maxGX;
    const iy = eyeCy + eyeRy * 0.15 + gazeY * maxGY;
    const ir = eyeRx * 0.39;
    const pr = ir * 0.54;
    const ig = ctx.createRadialGradient(ix, iy - ir * 0.2, 2, ix, iy, ir);
    ig.addColorStop(0.0, "#FF4E60");
    ig.addColorStop(0.65, "#C91C30");
    ig.addColorStop(1.0, "#700C18");
    oval(ctx, ig, ix, iy, ir, ir);
    oval(ctx, "#3A0810", ix, iy, pr, pr);
    oval(ctx, "#FFFFFF", ix - ir * 0.36, iy - ir * 0.28, ir * 0.34, ir * 0.24, -0.35);
    oval(ctx, "rgba(255,255,255,0.88)", ix + ir * 0.34, iy + ir * 0.30, ir * 0.14, ir * 0.12);

    const cutY = eyeCy + eyeRy * droop;
    ctx.save();
    ctx.translate(ex, cutY);
    ctx.rotate(side * (isAngry ? -0.22 : isSad ? 0.16 : -0.07));
    ctx.fillStyle = lidColor;
    ctx.fillRect(-eyeRx * 1.5, -eyeRy * 2.2, eyeRx * 3.0, eyeRy * 2.2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.fillRect(-eyeRx * 0.88, 2, eyeRx * 1.76, 5.5);
    ctx.strokeStyle = lidCrease;
    ctx.lineWidth = Math.max(4.5, headW * 0.014);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-eyeRx * 1.25, 0);
    ctx.quadraticCurveTo(0, 9, eyeRx * 1.25, 0);
    ctx.stroke();
    ctx.restore();

    if (lowerRise > 0.08) {
      const archY = eyeCy + eyeRy * (1.0 - lowerRise * 0.62);
      ctx.beginPath();
      ctx.moveTo(ex - eyeRx * 1.25, archY + eyeRy * 0.22);
      ctx.quadraticCurveTo(ex, archY - eyeRy * lowerRise * 0.48, ex + eyeRx * 1.25, archY + eyeRy * 0.22);
      ctx.lineTo(ex + eyeRx * 1.25, eyeCy + eyeRy * 1.5);
      ctx.lineTo(ex - eyeRx * 1.25, eyeCy + eyeRy * 1.5);
      ctx.closePath();
      ctx.fillStyle = lidColor;
      ctx.fill();
      ctx.strokeStyle = "rgba(214, 96, 128, 0.55)";
      ctx.lineWidth = Math.max(4.5, headW * 0.013);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - eyeRx * 0.98, archY + eyeRy * 0.14);
      ctx.quadraticCurveTo(ex, archY - eyeRy * lowerRise * 0.42, ex + eyeRx * 0.98, archY + eyeRy * 0.14);
      ctx.stroke();
    }
    ctx.restore();

    // Expressive single purple eyebrow matching emotion!
    ctx.save();
    ctx.translate(ex, eyeCy - eyeRy * (isShock ? 0.82 : 0.62));
    ctx.rotate(side * (isAngry ? -0.26 : isSad ? 0.22 : -0.10));
    ctx.fillStyle = "#48305E";
    roundRect(ctx, -eyeRx * 0.72, -11, eyeRx * 1.44, 21, 10);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// 1. THANOS CHILL & THANOS BACK
// =========================================================================
function drawThanosAura(ctx, cx, headCy) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  drawSoftAura(ctx, fCx, fHy + 100, 300, [
    [0.0, "rgba(182, 92, 255, 0.24)"],
    [0.55, "rgba(122, 48, 210, 0.09)"],
    [1.0, "rgba(62, 18, 120, 0)"],
  ]);
}

function drawThanosComplexion(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.495, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.clip();
  drawSoftAura(ctx, fCx - hw * 0.36, fCy + hh * 0.22, hw * 0.28, [
    [0.0, "rgba(96, 236, 255, 0.16)"],
    [0.55, "rgba(96, 236, 255, 0.05)"],
    [1.0, "rgba(96, 236, 255, 0)"],
  ]);
  ctx.strokeStyle = "#48305E";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  for (let i = -3; i <= 3; i++) {
    const x = fCx + i * (hw * 0.048);
    ctx.beginPath();
    ctx.moveTo(x, fCy + hh * 0.31);
    ctx.lineTo(x + i * 2.2, fCy + hh * 0.485);
    ctx.stroke();
  }
  ctx.restore();
}

function drawThanosChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#8B66A8", "#62427E", 104);

  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  const g = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
  g.addColorStop(0.0, "#273A66");
  g.addColorStop(0.55, "#192544");
  g.addColorStop(1.0, "#101830");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  ctx.clip();
  pathFill(ctx, "#E5BA44", `M${fCx - 180} ${sy - 8} L${fCx - 48} ${sy + 20} L${fCx - 38} ${sy + 98} L${fCx - 175} ${sy + 72} Z`);
  pathFill(ctx, "#CA9D2E", `M${fCx + 180} ${sy - 8} L${fCx + 48} ${sy + 20} L${fCx + 38} ${sy + 98} L${fCx + 175} ${sy + 72} Z`);
  ctx.fillStyle = "#ECC454";
  roundRect(ctx, fCx - 17, sy + 20, 34, 198, 11);
  ctx.fill();
  ctx.strokeStyle = "#F7DC80";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(fCx - 128, sy + 96);
  ctx.lineTo(fCx, sy + 158);
  ctx.lineTo(fCx + 128, sy + 96);
  ctx.stroke();

  ctx.fillStyle = "#E2B53E";
  ctx.fillRect(fCx - 195, hipY - 50, 390, 44);
  ctx.fillStyle = "#192544";
  roundRect(ctx, fCx - 44, hipY - 54, 88, 52, 10);
  ctx.fill();
  oval(ctx, "#C260FF", fCx, hipY - 28, 14, 14);
  oval(ctx, "#F8D8FF", fCx - 4, hipY - 32, 5, 5);
  ctx.restore();
  ctx.restore();
}

function drawThanosPostMask(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);

  if (!hasCue(state, "sober_eyes")) {
    drawChilledRedEyes(ctx, fCx, fCy, hw, hh, state);
  }

  // Single dramatic tear drop in Vormir flashback (S24)
  if (hasCue(state, "single_tear")) {
    ctx.save();
    ctx.fillStyle = "#8EE8FF";
    ctx.beginPath();
    ctx.moveTo(fCx + hw * 0.22, fCy + hh * 0.14);
    ctx.quadraticCurveTo(fCx + hw * 0.28, fCy + hh * 0.28, fCx + hw * 0.22, fCy + hh * 0.30);
    ctx.quadraticCurveTo(fCx + hw * 0.16, fCy + hh * 0.28, fCx + hw * 0.22, fCy + hh * 0.14);
    ctx.fill();
    ctx.restore();
  }

  const shoulderY = fCy + hh * 0.44;
  ctx.save();
  undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
  const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);

  if (hasCue(state, "hold_clipboard")) {
    drawClipboardProp(ctx, leftHand.handX, leftHand.handY, "FIGHT!");
  } else if (hasCue(state, "hold_shawarma")) {
    drawShawarmaProp(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle);
  } else if (!hasCue(state, "no_yart")) {
    drawCyanLedYartWithSmoke(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle, {
      smoke: !hasCue(state, "no_smoke"),
      phase: finite(state?.sparkFrame, 0) * 0.25,
      leanRight: hasCue(state, "smoke_center_right"),
    });
  }
  ctx.restore();
}

function drawThanosPalm(ctx, rightHand, cue) {
  if (!rightHand || !Number.isFinite(rightHand.handX) || !Number.isFinite(rightHand.handY)) return;
  const cStr = Array.isArray(cue) ? cue.join(" ") : String(cue || "");
  if (cStr.includes("hold_garlic")) {
    drawGarlicBottleProp(ctx, rightHand.handX, rightHand.handY, rightHand.totalAngle);
    return;
  }
  if (cStr.includes("no_gauntlet")) return;
  drawSixStoneGauntlet(ctx, rightHand.handX, rightHand.handY, rightHand.totalAngle, cStr.includes("snap_big") ? 1.65 : 1.38);
}

function drawThanosBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  ctx.save();
  oval(ctx, "#7D599E", fCx, hy, hw * 0.495, hh * 0.50);
  drawSoftAura(ctx, fCx - hw * 0.10, hy - hh * 0.24, hw * 0.34, [
    [0.0, "rgba(218, 186, 248, 0.25)"],
    [1.0, "rgba(125, 89, 158, 0)"],
  ]);
  ctx.strokeStyle = "#E8C050";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(fCx - 150, sy + 28);
  ctx.quadraticCurveTo(fCx, sy + 64, fCx + 150, sy + 28);
  ctx.stroke();
  if (hasCue(state, "back_smoke")) {
    const phase = finite(state?.sparkFrame, 0) * 0.25;
    const sway = Math.sin(phase * 2.2) * 14;
    drawSilkySmokePolygon(
      ctx,
      [[fCx + hw * 0.34, hy + 20], [fCx + hw * 0.52 + sway, hy - 70], [fCx + hw * 0.26 - sway, hy - 180], [fCx + hw * 0.44, hy - 290]],
      [6, 26],
      7,
      0.52,
      0.34
    );
  }
  ctx.restore();
}

// =========================================================================
// 2. EBONY MAW (Gaunt Slate-Grey Herald + Swept Silver Hair + High Navy Robe)
// =========================================================================
function drawMawComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Gaunt cheekbone shadow hollows & subtle dark under-eye rings (weary corporate herald!)
  oval(ctx, "rgba(62, 68, 78, 0.24)", fCx - hw * 0.28, fCy + hh * 0.16, hw * 0.10, hh * 0.14, 0.18);
  oval(ctx, "rgba(62, 68, 78, 0.24)", fCx + hw * 0.28, fCy + hh * 0.16, hw * 0.10, hh * 0.14, -0.18);
  oval(ctx, "rgba(56, 62, 74, 0.26)", fCx - hw * 0.18, fCy + hh * 0.08, hw * 0.12, hh * 0.045);
  oval(ctx, "rgba(56, 62, 74, 0.26)", fCx + hw * 0.18, fCy + hh * 0.08, hw * 0.12, hh * 0.045);
  ctx.restore();
}

function drawMawChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#9FA5AD", "#767C85", 66);

  // Tall dramatic dark herald high collar framing neck
  pathFill(ctx, "#1B2130", `M${fCx - 92} ${sy + 14} L${fCx - 72} ${sy - 46} L${fCx + 72} ${sy - 46} L${fCx + 92} ${sy + 14} Z`);
  pathFill(ctx, "#2C354C", `M${fCx - 80} ${sy + 10} L${fCx - 64} ${sy - 36} L${fCx + 64} ${sy - 36} L${fCx + 80} ${sy + 10} Z`);

  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  const g = ctx.createLinearGradient(fCx - 150, sy, fCx + 150, hipY);
  g.addColorStop(0.0, "#242C3E");
  g.addColorStop(0.55, "#191F2E");
  g.addColorStop(1.0, "#10141F");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  ctx.clip();
  // Thin refined gold geometric herald trim down robes
  ctx.strokeStyle = "#C9A24B";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fCx - 76, sy - 4);
  ctx.lineTo(fCx - 24, hipY + 14);
  ctx.moveTo(fCx + 76, sy - 4);
  ctx.lineTo(fCx + 24, hipY + 14);
  ctx.stroke();
  ctx.fillStyle = "#2E384E";
  ctx.fillRect(fCx - 170, hipY - 36, 340, 26);
  ctx.restore();
  ctx.restore();
}

function drawMawHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  // Swept-back wispy silver-white side hair streaks leaving high gaunt grey forehead!
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#D4D9E2";
    ctx.beginPath();
    ctx.moveTo(s * hw * 0.28, -hh * 0.44);
    ctx.quadraticCurveTo(s * hw * 0.56, -hh * 0.42, s * hw * 0.56, hh * 0.06);
    ctx.quadraticCurveTo(s * hw * 0.48, hh * 0.16, s * hw * 0.42, hh * 0.02);
    ctx.quadraticCurveTo(s * hw * 0.44, -hh * 0.22, s * hw * 0.22, -hh * 0.34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// 3. TONY STARK (Mark 50 Crimson & Gold Armor + Retracted Helmet + Cyan Arc Reactor!)
// =========================================================================
function drawTonyComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  // Iconic sharp Tony Stark goatee + slim mustache
  ctx.fillStyle = "#261B16";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.18, fCy + hh * 0.17);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.11, fCx + hw * 0.18, fCy + hh * 0.17);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.18, fCx - hw * 0.18, fCy + hh * 0.17);
  ctx.closePath();
  ctx.fill();
  // Sculpted chin goatee anchor
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.16, fCy + hh * 0.34);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.46, fCx + hw * 0.16, fCy + hh * 0.34);
  ctx.lineTo(fCx + hw * 0.10, fCy + hh * 0.47);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.52, fCx - hw * 0.10, fCy + hh * 0.47);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTonyChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E3A782", "#BD8260", 72);

  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  const g = ctx.createLinearGradient(fCx - 165, sy, fCx + 165, hipY);
  g.addColorStop(0.0, "#CE2228");
  g.addColorStop(0.55, "#A8161C");
  g.addColorStop(1.0, "#750D12");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  ctx.clip();
  // Mark 50 sleek gold shoulder plates & abdominal flank trim
  pathFill(ctx, "#EAB83C", `M${fCx - 175} ${sy + 4} L${fCx - 58} ${sy + 26} L${fCx - 66} ${sy + 100} L${fCx - 168} ${sy + 82} Z`);
  pathFill(ctx, "#D49E2A", `M${fCx + 175} ${sy + 4} L${fCx + 58} ${sy + 26} L${fCx + 66} ${sy + 100} L${fCx + 168} ${sy + 82} Z`);
  ctx.fillStyle = "#E4B238";
  roundRect(ctx, fCx - 110, hipY - 90, 220, 42, 10);
  ctx.fill();
  // Subtle sleek silver nanotech chest vents
  ctx.strokeStyle = "#8C98A8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fCx - 124, sy + 132);
  ctx.lineTo(fCx, sy + 168);
  ctx.lineTo(fCx + 124, sy + 132);
  ctx.stroke();
  ctx.restore();

  // Glowing cyan Mark 50 triangular Arc Reactor!
  drawSoftAura(ctx, fCx, sy + 96, 62, [
    [0.0, "rgba(210, 255, 255, 0.92)"],
    [0.45, "rgba(62, 224, 255, 0.50)"],
    [1.0, "rgba(20, 140, 255, 0)"],
  ]);
  pathFill(ctx, "#1E2B3A", `M${fCx - 38} ${sy + 72} L${fCx + 38} ${sy + 72} L${fCx} ${sy + 134} Z`);
  pathFill(ctx, "#52F0FF", `M${fCx - 28} ${sy + 79} L${fCx + 28} ${sy + 79} L${fCx} ${sy + 123} Z`);
  pathFill(ctx, "#EEFFFF", `M${fCx - 15} ${sy + 86} L${fCx + 15} ${sy + 86} L${fCx} ${sy + 111} Z`);
  ctx.restore();
}

function drawTonyHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  const hg = ctx.createLinearGradient(-hw * 0.45, -hh * 0.58, hw * 0.45, hh * 0.04);
  hg.addColorStop(0.0, "#382822");
  hg.addColorStop(0.55, "#241915");
  hg.addColorStop(1.0, "#160F0D");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, hh * 0.02);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.46, -hw * 0.14, -hh * 0.60);
  ctx.quadraticCurveTo(hw * 0.22, -hh * 0.66, hw * 0.52, -hh * 0.40);
  ctx.quadraticCurveTo(hw * 0.55, -hh * 0.16, hw * 0.48, hh * 0.02);
  ctx.lineTo(hw * 0.41, -hh * 0.18);
  ctx.quadraticCurveTo(hw * 0.12, -hh * 0.34, -hw * 0.12, -hh * 0.28);
  ctx.quadraticCurveTo(-hw * 0.34, -hh * 0.32, -hw * 0.42, -hh * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTonyPalm(ctx, rightHand, cue) {
  if (!rightHand || !String(cue || "").includes("repulsors_on")) return;
  drawSoftAura(ctx, rightHand.handX, rightHand.handY, 72, [
    [0.0, "rgba(235, 255, 255, 0.96)"],
    [0.36, "rgba(68, 232, 255, 0.72)"],
    [1.0, "rgba(20, 150, 255, 0)"],
  ]);
  oval(ctx, "#FFFFFF", rightHand.handX, rightHand.handY, 16, 16);
}

function drawTonyBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  const sy = finite(shoulderY, 526);
  ctx.save();
  oval(ctx, "#241915", fCx, hy - hh * 0.06, hw * 0.50, hh * 0.48);
  pathFill(ctx, "#EAB83C", `M${fCx - 135} ${sy + 18} L${fCx + 135} ${sy + 18} L${fCx + 100} ${sy + 120} L${fCx - 100} ${sy + 120} Z`);
  ctx.restore();
}

// =========================================================================
// 4. THOR & THOR BACK (Matches 9.4/10 Thumbnail Rig!)
// =========================================================================
function drawThorAura(ctx, cx, headCy, state) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fHy = finite(headCy, 340);
  const bright = hasCue(state, "lightning_eyes");
  drawSoftAura(ctx, fCx, fHy + 160, bright ? 290 : 220, [
    [0.0, `rgba(92, 208, 255, ${bright ? 0.42 : 0.18})`],
    [0.55, `rgba(44, 128, 240, ${bright ? 0.18 : 0.06})`],
    [1.0, "rgba(24, 80, 180, 0)"],
  ]);
}

function drawThorComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.fillStyle = "#B88B44";
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.36, fCy + hh * 0.14);
  ctx.quadraticCurveTo(fCx - hw * 0.42, fCy + hh * 0.48, fCx, fCy + hh * 0.56);
  ctx.quadraticCurveTo(fCx + hw * 0.42, fCy + hh * 0.48, fCx + hw * 0.36, fCy + hh * 0.14);
  ctx.quadraticCurveTo(fCx + hw * 0.18, fCy + hh * 0.28, fCx, fCy + hh * 0.28);
  ctx.quadraticCurveTo(fCx - hw * 0.18, fCy + hh * 0.28, fCx - hw * 0.36, fCy + hh * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.22, fCy + hh * 0.22);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.11, fCx + hw * 0.22, fCy + hh * 0.22);
  ctx.quadraticCurveTo(fCx, fCy + hh * 0.19, fCx - hw * 0.22, fCy + hh * 0.22);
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
  // Cute white garlic-sauce dab on Thor's beard in S39!
  if (hasCue(state, "garlic_beard")) {
    oval(ctx, "#FFF9E4", fCx + hw * 0.17, fCy + hh * 0.33, 18, 12, 0.22);
    oval(ctx, "#FFFFFF", fCx + hw * 0.15, fCy + hh * 0.31, 6, 4);
  }
  ctx.restore();
}

function drawThorChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#E5B492", "#C29070", 78);

  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  const g = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
  g.addColorStop(0.0, "#3A4452");
  g.addColorStop(0.55, "#262C36");
  g.addColorStop(1.0, "#1A1E26");
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
  ctx.clip();
  ctx.strokeStyle = "#5C3C26";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(fCx - 165, sy + 20);
  ctx.lineTo(fCx + 150, hipY - 24);
  ctx.stroke();

  const discs = [
    [fCx - 74, sy + 72], [fCx + 74, sy + 72],
    [fCx - 62, sy + 148], [fCx + 62, sy + 148],
    [fCx - 50, sy + 220], [fCx + 50, sy + 220],
  ];
  for (const [dx, dy] of discs) {
    oval(ctx, "#9BA6B6", dx, dy, 28, 28);
    oval(ctx, "#D4DEE8", dx - 3, dy - 3, 18, 18);
    oval(ctx, "#4A5566", dx, dy, 9, 9);
  }
  oval(ctx, "#C8A03C", fCx - 116, sy + 28, 16, 16);
  oval(ctx, "#C8A03C", fCx + 116, sy + 28, 16, 16);

  ctx.fillStyle = "#3E2A1C";
  ctx.fillRect(fCx - 190, hipY - 38, 380, 36);
  ctx.fillStyle = "#AEB8C6";
  roundRect(ctx, fCx - 30, hipY - 42, 60, 44, 8);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawThorHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  const hg = ctx.createLinearGradient(-hw * 0.45, -hh * 0.56, hw * 0.45, hh * 0.08);
  hg.addColorStop(0.0, "#E4BA5E");
  hg.addColorStop(0.55, "#C89B42");
  hg.addColorStop(1.0, "#9E742A");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.50, hh * 0.04);
  ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.16, -hh * 0.58);
  ctx.quadraticCurveTo(0, -hh * 0.64, hw * 0.16, -hh * 0.58);
  ctx.quadraticCurveTo(hw * 0.56, -hh * 0.44, hw * 0.50, hh * 0.04);
  ctx.lineTo(hw * 0.42, -hh * 0.14);
  ctx.quadraticCurveTo(hw * 0.24, -hh * 0.34, 0, -hh * 0.32);
  ctx.quadraticCurveTo(-hw * 0.24, -hh * 0.34, -hw * 0.42, -hh * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(248, 224, 144, 0.44)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-hw * 0.24, -hh * 0.46);
  ctx.quadraticCurveTo(0, -hh * 0.57, hw * 0.24, -hh * 0.46);
  ctx.stroke();
  ctx.restore();
}

function drawStormbreaker(ctx, hx, hy, angle = 0, uprightInward = false) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(uprightInward ? 0.06 : -0.18);
  const sc = uprightInward ? 1.15 : 1.32;
  ctx.scale(sc, sc);
  const headShiftY = uprightInward ? -44 : 0;

  drawSoftAura(ctx, -38, -152 + headShiftY, 70, [
    [0.0, "rgba(218, 252, 255, 0.72)"],
    [0.52, "rgba(66, 206, 255, 0.26)"],
    [1.0, "rgba(28, 118, 255, 0)"],
  ]);

  const wg = ctx.createLinearGradient(-11, 0, 11, 0);
  wg.addColorStop(0.0, "#8A653E");
  wg.addColorStop(0.55, "#604022");
  wg.addColorStop(1.0, "#3D2614");
  ctx.fillStyle = wg;
  roundRect(ctx, -10.5, -172 + headShiftY, 21, 250 - headShiftY, 8);
  ctx.fill();

  const mg = ctx.createLinearGradient(-86, -206 + headShiftY, 56, -104 + headShiftY);
  mg.addColorStop(0.0, "#E8F2FC");
  mg.addColorStop(0.52, "#9AA8BA");
  mg.addColorStop(1.0, "#566374");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.moveTo(-8, -178 + headShiftY);
  ctx.quadraticCurveTo(-52, -204 + headShiftY, -84, -210 + headShiftY);
  ctx.quadraticCurveTo(-98, -150 + headShiftY, -78, -94 + headShiftY);
  ctx.quadraticCurveTo(-44, -108 + headShiftY, -8, -124 + headShiftY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#F8FCFF";
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-82, -204 + headShiftY);
  ctx.quadraticCurveTo(-93, -150 + headShiftY, -76, -100 + headShiftY);
  ctx.stroke();

  roundRect(ctx, 8, -180 + headShiftY, 48, 56, 8);
  ctx.fill();
  ctx.fillStyle = "#6F4D2C";
  roundRect(ctx, -16, -166 + headShiftY, 32, 34, 6);
  ctx.fill();

  ctx.fillStyle = "#4A3528";
  roundRect(ctx, -20, -14, 40, 38, 12);
  ctx.fill();
  ctx.fillStyle = "#624736";
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, -17, -10 + i * 11, 28, 8.5, 4);
    ctx.fill();
  }
  oval(ctx, "#5A4132", 14, -4, 9, 12, -0.2);
  ctx.restore();
}

function drawThorPostMask(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);

  // Electric cyan lightning eyes in S31 entrance!
  if (hasCue(state, "lightning_eyes")) {
    const eyeCy = fCy - hh * 0.04;
    const sp = hw * 0.18;
    for (const s of [-1, 1]) {
      drawSoftAura(ctx, fCx + s * sp, eyeCy, 56, [
        [0.0, "rgba(245, 255, 255, 0.98)"],
        [0.40, "rgba(72, 224, 255, 0.85)"],
        [1.0, "rgba(32, 130, 255, 0)"],
      ]);
      oval(ctx, "#EEFFFF", fCx + s * sp, eyeCy, 20, 14);
    }
  }

  const shoulderY = fCy + hh * 0.44;
  ctx.save();
  undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
  const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);
  if (hasCue(state, "hold_shawarma")) {
    drawShawarmaProp(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle);
  } else if (!hasCue(state, "no_axe")) {
    drawStormbreaker(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle, hasCue(state, "stormbreaker_vertical"));
  }
  ctx.restore();
}

function drawThorBackHelmet(ctx, cx, headCy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const hy = finite(headCy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  oval(ctx, "#C89B42", fCx, hy - hh * 0.04, hw * 0.52, hh * 0.48);
  ctx.restore();
}

// =========================================================================
// 5. GAMORA (Emerald Skin + Magenta-Tipped Dark Hair + Silver Cheek Marks + Blade)
// =========================================================================
function drawGamoraComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.strokeStyle = "#C8D4DC";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(fCx + s * hw * 0.16, fCy + hh * 0.12);
    ctx.lineTo(fCx + s * hw * 0.34, fCy + hh * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGamoraChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#4B9B59", "#367842", 64);
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.92);
  ctx.fillStyle = "#222630";
  ctx.fill();
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.92);
  ctx.clip();
  pathFill(ctx, "#3A4252", `M${fCx - 110} ${sy + 14} L${fCx} ${sy + 150} L${fCx + 110} ${sy + 14} L${fCx + 70} ${sy + 14} L${fCx} ${sy + 104} L${fCx - 70} ${sy + 14} Z`);
  ctx.fillStyle = "#5C2A3C";
  ctx.fillRect(fCx - 160, hipY - 38, 320, 32);
  ctx.restore();
  ctx.restore();
}

function drawGamoraHelmet(ctx, cx, cy, headW, headH) {
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.translate(fCx, fCy);
  const hg = ctx.createLinearGradient(0, -hh * 0.58, 0, hh * 0.65);
  hg.addColorStop(0.0, "#241928");
  hg.addColorStop(0.62, "#2E1C36");
  hg.addColorStop(1.0, "#B8266E");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, hh * 0.56);
  ctx.quadraticCurveTo(-hw * 0.62, -hh * 0.42, 0, -hh * 0.62);
  ctx.quadraticCurveTo(hw * 0.62, -hh * 0.42, hw * 0.52, hh * 0.56);
  ctx.lineTo(hw * 0.42, hh * 0.34);
  ctx.quadraticCurveTo(hw * 0.46, -hh * 0.24, 0, -hh * 0.32);
  ctx.quadraticCurveTo(-hw * 0.46, -hh * 0.24, -hw * 0.42, hh * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBladeProp(ctx, hx, hy, angle = 0, dir = 1) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle * 0.3 + dir * 0.55);
  ctx.fillStyle = "#485262";
  roundRect(ctx, -7, -14, 14, 48, 4);
  ctx.fill();
  ctx.fillStyle = "#DCE6F2";
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.lineTo(10, -14);
  ctx.lineTo(4, -172);
  ctx.lineTo(-4, -184);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGamoraPalm(ctx, rightHand, cue) {
  if (!rightHand || !String(cue || "").includes("blade")) return;
  drawBladeProp(ctx, rightHand.handX, rightHand.handY, rightHand.totalAngle, 1);
}

// =========================================================================
// 6. NEBULA (Cobalt-Blue Skin + Cybernetic Silver Eye Plate + Bolted Metal Arm)
// =========================================================================
function drawNebulaComplexion(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fCx, fCy, hw * 0.495, hh * 0.50, 0, 0, Math.PI * 2);
  ctx.clip();
  // Iconic silver cybernetic plate over left brow/temple!
  const pg = ctx.createLinearGradient(fCx, fCy - hh * 0.42, fCx + hw * 0.48, fCy + hh * 0.10);
  pg.addColorStop(0.0, "#D6E0EC");
  pg.addColorStop(0.55, "#9BA8B8");
  pg.addColorStop(1.0, "#687484");
  ctx.fillStyle = pg;
  pathFill(ctx, pg, `M${fCx + hw * 0.04} ${fCy - hh * 0.44} L${fCx + hw * 0.48} ${fCy - hh * 0.34} L${fCx + hw * 0.48} ${fCy + hh * 0.14} L${fCx + hw * 0.06} ${fCy + hh * 0.06} Z`);
  // Cybernetic facial seam lines
  ctx.strokeStyle = "#243F6E";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.02, fCy - hh * 0.46);
  ctx.lineTo(fCx - hw * 0.02, fCy + hh * 0.46);
  ctx.stroke();
  ctx.restore();
}

function drawNebulaChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#4676B8", "#2E5288", 64);
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  const g = ctx.createLinearGradient(fCx - 150, sy, fCx + 150, hipY);
  g.addColorStop(0.0, "#7E243C");
  g.addColorStop(0.55, "#5A182B");
  g.addColorStop(1.0, "#380E1B");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  ctx.clip();
  ctx.fillStyle = "#2E3544";
  ctx.fillRect(fCx - 165, sy + 72, 330, 34);
  oval(ctx, "#A4B2C4", fCx + 105, sy + 52, 26, 26);
  ctx.restore();
  ctx.restore();
}

function drawNebulaPalm(ctx, rightHand, cue) {
  const c = String(cue || "");
  if (!rightHand || !c.includes("blade") || c.includes("blade_left")) return;
  drawBladeProp(ctx, rightHand.handX, rightHand.handY, rightHand.totalAngle, -1);
}

function drawNebulaPostMask(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back" || !hasCue(state, "blade_left")) return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hh = finite(headH, 422);
  const shoulderY = fCy + hh * 0.44;
  ctx.save();
  undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
  const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);
  drawBladeProp(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle, -1);
  ctx.restore();
}

// =========================================================================
// 7. CHITAURI MINION (Oversized Nerd Glasses + "2x FOOD?" Clipboard!)
// =========================================================================
function drawMinionChest(ctx, cx, shoulderY) {
  const fCx = finite(cx, TEX_W * 0.5);
  const sy = finite(shoulderY, 526);
  const hipY = sy + TORSO_H - 22;
  ctx.save();
  drawNeckStub(ctx, fCx, sy, "#7B826E", "#5A6050", 68);
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  ctx.fillStyle = "#8C6F3C";
  ctx.fill();
  ctx.save();
  traceTorsoPoly(ctx, fCx, sy, hipY, TORSO_W * 0.94);
  ctx.clip();
  ctx.fillStyle = "#483A24";
  ctx.fillRect(fCx - 165, sy + 96, 330, 28);
  oval(ctx, "#D4AE4E", fCx, sy + 64, 34, 24);
  ctx.restore();
  ctx.restore();
}

function drawMinionPostMask(ctx, cx, cy, headW, headH, state) {
  if (state?.view === "back") return;
  const fCx = finite(cx, TEX_W * 0.5);
  const fCy = finite(cy, 340);
  const hw = finite(headW, 405);
  const hh = finite(headH, 422);
  // Cute oversized black-rimmed nerd glasses
  const eyeCy = fCy - hh * 0.04;
  ctx.save();
  ctx.strokeStyle = "#1E222A";
  ctx.lineWidth = 10;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(fCx + s * hw * 0.19, eyeCy, hw * 0.21, hh * 0.17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(fCx - hw * 0.02, eyeCy);
  ctx.lineTo(fCx + hw * 0.02, eyeCy);
  ctx.stroke();

  const shoulderY = fCy + hh * 0.44;
  undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
  const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);
  drawClipboardProp(ctx, leftHand.handX - 18, leftHand.handY - 36, "2x FOOD?", 1.68);
  ctx.restore();
}

export const CAST = {
  thanos_chill: {
    height: 2.34,
    emissiveLift: 0.16,
    skinColor: "#8862A8",
    eyeColor: "#3C88FF",
    browColor: "#48305E",
    torsoColor: "#192544",
    sleeveColor: "#7E599C",
    gloveColor: "#7E599C",
    pantsColor: "#192544",
    armorLegs: true,
    bootColor: "#C89C2E",
    drawAura: drawThanosAura,
    drawComplexion: drawThanosComplexion,
    drawChest: drawThanosChest,
    drawPostMask: drawThanosPostMask,
    drawPalm: drawThanosPalm,
  },

  thanos_back: {
    height: 2.34,
    skinColor: "#8862A8",
    eyeColor: "#3C88FF",
    browColor: "#48305E",
    torsoColor: "#192544",
    sleeveColor: "#7E599C",
    gloveColor: "#7E599C",
    pantsColor: "#192544",
    armorLegs: true,
    bootColor: "#C89C2E",
    drawBackHelmet: drawThanosBackHelmet,
  },

  ebony_maw: {
    height: 1.95,
    emissiveLift: 0.14,
    skinColor: "#A5AAB0",
    eyeColor: "#3A424C",
    browColor: "#6A7078",
    torsoColor: "#1B2130",
    sleeveColor: "#1B2130",
    gloveColor: "#A5AAB0",
    pantsColor: "#121622",
    bootColor: "#181C26",
    drawComplexion: drawMawComplexion,
    drawChest: drawMawChest,
    drawHelmet: drawMawHelmet,
  },

  tony_stark: {
    height: 1.85,
    emissiveLift: 0.16,
    skinColor: "#E3A782",
    eyeColor: "#4A3123",
    browColor: "#261B16",
    torsoColor: "#A8161C",
    sleeveColor: "#B81C22",
    gloveColor: "#E4B238",
    pantsColor: "#9E141A",
    armorLegs: true,
    bootColor: "#D8A430",
    drawComplexion: drawTonyComplexion,
    drawChest: drawTonyChest,
    drawHelmet: drawTonyHelmet,
    drawPalm: drawTonyPalm,
  },

  tony_back: {
    height: 1.85,
    skinColor: "#E3A782",
    eyeColor: "#4A3123",
    browColor: "#261B16",
    torsoColor: "#A8161C",
    sleeveColor: "#B81C22",
    gloveColor: "#E4B238",
    pantsColor: "#9E141A",
    armorLegs: true,
    bootColor: "#D8A430",
    drawBackHelmet: drawTonyBackHelmet,
  },

  thor: {
    height: 1.94,
    emissiveLift: 0.16,
    skinColor: "#E5B492",
    eyeColor: "#4EC8FF",
    browColor: "#9E7432",
    cape: {
      color: "#B41E2B",
      backColor: "#78121D",
      frontDrapes: false,
      clasps: false,
    },
    torsoColor: "#262C36",
    sleeveColor: "#2E3642",
    gloveColor: "#4A3528",
    pantsColor: "#1E222A",
    armorLegs: true,
    bootColor: "#2A2420",
    drawAura: drawThorAura,
    drawComplexion: drawThorComplexion,
    drawChest: drawThorChest,
    drawHelmet: drawThorHelmet,
    drawPostMask: drawThorPostMask,
  },

  thor_back: {
    height: 1.94,
    skinColor: "#E5B492",
    eyeColor: "#4EC8FF",
    browColor: "#9E7432",
    cape: {
      color: "#B41E2B",
      backColor: "#78121D",
      frontDrapes: false,
      clasps: false,
    },
    torsoColor: "#262C36",
    sleeveColor: "#2E3642",
    gloveColor: "#4A3528",
    pantsColor: "#1E222A",
    armorLegs: true,
    bootColor: "#2A2420",
    drawBackHelmet: drawThorBackHelmet,
  },

  gamora: {
    height: 1.72,
    emissiveLift: 0.15,
    skinColor: "#4B9B59",
    eyeColor: "#3C281E",
    browColor: "#241926",
    torsoColor: "#222630",
    sleeveColor: "#2A303C",
    gloveColor: "#363C4A",
    pantsColor: "#1E222A",
    bootColor: "#2C282C",
    drawComplexion: drawGamoraComplexion,
    drawChest: drawGamoraChest,
    drawHelmet: drawGamoraHelmet,
    drawPalm: drawGamoraPalm,
  },

  nebula: {
    height: 1.74,
    emissiveLift: 0.15,
    skinColor: "#4676B8",
    eyeColor: "#1A1E24",
    browColor: "#243F6E",
    torsoColor: "#5A182B",
    sleeveColor: "#9BA8B8",
    gloveColor: "#8A98AA",
    pantsColor: "#4A1424",
    bootColor: "#2A2E38",
    drawComplexion: drawNebulaComplexion,
    drawChest: drawNebulaChest,
    drawPostMask: drawNebulaPostMask,
    drawPalm: drawNebulaPalm,
  },

  chitauri_minion: {
    height: 1.65,
    emissiveLift: 0.14,
    skinColor: "#7B826E",
    eyeColor: "#E5B84B",
    browColor: "#4A5042",
    torsoColor: "#8C6F3C",
    sleeveColor: "#7B826E",
    gloveColor: "#6B7260",
    pantsColor: "#483A24",
    bootColor: "#3C301E",
    drawChest: drawMinionChest,
    drawPostMask: drawMinionPostMask,
  },
};
