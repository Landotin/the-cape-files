// High-Res Procedural Canvas2D VFX & Parody Insert Library for `tobey-nanotech-plot-hole`
// Zero AI images, zero missing Unicode glyphs (strict ASCII + crisp vector icons),
// radial gradients strictly <= 0.44 * min(W, H) (zero hard rectangle seams!).
// Every draw function accepts `(ctx, w, h, t, opts = {})` where `t` may be a number or `{ tCam, t }`.

import * as THREE from "three";
import { mulberry32, clamp } from "../../../engine/clock.js";

// ── Core Numeric & 3D Scene Helpers ──────────────────────────────────────────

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

function fillEllipse(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkleStar(ctx, cx, cy, r, col = "#FFF8CC", rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.28;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHexCell(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawJaggedBolt(ctx, x0, y0, x1, y1, seed, col, width, T, segs = 9, amp = 36) {
  const rng = mulberry32(seed + Math.floor(T * 14) * 37);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const pts = [[x0, y0]];
  for (let i = 1; i < segs; i++) {
    const u = i / segs;
    pts.push([
      x0 + (x1 - x0) * u + (rng() - 0.5) * amp,
      y0 + (y1 - y0) * u + (rng() - 0.5) * amp * 0.65,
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
  ctx.globalAlpha = 0.44;
  ctx.lineWidth = width * 2.8;
  ctx.stroke();
  trace();
  ctx.globalAlpha = 1.0;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export function addBackdropFill(parent, color, z, y, w = 46, h = 50) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color, depthWrite: false })
  );
  m.position.set(0, y, z);
  m.userData.noShadow = true;
  parent.add(m);
  return m;
}

export function createSoftMotes({
  count = 24,
  bounds = [12, 8, 5],
  origin = [0, 2.8, -1.8],
  color = 0xfff4d6,
  size = 0.055,
  speedY = 0.16,
  driftX = 0.18,
  opacity = 0.50,
  seed = 42,
} = {}) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const col = new THREE.Color(color);
  const r = Math.round(col.r * 255);
  const gCh = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
  grad.addColorStop(0.0, `rgba(255,255,255,${opacity})`);
  grad.addColorStop(0.35, `rgba(${r},${gCh},${b},${opacity * 0.80})`);
  grad.addColorStop(1.0, `rgba(${r},${gCh},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const geo = new THREE.PlaneGeometry(size, size);
  const group = new THREE.Group();
  const rng = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    const ix = (rng() - 0.5) * bounds[0];
    const iy = (rng() - 0.5) * bounds[1];
    const iz = (rng() - 0.5) * bounds[2];
    const ph = rng() * Math.PI * 2;
    const sp = 0.65 + rng() * 0.85;
    m.scale.setScalar(0.55 + rng() * 0.85);
    group.add(m);
    items.push({ m, ix, iy, iz, ph, sp });
  }
  group.userData.update = (tCam) => {
    const t = safeTime(tCam);
    const [, by] = bounds;
    for (const it of items) {
      let y = it.iy + t * speedY * it.sp;
      y = ((((y + by * 0.5) % by) + by) % by) - by * 0.5;
      const x = it.ix + Math.sin(t * 0.85 * it.sp + it.ph) * driftX;
      it.m.position.set(origin[0] + x, origin[1] + y, origin[2] + it.iz);
    }
  };
  return group;
}

// ── 1. PLOT HOLE! Crimson Impact Stamp + Torn Film Reel Hole ─────────────────

export function drawPlotHoleStamp(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const baseR = Math.min(W, H) * 0.42;
  const pulse = 1.0 + Math.sin(T * 10) * 0.025;

  ctx.save();
  ctx.translate(cx, cy);

  // Soft crimson radial blast (strictly <= 0.44 min(W,H))
  const g = ctx.createRadialGradient(0, 0, baseR * 0.14, 0, 0, baseR);
  g.addColorStop(0.0, "rgba(255, 48, 60, 0.50)");
  g.addColorStop(0.55, "rgba(200, 18, 32, 0.24)");
  g.addColorStop(1.0, "rgba(120, 0, 16, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.fill();

  // Torn jagged film-reel punch hole silhouette
  const rng = mulberry32(404);
  ctx.fillStyle = "#12060A";
  ctx.beginPath();
  const spikes = 22;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2 + T * 0.25;
    const rad = baseR * (0.58 + (i % 2 === 0 ? 0.12 : -0.08) + (rng() - 0.5) * 0.07) * pulse;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad * 0.72;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#FF3A44";
  ctx.lineWidth = Math.max(4, baseR * 0.045);
  ctx.stroke();

  // Tilted heavy rubber-stamp banner: "PLOT HOLE!"
  ctx.rotate(-0.14 + Math.sin(T * 14) * 0.015);
  const bw = W * 0.78;
  const bh = Math.min(H * 0.34, W * 0.25);
  ctx.fillStyle = "#B81422";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = Math.max(4, bh * 0.06);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
  ctx.lineWidth = Math.max(2, bh * 0.025);
  rr(ctx, -bw * 0.46, -bh * 0.40, bw * 0.92, bh * 0.80, 10);
  ctx.stroke();

  const fontSize = Math.round(Math.min(bw * 0.165, bh * 0.62));
  ctx.font = `900 ${fontSize}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0C0406";
  ctx.fillText("PLOT HOLE!", 5, 6);
  ctx.fillStyle = "#FFF5D6";
  ctx.fillText("PLOT HOLE!", 0, 0);

  // Flying impact sparks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const d = baseR * (0.72 + 0.12 * Math.sin(T * 9 + i));
    drawSparkleStar(ctx, Math.cos(a) * d, Math.sin(a) * d * 0.7, baseR * 0.09, i % 2 === 0 ? "#FFE066" : "#FF6268", T * 2.5 + i);
  }
  ctx.restore();
}

// ── 2. AVENGERS: GOONSDAY Parody Premiere Poster (Cracking w/ Glitch) ─────────

export function drawGoonsdayPoster(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  const cx = W * 0.5;
  const cy = H * 0.5;

  // Deep emerald/charcoal theatrical poster backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#0A1B16");
  bg.addColorStop(0.48, "#163B2D");
  bg.addColorStop(1.0, "#0A1310");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle diagonal spotlight rays
  const maxR = Math.min(W, H) * 0.44;
  const glow = ctx.createRadialGradient(cx, H * 0.40, maxR * 0.1, cx, H * 0.40, maxR);
  glow.addColorStop(0.0, "rgba(110, 255, 176, 0.48)");
  glow.addColorStop(0.6, "rgba(38, 196, 112, 0.18)");
  glow.addColorStop(1.0, "rgba(18, 80, 48, 0)");
  ctx.fillStyle = glow;
  fillEllipse(ctx, cx, H * 0.40, maxR, maxR);

  // Gold outer theatrical poster frame
  const pad = Math.min(W, H) * 0.05;
  ctx.strokeStyle = "#E8BA44";
  ctx.lineWidth = Math.max(5, pad * 0.36);
  rr(ctx, pad, pad, W - pad * 2, H - pad * 2, 18);
  ctx.stroke();

  // Giant stylized "A" crest watermark behind title
  ctx.save();
  ctx.strokeStyle = "rgba(86, 240, 148, 0.24)";
  ctx.lineWidth = Math.max(10, W * 0.042);
  ctx.beginPath();
  ctx.arc(cx, H * 0.42, Math.min(W, H) * 0.26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `900 ${Math.round(Math.min(W, H) * 0.46)}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(96, 248, 158, 0.14)";
  ctx.fillText("A", cx, H * 0.44);
  ctx.restore();

  // Header badge + Bold GOONSDAY title (safely inside gold border, clear above bottom heads!)
  ctx.fillStyle = "#0F241B";
  const pillW = W * 0.62;
  const pillH = Math.max(36, H * 0.092);
  rr(ctx, cx - pillW * 0.5, H * 0.11, pillW, pillH, pillH * 0.4);
  ctx.fill();
  ctx.strokeStyle = "#56F29C";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFE87A";
  ctx.font = `900 ${Math.round(pillH * 0.50)}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("AVENGERS:", cx, H * 0.11 + pillH * 0.52);

  // Subtle glitch offset on title (strictly padded inside poster frame!)
  const glitch = Math.sin(T * 19) > 0.72 ? (Math.sin(T * 53) * 6) : 0;
  const mainSz = Math.round(Math.min(W * 0.125, H * 0.19));
  ctx.font = `900 ${mainSz}px Poppins, Arial, sans-serif`;
  ctx.fillStyle = "rgba(255, 58, 72, 0.65)";
  ctx.fillText("GOONSDAY", cx + glitch + 3, H * 0.37 + 3);
  const tg = ctx.createLinearGradient(0, H * 0.27, 0, H * 0.47);
  tg.addColorStop(0.0, "#FFF9C8");
  tg.addColorStop(0.5, "#74FFB2");
  tg.addColorStop(1.0, "#24E07A");
  ctx.fillStyle = tg;
  ctx.fillText("GOONSDAY", cx, H * 0.37);

  // Subtitle / release parody strip (strictly fits inside W * 0.80 safe width!)
  ctx.fillStyle = "#FFE066";
  ctx.font = `800 ${Math.round(Math.min(W * 0.038, H * 0.052))}px Poppins, Arial, sans-serif`;
  ctx.fillText("COMING SOON  *  ZERO EXPLANATION", cx, H * 0.54);

  // Red warning pill cleanly inside W * 0.82 (never hits edges!)
  ctx.save();
  const wPillW = W * 0.78;
  const wPillH = Math.max(32, H * 0.095);
  ctx.fillStyle = "#C91E2A";
  rr(ctx, cx - wPillW * 0.5, H * 0.63, wPillW, wPillH, 10);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(Math.min(wPillW * 0.050, wPillH * 0.44))}px Poppins, Arial, sans-serif`;
  ctx.fillText("WARNING: PLOT HOLE DETECTED", cx, H * 0.63 + wPillH * 0.52);
  ctx.restore();

  // Sharp glowing crimson fracture cracks tearing down the poster!
  ctx.save();
  ctx.strokeStyle = "#FF3A44";
  ctx.lineWidth = Math.max(4, Math.min(W, H) * 0.012);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(W * 0.24, H * 0.05);
  ctx.lineTo(W * 0.42, H * 0.28);
  ctx.lineTo(W * 0.36, H * 0.44);
  ctx.lineTo(W * 0.54, H * 0.61);
  ctx.lineTo(W * 0.49, H * 0.80);
  ctx.lineTo(W * 0.68, H * 0.95);
  ctx.stroke();
  ctx.strokeStyle = "#FFE8A8";
  ctx.lineWidth = Math.max(2, Math.min(W, H) * 0.004);
  ctx.stroke();
  ctx.restore();
}

// ── 3. CLAP! CLAP! Comic Bursts + Parody Seal Badge ──────────────────────────

export function drawClapSealBurst(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bounce = 1.0 + Math.abs(Math.sin(T * 11)) * 0.09;

  // Two comic "CLAP!" starbursts flanking cute parody seal badge
  for (const [ox, rot, label, phase] of [
    [-W * 0.28, -0.18, "CLAP!", 0.0],
    [W * 0.28, 0.16, "CLAP!", 1.5],
  ]) {
    const s = 0.92 + 0.16 * Math.abs(Math.sin(T * 12 + phase));
    ctx.save();
    ctx.translate(cx + ox, cy - H * 0.06 + Math.sin(T * 12 + phase) * 10);
    ctx.rotate(rot);
    ctx.scale(s, s);
    // Jagged comic starburst polygon
    const sr = Math.min(W, H) * 0.24;
    ctx.fillStyle = "#FFE048";
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? sr : sr * 0.62;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.72);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.72);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FF6A1A";
    ctx.lineWidth = Math.max(4, sr * 0.07);
    ctx.stroke();

    ctx.fillStyle = "#1B1220";
    ctx.font = `900 ${Math.round(sr * 0.44)}px Poppins, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 2);
    ctx.restore();
  }

  // Cute lineless parody clapping seal badge in center!
  ctx.save();
  ctx.translate(cx, cy + H * 0.04);
  ctx.scale(bounce, bounce);
  const r = Math.min(W, H) * 0.22;
  // Soft cyan circular badge rim
  ctx.fillStyle = "#1E4B68";
  fillEllipse(ctx, 0, 0, r * 1.15, r * 1.15);
  ctx.strokeStyle = "#7CE8FF";
  ctx.lineWidth = Math.max(4, r * 0.09);
  ctx.stroke();

  // Plump seal head & body
  fillEllipse(ctx, 0, r * 0.16, r * 0.62, r * 0.56);
  ctx.fillStyle = "#B8C4D4";
  fillEllipse(ctx, 0, r * 0.16, r * 0.62, r * 0.56);
  fillEllipse(ctx, 0, -r * 0.18, r * 0.42, r * 0.36);
  // Flippers flapping inward
  const flap = Math.sin(T * 14) * 0.34;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.42, r * 0.22);
    ctx.rotate(s * (-0.55 + flap));
    ctx.fillStyle = "#8F9EB4";
    fillEllipse(ctx, 0, 0, r * 0.28, r * 0.12);
    ctx.restore();
  }
  // Happy derpy eyes & snout
  ctx.fillStyle = "#FAF6EE";
  fillEllipse(ctx, -r * 0.15, -r * 0.22, r * 0.13, r * 0.15);
  fillEllipse(ctx, r * 0.15, -r * 0.22, r * 0.13, r * 0.15);
  ctx.fillStyle = "#1C222E";
  fillEllipse(ctx, -r * 0.14, -r * 0.20, r * 0.06, r * 0.06);
  fillEllipse(ctx, r * 0.14, -r * 0.20, r * 0.06, r * 0.06);
  ctx.fillStyle = "#DCE6F2";
  fillEllipse(ctx, 0, -r * 0.04, r * 0.18, r * 0.10);
  ctx.fillStyle = "#2A3240";
  fillEllipse(ctx, 0, -r * 0.08, r * 0.07, r * 0.05);
  ctx.restore();
}

