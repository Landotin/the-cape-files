// High-Res Procedural Canvas2D VFX & Diegetic Insert Library for `reed-richards-fraud`
// Zero AI images, strict ASCII + crisp vector icons (no missing Unicode glyphs),
// radial gradients strictly faded inside bounds (zero hard rectangle seams!).
// Every painter accepts `(ctx, w, h, t, opts = {})` where `t` may be a number or `{ tCam, t }`.

import { mulberry32, clamp } from "../../../engine/clock.js";

export function num(v, d = 0) {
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

function drawJaggedBolt(ctx, x0, y0, x1, y1, seed, col, width, T, segs = 10, amp = 34) {
  const rng = mulberry32(seed + Math.floor(T * 14) * 37);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const pts = [[x0, y0]];
  for (let i = 1; i < segs; i++) {
    const u = i / segs;
    pts.push([
      x0 + (x1 - x0) * u + (rng() - 0.5) * amp,
      y0 + (y1 - y0) * u + (rng() - 0.5) * amp * 0.85,
    ]);
  }
  pts.push([x1, y1]);
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  trace();
  ctx.strokeStyle = col;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = width * 2.9;
  ctx.stroke();
  trace();
  ctx.globalAlpha = 1.0;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawVectorDownArrow(ctx, cx, yTop, size, color) {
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
  ctx.restore();
}

// ── 1. Layered Plasma Cannon Energy Beam (Cyan -> Hijacked Emerald/Crimson) ───
export function paintPlasmaBeam(ctx, w, h, t, { hijacked = false } = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const pulse = 0.90 + 0.10 * Math.sin(T * 18);
  const outerCol = hijacked ? "rgba(255, 42, 62, 0.34)" : "rgba(56, 206, 255, 0.34)";
  const midCol = hijacked ? "rgba(62, 255, 132, 0.72)" : "rgba(116, 240, 255, 0.74)";
  const boltCol = hijacked ? "#FF3648" : "#62ECFF";
  const boltCol2 = hijacked ? "#4EFF92" : "#D4FAFF";

  // Soft wide outer glow column (horizontal gradient fades to alpha 0 before canvas sides!)
  const beamW = W * (hijacked ? 0.44 : 0.36) * pulse;
  const bg = ctx.createLinearGradient(cx - beamW, 0, cx + beamW, 0);
  bg.addColorStop(0.0, "rgba(0,0,0,0)");
  bg.addColorStop(0.24, outerCol);
  bg.addColorStop(0.50, midCol);
  bg.addColorStop(0.76, outerCol);
  bg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = bg;
  ctx.fillRect(cx - beamW, 0, beamW * 2, H);

  // Hot white plasma core ribbon
  const coreW = W * 0.085 * pulse;
  const cg = ctx.createLinearGradient(cx - coreW, 0, cx + coreW, 0);
  cg.addColorStop(0.0, "rgba(255,255,255,0)");
  cg.addColorStop(0.28, "#FFFFFF");
  cg.addColorStop(0.72, "#FFFFFF");
  cg.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = cg;
  ctx.fillRect(cx - coreW, 0, coreW * 2, H);

  // Rising harmonic pulse rings along beam
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const u = ((i / 6) - T * 0.95) % 1;
    const y = (u < 0 ? u + 1 : u) * H;
    ctx.strokeStyle = hijacked ? "rgba(86, 255, 148, 0.72)" : "rgba(182, 248, 255, 0.72)";
    ctx.lineWidth = Math.max(3, W * 0.012);
    ctx.beginPath();
    ctx.ellipse(cx, y, beamW * 0.56, Math.max(8, H * 0.018), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Crackling jagged lightning arcs climbing up the beam
  drawJaggedBolt(ctx, cx - beamW * 0.28, H * 0.96, cx - beamW * 0.14, H * 0.04, 101, boltCol, Math.max(3, W * 0.010), T, 11, beamW * 0.45);
  drawJaggedBolt(ctx, cx + beamW * 0.26, H * 0.94, cx + beamW * 0.18, H * 0.06, 207, boltCol2, Math.max(3, W * 0.008), T, 11, beamW * 0.42);
  if (hijacked) {
    drawJaggedBolt(ctx, cx + beamW * 0.08, H * 0.95, cx - beamW * 0.22, H * 0.08, 313, "#FF3A4C", Math.max(4, W * 0.011), T, 12, beamW * 0.62);
  }

  // Muzzle flare glow centered safely near bottom emitter
  const rFlare = Math.min(W, H) * 0.34;
  const fg = ctx.createRadialGradient(cx, H * 0.92, 6, cx, H * 0.92, rFlare);
  fg.addColorStop(0.0, "#FFFFFF");
  fg.addColorStop(0.28, hijacked ? "#5BFF96" : "#8EF6FF");
  fg.addColorStop(0.65, hijacked ? "rgba(255, 42, 62, 0.38)" : "rgba(40, 178, 255, 0.34)");
  fg.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, H * 0.92, rFlare, 0, Math.PI * 2);
  ctx.fill();
}

// ── 2. Colliding Cracked Earth-616 / Earth-828 Sky (-> Battleworld Patchwork) ──
export function paintIncursionSky(ctx, w, h, t, { battleworld = false } = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const cx = W * 0.5;

  // Deep cosmic sky gradient
  const sg = ctx.createLinearGradient(0, 0, 0, H);
  if (battleworld) {
    sg.addColorStop(0.0, "#12241C");
    sg.addColorStop(0.45, "#234736");
    sg.addColorStop(0.75, "#3E2620");
    sg.addColorStop(1.0, "#141016");
  } else {
    sg.addColorStop(0.0, "#101B36");
    sg.addColorStop(0.48, "#28224A");
    sg.addColorStop(0.80, "#4B2638");
    sg.addColorStop(1.0, "#1C1828");
  }
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // Subtle starfield
  const rng = mulberry32(828);
  for (let i = 0; i < 90; i++) {
    const sx = rng() * W;
    const sy = rng() * H * 0.85;
    const sr = 1 + rng() * 2.4;
    const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(T * 2.2 + i * 1.7));
    ctx.fillStyle = `rgba(255, 248, 224, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  if (battleworld) {
    // Swirling patchwork Battleworld sphere dominant in upper frame!
    const r = Math.min(W, H) * 0.34;
    const cy = H * 0.36;
    const halo = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.45);
    halo.addColorStop(0.0, "rgba(86, 255, 148, 0.42)");
    halo.addColorStop(0.55, "rgba(255, 184, 72, 0.16)");
    halo.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Base dark ocean
    ctx.fillStyle = "#193A4A";
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Rotating stitched patchwork realm chunks!
    const colors = ["#38804C", "#C89B42", "#6A3248", "#88B6CE", "#4B6244", "#B84A2C"];
    const segRng = mulberry32(616);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + T * 0.18;
      const dist = r * (0.20 + segRng() * 0.58);
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.ellipse(px, py, r * (0.20 + segRng() * 0.18), r * (0.14 + segRng() * 0.16), a, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing emerald seam cracks stitching Battleworld together!
    ctx.strokeStyle = "#5EFF9A";
    ctx.lineWidth = Math.max(3, r * 0.018);
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r * 0.12);
    ctx.lineTo(cx - r * 0.2, cy + r * 0.15);
    ctx.lineTo(cx + r * 0.35, cy - r * 0.25);
    ctx.lineTo(cx + r, cy + r * 0.1);
    ctx.moveTo(cx - r * 0.2, cy + r * 0.15);
    ctx.lineTo(cx - r * 0.05, cy + r);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Colliding cracked Earth-616 (top) & Earth-828 (horizon)
  const rTop = Math.min(W, H) * 0.34;
  const cyTop = H * 0.14 + Math.sin(T * 0.9) * 8;
  const atm = ctx.createRadialGradient(cx, cyTop, rTop * 0.72, cx, cyTop, rTop * 1.28);
  atm.addColorStop(0.0, "rgba(255, 118, 78, 0.55)");
  atm.addColorStop(1.0, "rgba(255, 62, 52, 0)");
  ctx.fillStyle = atm;
  ctx.beginPath();
  ctx.arc(cx, cyTop, rTop * 1.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cyTop, rTop, 0, Math.PI * 2);
  ctx.clip();
  const eg = ctx.createLinearGradient(cx - rTop, cyTop - rTop, cx + rTop, cyTop + rTop);
  eg.addColorStop(0.0, "#1D5E96");
  eg.addColorStop(1.0, "#402238");
  ctx.fillStyle = eg;
  ctx.fillRect(cx - rTop, cyTop - rTop, rTop * 2, rTop * 2);
  ctx.fillStyle = "#3E8C54";
  ctx.beginPath(); ctx.ellipse(cx - rTop * 0.32, cyTop + rTop * 0.22, rTop * 0.36, rTop * 0.24, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + rTop * 0.30, cyTop + rTop * 0.08, rTop * 0.28, rTop * 0.32, 0.4, 0, Math.PI * 2); ctx.fill();
  // Glowing molten incursion crack
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = Math.max(4, rTop * 0.022);
  ctx.beginPath();
  ctx.moveTo(cx - rTop * 0.45, cyTop + rTop * 0.85);
  ctx.lineTo(cx - rTop * 0.08, cyTop + rTop * 0.42);
  ctx.lineTo(cx + rTop * 0.22, cyTop + rTop * 0.62);
  ctx.lineTo(cx + rTop * 0.56, cyTop + rTop * 0.16);
  ctx.stroke();
  ctx.restore();

  // Horizon plasma fissure glow where both Earths scrape
  const fg = ctx.createLinearGradient(0, H * 0.46, 0, H * 0.58);
  fg.addColorStop(0.0, "rgba(255, 88, 64, 0)");
  fg.addColorStop(0.5, "rgba(255, 198, 92, 0.62)");
  fg.addColorStop(1.0, "rgba(255, 88, 64, 0)");
  ctx.fillStyle = fg;
  ctx.fillRect(0, H * 0.46, W, H * 0.12);
}

// ── 3. Retro-Futuristic Universe Scanner ("100% ALL CLEAR" + Blindspot Arrow!) ─
export function paintUniverseScanner(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const cx = W * 0.5;
  const cy = H * 0.46;

  // Crisp CRT dark emerald radar screen
  ctx.fillStyle = "#081C18";
  ctx.fillRect(0, 0, W, H);

  // Subtle green grid lines
  ctx.strokeStyle = "rgba(62, 240, 152, 0.18)";
  ctx.lineWidth = 2;
  const step = Math.max(36, Math.min(W, H) * 0.085);
  for (let x = 0; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Concentric radar rings + rotating sweep wedge
  const maxR = Math.min(W, H) * 0.38;
  for (const f of [0.34, 0.67, 1.0]) {
    ctx.strokeStyle = "rgba(74, 255, 162, 0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
    ctx.stroke();
  }

  const ang = T * 1.9;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const sg = ctx.createLinearGradient(0, 0, maxR, 0);
  sg.addColorStop(0.0, "rgba(62, 255, 148, 0.42)");
  sg.addColorStop(1.0, "rgba(62, 255, 148, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, maxR, -0.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Scattered cosmic green dots
  const rng = mulberry32(44);
  for (let i = 0; i < 16; i++) {
    const a = rng() * Math.PI * 2;
    const d = (0.20 + rng() * 0.72) * maxR;
    const blink = 0.5 + 0.5 * Math.sin(T * 4 + i * 1.9);
    ctx.fillStyle = `rgba(116, 255, 182, ${0.4 + 0.6 * blink})`;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold flashing "100% ALL CLEAR" header pill
  const topW = W * 0.72;
  const topH = Math.max(46, H * 0.13);
  ctx.fillStyle = "#0F3826";
  rr(ctx, cx - topW * 0.5, H * 0.06, topW, topH, 14);
  ctx.fill();
  ctx.strokeStyle = "#56FF9E";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#B8FFD6";
  ctx.font = `900 ${Math.round(Math.min(topW * 0.10, topH * 0.56))}px "Poppins", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("100% ALL CLEAR", cx, H * 0.06 + topH * 0.52);

  // Hilarious blinking RED cutaway banner at the bottom pointing straight down!
  const alertOn = Math.sin(T * 10) > -0.2;
  const botW = W * 0.76;
  const botH = Math.max(48, H * 0.14);
  const botY = H * 0.80;
  ctx.save();
  ctx.globalAlpha = alertOn ? 1.0 : 0.42;
  ctx.fillStyle = "#B81422";
  rr(ctx, cx - botW * 0.5, botY, botW, botH, 12);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 4;
  ctx.stroke();

  const arrowSz = botH * 0.54;
  drawVectorDownArrow(ctx, cx - botW * 0.40, botY + (botH - arrowSz) * 0.5, arrowSz, "#FFE066");
  drawVectorDownArrow(ctx, cx + botW * 0.40, botY + (botH - arrowSz) * 0.5, arrowSz, "#FFE066");

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(Math.min(botW * 0.088, botH * 0.48))}px "Poppins", Arial, sans-serif`;
  ctx.fillText("FROZEN VAULT", cx, botY + botH * 0.52);
  ctx.restore();

  // Outer brass-emerald bezel frame
  ctx.strokeStyle = "#48F09C";
  ctx.lineWidth = 6;
  rr(ctx, 8, 8, W - 16, H - 16, 16);
  ctx.stroke();
}

// Helper: auto-fit text size so text NEVER overflows maxWidth (zero clipping!)
function fitFontPx(ctx, text, maxWidth, startPx, weight = "900", family = '"Poppins", Arial, sans-serif') {
  let px = Math.max(12, Math.round(startPx));
  while (px > 12) {
    ctx.font = `${weight} ${px}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return px;
    px -= 2;
  }
  ctx.font = `${weight} 12px ${family}`;
  return 12;
}

