// High-Res Animated Procedural Canvas2D VFX & Stamp Card Library
// Episode: `doomsday-background-scenes`
// Style rules:
//   - Zero AI images, zero raw primitive VFX, zero hard-edged hexagons.
//   - Zero Unicode rune glyphs (all arrows, checkmarks, X marks, stars drawn with crisp vector paths!).
//   - Every radial gradient strictly fades to alpha 0 inside canvas bounds.
//   - Vertical destination-in fades applied via offscreen scratch canvas (never punches holes in opaque bgs!).
//   - Every exported function accepts `(ctx, w, h, t, opts = {})` where `t` is number or `{ tCam, t }`,
//     with full Number.isFinite guards so createCanvasTableau stays 100% crash-free.

import { mulberry32, clamp } from "../../../engine/clock.js";

function num(v, d = 0) {
  return Number.isFinite(v) ? v : d;
}

function safeTime(t) {
  if (typeof t === "number") return num(t, 0);
  if (t && typeof t === "object") return num(t.tCam ?? t.t, 0);
  return 0;
}

function sanitizeDims(w, h) {
  return [Math.max(1, num(w, 1080)), Math.max(1, num(h, 1920))];
}

function rr(ctx, x, y, w, h, r) {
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

function fitFontPx(ctx, text, maxWidth, startPx, weight = "900", family = '"Poppins", Arial, sans-serif') {
  let px = Math.max(12, Math.round(num(startPx, 36)));
  const str = String(text ?? "");
  while (px > 12) {
    ctx.font = `${weight} ${px}px ${family}`;
    if (ctx.measureText(str).width <= maxWidth) return px;
    px -= 2;
  }
  ctx.font = `${weight} 12px ${family}`;
  return 12;
}

function drawVectorArrowRight(ctx, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.5, y - size * 0.22);
  ctx.lineTo(x + size * 0.04, y - size * 0.22);
  ctx.lineTo(x + size * 0.04, y - size * 0.50);
  ctx.lineTo(x + size * 0.54, y);
  ctx.lineTo(x + size * 0.04, y + size * 0.50);
  ctx.lineTo(x + size * 0.04, y + size * 0.22);
  ctx.lineTo(x - size * 0.5, y + size * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVectorArrowDown(ctx, cx, yTop, size, color, strokeColor = null) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.22, yTop);
  ctx.lineTo(cx + size * 0.22, yTop);
  ctx.lineTo(cx + size * 0.22, yTop + size * 0.48);
  ctx.lineTo(cx + size * 0.52, yTop + size * 0.48);
  ctx.lineTo(cx, yTop + size);
  ctx.lineTo(cx - size * 0.52, yTop + size * 0.48);
  ctx.lineTo(cx - size * 0.22, yTop + size * 0.48);
  ctx.closePath();
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorCheck(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(5, size * 0.22);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.42, cy + size * 0.02);
  ctx.lineTo(cx - size * 0.12, cy + size * 0.34);
  ctx.lineTo(cx + size * 0.44, cy - size * 0.32);
  ctx.stroke();
  ctx.restore();
}

function drawVectorCross(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(5, size * 0.22);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.36, cy - size * 0.36);
  ctx.lineTo(cx + size * 0.36, cy + size * 0.36);
  ctx.moveTo(cx + size * 0.36, cy - size * 0.36);
  ctx.lineTo(cx - size * 0.36, cy + size * 0.36);
  ctx.stroke();
  ctx.restore();
}