// ── 4. 0 MEETINGS / NEVER MET Badge + Red X Slash ────────────────────────────

export function drawZeroMeetingsBadge(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.68;
  const bh = Math.min(H * 0.48, W * 0.31);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.04 + Math.sin(T * 7) * 0.012);

  // Dark slate metal sign body (generous safe L/R margins for tight 9:16 close-ups!)
  ctx.fillStyle = "#1A1216";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = "#FF3A44";
  ctx.lineWidth = Math.max(6, bh * 0.055);
  ctx.stroke();

  ctx.fillStyle = "#FF4D58";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.135, bh * 0.36))}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("0 MEETINGS", 0, -bh * 0.14);

  ctx.fillStyle = "#FFE066";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.088, bh * 0.21))}px Poppins, Arial, sans-serif`;
  ctx.fillText("NEVER MET TONY", 0, bh * 0.24);

  // Bold diagonal red X slash strictly inside badge frame
  const pulse = 0.88 + 0.12 * Math.sin(T * 10);
  ctx.strokeStyle = `rgba(255, 42, 54, ${0.76 * pulse})`;
  ctx.lineWidth = Math.max(9, bh * 0.095);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-bw * 0.40, -bh * 0.36);
  ctx.lineTo(bw * 0.40, bh * 0.36);
  ctx.moveTo(bw * 0.40, -bh * 0.36);
  ctx.lineTo(-bw * 0.40, bh * 0.36);
  ctx.stroke();
  ctx.restore();
}

// ── 5. STARK TOWER & "A" Ghost Hologram Crossed Out ──────────────────────────

export function drawStarkCrossedOut(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.41;
  const r = Math.min(W, H) * 0.36;

  // Holographic cyan glow centered cleanly behind tower (upper zone)
  const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
  g.addColorStop(0.0, "rgba(104, 232, 255, 0.36)");
  g.addColorStop(1.0, "rgba(40, 140, 220, 0)");
  ctx.fillStyle = g;
  fillEllipse(ctx, cx, cy, r, r);

  // Translucent Stark Tower silhouette + giant "A" emblem
  const flick = 0.72 + 0.16 * Math.sin(T * 18);
  ctx.save();
  ctx.globalAlpha = flick;
  ctx.fillStyle = "rgba(116, 238, 255, 0.38)";
  ctx.strokeStyle = "#7CEFFF";
  ctx.lineWidth = Math.max(3, r * 0.025);
  const tw = W * 0.24;
  ctx.beginPath();
  ctx.moveTo(cx - tw * 0.55, H * 0.67);
  ctx.lineTo(cx - tw * 0.45, H * 0.21);
  ctx.lineTo(cx - tw * 0.15, H * 0.12);
  ctx.lineTo(cx + tw * 0.36, H * 0.17);
  ctx.lineTo(cx + tw * 0.52, H * 0.29);
  ctx.lineTo(cx + tw * 0.55, H * 0.67);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal holographic scanlines on tower
  ctx.strokeStyle = "rgba(160, 248, 255, 0.30)";
  ctx.lineWidth = 2;
  for (let y = H * 0.20; y < H * 0.65; y += Math.max(12, H * 0.042)) {
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.42, y);
    ctx.lineTo(cx + tw * 0.42, y);
    ctx.stroke();
  }

  // Parody Avengers "A" circle
  ctx.fillStyle = "#8AF5FF";
  ctx.font = `900 ${Math.round(r * 0.58)}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", cx, cy + r * 0.04);
  ctx.restore();

  // Giant crimson NO / slash ring strictly ABOVE the "STARK TOWER" label pill
  const ringR = Math.min(W, H) * 0.275;
  ctx.save();
  ctx.strokeStyle = "#FF2D3A";
  ctx.lineWidth = Math.max(12, ringR * 0.16);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - ringR * 0.72, cy - ringR * 0.72);
  ctx.lineTo(cx + ringR * 0.72, cy + ringR * 0.72);
  ctx.stroke();
  ctx.restore();

  // Crisp opaque front pill badge cleanly BELOW the red prohibition ring (ZERO overlap!)
  const pillW = W * 0.62;
  const pillH = Math.max(40, H * 0.125);
  const pillY = H * 0.855;
  ctx.save();
  ctx.fillStyle = "rgba(10, 18, 30, 0.94)";
  rr(ctx, cx - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, pillH * 0.36);
  ctx.fill();
  ctx.strokeStyle = "#7CEFFF";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = `900 ${Math.round(Math.min(pillW * 0.115, pillH * 0.54))}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#D8FAFF";
  ctx.fillText("STARK TOWER", cx, pillY + 1);
  ctx.restore();
}

// ── 6. Radar Distance Map ("TOBEY" <-- 10+ MILES - RIP --> "TONY STANK") ─────

export function drawDistanceMap(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);

  // Dark navy tactical radar backdrop
  ctx.fillStyle = "#0C1824";
  ctx.fillRect(0, 0, W, H);

  // Subtle radar grid
  ctx.strokeStyle = "rgba(72, 198, 224, 0.16)";
  ctx.lineWidth = 2;
  const step = Math.max(36, Math.min(W, H) * 0.10);
  for (let x = 0; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Sweeping concentric radar circles centered safely inside 0.44 * min
  const cx = W * 0.5;
  const cy = H * 0.52;
  const maxR = Math.min(W, H) * 0.42;
  for (const f of [0.35, 0.68, 1.0]) {
    ctx.strokeStyle = "rgba(86, 228, 240, 0.24)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Rotating radar sweep wedge
  const ang = T * 1.6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const sg = ctx.createLinearGradient(0, 0, maxR, 0);
  sg.addColorStop(0, "rgba(78, 246, 178, 0.34)");
  sg.addColorStop(1, "rgba(78, 246, 178, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, maxR, -0.35, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Animated dashed line separating Tobey (left/bottom-left) & Tony Stank (right/top-right)
  const p1 = [W * 0.20, H * 0.66];
  const p2 = [W * 0.80, H * 0.34];
  ctx.save();
  ctx.strokeStyle = "#FF4D58";
  ctx.lineWidth = Math.max(5, Math.min(W, H) * 0.014);
  ctx.setLineDash([18, 14]);
  ctx.lineDashOffset = -T * 52;
  ctx.beginPath();
  ctx.moveTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Distance pill badge in center
  const bw = W * 0.56;
  const bh = Math.max(46, H * 0.14);
  ctx.fillStyle = "#B81826";
  rr(ctx, cx - bw * 0.5, cy - bh * 0.5, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.105, bh * 0.44))}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("10+ MILES - RIP", cx, cy + 1);

  // Pins
  const drawPin = (x, y, col, label) => {
    const pulseR = 20 + 16 * ((T * 1.4) % 1);
    ctx.strokeStyle = col;
    ctx.globalAlpha = 1 - ((T * 1.4) % 1);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, pulseR, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    fillEllipse(ctx, x, y, 16, 16);
    ctx.fillStyle = "#FFFFFF";
    fillEllipse(ctx, x, y, 6, 6);
    const lx = clamp(x, W * 0.16, W * 0.84);
    const ly = y + (y > H * 0.5 ? 36 : -36);
    ctx.fillStyle = "#0F1B28";
    rr(ctx, lx - 96, ly - 18, 192, 36, 8);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#FFF5D6";
    ctx.font = `900 ${Math.round(Math.min(W * 0.042, 24))}px Poppins, Arial, sans-serif`;
    ctx.fillText(label, lx, ly + 1);
  };
  drawPin(p1[0], p1[1], "#FF5462", "TOBEY");
  drawPin(p2[0], p2[1], "#5CF2FF", "TONY STANK");

  // Outer frame trim
  ctx.strokeStyle = "#4EE8FF";
  ctx.lineWidth = 6;
  rr(ctx, 8, 8, W - 16, H - 16, 14);
  ctx.stroke();
}

// ── 7. Animated Glowing Cyan-Gold Nanotech Hex Armor Wave ────────────────────

export function drawNanotechHexWave(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.44;
  const rHex = Math.max(24, Math.min(W, H) * 0.068);
  const dx = rHex * 1.6;
  const dy = rHex * 1.78;
  const wave = ((T * 0.9) % 1.4) * maxR;

  // Soft cyan center core bloom (strictly <= 0.44 min)
  const g = ctx.createRadialGradient(cx, cy, maxR * 0.08, cx, cy, maxR);
  g.addColorStop(0.0, "rgba(128, 250, 255, 0.46)");
  g.addColorStop(0.55, "rgba(48, 188, 255, 0.16)");
  g.addColorStop(1.0, "rgba(40, 120, 255, 0)");
  ctx.fillStyle = g;
  fillEllipse(ctx, cx, cy, maxR, maxR);

  for (let row = -5; row <= 5; row++) {
    for (let col = -5; col <= 5; col++) {
      const px = cx + col * dx;
      const py = cy + row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
      const dist = Math.hypot(px - cx, py - cy);
      if (dist > maxR * 0.95) continue;
      const band = Math.max(0, 1 - Math.abs(dist - wave) / (rHex * 2.2));
      const base = 0.22 + 0.12 * Math.sin(T * 5 + dist * 0.03);
      const a = clamp(base + band * 0.72, 0, 0.95);
      drawHexCell(ctx, px, py, rHex * (0.86 + band * 0.12));
      ctx.fillStyle = band > 0.35 ? `rgba(248, 212, 86, ${band * 0.26})` : `rgba(82, 236, 255, ${a * 0.16})`;
      ctx.fill();
      ctx.strokeStyle = band > 0.45 ? `rgba(255, 230, 118, ${a})` : `rgba(98, 246, 255, ${a})`;
      ctx.lineWidth = band > 0.45 ? 4.5 : 2.2;
      ctx.stroke();
    }
  }
}

// ── 8. Triple Curved Adamantium Claw Slash VFX + Amber Sparks ─────────────────

export function drawClawSlashVfx(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  // Tight right-to-left slash emerging from Wolverine's extended claws onto Tobey (clear of Wolverine's eyes!)
  const dir = opts?.dir === 1 ? 1 : -1;
  const sweep = Math.sin(T * 8) * 0.035;
  ctx.save();
  ctx.translate(W * (dir === -1 ? 0.38 : 0.62), H * 0.56);
  ctx.scale(-dir, 1);
  ctx.rotate(-0.26 + sweep);

  const len = Math.min(W, H) * 0.52;
  const gaps = [-len * 0.15, 0, len * 0.15];
  for (let i = 0; i < gaps.length; i++) {
    const oy = gaps[i];
    const thick = (i === 1 ? 0.036 : 0.024) * Math.min(W, H);
    const curve = Math.min(W, H) * 0.068;
    // Soft metallic outer streak glow
    ctx.fillStyle = "rgba(176, 224, 255, 0.38)";
    ctx.beginPath();
    ctx.moveTo(-len * 0.54, oy + curve * 0.50);
    ctx.quadraticCurveTo(0, oy - curve - thick * 1.2, len * 0.50, oy + curve * 0.22);
    ctx.quadraticCurveTo(0, oy - curve + thick * 1.2, -len * 0.54, oy + curve * 0.50);
    ctx.closePath();
    ctx.fill();

    // Tapered razor silver-white slash ribbon (thick leading tip on LEFT toward Tobey!)
    const sg = ctx.createLinearGradient(len * 0.50, oy, -len * 0.54, oy);
    sg.addColorStop(0.0, "rgba(220, 240, 255, 0)");
    sg.addColorStop(0.32, "#CFE4F8");
    sg.addColorStop(0.74, "#FFFFFF");
    sg.addColorStop(0.92, "#E8F6FF");
    sg.addColorStop(1.0, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-len * 0.54, oy + curve * 0.48);
    ctx.quadraticCurveTo(0, oy - curve - thick * 0.55, len * 0.50, oy + curve * 0.20);
    ctx.quadraticCurveTo(0, oy - curve + thick * 0.55, -len * 0.54, oy + curve * 0.48);
    ctx.closePath();
    ctx.fill();
  }

  // Hot amber metallic clash sparks focused tightly on LEFT impact edge toward Tobey
  const rng = mulberry32(909 + Math.floor(T * 12) * 19);
  for (let i = 0; i < 11; i++) {
    const sx = -len * (0.18 + rng() * 0.36);
    const sy = (rng() - 0.5) * len * 0.36;
    drawSparkleStar(ctx, sx, sy, 8 + rng() * 14, i % 2 === 0 ? "#FFD24A" : "#FFF8D2", rng() * Math.PI);
  }
  ctx.restore();
}

// ── 9. Overscanned 9:16 Vertical Insert Card: CTRL+C -> CTRL+V Terminal ──────

export function drawCopyPasteTerminal(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);

  // Full-bleed dark slate studio IDE backdrop (fills 100% vertical height!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#0D131E");
  bg.addColorStop(0.45, "#152034");
  bg.addColorStop(0.72, "#101726");
  bg.addColorStop(1.0, "#080C14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal code grid lines across upper/mid height
  ctx.strokeStyle = "rgba(104, 152, 224, 0.10)";
  ctx.lineWidth = 2;
  for (let y = 0; y < H * 0.72; y += H * 0.04) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Strictly portrait-safe interior: x:[0.16W, 0.84W], y:[0.09H, 0.65H]
  // Clean dark footer reserved at y:[0.69H, 1.00H] so y=75.5% subtitles NEVER collide!
  const winW = W * 0.68;
  const winX = (W - winW) * 0.5;
  const winY = H * 0.09;
  const winH = H * 0.56;

  ctx.fillStyle = "#161D2B";
  rr(ctx, winX, winY, winW, winH, 22);
  ctx.fill();
  ctx.strokeStyle = "#4EE8FF";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Window title bar + traffic dots
  const barH = winH * 0.085;
  ctx.fillStyle = "#222C40";
  rr(ctx, winX, winY, winW, barH, 20);
  ctx.fill();
  ctx.fillStyle = "#FF5F56"; fillEllipse(ctx, winX + 30, winY + barH * 0.5, 9, 9);
  ctx.fillStyle = "#FFBD2E"; fillEllipse(ctx, winX + 56, winY + barH * 0.5, 9, 9);
  ctx.fillStyle = "#27C93F"; fillEllipse(ctx, winX + 82, winY + barH * 0.5, 9, 9);
  ctx.fillStyle = "#C6D4EA";
  ctx.font = `800 ${Math.round(winW * 0.033)}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MCU_WRITERS_ROOM.EXE", W * 0.54, winY + barH * 0.51);

  // Vertically stacked boxes: IRON_SPIDER.SUIT (top) -> TOBEY_RAIMI.PNG (bottom)!
  const boxW = winW * 0.80;
  const boxX = (W - boxW) * 0.5;
  const boxH = winH * 0.22;
  const topY = winY + winH * 0.135;
  const botY = winY + winH * 0.51;
  const prog = (Math.sin(T * 2.8) + 1) * 0.5;

  // Source box (top)
  ctx.fillStyle = "#2B151D";
  rr(ctx, boxX, topY, boxW, boxH, 16);
  ctx.fill();
  ctx.strokeStyle = "#F5CA4E";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#F5CA4E";
  ctx.font = `900 ${Math.round(boxW * 0.088)}px Poppins, Arial, sans-serif`;
  ctx.fillText("IRON_SPIDER", W * 0.5, topY + boxH * 0.36);
  ctx.fillStyle = "#FF7484";
  ctx.font = `800 ${Math.round(boxW * 0.068)}px Poppins, Arial, sans-serif`;
  ctx.fillText(".SUIT  (TOM)", W * 0.5, topY + boxH * 0.68);

  // Target box (bottom)
  ctx.fillStyle = "#17243A";
  rr(ctx, boxX, botY, boxW, boxH, 16);
  ctx.fill();
  ctx.strokeStyle = prog > 0.5 ? "#72F6FF" : "#FF4D58";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#E8F4FF";
  ctx.font = `900 ${Math.round(boxW * 0.088)}px Poppins, Arial, sans-serif`;
  ctx.fillText("TOBEY_RAIMI", W * 0.5, botY + boxH * 0.36);
  ctx.fillStyle = "#72F6FF";
  ctx.font = `800 ${Math.round(boxW * 0.068)}px Poppins, Arial, sans-serif`;
  ctx.fillText(".PNG  (NO STARK)", W * 0.5, botY + boxH * 0.68);

  // Animated downward dashed arrow + centered compact NANOTECH pill
  const midX = W * 0.5;
  const arrowY0 = topY + boxH + 10;
  const arrowY1 = botY - 10;
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -T * 42;
  ctx.beginPath();
  ctx.moveTo(midX, arrowY0);
  ctx.lineTo(midX, arrowY1 - 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#FFE066";
  ctx.beginPath();
  ctx.moveTo(midX - 16, arrowY1 - 16);
  ctx.lineTo(midX + 16, arrowY1 - 16);
  ctx.lineTo(midX, arrowY1 + 4);
  ctx.closePath();
  ctx.fill();

  const dragY = arrowY0 + (arrowY1 - arrowY0) * (0.28 + 0.44 * prog);
  ctx.save();
  ctx.translate(midX + Math.sin(prog * Math.PI) * (boxW * 0.12), dragY);
  ctx.rotate(Math.sin(prog * Math.PI) * 0.05);
  const chipW = boxW * 0.38;
  ctx.fillStyle = "#F5CA4E";
  rr(ctx, -chipW * 0.5, -24, chipW, 48, 12);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#181C26";
  ctx.font = `900 ${Math.round(chipW * 0.145)}px Poppins, Arial, sans-serif`;
  ctx.fillText("NANOTECH", 0, 2);
  ctx.restore();

  // Bold "CTRL+C >> CTRL+V" bar strictly inside y:[0.54H, 0.63H] (clear above subtitles!)
  const gOff = Math.sin(T * 24) > 0.7 ? 4 : 0;
  const stampY = winY + winH * 0.87;
  const stampW = winW * 0.82;
  const stampH = winH * 0.145;
  ctx.fillStyle = "#C91E2A";
  rr(ctx, midX - stampW * 0.5, stampY - stampH * 0.5, stampW, stampH, 16);
  ctx.fill();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.font = `900 ${Math.round(stampW * 0.090)}px Poppins, Arial, sans-serif`;
  ctx.fillStyle = "rgba(80, 240, 255, 0.78)";
  ctx.fillText("CTRL+C >> CTRL+V", midX + gOff, stampY + 2);
  ctx.fillStyle = "#FFF8DE";
  ctx.fillText("CTRL+C >> CTRL+V", midX, stampY);

  // Calm dark terminal status footer across y:[0.70H, 1.00H] behind subtitles
  ctx.fillStyle = "rgba(10, 14, 24, 0.85)";
  ctx.fillRect(0, H * 0.70, W, H * 0.30);
  ctx.fillStyle = "rgba(78, 232, 255, 0.25)";
  ctx.fillRect(winX, H * 0.70, winW, 3);
}