// ── 4. Bold Graphic Stamp Overlay Card (CERTIFIED FRAUD / DR. DOOM / DUMBASS) ─
export function paintFraudCard(ctx, w, h, t, { label = "CERTIFIED FRAUD", sublabel = "" } = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  // Sized conservatively so -0.09 rad tilt NEVER clips left/right canvas borders!
  const bw = W * 0.78;
  const bh = Math.min(H * 0.34, W * 0.30);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.085 + Math.sin(T * 10) * 0.010);

  // Soft ink impact glow
  const rGlow = Math.min(W, H) * 0.43;
  const gg = ctx.createRadialGradient(0, 0, rGlow * 0.18, 0, 0, rGlow);
  gg.addColorStop(0.0, "rgba(255, 42, 56, 0.40)");
  gg.addColorStop(1.0, "rgba(180, 0, 20, 0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(0, 0, rGlow, 0, Math.PI * 2);
  ctx.fill();

  // Heavy outer rubber-stamp rectangle
  ctx.fillStyle = "#B41422";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = Math.max(6, bh * 0.062);
  ctx.stroke();

  // Inner stamp border with generous padding
  ctx.strokeStyle = "rgba(255, 245, 214, 0.55)";
  ctx.lineWidth = 3;
  rr(ctx, -bw * 0.46, -bh * 0.40, bw * 0.92, bh * 0.80, 10);
  ctx.stroke();

  // Auto-fit text strictly inside bw * 0.78 so CERTIFIED FRAUD / DR. DOOM / DUMBASS never clip!
  const safeTextW = bw * 0.78;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const maxMainPx = sublabel ? bh * 0.36 : bh * 0.46;
  fitFontPx(ctx, label, safeTextW, maxMainPx, "900");
  const mainY = sublabel ? -bh * 0.13 : 2;
  ctx.fillStyle = "#160408";
  ctx.fillText(label, 4, mainY + 4);
  ctx.fillStyle = "#FFF7DC";
  ctx.fillText(label, 0, mainY);

  if (sublabel) {
    fitFontPx(ctx, sublabel, safeTextW, bh * 0.21, "800");
    ctx.fillStyle = "#FFE26A";
    ctx.fillText(sublabel, 0, bh * 0.24);
  }
  ctx.restore();
}