function drawBurstPoly(ctx, cx, cy, outerR, innerR, points, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i / (points * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function getScratchCanvas(w, h) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const STAMP_PRESETS = {
  "OFF-SCREENED!":      { bg: "#B81422", border: "#FFE26A", text: "#FFF7DC", glow: "rgba(255,48,60,0.44)", tilt: -0.09 },
  "IN THE BACKGROUND!": { bg: "#1E2232", border: "#FFE066", text: "#FFFFFF", glow: "rgba(255,214,64,0.40)", tilt: -0.06 },
  "SKIPPED":            { bg: "#C21824", border: "#FFFFFF", text: "#FFF5D6", glow: "rgba(255,40,56,0.46)", tilt: -0.10 },
  "ACTUALLY FILMED":    { bg: "#157842", border: "#7BFFAC", text: "#F2FFF6", glow: "rgba(68,255,146,0.46)", tilt: -0.05, icon: "check" },
  "REAL MOVIE: HERE":   { bg: "#B81422", border: "#FFE066", text: "#FFFFFF", glow: "rgba(255,180,48,0.46)", tilt: -0.04, icon: "arrow" },
  "$2.99 AS-IS":        { bg: "#F4CE36", border: "#1E1A10", text: "#1E1A10", glow: "rgba(255,220,72,0.42)", tilt: 0.06 },
  "SCENE NOT FILMED":   { bg: "#111318", border: "#F4CE36", text: "#FFE88A", glow: "rgba(244,206,54,0.30)", tilt: 0.0, sub: "USE IMAGINATION" },
  "EXTRA":              { bg: "#2E3342", border: "#B8C2D4", text: "#E8ECF4", glow: "rgba(180,196,224,0.34)", tilt: -0.08 },
  "CHEAP TOY $19.99":   { bg: "#1A5EC2", border: "#FFE066", text: "#FFFFFF", glow: "rgba(64,178,255,0.40)", tilt: -0.04 },
  "NEXT THANOS?":       { bg: "#4C207E", border: "#54F0FF", text: "#FFFFFF", glow: "rgba(148,72,255,0.46)", tilt: -0.04 },
};

// ── 1. Comic Stamp Overlay Card ─────────────────────────────────────────────
export function drawComicStampOverlay(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const rawLabel = String(opts.label ?? "OFF-SCREENED!").replace(/→/g, "").replace(/✓/g, "").trim();
  const preset = STAMP_PRESETS[rawLabel] || STAMP_PRESETS["OFF-SCREENED!"];
  const bgCol = opts.bg ?? opts.color ?? preset.bg;
  const borderCol = opts.border ?? opts.accent ?? preset.border;
  const textCol = opts.textColor ?? preset.text;
  const sublabel = opts.sublabel ?? preset.sub ?? "";
  const icon = opts.icon ?? preset.icon ?? (String(opts.label ?? "").includes("→") ? "arrow" : String(opts.label ?? "").includes("✓") ? "check" : null);
  const tilt = num(opts.tilt, preset.tilt ?? -0.07);
  const alpha = clamp(num(opts.alpha, 1.0), 0, 1);

  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * clamp(num(opts.widthFrac, 0.80), 0.35, 0.90);
  const bh = Math.min(H * 0.42, bw * 0.38);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(tilt + Math.sin(T * 10) * 0.008);

  const rGlow = Math.min(W, H) * 0.44;
  const gg = ctx.createRadialGradient(0, 0, rGlow * 0.16, 0, 0, rGlow);
  gg.addColorStop(0.0, preset.glow);
  gg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(0, 0, rGlow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bgCol;
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, Math.max(12, bh * 0.12));
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = Math.max(5, bh * 0.058);
  ctx.stroke();

  ctx.strokeStyle = bgCol === "#F4CE36" ? "rgba(28,24,14,0.35)" : "rgba(255,255,255,0.42)";
  ctx.lineWidth = 3;
  rr(ctx, -bw * 0.46, -bh * 0.41, bw * 0.92, bh * 0.82, Math.max(8, bh * 0.08));
  ctx.stroke();

  const isDownArrow = icon === "arrow_down" || icon === "arrow_down_left";
  const isSideArrow = icon === "arrow" || icon === "arrow_right";
  const iconSpace = isDownArrow ? 0 : icon ? bh * 0.50 : 0;
  const safeTextW = bw * 0.80 - iconSpace;
  const textShiftX = icon === "check" ? iconSpace * 0.42 : isSideArrow ? -iconSpace * 0.42 : 0;
  const mainY = sublabel ? -bh * 0.12 : isDownArrow ? -bh * 0.06 : 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, rawLabel, safeTextW, sublabel ? bh * 0.34 : isDownArrow ? bh * 0.38 : bh * 0.44, "900");

  ctx.fillStyle = bgCol === "#F4CE36" ? "rgba(255,255,255,0.35)" : "rgba(8,10,16,0.55)";
  ctx.fillText(rawLabel, textShiftX + 3, mainY + 4);
  ctx.fillStyle = textCol;
  ctx.fillText(rawLabel, textShiftX, mainY);

  if (icon === "check") {
    drawVectorCheck(ctx, -bw * 0.34, mainY, bh * 0.38, borderCol);
  } else if (isSideArrow) {
    drawVectorArrowRight(ctx, bw * 0.33, mainY, bh * 0.40, borderCol);
  } else if (isDownArrow) {
    // Crisp bold pointer arrow extending straight down from bottom-center border toward target!
    ctx.save();
    if (icon === "arrow_down_left") ctx.rotate(0.45);
    const arrowSz = bh * 0.68;
    const bounce = Math.sin(T * 10) * (bh * 0.05);
    drawVectorArrowDown(ctx, 0, bh * 0.36 + bounce, arrowSz, borderCol, bgCol);
    ctx.restore();
  }

  if (sublabel) {
    fitFontPx(ctx, sublabel, bw * 0.80, bh * 0.21, "800");
    ctx.fillStyle = borderCol;
    ctx.fillText(sublabel, 0, bh * 0.25);
  }
  ctx.restore();
}

// ── 2. Checklist Card ("X FIGHT", "X BROTHER HUG") ──────────────────────────
export function drawChecklistCard(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const items = Array.isArray(opts.items) && opts.items.length > 0 ? opts.items : ["FIGHT", "BROTHER HUG"];
  const title = String(opts.title ?? "PROMISED PAYOFFS");
  const checked = Boolean(opts.checked);

  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const cw = W * 0.86;
  const ch = Math.min(H * 0.72, W * 0.62);
  const x0 = cx - cw * 0.5;
  const y0 = cy - ch * 0.5;

  const rGlow = Math.min(W, H) * 0.46;
  const gg = ctx.createRadialGradient(cx, cy, rGlow * 0.18, cx, cy, rGlow);
  gg.addColorStop(0.0, checked ? "rgba(64,255,146,0.34)" : "rgba(255,52,64,0.34)");
  gg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#161B26";
  rr(ctx, x0, y0, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = checked ? "#56FF9E" : "#FF424E";
  ctx.lineWidth = Math.max(5, cw * 0.010);
  ctx.stroke();

  // Header strip
  const hdrH = ch * 0.24;
  ctx.fillStyle = checked ? "#166E3E" : "#B81422";
  rr(ctx, x0 + 10, y0 + 10, cw - 20, hdrH, 16);
  ctx.fill();
  ctx.fillStyle = "#FFF7DC";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, title, cw * 0.82, hdrH * 0.50, "900");
  ctx.fillText(title, cx, y0 + 10 + hdrH * 0.52);

  // Item rows
  const bodyTop = y0 + hdrH + 28;
  const rowH = (ch - hdrH - 46) / items.length;
  for (let i = 0; i < items.length; i++) {
    const ry = bodyTop + i * rowH + rowH * 0.5;
    const pulse = 0.90 + 0.10 * Math.sin(T * 8 + i * 1.4);
    const label = String(items[i]).replace(/[✗✕✓]/g, "").trim();
    ctx.fillStyle = "#202736";
    rr(ctx, x0 + 28, ry - rowH * 0.36, cw - 56, rowH * 0.72, 16);
    ctx.fill();

    const badgeX = x0 + 82;
    const badgeR = Math.min(rowH * 0.28, 36);
    ctx.save();
    ctx.translate(badgeX, ry);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = checked ? "#167A42" : "#C21824";
    ctx.beginPath();
    ctx.arc(0, 0, badgeR, 0, Math.PI * 2);
    ctx.fill();
    if (checked) drawVectorCheck(ctx, 0, 0, badgeR * 1.15, "#8CFFB6");
    else drawVectorCross(ctx, 0, 0, badgeR * 1.05, "#FFFFFF");
    ctx.restore();

    ctx.textAlign = "left";
    fitFontPx(ctx, label, cw - 180, rowH * 0.42, "900");
    ctx.fillStyle = "#F4F6FA";
    ctx.fillText(label, x0 + 140, ry + 2);
  }
}

// ── 3. Counter Card ("TONY STARKS KILLED: 1,000+" vs "SHOWN: 0") ───────────
export function drawCounterCard(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const topLabel = String(opts.topLabel ?? "TONY STARKS KILLED:");
  const countVal = String(opts.topValue ?? "1,000+");
  const botLabel = String(opts.bottomLabel ?? "SHOWN ON SCREEN:");
  const botVal = String(opts.bottomValue ?? "0");

  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const cw = W * 0.88;
  const ch = Math.min(H * 0.68, W * 0.58);
  const x0 = cx - cw * 0.5;
  const y0 = cy - ch * 0.5;

  const rGlow = Math.min(W, H) * 0.46;
  const gg = ctx.createRadialGradient(cx, cy, rGlow * 0.2, cx, cy, rGlow);
  gg.addColorStop(0.0, "rgba(255, 64, 52, 0.36)");
  gg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#161822";
  rr(ctx, x0, y0, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = "#E8B93C";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, topLabel, cw * 0.84, ch * 0.12, "800");
  ctx.fillStyle = "#DCE2EE";
  ctx.fillText(topLabel, cx, y0 + ch * 0.20);

  fitFontPx(ctx, countVal, cw * 0.84, ch * 0.28, "900");
  ctx.fillStyle = "#FFE26A";
  ctx.fillText(countVal, cx, y0 + ch * 0.40);

  // Blinking crimson ZERO box
  const blink = 0.82 + 0.18 * Math.sin(T * 11);
  const bw = cw * 0.84;
  const bh = ch * 0.34;
  const by = y0 + ch * 0.57;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#B81422";
  rr(ctx, cx - bw * 0.5, by, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = 5;
  ctx.stroke();
  fitFontPx(ctx, botLabel, bw * 0.88, bh * 0.26, "800");
  ctx.fillStyle = "#FFD6DA";
  ctx.fillText(botLabel, cx, by + bh * 0.28);
  fitFontPx(ctx, botVal, bw * 0.88, bh * 0.54, "900");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(botVal, cx, by + bh * 0.68);
  ctx.restore();
}

// ── 4. Runtime Comparison Card ("INFINITY WAR: 2H 29M" vs "GOONSDAY: 2H 31M")
export function drawRuntimeCompareCard(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const leftTitle = String(opts.leftTitle ?? "INFINITY WAR");
  const leftVal = String(opts.leftValue ?? "2H 29M");
  const rightTitle = String(opts.rightTitle ?? "GOONSDAY");
  const rightVal = String(opts.rightValue ?? "2H 31M");

  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const cw = W * 0.90;
  const ch = Math.min(H * 0.56, W * 0.44);
  const x0 = cx - cw * 0.5;
  const y0 = cy - ch * 0.5;

  const rGlow = Math.min(W, H) * 0.44;
  const gg = ctx.createRadialGradient(cx, cy, rGlow * 0.2, cx, cy, rGlow);
  gg.addColorStop(0.0, "rgba(255, 168, 48, 0.34)");
  gg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#141924";
  rr(ctx, x0, y0, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 6;
  ctx.stroke();

  const halfW = (cw - 56) * 0.5;
  // Left panel (Infinity War)
  ctx.fillStyle = "#261830";
  rr(ctx, x0 + 20, y0 + 22, halfW, ch - 44, 16);
  ctx.fill();
  ctx.strokeStyle = "#B65CFF";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, leftTitle, halfW * 0.86, ch * 0.14, "800");
  ctx.fillStyle = "#DFB2FF";
  ctx.fillText(leftTitle, x0 + 20 + halfW * 0.5, y0 + ch * 0.30);
  fitFontPx(ctx, leftVal, halfW * 0.86, ch * 0.24, "900");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(leftVal, x0 + 20 + halfW * 0.5, y0 + ch * 0.56);
  // Bar
  ctx.fillStyle = "#9C42EE";
  rr(ctx, x0 + 38, y0 + ch * 0.74, (halfW - 36) * 0.92, ch * 0.08, 8);
  ctx.fill();

  // Right panel (Goonsday)
  const rx = x0 + cw - 20 - halfW;
  ctx.fillStyle = "#10281C";
  rr(ctx, rx, y0 + 22, halfW, ch - 44, 16);
  ctx.fill();
  ctx.strokeStyle = "#4BFF8E";
  ctx.lineWidth = 4;
  ctx.stroke();
  fitFontPx(ctx, rightTitle, halfW * 0.86, ch * 0.14, "800");
  ctx.fillStyle = "#9BFFBE";
  ctx.fillText(rightTitle, rx + halfW * 0.5, y0 + ch * 0.30);
  fitFontPx(ctx, rightVal, halfW * 0.86, ch * 0.24, "900");
  ctx.fillStyle = "#FFE26A";
  ctx.fillText(rightVal, rx + halfW * 0.5, y0 + ch * 0.56);
  // Bar (slightly longer!)
  ctx.fillStyle = "#4BFF8E";
  rr(ctx, rx + 18, y0 + ch * 0.74, halfW - 36, ch * 0.08, 8);
  ctx.fill();

  // Center VS pill
  const vsScale = 0.95 + 0.05 * Math.sin(T * 10);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(vsScale, vsScale);
  ctx.fillStyle = "#C21824";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(24, ch * 0.14), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(Math.max(18, ch * 0.10))}px "Poppins", Arial, sans-serif`;
  ctx.fillText("VS", 0, 2);
  ctx.restore();
}

// ── 5. Social Comment Card ("Bro, it's only 2.5 hrs, they had to cut shit!") ─
export function drawCommentCard(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const handle = String(opts.handle ?? "@mcu_defender_616");
  const lines = Array.isArray(opts.lines) && opts.lines.length > 0
    ? opts.lines
    : [
        '"Bro, it\'s only 2.5 hrs,',
        'they had to cut',
        'shit!"',
      ];
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const cw = W * 0.86;
  const ch = Math.min(H * 0.62, W * 0.58);
  const x0 = cx - cw * 0.5;
  const y0 = cy - ch * 0.5;
  const padX = Math.max(48, cw * 0.08);
  const innerW = cw - padX * 2;

  const rGlow = Math.min(W, H) * 0.44;
  const gg = ctx.createRadialGradient(cx, cy, rGlow * 0.22, cx, cy, rGlow);
  gg.addColorStop(0.0, "rgba(86, 178, 255, 0.36)");
  gg.addColorStop(1.0, "rgba(40, 100, 220, 0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#141A28";
  rr(ctx, x0, y0, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = "#62B8FF";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  const avR = ch * 0.115;
  const avX = x0 + padX + avR;
  const avY = y0 + avR + ch * 0.10;
  ctx.fillStyle = "#293142";
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6EA8F8";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(avR * 0.88)}px "Poppins", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", avX, avY + 2);

  const userX = avX + avR + 22;
  const userMaxW = x0 + cw - padX - userX;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const handlePx = fitFontPx(ctx, handle, userMaxW, ch * 0.088, "800");
  const handleY = avY - avR * 0.44;
  ctx.font = `800 ${handlePx}px "Poppins", Arial, sans-serif`;
  ctx.fillStyle = "#8CD0FF";
  ctx.fillText(handle, userX, handleY);

  // Measure sequential metadata segments so "1m ago" and "Top comment" NEVER overlap!
  const metaY = avY + avR * 0.56;
  const metaPx = Math.max(14, Math.round(ch * 0.062));
  ctx.font = `600 ${metaPx}px "Poppins", Arial, sans-serif`;
  ctx.fillStyle = "#96A2B8";
  const ageStr = "1m ago";
  const tagStr = "Top comment";
  ctx.fillText(ageStr, userX, metaY);
  const dotX = userX + ctx.measureText(ageStr).width + Math.max(16, metaPx * 0.72);
  ctx.beginPath();
  ctx.arc(dotX, metaY, Math.max(3, metaPx * 0.14), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(tagStr, dotX + Math.max(16, metaPx * 0.72), metaY);

  let qPx = Math.round(ch * 0.114);
  for (const ln of lines) qPx = Math.min(qPx, fitFontPx(ctx, ln, innerW, qPx, "800"));
  ctx.font = `800 ${qPx}px "Poppins", Arial, sans-serif`;
  ctx.fillStyle = "#F6F8FC";
  ctx.textAlign = "left";
  const lineH = qPx * 1.24;
  const startY = y0 + ch * 0.49;
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], x0 + padX, startY + i * lineH);

  const blink = 0.84 + 0.16 * Math.sin(T * 9);
  const pillW = Math.min(innerW * 0.56, cw * 0.40);
  const pillH = ch * 0.13;
  const pillX = x0 + cw - padX - pillW;
  const pillY = y0 + ch - ch * 0.10 - pillH;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#C91E2A";
  rr(ctx, pillX, pillY, pillW, pillH, pillH * 0.5);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  fitFontPx(ctx, "999+ REPLIES", pillW * 0.84, pillH * 0.52, "900");
  ctx.fillText("999+ REPLIES", pillX + pillW * 0.5, pillY + pillH * 0.52);
  ctx.restore();
}

// ── 6. Thrift-Store Shelf Tag ("$2.99 AS-IS") ───────────────────────────────
export function drawShelfTag(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const price = String(opts.price ?? "$2.99");
  const tag = String(opts.label ?? "AS-IS");
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(0.06 + Math.sin(T * 3.8) * 0.04);

  const tw = W * 0.78;
  const th = Math.min(H * 0.48, tw * 0.52);
  ctx.fillStyle = "#F4CE36";
  rr(ctx, -tw * 0.5, -th * 0.5, tw, th, 20);
  ctx.fill();
  ctx.strokeStyle = "#C82028";
  ctx.lineWidth = Math.max(6, th * 0.055);
  ctx.stroke();

  // Tag string punch hole
  ctx.fillStyle = "#222428";
  ctx.beginPath();
  ctx.arc(-tw * 0.39, 0, Math.max(10, th * 0.09), 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, price, tw * 0.68, th * 0.46, "900");
  ctx.fillStyle = "#181410";
  ctx.fillText(price, tw * 0.06, -th * 0.14);
  fitFontPx(ctx, tag, tw * 0.68, th * 0.24, "900");
  ctx.fillStyle = "#C82028";
  ctx.fillText(tag, tw * 0.06, th * 0.24);
  ctx.restore();
}

// ── 7. Dollar-Store Toy Blister Header ("AVENGERS — $19.99") ────────────────
export function drawBlisterHeader(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const title = String(opts.title ?? "AVENGERS");
  const price = String(opts.price ?? "$19.99");
  const sub = String(opts.sublabel ?? "DOOM TOYBOX");
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.88;
  const bh = Math.min(H * 0.58, bw * 0.44);
  const x0 = cx - bw * 0.5;
  const y0 = cy - bh * 0.5;

  const g = ctx.createLinearGradient(0, y0, 0, y0 + bh);
  g.addColorStop(0.0, "#1D5CC2");
  g.addColorStop(1.0, "#10326E");
  ctx.fillStyle = g;
  rr(ctx, x0, y0, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 7;
  ctx.stroke();

  // Toy pegboard hanger punch slot
  ctx.fillStyle = "#0E1826";
  rr(ctx, cx - bw * 0.14, y0 + 18, bw * 0.28, bh * 0.12, 12);
  ctx.fill();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, title, bw * 0.58, bh * 0.30, "900");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(title, x0 + 36, y0 + bh * 0.52);
  fitFontPx(ctx, sub, bw * 0.58, bh * 0.14, "800");
  ctx.fillStyle = "#9CD0FF";
  ctx.fillText(sub, x0 + 36, y0 + bh * 0.78);

  // Bright red starburst price sticker on right!
  const sx = x0 + bw - bh * 0.36;
  const sy = cy + bh * 0.08;
  const sr = bh * 0.32;
  ctx.fillStyle = "#D41E2B";
  drawBurstPoly(ctx, sx, sy, sr, sr * 0.76, 12, safeTime(t) * 0.25);
  ctx.fill();
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  fitFontPx(ctx, price, sr * 1.35, sr * 0.44, "900");
  ctx.fillStyle = "#FFF7DC";
  ctx.fillText(price, sx, sy + 2);
}

// ── 8. Gleaming Gold Watch / Stopwatch Dial ("2:31:00") ─────────────────────
export function drawWatchDial(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const readout = String(opts.readout ?? "2:31:00");
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.52;
  const r = Math.min(W, H) * 0.38;

  // Top stopwatch crown button
  ctx.fillStyle = "#D4A336";
  rr(ctx, cx - r * 0.14, cy - r * 1.18, r * 0.28, r * 0.24, 10);
  ctx.fill();

  // Outer gold bezel
  const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r * 1.05);
  bg.addColorStop(0.0, "#FFF0A6");
  bg.addColorStop(0.55, "#DEB23E");
  bg.addColorStop(1.0, "#8C6516");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Deep obsidian-navy dial face
  ctx.fillStyle = "#101624";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.fill();

  // 12 crisp radial ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
    const inner = i % 3 === 0 ? r * 0.68 : r * 0.75;
    ctx.strokeStyle = i % 3 === 0 ? "#FFE26A" : "#8FA0BA";
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82);
    ctx.stroke();
  }

  // Sweeping crimson seconds hand
  const secAng = T * 3.2 - Math.PI * 0.5;
  ctx.strokeStyle = "#FF424E";
  ctx.lineWidth = Math.max(4, r * 0.025);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(secAng) * r * 0.64, cy + Math.sin(secAng) * r * 0.64);
  ctx.stroke();

  // Bold digital time badge centered cleanly inside dial
  ctx.fillStyle = "#182236";
  rr(ctx, cx - r * 0.58, cy - r * 0.16, r * 1.16, r * 0.34, 12);
  ctx.fill();
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, readout, r * 1.0, r * 0.24, "900");
  ctx.fillStyle = "#FFF7DC";
  ctx.fillText(readout, cx, cy + 2);
}

// ── 9. Drifting Frost Mist (offscreen scratch canvas destination-in fade!) ──
export function drawFrostMist(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const tint = opts.color ?? "186, 240, 255";
  const count = Math.max(4, Math.min(20, Math.round(num(opts.count, 10))));
  ctx.clearRect(0, 0, W, H);

  const scratch = getScratchCanvas(W, H);
  const dctx = scratch ? scratch.getContext("2d") : ctx;
  const rng = mulberry32(num(opts.seed, 912));

  for (let i = 0; i < count; i++) {
    const baseU = rng();
    const px = ((baseU + T * (0.04 + rng() * 0.05) * (i % 2 === 0 ? 1 : -1)) % 1 + 1) % 1 * W;
    const py = H * (0.28 + rng() * 0.62) + Math.sin(T * 1.3 + i * 1.9) * H * 0.04;
    const rad = Math.min(W, H) * (0.18 + rng() * 0.16);
    const g = dctx.createRadialGradient(px, py, rad * 0.08, px, py, rad);
    g.addColorStop(0.0, `rgba(${tint}, 0.42)`);
    g.addColorStop(0.55, `rgba(${tint}, 0.18)`);
    g.addColorStop(1.0, `rgba(${tint}, 0)`);
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(px, py, rad, 0, Math.PI * 2);
    dctx.fill();
  }

  if (scratch) {
    dctx.save();
    dctx.globalCompositeOperation = "destination-in";
    const mask = dctx.createLinearGradient(0, 0, 0, H);
    mask.addColorStop(0.0, "rgba(0,0,0,0)");
    mask.addColorStop(0.24, "rgba(0,0,0,0.85)");
    mask.addColorStop(0.84, "rgba(0,0,0,0.95)");
    mask.addColorStop(1.0, "rgba(0,0,0,0)");
    dctx.fillStyle = mask;
    dctx.fillRect(0, 0, W, H);
    dctx.restore();
    ctx.drawImage(scratch, 0, 0);
  }
}

// ── 10. Layered Organic Breach Fire Tongues (Zero Flat Triangles!) ──────────
export function drawFireTongues(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const count = Math.max(5, Math.min(16, Math.round(num(opts.count, 9))));
  ctx.clearRect(0, 0, W, H);

  const scratch = getScratchCanvas(W, H);
  const dctx = scratch ? scratch.getContext("2d") : ctx;
  const rng = mulberry32(num(opts.seed, 417));

  // Soft molten soot & ember heat bloom behind tongues
  const heatG = dctx.createRadialGradient(W * 0.5, H * 0.78, W * 0.04, W * 0.5, H * 0.72, Math.max(W, H) * 0.48);
  heatG.addColorStop(0.0, "rgba(255, 224, 128, 0.78)");
  heatG.addColorStop(0.38, "rgba(255, 92, 22, 0.56)");
  heatG.addColorStop(0.75, "rgba(156, 22, 16, 0.28)");
  heatG.addColorStop(1.0, "rgba(40, 8, 8, 0)");
  dctx.fillStyle = heatG;
  dctx.fillRect(0, 0, W, H);

  // Wispy dark soot smoke plumes curling above flames
  for (let i = 0; i < 6; i++) {
    const sx = W * (0.14 + (i / 5) * 0.72) + Math.sin(T * 2.2 + i * 1.4) * W * 0.04;
    const sy = H * (0.28 + (i % 2) * 0.14) - ((T * 0.12 + i * 0.21) % 0.18) * H;
    const sr = Math.min(W, H) * (0.16 + rng() * 0.09);
    const sg = dctx.createRadialGradient(sx, sy, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0.0, "rgba(38, 22, 20, 0.48)");
    sg.addColorStop(1.0, "rgba(28, 16, 16, 0)");
    dctx.fillStyle = sg;
    dctx.beginPath();
    dctx.arc(sx, sy, sr, 0, Math.PI * 2);
    dctx.fill();
  }

  // Multi-layered S-curved organic flame tongues (deep crimson -> vivid orange -> gold -> white-hot base)
  const layers = [
    { col: "#A81C18", hMul: 1.00, wMul: 1.18, ph: 0.0 },
    { col: "#E84A14", hMul: 0.84, wMul: 0.92, ph: 1.2 },
    { col: "#FF981E", hMul: 0.64, wMul: 0.68, ph: 2.3 },
    { col: "#FFF0A8", hMul: 0.40, wMul: 0.42, ph: 3.1 },
  ];
  for (const ly of layers) {
    dctx.fillStyle = ly.col;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const fx = W * (0.10 + u * 0.80) + Math.sin(T * 6.5 + i * 1.9 + ly.ph) * W * 0.028;
      const fw = W * (0.12 + rng() * 0.07) * ly.wMul;
      const fh = H * (0.48 + rng() * 0.28) * ly.hMul * (0.86 + 0.14 * Math.sin(T * 9.5 + i * 1.6 + ly.ph));
      const fy = H * 0.98;
      const sway = Math.sin(T * 11 + i * 2.1 + ly.ph) * fw * 0.34;
      dctx.beginPath();
      dctx.moveTo(fx - fw * 0.52, fy);
      dctx.bezierCurveTo(fx - fw * 0.68, fy - fh * 0.36, fx - fw * 0.18 + sway * 0.6, fy - fh * 0.68, fx + sway, fy - fh);
      dctx.bezierCurveTo(fx + fw * 0.24 + sway * 0.5, fy - fh * 0.66, fx + fw * 0.68, fy - fh * 0.32, fx + fw * 0.52, fy);
      dctx.closePath();
      dctx.fill();
    }
  }

  // Rising glowing ember streaks & sparks
  for (let i = 0; i < 22; i++) {
    const prog = ((rng() + T * 0.62) % 1 + 1) % 1;
    const ex = W * (0.10 + rng() * 0.80) + Math.sin(T * 4.5 + i) * 20;
    const ey = H * (0.92 - prog * 0.84);
    dctx.fillStyle = i % 3 === 0 ? `rgba(255, 252, 210, ${(1 - prog) * 0.96})` : `rgba(255, 198, 68, ${(1 - prog) * 0.90})`;
    dctx.beginPath();
    dctx.ellipse(ex, ey, 3 + rng() * 4, 6 + rng() * 8, Math.sin(T + i) * 0.35, 0, Math.PI * 2);
    dctx.fill();
  }

  if (scratch) {
    dctx.save();
    dctx.globalCompositeOperation = "destination-in";
    const mask = dctx.createLinearGradient(0, 0, 0, H);
    mask.addColorStop(0.0, "rgba(0,0,0,0)");
    mask.addColorStop(0.16, "rgba(0,0,0,0.92)");
    mask.addColorStop(0.92, "rgba(0,0,0,1)");
    mask.addColorStop(1.0, "rgba(0,0,0,0)");
    dctx.fillStyle = mask;
    dctx.fillRect(0, 0, W, H);
    dctx.restore();
    ctx.drawImage(scratch, 0, 0);
  }
}

// ── 11. Swirling Mystic Magic Burst (Emerald / Violet / Gold) ───────────────
export function drawMagicBurst(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const col = opts.color ?? "#46FF88";
  const accent = opts.accent ?? "#FFE26A";
  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.44;
  ctx.clearRect(0, 0, W, H);

  const g = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR);
  g.addColorStop(0.0, "#FFFFFF");
  g.addColorStop(0.28, col);
  g.addColorStop(0.72, "rgba(60, 220, 140, 0.16)");
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 4; i++) {
    const rad = maxR * (0.28 + i * 0.16);
    const rot = T * (i % 2 === 0 ? 1.8 : -1.5) + i * 0.9;
    ctx.strokeStyle = i % 2 === 0 ? col : accent;
    ctx.lineWidth = Math.max(4, maxR * 0.025);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, rad, rot, rot + Math.PI * 1.25);
    ctx.stroke();
  }
  ctx.restore();
}

// ── 12. Animated Jagged Lightning Bolt ──────────────────────────────────────
export function drawLightningBolt(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const x0 = num(opts.x0, W * 0.5);
  const y0 = num(opts.y0, H * 0.06);
  const x1 = num(opts.x1, W * 0.5);
  const y1 = num(opts.y1, H * 0.94);
  const col = opts.color ?? "#5CE1FF";
  const width = Math.max(3, num(opts.width, Math.min(W, H) * 0.018));
  const segs = Math.max(4, Math.min(20, Math.round(num(opts.segs, 10))));
  const amp = num(opts.amp, Math.min(W, H) * 0.10);
  if (opts.clear !== false) ctx.clearRect(0, 0, W, H);

  const rng = mulberry32(num(opts.seed, 2026) + Math.floor(T * 14) * 37);
  const pts = [[x0, y0]];
  for (let i = 1; i < segs; i++) {
    const u = i / segs;
    pts.push([
      x0 + (x1 - x0) * u + (rng() - 0.5) * amp,
      y0 + (y1 - y0) * u + (rng() - 0.5) * amp * 0.45,
    ]);
  }
  pts.push([x1, y1]);

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  trace();
  ctx.strokeStyle = col;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = width * 2.8;
  ctx.stroke();
  trace();
  ctx.globalAlpha = 1.0;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

// ── 13. Comic Radial Speed Lines (Clear Center for Faces!) ──────────────────
export function drawSpeedLines(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const col = opts.color ?? "#FFFFFF";
  const count = Math.max(12, Math.min(48, Math.round(num(opts.count, 28))));
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.hypot(W, H) * 0.55;
  const rng = mulberry32(num(opts.seed, 777) + Math.floor(T * 12) * 19);

  ctx.save();
  ctx.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.08;
    const innerR = Math.min(W, H) * (0.28 + rng() * 0.14);
    const halfSpread = 0.010 + rng() * 0.014;
    ctx.globalAlpha = 0.35 + rng() * 0.50;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a - halfSpread) * maxR, cy + Math.sin(a - halfSpread) * maxR);
    ctx.lineTo(cx + Math.cos(a + halfSpread) * maxR, cy + Math.sin(a + halfSpread) * maxR);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ── 14. Comic Shockwave Impact Burst (Double Starburst + Twin Rings!) ───────
export function drawImpactBurst(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const col = opts.color ?? "#B650FF";
  const accent = opts.accent ?? "#FFE26A";
  const core = opts.core ?? "#FFFFFF";
  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.45;
  ctx.clearRect(0, 0, W, H);

  const pulse = 0.90 + 0.10 * Math.sin(T * 18);
  const g = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR);
  g.addColorStop(0.0, core);
  g.addColorStop(0.28, col);
  g.addColorStop(0.65, "rgba(182, 80, 255, 0.24)");
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  // Outer golden-violet jagged comic shock starburst
  ctx.fillStyle = accent;
  drawBurstPoly(ctx, 0, 0, maxR * 0.88, maxR * 0.36, 14, T * 0.7);
  ctx.fill();
  ctx.fillStyle = col;
  drawBurstPoly(ctx, 0, 0, maxR * 0.74, maxR * 0.28, 14, -T * 0.5 + 0.2);
  ctx.fill();
  ctx.fillStyle = core;
  drawBurstPoly(ctx, 0, 0, maxR * 0.50, maxR * 0.18, 12, T * 1.1);
  ctx.fill();

  // Twin expanding shockwave rings
  for (let i = 0; i < 2; i++) {
    const p = (T * 1.45 + i * 0.5) % 1;
    ctx.strokeStyle = i === 0 ? core : col;
    ctx.lineWidth = Math.max(4, maxR * (0.042 - p * 0.02));
    ctx.globalAlpha = 1 - p;
    ctx.beginPath();
    ctx.arc(0, 0, maxR * (0.42 + p * 0.48), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ── 15. Bonus: Timeline Banner ("2021 -> 2026: MULTIVERSE SAGA") ────────────
export function drawTimelineBanner(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const leftYear = String(opts.leftYear ?? "2021");
  const rightYear = String(opts.rightYear ?? "2026");
  const title = String(opts.title ?? "MULTIVERSE SAGA");
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.88;
  const bh = Math.min(H * 0.52, bw * 0.42);
  const x0 = cx - bw * 0.5;
  const y0 = cy - bh * 0.5;

  ctx.fillStyle = "#181E32";
  rr(ctx, x0, y0, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = "#8C5BFF";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFontPx(ctx, title, bw * 0.84, bh * 0.24, "900");
  ctx.fillStyle = "#D4BAFF";
  ctx.fillText(title, cx, y0 + bh * 0.26);

  const rowY = y0 + bh * 0.66;
  fitFontPx(ctx, leftYear, bw * 0.30, bh * 0.34, "900");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(leftYear, cx - bw * 0.28, rowY);
  drawVectorArrowRight(ctx, cx, rowY, bh * 0.32, "#FFE066");
  fitFontPx(ctx, rightYear, bw * 0.30, bh * 0.34, "900");
  ctx.fillStyle = "#FFE066";
  ctx.fillText(rightYear, cx + bw * 0.28, rowY);
}