// ── 10. Overscanned 9:16 Vertical Insert Card: Animated Comment Flood UI ─────

export function drawCommentFloodCard(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);

  // Full-bleed dark social app backdrop (fills 100% vertical height!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#0C0F16");
  bg.addColorStop(0.55, "#111622");
  bg.addColorStop(1.0, "#080A10");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Strictly portrait-safe horizontal band x:[0.14W, 0.86W], vertical y:[0.09H, 0.63H]!
  // Reserves y:[0.69H, 1.00H] as a calm dark reply-box footer so subtitles NEVER collide!
  const cardW = W * 0.72;
  const baseX = (W - cardW) * 0.5;
  const headerY = H * 0.088;
  const headerH = H * 0.068;

  ctx.fillStyle = "#1B2130";
  rr(ctx, baseX, headerY, cardW, headerH, 16);
  ctx.fill();
  ctx.strokeStyle = "#4EE8FF";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFE066";
  ctx.font = `900 ${Math.round(cardW * 0.054)}px Poppins, Arial, sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMENTS  (9,999+)", baseX + 28, headerY + headerH * 0.52);

  const comments = [
    { user: "@marvel_glazer99", text: "NOOO TOM GAVE IT!", col: "#FF4D58" },
    { user: "@ironboy_stan", text: "COPE!! READ LEAKS BRO", col: "#5CEEFF" },
    { user: "@seal_clapper", text: "BRO HE SEWS IT?? LMAO", col: "#FFE066" },
    { user: "@comic_cope_hq", text: "100% PLOT HOLE FR", col: "#FF8C42" },
  ];

  const cardH = H * 0.098;
  const startY = H * 0.178;
  const gapY = H * 0.114;

  for (let i = 0; i < comments.length; i++) {
    const c = comments[i];
    const pop = Math.sin(T * 6.5 - i * 0.9) * 4;
    const x = baseX + pop;
    const y = startY + i * gapY;
    ctx.fillStyle = "#1A202E";
    rr(ctx, x, y, cardW, cardH, 18);
    ctx.fill();
    ctx.strokeStyle = c.col;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Avatar badge circle
    const avR = Math.min(26, cardH * 0.28);
    ctx.fillStyle = c.col;
    fillEllipse(ctx, x + avR + 22, y + cardH * 0.5, avR, avR);
    ctx.fillStyle = "#121620";
    ctx.font = `900 ${Math.round(avR * 1.05)}px Poppins, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(c.user[1].toUpperCase(), x + avR + 22, y + cardH * 0.52);

    // Handle + bold comment line strictly sized inside cardW!
    const textX = x + avR * 2 + 40;
    ctx.textAlign = "left";
    ctx.fillStyle = "#9BA8C0";
    ctx.font = `700 ${Math.round(cardW * 0.036)}px Poppins, Arial, sans-serif`;
    ctx.fillText(c.user, textX, y + cardH * 0.31);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(cardW * 0.047)}px Poppins, Arial, sans-serif`;
    ctx.fillText(c.text, textX, y + cardH * 0.67);
  }

  // Calm dark reply-box footer reserved across y:[0.70H, 1.00H] (zero subtitle overlap!)
  ctx.fillStyle = "rgba(10, 13, 20, 0.92)";
  ctx.fillRect(0, H * 0.68, W, H * 0.32);
  ctx.fillStyle = "rgba(26, 32, 46, 0.65)";
  rr(ctx, baseX, H * 0.855, cardW, H * 0.064, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(78, 232, 255, 0.28)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

// ── 11. USED SUIT - $0 / CONGRATS! Sarcastic Tag & Confetti ──────────────────

export function drawHandMeDownTag(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  // Confetti burst drifting playfully
  const rng = mulberry32(313);
  const cols = ["#FFE048", "#FF4D58", "#62F0FF", "#68F59C", "#FFFFFF"];
  for (let i = 0; i < 28; i++) {
    const px = W * (0.1 + rng() * 0.8) + Math.sin(T * 4 + i) * 18;
    const py = ((rng() * H + T * (95 + rng() * 90)) % H);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(T * 4.5 + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-10, -5, 20, 10);
    ctx.restore();
  }

  // Price tag banner
  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.78;
  const bh = Math.min(H * 0.44, W * 0.34);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08 + Math.sin(T * 6) * 0.02);

  // Cream Goodwill-style hanging tag
  ctx.fillStyle = "#F4EBD6";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = "#C92430";
  ctx.lineWidth = Math.max(6, bh * 0.055);
  ctx.stroke();

  // Tag hole punch
  ctx.fillStyle = "#3A2820";
  fillEllipse(ctx, -bw * 0.41, 0, bh * 0.09, bh * 0.09);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#C92430";
  ctx.font = `900 ${Math.round(bh * 0.28)}px Poppins, Arial, sans-serif`;
  ctx.fillText("CONGRATS!", bw * 0.04, -bh * 0.21);
  ctx.fillStyle = "#1A181C";
  ctx.font = `900 ${Math.round(bh * 0.34)}px Poppins, Arial, sans-serif`;
  ctx.fillText("USED SUIT - $0", bw * 0.04, bh * 0.16);
  ctx.restore();
}

// ── 12. OUTDATED v1.0 Sparking Glitch HUD Panel (S32 — ZERO bolts on text!) ──

export function drawOutdatedHud(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.80;
  const bh = Math.min(H * 0.44, W * 0.30);
  const jitter = Math.sin(T * 28) > 0.78 ? 5 : 0;

  ctx.save();
  ctx.translate(cx + jitter, cy);
  ctx.fillStyle = "rgba(28, 12, 16, 0.94)";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = Math.sin(T * 12) > 0 ? "#FF8A2B" : "#FF3A44";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FF4D58";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.105, bh * 0.30))}px Poppins, Arial, sans-serif`;
  ctx.fillText("OUTDATED v1.0", 0, -bh * 0.14);
  ctx.fillStyle = "#FFE066";
  ctx.font = `800 ${Math.round(Math.min(bw * 0.056, bh * 0.155))}px Poppins, Arial, sans-serif`;
  ctx.fillText("BATTERY: 3%  *  HAND-ME-DOWN", 0, bh * 0.20);

  // Corner electric sparks kept STRICTLY outside the center text safe zone!
  drawJaggedBolt(ctx, -bw * 0.53, -bh * 0.52, -bw * 0.43, -bh * 0.38, 701, "#FFE048", 3.2, T, 5, 16);
  drawJaggedBolt(ctx, bw * 0.53, bh * 0.52, bw * 0.43, bh * 0.38, 809, "#5CEEFF", 3.2, T, 5, 16);
  ctx.restore();
}