// ── 5. Glowing Social-Media Comment Card (3-line wrapped, >= 52px margin!) ────
export function paintCommentBubble(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const cw = W * 0.86;
  const ch = Math.min(H * 0.62, W * 0.56);
  const x0 = cx - cw * 0.5;
  const y0 = cy - ch * 0.5;
  const padX = Math.max(52, cw * 0.08);
  const innerW = cw - padX * 2;

  // Soft cyan glow behind floating card
  const rGlow = Math.min(W, H) * 0.44;
  const gg = ctx.createRadialGradient(cx, cy, rGlow * 0.22, cx, cy, rGlow);
  gg.addColorStop(0.0, "rgba(86, 178, 255, 0.34)");
  gg.addColorStop(1.0, "rgba(40, 100, 220, 0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
  ctx.fill();

  // Dark sleek UI card surface
  ctx.fillStyle = "#141A28";
  rr(ctx, x0, y0, cw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = "#62B8FF";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Avatar circle (blue "FF" glazer!)
  const avR = ch * 0.115;
  const avX = x0 + padX + avR;
  const avY = y0 + avR + ch * 0.10;
  ctx.fillStyle = "#2E64A8";
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(avR * 0.86)}px "Poppins", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("FF", avX, avY + 2);

  // Username + timestamp (auto-fit inside remaining card width)
  const userX = avX + avR + 18;
  const userMaxW = x0 + cw - padX - userX;
  ctx.textAlign = "left";
  fitFontPx(ctx, "@reed_defender_828", userMaxW, ch * 0.088, "800");
  ctx.fillStyle = "#8CD0FF";
  ctx.fillText("@reed_defender_828", userX, avY - avR * 0.28);
  ctx.fillStyle = "#8A94A6";
  ctx.font = `600 ${Math.round(ch * 0.068)}px "Poppins", Arial, sans-serif`;
  ctx.fillText("2m ago  *  Top comment", userX, avY + avR * 0.36);

  // Comment quote cleanly wrapped onto 3 shorter lines w/ generous >=52px L/R padding!
  const lines = [
    '"Bro, he had no choice -',
    'Victor held half',
    'the tech!"',
  ];
  let qPx = Math.round(ch * 0.105);
  for (const ln of lines) {
    qPx = Math.min(qPx, fitFontPx(ctx, ln, innerW, qPx, "700"));
  }
  ctx.font = `700 ${qPx}px "Poppins", Arial, sans-serif`;
  ctx.fillStyle = "#F4F6FA";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const lineH = qPx * 1.28;
  const startY = y0 + ch * 0.44;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x0 + padX, startY + i * lineH);
  }

  // Angry blinking red replies counter pill cleanly inside right margin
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
  ctx.textBaseline = "middle";
  fitFontPx(ctx, "999+ REPLIES", pillW * 0.84, pillH * 0.52, "900");
  ctx.fillText("999+ REPLIES", pillX + pillW * 0.5, pillY + pillH * 0.52);
  ctx.restore();
}