// ── 12b. STARK NANOTECH // UPGRADED Sleek HUD Panel (S20 — shiny reveal!) ────

export function drawNanotechUpgradeHud(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.80;
  const bh = Math.min(H * 0.44, W * 0.30);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "rgba(8, 24, 38, 0.90)";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#5CF2FF";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Gold Stark tech corner brackets
  ctx.strokeStyle = "#F5CA4E";
  ctx.lineWidth = 7;
  const cs = Math.min(bw, bh) * 0.24;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * (bw * 0.48), sy * (bh * 0.44 - cs));
      ctx.lineTo(sx * (bw * 0.48), sy * (bh * 0.44));
      ctx.lineTo(sx * (bw * 0.48 - cs), sy * (bh * 0.44));
      ctx.stroke();
    }
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#88F8FF";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.095, bh * 0.28))}px Poppins, Arial, sans-serif`;
  ctx.fillText("STARK NANOTECH", 0, -bh * 0.16);
  ctx.fillStyle = "#FFE066";
  ctx.font = `900 ${Math.round(Math.min(bw * 0.068, bh * 0.18))}px Poppins, Arial, sans-serif`;
  ctx.fillText("// UPGRADED v9.0", 0, bh * 0.14);

  // Animated gleaming cyan charge bar
  const barW = bw * 0.68;
  const barH = Math.max(8, bh * 0.065);
  const barY = bh * 0.34;
  ctx.fillStyle = "rgba(40, 100, 140, 0.55)";
  rr(ctx, -barW * 0.5, barY - barH * 0.5, barW, barH, barH * 0.5);
  ctx.fill();
  const fillFrac = 0.80 + 0.18 * (0.5 + 0.5 * Math.sin(T * 4.5));
  ctx.fillStyle = "#6EF8FF";
  rr(ctx, -barW * 0.5, barY - barH * 0.5, barW * fillFrac, barH, barH * 0.5);
  ctx.fill();
  ctx.restore();
}

// Export alias matching coordinator Round 1 dispatch naming
export const drawUpgradedNanoHud = drawNanotechUpgradeHud;

// ── 12c. Suit Short-Circuit Glitch Overlay (S32/S33 "beat to hell") ──────────

export function drawSuitGlitchVfx(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const tick = Math.floor(T * 10);
  const rng = mulberry32(557 + tick * 41);

  // Faint horizontal red/cyan glitch scanbars strictly around edges
  for (let i = 0; i < 6; i++) {
    const gy = H * (0.14 + rng() * 0.72);
    const leftSide = i % 2 === 0;
    const gx = leftSide ? W * 0.04 : W * 0.68;
    const gw = W * (0.16 + rng() * 0.12);
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 62, 74, 0.42)" : "rgba(92, 236, 255, 0.36)";
    ctx.fillRect(gx, gy, gw, 6 + rng() * 8);
  }

  // Crackling amber/cyan outer short-circuit arcs flanking suit
  drawJaggedBolt(ctx, W * 0.18, H * 0.32, W * 0.30, H * 0.44, 601, "#FF9A3C", 3.5, T, 6, 26);
  drawJaggedBolt(ctx, W * 0.82, H * 0.56, W * 0.70, H * 0.42, 619, "#6EF5FF", 3.2, T, 6, 26);

  // Scattered spark stars
  for (let i = 0; i < 8; i++) {
    const sx = (i % 2 === 0 ? 0.14 + rng() * 0.18 : 0.68 + rng() * 0.18) * W;
    const sy = (0.24 + rng() * 0.52) * H;
    drawSparkleStar(ctx, sx, sy, 10 + rng() * 14, i % 2 === 0 ? "#FFD24A" : "#80F8FF", rng() * Math.PI);
  }
}