// ── 6. Hypnotic Emerald-White Mind-Wipe Spiral ───────────────────────────────
export function paintMindWipeSpiral(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.44;

  // Soft radial fade backing so edge never hits hard square border
  const bg = ctx.createRadialGradient(cx, cy, maxR * 0.08, cx, cy, maxR);
  bg.addColorStop(0.0, "rgba(235, 255, 242, 0.72)");
  bg.addColorStop(0.55, "rgba(44, 224, 128, 0.32)");
  bg.addColorStop(1.0, "rgba(20, 120, 72, 0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  // Concentric rotating hypnotic emerald/white arcs
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 1; i <= 7; i++) {
    const u = i / 7;
    const rad = maxR * (0.14 + u * 0.80);
    const alpha = clamp((1 - u * 0.72) * 0.92, 0.12, 0.95);
    const rot = T * (i % 2 === 0 ? 1.8 : -2.2) + i * 0.8;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(54, 255, 146, ${alpha})`;
    ctx.lineWidth = Math.max(4, maxR * 0.038 * (1.15 - u * 0.45));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, rad, rot, rot + Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.restore();
}

// ── 7. Weathered Heraldic Crest: "CASTLE DOOMSTADT" ──────────────────────────
export function paintDoomstadtSign(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.52;
  const sw = W * 0.84;
  const sh = Math.min(H * 0.62, W * 0.44);
  const x0 = cx - sw * 0.5;
  const y0 = cy - sh * 0.5;

  // Heavy hammered slate iron plaque with brass trim
  ctx.fillStyle = "#1E2622";
  rr(ctx, x0, y0, sw, sh, 20);
  ctx.fill();
  ctx.strokeStyle = "#C8A03C";
  ctx.lineWidth = Math.max(6, sh * 0.04);
  ctx.stroke();

  // Inner weathered emerald crest border
  ctx.strokeStyle = "#2E6A46";
  ctx.lineWidth = 4;
  rr(ctx, x0 + 18, y0 + 18, sw - 36, sh - 36, 12);
  ctx.stroke();

  // Twin brass rivets in corners
  for (const rx of [x0 + 34, x0 + sw - 34]) {
    for (const ry of [y0 + 34, y0 + sh - 34]) {
      ctx.fillStyle = "#C8A03C";
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF0AA";
      ctx.beginPath();
      ctx.arc(rx - 2, ry - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bold heraldic serif lettering
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#9AC8A4";
  ctx.font = `700 ${Math.round(sh * 0.16)}px Georgia, "Times New Roman", serif`;
  ctx.fillText("CASTLE", cx, y0 + sh * 0.30);

  ctx.fillStyle = "#E8CE78";
  ctx.font = `900 ${Math.round(Math.min(sh * 0.28, sw * 0.115))}px Georgia, "Times New Roman", serif`;
  ctx.fillText("DOOMSTADT", cx, y0 + sh * 0.58);

  // Subtle flickering warning sub-line + arrow pointing down toward entrance
  const flick = 0.72 + 0.28 * Math.sin(T * 8);
  ctx.save();
  ctx.globalAlpha = flick;
  drawVectorDownArrow(ctx, cx, y0 + sh * 0.72, sh * 0.20, "#FF4854");
  ctx.restore();
}

// ── 8. Crystalline Ice-Rim Glass Overlay (100% Clear Center for Faces!) ──────
export function paintFrostGlass(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  // Subtle icy-cyan sheen across perimeter edges
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.44, Math.min(W, H) * 0.24, W * 0.5, H * 0.44, Math.max(W, H) * 0.56);
  grad.addColorStop(0.0, "rgba(182, 242, 255, 0)");
  grad.addColorStop(0.55, "rgba(164, 236, 255, 0.08)");
  grad.addColorStop(0.84, "rgba(188, 246, 255, 0.46)");
  grad.addColorStop(1.0, "rgba(220, 252, 255, 0.72)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Crystalline frost spikes creeping ONLY along far outer top/bottom/side edges
  const rng = mulberry32(101);
  ctx.strokeStyle = "rgba(228, 252, 255, 0.55)";
  ctx.lineWidth = Math.max(2, Math.min(W, H) * 0.004);
  ctx.lineCap = "round";
  for (let i = 0; i < 20; i++) {
    const edge = i % 4;
    const u = rng();
    let x0 = 0, y0 = 0, dx = 0, dy = 0;
    const len = Math.min(W, H) * (0.06 + rng() * 0.08);
    if (edge === 0) { x0 = u * W; y0 = 0; dx = (rng() - 0.5) * len * 0.4; dy = len; }
    else if (edge === 1) { x0 = u * W; y0 = H; dx = (rng() - 0.5) * len * 0.4; dy = -len; }
    else if (edge === 2) { x0 = 0; y0 = u * H; dx = len; dy = (rng() - 0.5) * len * 0.4; }
    else { x0 = W; y0 = u * H; dx = -len; dy = (rng() - 0.5) * len * 0.4; }
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + dx, y0 + dy);
    ctx.moveTo(x0 + dx * 0.55, y0 + dy * 0.55);
    ctx.lineTo(x0 + dx * 0.85 - dy * 0.25, y0 + dy * 0.85 + dx * 0.25);
    ctx.stroke();
  }

  // Gentle vertical shimmer reflection strictly near far-left edge (clear center!)
  const glintX = W * (0.10 + 0.02 * Math.sin(T * 1.4));
  const rg = ctx.createLinearGradient(glintX - 24, 0, glintX + 24, 0);
  rg.addColorStop(0.0, "rgba(255,255,255,0)");
  rg.addColorStop(0.5, "rgba(232, 252, 255, 0.22)");
  rg.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(glintX - 24, H * 0.08, 48, H * 0.84);

  // Enforce guaranteed 100% clear center window via vertical destination-in fade!
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createLinearGradient(0, 0, 0, H);
  mask.addColorStop(0.0, "rgba(0,0,0,1)");
  mask.addColorStop(0.18, "rgba(0,0,0,0.45)");
  mask.addColorStop(0.32, "rgba(0,0,0,0.12)");
  mask.addColorStop(0.72, "rgba(0,0,0,0.12)");
  mask.addColorStop(0.86, "rgba(0,0,0,0.50)");
  mask.addColorStop(1.0, "rgba(0,0,0,1)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ── 9. Crimson Colliding-Earths Radar Screen: "INCURSION ALERT!" (NO Arrow!) ─
export function paintIncursionAlert(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const cx = W * 0.5;
  const cy = H * 0.56;

  // Deep crimson tactical radar screen
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#24080C");
  bg.addColorStop(0.55, "#360C14");
  bg.addColorStop(1.0, "#1A060A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Faint crimson tactical grid
  ctx.strokeStyle = "rgba(255, 72, 86, 0.16)";
  ctx.lineWidth = 2;
  const step = Math.max(36, Math.min(W, H) * 0.085);
  for (let x = 0; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Soft pulsing red alarm wash centered inside screen
  const pulse = 0.78 + 0.22 * Math.sin(T * 10);
  const maxR = Math.min(W, H) * 0.40;
  const rg = ctx.createRadialGradient(cx, cy, maxR * 0.1, cx, cy, maxR);
  rg.addColorStop(0.0, `rgba(255, 72, 64, ${0.42 * pulse})`);
  rg.addColorStop(0.6, `rgba(218, 28, 42, ${0.18 * pulse})`);
  rg.addColorStop(1.0, "rgba(120, 0, 12, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  // Concentric radar rings
  for (const f of [0.38, 0.68, 0.96]) {
    ctx.strokeStyle = `rgba(255, 118, 122, ${0.28 + 0.12 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Two colliding Earth spheres drifting together in center!
  const sep = Math.min(W, H) * (0.155 - 0.015 * Math.sin(T * 3.5));
  const eR = Math.min(W, H) * 0.165;
  const drawEarthSphere = (ex, ey, oceanCol, landCol, crackSide) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, eR, 0, Math.PI * 2);
    ctx.clip();
    const eg = ctx.createRadialGradient(ex - eR * 0.3, ey - eR * 0.3, eR * 0.1, ex, ey, eR * 1.1);
    eg.addColorStop(0.0, oceanCol);
    eg.addColorStop(1.0, "#0F1E32");
    ctx.fillStyle = eg;
    ctx.fillRect(ex - eR, ey - eR, eR * 2, eR * 2);
    ctx.fillStyle = landCol;
    ctx.beginPath(); ctx.ellipse(ex - eR * 0.28, ey - eR * 0.16, eR * 0.38, eR * 0.26, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ex + eR * 0.24, ey + eR * 0.26, eR * 0.32, eR * 0.22, 0.4, 0, Math.PI * 2); ctx.fill();
    // Glowing incursion rim crack facing opposing planet
    ctx.strokeStyle = "#FFE066";
    ctx.lineWidth = Math.max(3, eR * 0.05);
    ctx.beginPath();
    ctx.arc(ex + crackSide * eR * 0.32, ey, eR * 0.78, crackSide > 0 ? -0.9 : Math.PI - 0.9, crackSide > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#FF626A";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, ey, eR, 0, Math.PI * 2);
    ctx.stroke();
  };
  drawEarthSphere(cx - sep, cy, "#2A72B5", "#3A945C", 1);
  drawEarthSphere(cx + sep, cy, "#3884C4", "#5CA84C", -1);

  // Lightning arc at collision seam between Earth-616 & Earth-828
  drawJaggedBolt(ctx, cx, cy - eR * 0.92, cx, cy + eR * 0.92, 616, "#FF3A44", Math.max(3, eR * 0.06), T, 8, eR * 0.22);

  // Crisp Earth labels
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFD6DA";
  ctx.font = `800 ${Math.round(Math.min(W * 0.042, H * 0.055))}px "Poppins", Arial, sans-serif`;
  ctx.fillText("EARTH-616", cx - sep, cy + eR + Math.max(22, H * 0.055));
  ctx.fillText("EARTH-828", cx + sep, cy + eR + Math.max(22, H * 0.055));

  // Bold flashing "INCURSION ALERT!" header pill (NO basement down-arrow!)
  const topW = W * 0.78;
  const topH = Math.max(48, H * 0.145);
  const topY = H * 0.07;
  ctx.fillStyle = "#B81422";
  rr(ctx, cx - topW * 0.5, topY, topW, topH, 14);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  fitFontPx(ctx, "INCURSION ALERT!", topW * 0.86, topH * 0.52, "900");
  ctx.fillText("INCURSION ALERT!", cx, topY + topH * 0.52);

  // Crimson bezel border
  ctx.strokeStyle = `rgba(255, 72, 82, ${0.72 + 0.28 * pulse})`;
  ctx.lineWidth = 8;
  rr(ctx, 8, 8, W - 16, H - 16, 16);
  ctx.stroke();
}

// ── 10. Bold Crimson Dossier Badge: "RED FLAG: DICTATOR!" ────────────────────
export function paintRedFlagCard(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.84;
  const bh = Math.min(H * 0.58, W * 0.44);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.06 + Math.sin(T * 8) * 0.015);

  // Soft red warning aura inside bounds
  const rGlow = Math.min(W, H) * 0.44;
  const gg = ctx.createRadialGradient(0, 0, rGlow * 0.18, 0, 0, rGlow);
  gg.addColorStop(0.0, "rgba(255, 52, 64, 0.44)");
  gg.addColorStop(1.0, "rgba(180, 0, 20, 0)");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(0, 0, rGlow, 0, Math.PI * 2);
  ctx.fill();

  // Dark crimson dossier card with yellow hazard rim
  ctx.fillStyle = "#2A0A10";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 20);
  ctx.fill();
  ctx.strokeStyle = "#FF3B48";
  ctx.lineWidth = Math.max(6, bh * 0.045);
  ctx.stroke();

  // Top header ribbon
  const hdrH = bh * 0.34;
  ctx.fillStyle = "#C91E2A";
  rr(ctx, -bw * 0.5 + 8, -bh * 0.5 + 8, bw - 16, hdrH, 14);
  ctx.fill();

  // Crisp vector red flag icon on left of header
  const poleX = -bw * 0.36;
  const poleTop = -bh * 0.44;
  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = Math.max(4, bh * 0.025);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop);
  ctx.lineTo(poleX, poleTop + hdrH * 0.72);
  ctx.stroke();
  ctx.fillStyle = "#FFE26A";
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop + 2);
  ctx.lineTo(poleX + bw * 0.09, poleTop + hdrH * 0.22);
  ctx.lineTo(poleX, poleTop + hdrH * 0.42);
  ctx.closePath();
  ctx.fill();

  // Auto-fit header & main stamp text with generous margin
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFF7DC";
  fitFontPx(ctx, "RED FLAG:", bw * 0.64, hdrH * 0.54, "900");
  ctx.fillText("RED FLAG:", bw * 0.05, -bh * 0.5 + 8 + hdrH * 0.52);

  ctx.fillStyle = "#FFE26A";
  fitFontPx(ctx, "DICTATOR!", bw * 0.80, bh * 0.36, "900");
  ctx.fillText("DICTATOR!", 0, bh * 0.16);

  ctx.restore();
}