// ── 13. Comparison Pedestal Cards ("TOM'S (NEW)" vs "TOBEY'S (BEAT UP)") ────

export function drawComparisonPedestalCards(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cw = W * 0.43;
  const ch = Math.min(H * 0.62, W * 0.30);
  const cy = H * 0.5;
  const pulse = 0.92 + 0.08 * Math.sin(T * 6);

  const drawCard = (cx, accent, title, sub, colText) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(14, 18, 28, 0.92)";
    rr(ctx, -cw * 0.5, -ch * 0.5, cw, ch, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colText;
    ctx.font = `900 ${Math.round(Math.min(cw * 0.15, ch * 0.28))}px Poppins, Arial, sans-serif`;
    ctx.fillText(title, 0, -ch * 0.16);
    ctx.fillStyle = accent;
    ctx.font = `800 ${Math.round(Math.min(cw * 0.11, ch * 0.22))}px Poppins, Arial, sans-serif`;
    ctx.fillText(sub, 0, ch * 0.20);
    ctx.restore();
  };

  drawCard(W * 0.26, "#4CF59C", "TOM'S", "(BRAND NEW)", "#FFFFFF");
  drawCard(W * 0.74, "#FF4D58", "TOBEY'S", "(BEAT UP)", "#FFE066");
}

// ── 14. $1,000,000,000 Glowing Vault Ticker ──────────────────────────────────

export function drawBillionVaultGraphic(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#0A1B14");
  bg.addColorStop(0.5, "#143524");
  bg.addColorStop(1.0, "#09140F");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.44;
  const g = ctx.createRadialGradient(cx, cy, maxR * 0.08, cx, cy, maxR);
  g.addColorStop(0.0, "rgba(255, 224, 92, 0.42)");
  g.addColorStop(0.6, "rgba(62, 238, 128, 0.18)");
  g.addColorStop(1.0, "rgba(18, 84, 48, 0)");
  ctx.fillStyle = g;
  fillEllipse(ctx, cx, cy, maxR, maxR);

  // Gold vault door frame
  ctx.strokeStyle = "#E8BC44";
  ctx.lineWidth = Math.max(8, Math.min(W, H) * 0.025);
  rr(ctx, W * 0.06, H * 0.10, W * 0.88, H * 0.80, 22);
  ctx.stroke();

  // Animated ticker pulse
  const tick = 1.0 + Math.sin(T * 8) * 0.025;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(tick, tick);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5CF59C";
  ctx.font = `800 ${Math.round(Math.min(W * 0.062, H * 0.12))}px Poppins, Arial, sans-serif`;
  ctx.fillText("STARK INDUSTRIES VAULT", 0, -H * 0.18);

  const mainSz = Math.round(Math.min(W * 0.115, H * 0.28));
  ctx.font = `900 ${mainSz}px Poppins, Arial, sans-serif`;
  ctx.fillStyle = "#08140C";
  ctx.fillText("$1,000,000,000", 5, 6);
  ctx.fillStyle = "#FFE868";
  ctx.fillText("$1,000,000,000", 0, 0);

  ctx.fillStyle = "#E6FFF0";
  ctx.font = `800 ${Math.round(Math.min(W * 0.052, H * 0.10))}px Poppins, Arial, sans-serif`;
  ctx.fillText("FREE ARMOR: UNLIMITED", 0, H * 0.20);
  ctx.restore();

  // Shimmer sparkles
  for (let i = 0; i < 6; i++) {
    const sx = W * (0.14 + (i * 0.14));
    const sy = H * (0.22 + ((i % 2) * 0.56));
    drawSparkleStar(ctx, sx, sy, 14 + 8 * Math.sin(T * 6 + i), "#FFF2A8", T * 2 + i);
  }
}

// ── 15. RENT DUE: $14.50 / RENT? Cardboard Tag ───────────────────────────────

export function drawRentTag(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const bw = W * 0.78;
  const bh = Math.min(H * 0.56, W * 0.38);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.06 + Math.sin(T * 5) * 0.02);
  ctx.fillStyle = "#D4B484";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = "#5C3D24";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Red stamped urgency box
  ctx.strokeStyle = "#C42028";
  ctx.lineWidth = 4;
  rr(ctx, -bw * 0.44, -bh * 0.38, bw * 0.88, bh * 0.76, 12);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#9E141E";
  ctx.font = `900 ${Math.round(bh * 0.34)}px Poppins, Arial, sans-serif`;
  ctx.fillText("RENT?", 0, -bh * 0.14);
  ctx.fillStyle = "#2A1E14";
  ctx.font = `900 ${Math.round(bh * 0.24)}px Poppins, Arial, sans-serif`;
  ctx.fillText("DUE: $14.50", 0, bh * 0.20);
  ctx.restore();
}

// ── 16. Doctor Strange Orange/Gold Swirling Spark Portal Ring (Pure Canvas2D) ──

export function drawPortalRing(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.5;
  const maxR = Math.min(W, H) * 0.43;
  const ringR = maxR * 0.72;

  // Inner glowing Battleworld/NYC twilight vortex (radius <= 0.44 min!)
  const inner = ctx.createRadialGradient(cx, cy, ringR * 0.12, cx, cy, ringR);
  inner.addColorStop(0.0, "rgba(116, 178, 255, 0.72)");
  inner.addColorStop(0.55, "rgba(42, 62, 118, 0.66)");
  inner.addColorStop(0.88, "rgba(255, 146, 40, 0.55)");
  inner.addColorStop(1.0, "rgba(255, 112, 24, 0)");
  ctx.fillStyle = inner;
  fillEllipse(ctx, cx, cy, ringR, ringR);

  // Subtle city spire silhouettes inside portal
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, ringR * 0.90, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(18, 24, 48, 0.78)";
  for (let i = -3; i <= 3; i++) {
    const bx = cx + i * ringR * 0.24;
    const bh = ringR * (0.35 + ((Math.abs(i * 37) % 5) * 0.10));
    ctx.fillRect(bx - ringR * 0.09, cy + ringR * 0.95 - bh, ringR * 0.18, bh);
  }
  ctx.restore();

  // Spinning golden/orange fiery spark halo
  const halo = ctx.createRadialGradient(cx, cy, ringR * 0.80, cx, cy, maxR);
  halo.addColorStop(0.0, "rgba(255, 212, 86, 0.78)");
  halo.addColorStop(0.55, "rgba(255, 112, 24, 0.44)");
  halo.addColorStop(1.0, "rgba(255, 80, 12, 0)");
  ctx.fillStyle = halo;
  fillEllipse(ctx, cx, cy, maxR, maxR);

  ctx.save();
  ctx.translate(cx, cy);
  const sparks = 42;
  for (let i = 0; i < sparks; i++) {
    const a = (i / sparks) * Math.PI * 2 + T * 2.2;
    const jitter = Math.sin(T * 10 + i * 2.1) * (ringR * 0.06);
    const r0 = ringR + jitter;
    const tx = Math.cos(a) * r0;
    const ty = Math.sin(a) * r0;
    const tangA = a + Math.PI * 0.5;
    const streak = ringR * (0.14 + (i % 3) * 0.06);
    ctx.strokeStyle = i % 3 === 0 ? "#FFF4C0" : i % 2 === 0 ? "#FFB838" : "#FF6A1A";
    ctx.lineWidth = i % 3 === 0 ? 5.5 : 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + Math.cos(tangA) * streak, ty + Math.sin(tangA) * streak);
    ctx.stroke();
  }
  ctx.restore();
}

// ── 17. Lightning Arc Overlay ────────────────────────────────────────────────

export function drawLightningArc(ctx, w, h, t, opts = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);
  const color = opts?.color || "#7CF6FF";
  drawJaggedBolt(ctx, W * 0.14, H * 0.18, W * 0.86, H * 0.82, 121, color, Math.max(4, Math.min(W, H) * 0.014), T, 10, 48);
  drawJaggedBolt(ctx, W * 0.24, H * 0.72, W * 0.78, H * 0.24, 241, "#FFE87A", Math.max(2.5, Math.min(W, H) * 0.008), T, 8, 36);
}

// ── 18. Sarcasm Marks ("?", Sweat Drops, Comic Starbursts) ───────────────────

export function drawSarcasmMarks(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = safeTime(t);
  ctx.clearRect(0, 0, W, H);

  // Floating "?" marks
  const marks = [
    [W * 0.24, H * 0.34, -0.22, 0.0],
    [W * 0.76, H * 0.30, 0.24, 1.4],
    [W * 0.50, H * 0.22, -0.05, 2.7],
  ];
  for (const [mx, my, rot, ph] of marks) {
    const dy = Math.sin(T * 5.2 + ph) * 14;
    ctx.save();
    ctx.translate(mx, my + dy);
    ctx.rotate(rot);
    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.22)}px Poppins, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#161018";
    ctx.fillText("?", 5, 6);
    ctx.fillStyle = "#FFE048";
    ctx.fillText("?", 0, 0);
    ctx.restore();
  }

  // Stylized cyan comic sweat drops
  for (const [dx, dy, s, ph] of [
    [W * 0.32, H * 0.64, 1.0, 0.4],
    [W * 0.68, H * 0.68, 0.85, 2.1],
  ]) {
    const fall = Math.sin(T * 4.5 + ph) * 10;
    const r = Math.min(W, H) * 0.065 * s;
    ctx.save();
    ctx.translate(dx, dy + fall);
    ctx.fillStyle = "#62EAFF";
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.4);
    ctx.quadraticCurveTo(r * 1.2, r * 0.3, 0, r * 1.1);
    ctx.quadraticCurveTo(-r * 1.2, r * 0.3, 0, -r * 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#E8FCFF";
    fillEllipse(ctx, -r * 0.22, r * 0.25, r * 0.22, r * 0.36, -0.2);
    ctx.restore();
  }

  // Tiny comic starbursts
  drawSparkleStar(ctx, W * 0.18, H * 0.54, Math.min(W, H) * 0.075, "#FF5E6C", T * 2.5);
  drawSparkleStar(ctx, W * 0.82, H * 0.52, Math.min(W, H) * 0.065, "#FFE066", -T * 3.0);
}
