// High-craft lineless Canvas2D VFX & diegetic UI cards for `episodes/doom-becomes-iron-man/`.
// ZERO crude 3D primitives, ZERO Unicode star glyphs (vector 5-point stars only).

function rand(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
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

function drawVectorStar(ctx, cx, cy, outerR, innerR, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = rot + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function hexToRgb(hex) {
  const clean = (hex || "#47E6FF").replace("#", "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const n = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(n)) return [71, 230, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Glowing cyan/custom repulsor beam with outer plasma bloom, white core, muzzle flare & impact sparks. */
export function drawRepulsorBeam(ctx, x0, y0, x1, y1, color = "#47E6FF", width = 34, tRel = 0) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ang = Math.atan2(dy, dx);
  const pulse = 0.92 + 0.16 * Math.sin(tRel * 46.0);
  const w = width * pulse;

  ctx.save();
  ctx.lineCap = "round";

  // Broad outer plasma bloom
  ctx.strokeStyle = rgba(color, 0.22);
  ctx.lineWidth = w * 2.35;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Mid plasma sheath
  ctx.strokeStyle = rgba(color, 0.58);
  ctx.lineWidth = w * 1.18;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Animated plasma wobble ribbon
  ctx.strokeStyle = rgba(color, 0.85);
  ctx.lineWidth = Math.max(3, w * 0.22);
  ctx.beginPath();
  const steps = Math.max(8, Math.round(len / 36));
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const wave = Math.sin(u * 14 - tRel * 38) * w * 0.36 * Math.sin(u * Math.PI);
    const px = x0 + dx * u + nx * wave;
    const py = y0 + dy * u + ny * wave;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Blinding white core
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(4, w * 0.42);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Muzzle flare
  const mg = ctx.createRadialGradient(x0, y0, 2, x0, y0, w * 1.85);
  mg.addColorStop(0, "rgba(255,255,255,0.98)");
  mg.addColorStop(0.32, rgba(color, 0.78));
  mg.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(x0, y0, w * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Impact starburst bloom & flying sparks
  const ig = ctx.createRadialGradient(x1, y1, 4, x1, y1, w * 2.8);
  ig.addColorStop(0, "rgba(255,255,255,0.98)");
  ig.addColorStop(0.28, rgba(color, 0.85));
  ig.addColorStop(0.65, rgba(color, 0.25));
  ig.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(x1, y1, w * 2.8, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = ang + Math.PI + (rand(i * 3 + 1) - 0.5) * 2.3 + Math.sin(tRel * 19 + i) * 0.14;
    const r0 = w * 0.35;
    const r1 = r0 + w * (1.1 + rand(i + 41) * 2.2) * (0.65 + 0.35 * ((tRel * 8 + rand(i + 7)) % 1));
    ctx.strokeStyle = i % 3 === 0 ? "#FFFFFF" : rgba(color, 0.95);
    ctx.lineWidth = 3 + (i % 3) * 2;
    ctx.beginPath();
    ctx.moveTo(x1 + Math.cos(a) * r0, y1 + Math.sin(a) * r0);
    ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.restore();
}

/** Massive blinding white-cyan Iron Man Unibeam + twin palm convergence beams + travelling shock rings. */
export function drawTriBeam(ctx, x0, y0, x1, y1, tRel = 0) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const ang = Math.atan2(dy, dx);
  const pulse = 0.92 + 0.18 * Math.sin(tRel * 52.0);

  ctx.save();
  ctx.lineCap = "round";

  // Twin palm convergence beams originating slightly behind & flanking chest emitter
  const palmOffset = 74 * pulse;
  const mergeX = x0 + ux * Math.min(len * 0.42, 220);
  const mergeY = y0 + uy * Math.min(len * 0.42, 220);
  for (const side of [-1, 1]) {
    const px = x0 - ux * 18 + nx * side * palmOffset;
    const py = y0 - uy * 18 + ny * side * palmOffset;
    const cpx = (px + mergeX) * 0.5 + nx * side * 34;
    const cpy = (py + mergeY) * 0.5 + ny * side * 34;

    ctx.strokeStyle = "rgba(71, 230, 255, 0.34)";
    ctx.lineWidth = 46 * pulse;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(186, 246, 255, 0.85)";
    ctx.lineWidth = 18 * pulse;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
    ctx.stroke();

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 7 * pulse;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
    ctx.stroke();

    // Palm flare dot
    const pg = ctx.createRadialGradient(px, py, 2, px, py, 44 * pulse);
    pg.addColorStop(0, "rgba(255,255,255,0.98)");
    pg.addColorStop(0.4, "rgba(71,230,255,0.75)");
    pg.addColorStop(1, "rgba(71,230,255,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, 44 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main roaring Unibeam bloom
  ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
  ctx.lineWidth = 176 * pulse;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.strokeStyle = "rgba(125, 242, 255, 0.56)";
  ctx.lineWidth = 104 * pulse;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Inner blinding white core
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 46 * pulse;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Helical energy ribbons
  for (let s = -1; s <= 1; s += 2) {
    ctx.strokeStyle = "rgba(224, 251, 255, 0.85)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const amp = (28 + 38 * u) * s * pulse;
      const wave = Math.sin(u * 12 - tRel * 32) * amp;
      const px = x0 + dx * u + nx * wave;
      const py = y0 + dy * u + ny * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Travelling elliptical shock rings perpendicular to beam
  for (let i = 0; i < 4; i++) {
    const u = ((tRel * 1.9 + i * 0.25) % 1);
    const rx = x0 + dx * u;
    const ry = y0 + dy * u;
    const rad = 52 + u * 68;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    ctx.strokeStyle = `rgba(224, 252, 255, ${(0.92 * (1 - u * 0.55)).toFixed(3)})`;
    ctx.lineWidth = Math.max(4, 14 * (1 - u * 0.5));
    ctx.beginPath();
    ctx.ellipse(0, 0, rad * 0.28, rad, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Chest emitter flare
  const eg = ctx.createRadialGradient(x0, y0, 6, x0, y0, 120 * pulse);
  eg.addColorStop(0, "rgba(255,255,255,1)");
  eg.addColorStop(0.38, "rgba(71,230,255,0.85)");
  eg.addColorStop(1, "rgba(71,230,255,0)");
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(x0, y0, 120 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Impact detonation flare
  const ig = ctx.createRadialGradient(x1, y1, 10, x1, y1, 190 * pulse);
  ig.addColorStop(0, "rgba(255,255,255,1)");
  ig.addColorStop(0.28, "rgba(186,246,255,0.92)");
  ig.addColorStop(0.60, "rgba(56,189,248,0.48)");
  ig.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(x1, y1, 190 * pulse, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + Math.sin(tRel * 15 + i) * 0.1;
    const r0 = 36;
    const r1 = 96 + rand(i + 23) * 140 * pulse;
    ctx.strokeStyle = i % 2 === 0 ? "#FFFFFF" : "#7DF2FF";
    ctx.lineWidth = 4 + (i % 4) * 2;
    ctx.beginPath();
    ctx.moveTo(x1 + Math.cos(a) * r0, y1 + Math.sin(a) * r0);
    ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.restore();
}

/** Swirling emerald & cyan arcane teleportation vortex. */
export function drawTeleportRing(ctx, w, h, lt = 0, opts = {}) {
  const { intensity = 1, hollowCenter = false } = opts;
  if (intensity <= 0.01) return;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.min(w, h) * 0.44;

  ctx.save();
  // Soft emerald-cyan haze
  const bg = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR * 1.05);
  bg.addColorStop(0, hollowCenter ? "rgba(16,185,129,0.06)" : `rgba(110,231,183,${0.62 * intensity})`);
  bg.addColorStop(0.45, `rgba(16,185,129,${0.48 * intensity})`);
  bg.addColorStop(0.75, `rgba(6,182,212,${0.26 * intensity})`);
  bg.addColorStop(1, "rgba(6,78,59,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 1.05, 0, Math.PI * 2);
  ctx.fill();

  // Outer swirling arcane arc bands
  for (let i = 0; i < 6; i++) {
    const startA = lt * (i % 2 === 0 ? 4.2 : -3.4) + (i * Math.PI) / 3;
    const sweep = Math.PI * (0.45 + 0.22 * rand(i + 8));
    const r = maxR * (0.56 + (i % 3) * 0.14);
    ctx.strokeStyle = i % 2 === 0 ? `rgba(52,211,153,${0.92 * intensity})` : `rgba(71,230,255,${0.86 * intensity})`;
    ctx.lineWidth = Math.max(4, w * (0.022 + (i % 2) * 0.010));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, startA + sweep);
    ctx.stroke();
  }

  // Geometric inner ring + tick runes (zero Unicode glyphs!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(lt * 2.2);
  ctx.strokeStyle = `rgba(167,243,208,${0.88 * intensity})`;
  ctx.lineWidth = Math.max(3, w * 0.010);
  ctx.beginPath();
  ctx.arc(0, 0, maxR * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const px = Math.cos(a) * maxR * 0.68;
    const py = Math.sin(a) * maxR * 0.68;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${0.9 * intensity})` : `rgba(71,230,255,${0.9 * intensity})`;
    ctx.fillRect(-w * 0.012, -w * 0.012, w * 0.024, w * 0.024);
    ctx.restore();
  }
  ctx.restore();

  // Rising emerald/cyan sparkles
  for (let i = 0; i < 14; i++) {
    const a = rand(i + 51) * Math.PI * 2 + lt * 1.9;
    const d = maxR * (0.30 + ((lt * 0.7 + rand(i + 17)) % 0.68));
    const sx = cx + Math.cos(a) * d;
    const sy = cy + Math.sin(a) * d;
    const sz = Math.max(4, w * (0.012 + (i % 3) * 0.008));
    ctx.fillStyle = i % 2 === 0 ? `rgba(209,250,229,${0.92 * intensity})` : `rgba(125,242,255,${0.88 * intensity})`;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
    ctx.restore();
  }

  ctx.restore();
}

/** Shattering emerald alchemy glass shards & billowing green gas. */
export function drawGreenVialBurst(ctx, w, h, lt = 0) {
  const cx = w * 0.5;
  const cy = h * 0.52;
  const p = clamp01(lt / 1.15);
  const fade = Math.max(0, 1 - p * 0.78);

  ctx.save();
  // Toxic mint flash core early in burst
  if (p < 0.55) {
    const fp = 1 - p / 0.55;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.38);
    cg.addColorStop(0, `rgba(236,253,245,${0.92 * fp})`);
    cg.addColorStop(0.45, `rgba(74,222,128,${0.66 * fp})`);
    cg.addColorStop(1, "rgba(22,163,74,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Billowing emerald-green gas clouds
  for (let i = 0; i < 12; i++) {
    const a = rand(i + 13) * Math.PI * 2;
    const dist = w * (0.06 + p * (0.20 + 0.16 * rand(i + 44)));
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist * 0.85 - p * h * 0.12;
    const r = w * (0.11 + 0.08 * rand(i + 29)) * (0.65 + 0.65 * p);
    const gg = ctx.createRadialGradient(px, py, r * 0.08, px, py, r);
    gg.addColorStop(0, `rgba(134,239,172,${0.48 * fade})`);
    gg.addColorStop(0.55, `rgba(34,197,94,${0.38 * fade})`);
    gg.addColorStop(1, "rgba(20,83,45,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sharp flying translucent glass shards
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (rand(i + 5) - 0.5) * 0.25;
    const dist = w * (0.08 + p * (0.28 + rand(i + 77) * 0.22));
    const sx = cx + Math.cos(a) * dist;
    const sy = cy + Math.sin(a) * dist + p * p * h * 0.16;
    const sz = w * (0.028 + rand(i + 19) * 0.030);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a + lt * (6 + (i % 5)));
    ctx.fillStyle = `rgba(167,243,208,${0.86 * fade})`;
    ctx.beginPath();
    ctx.moveTo(-sz, -sz * 0.35);
    ctx.lineTo(sz * 0.9, 0);
    ctx.lineTo(-sz * 0.2, sz * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.92 * fade})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Clean translucent cyan medical EKG monitor with animated heartbeat trace + 'STARK: COMA' label. */
export function drawEkgPanel(ctx, w, h, tRel = 0) {
  ctx.save();
  // Translucent dark medical display panel
  rrect(ctx, 8, 8, w - 16, h - 16, Math.min(w, h) * 0.09);
  ctx.fillStyle = "rgba(8, 22, 38, 0.86)";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#47E6FF";
  ctx.stroke();

  // Subtle grid lines
  ctx.save();
  rrect(ctx, 14, 14, w - 28, h - 28, Math.min(w, h) * 0.07);
  ctx.clip();
  ctx.strokeStyle = "rgba(71, 230, 255, 0.16)";
  ctx.lineWidth = 1.5;
  const gs = Math.max(24, Math.round(w / 14));
  for (let gx = 14; gx < w; gx += gs) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 14; gy < h; gy += gs) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  // Header strip
  ctx.fillStyle = "rgba(22, 78, 99, 0.55)";
  ctx.fillRect(0, 0, w, h * 0.28);

  // Blinking status dot + STARK: COMA label
  const blink = Math.sin(tRel * 6.0) > -0.25;
  ctx.fillStyle = blink ? "#EF4444" : "#7F1D1D";
  ctx.beginPath();
  ctx.arc(w * 0.09, h * 0.145, h * 0.052, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#E0F9FF";
  ctx.font = `900 ${Math.round(h * 0.145)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("STARK: COMA", w * 0.15, h * 0.15);

  ctx.fillStyle = "#67E8F9";
  ctx.font = `800 ${Math.round(h * 0.105)}px "Poppins", sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText("48 BPM", w * 0.93, h * 0.15);

  // Animated heartbeat waveform (P-QRS-T repeating)
  const midY = h * 0.62;
  const amp = h * 0.22;
  const xStart = w * 0.05;
  const xEnd = w * 0.95;
  const span = xEnd - xStart;
  const phase = (tRel * 0.85) % 1;

  const waveY = (u) => {
    const cyc = ((u * 2.0) % 1);
    if (cyc > 0.14 && cyc < 0.24) return midY - amp * 0.20 * Math.sin(((cyc - 0.14) / 0.10) * Math.PI);
    if (cyc >= 0.34 && cyc < 0.39) return midY + amp * 0.28 * ((cyc - 0.34) / 0.05);
    if (cyc >= 0.39 && cyc < 0.45) return midY + amp * 0.28 - amp * 1.48 * ((cyc - 0.39) / 0.06);
    if (cyc >= 0.45 && cyc < 0.51) return midY - amp * 1.20 + amp * 1.72 * ((cyc - 0.45) / 0.06);
    if (cyc >= 0.51 && cyc < 0.56) return midY + amp * 0.52 * (1 - (cyc - 0.51) / 0.05);
    if (cyc > 0.64 && cyc < 0.78) return midY - amp * 0.34 * Math.sin(((cyc - 0.64) / 0.14) * Math.PI);
    return midY;
  };

  // Faint base line
  ctx.strokeStyle = "rgba(71, 230, 255, 0.24)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const px = xStart + span * u;
    const py = waveY(u);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Bright sweeping segment behind cursor
  const trailLen = 0.42;
  ctx.strokeStyle = "#34D399";
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  let started = false;
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    let d = phase - u;
    if (d < 0) d += 1;
    if (d <= trailLen) {
      const px = xStart + span * u;
      const py = waveY(u);
      if (!started || (i > 0 && phase - (i - 1) / 140 < 0)) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
  }
  ctx.stroke();

  // Leading phosphor dot
  const dotX = xStart + span * phase;
  const dotY = waveY(phase);
  const dg = ctx.createRadialGradient(dotX, dotY, 2, dotX, dotY, 22);
  dg.addColorStop(0, "#FFFFFF");
  dg.addColorStop(0.45, "rgba(71, 230, 255, 0.85)");
  dg.addColorStop(1, "rgba(71, 230, 255, 0)");
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Footer micro label
  ctx.fillStyle = "rgba(186, 230, 253, 0.78)";
  ctx.font = `800 ${Math.round(h * 0.085)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("STATUS: SLEEPING", w * 0.07, h * 0.88);
  ctx.restore();
  ctx.restore();
}

/** Crisp holographic ID card flipping from fromText -> toText with green checkmark. */
export function drawBadgeFlip(ctx, w, h, p = 0, fromText = "IRON MAN: STARK", toText = "IRON MAN: DOOM") {
  const u = clamp01(p);
  // Flip smoothly between u = 0.25 and 0.60
  const flipU = clamp01((u - 0.25) / 0.35);
  const angle = flipU * Math.PI;
  const scaleX = Math.max(0.06, Math.abs(Math.cos(angle)));
  const isBack = flipU >= 0.5;
  const pop = u < 0.16 ? 0.7 + 0.3 * (u / 0.16) : 1.0;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(scaleX * pop, pop);

  const cw = w * 0.90;
  const ch = h * 0.76;

  // Outer glow
  ctx.shadowColor = isBack ? "rgba(52, 211, 153, 0.85)" : "rgba(71, 230, 255, 0.78)";
  ctx.shadowBlur = 24;
  rrect(ctx, -cw * 0.5, -ch * 0.5, cw, ch, ch * 0.12);
  ctx.fillStyle = isBack ? "rgba(6, 44, 34, 0.94)" : "rgba(15, 33, 58, 0.94)";
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = 7;
  ctx.strokeStyle = isBack ? "#34D399" : "#47E6FF";
  ctx.stroke();

  // Header band
  ctx.save();
  rrect(ctx, -cw * 0.5, -ch * 0.5, cw, ch, ch * 0.12);
  ctx.clip();
  ctx.fillStyle = isBack ? "#10B981" : "#2563EB";
  ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch * 0.26);

  ctx.fillStyle = isBack ? "#052E16" : "#FFFFFF";
  ctx.font = `900 ${Math.round(ch * 0.12)}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(isBack ? "ADMIN OVERRIDE" : "STARK ID // MK-PRIME", 0, -ch * 0.37);

  // Subtle triangular arc reactor emblem behind text
  ctx.fillStyle = isBack ? "rgba(71, 230, 255, 0.22)" : "rgba(250, 204, 21, 0.18)";
  ctx.beginPath();
  ctx.moveTo(0, ch * 0.28);
  ctx.lineTo(-ch * 0.18, -ch * 0.08);
  ctx.lineTo(ch * 0.18, -ch * 0.08);
  ctx.closePath();
  ctx.fill();

  // Main label
  const txt = isBack ? toText : fromText;
  let fsz = Math.round(ch * 0.21);
  ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
  while (ctx.measureText(txt).width > cw * 0.86 && fsz > 18) {
    fsz -= 2;
    ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(txt, 0, ch * 0.08);

  // Status pill
  ctx.fillStyle = isBack ? "rgba(16, 185, 129, 0.92)" : "rgba(220, 38, 38, 0.88)";
  rrect(ctx, -cw * 0.28, ch * 0.24, cw * 0.56, ch * 0.16, ch * 0.08);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(ch * 0.09)}px "Poppins", sans-serif`;
  ctx.fillText(isBack ? "ACTIVE" : "ON LEAVE (COMA)", 0, ch * 0.322);

  // Specular scan glint during flip
  const gx = -cw * 0.8 + flipU * cw * 1.6;
  ctx.fillStyle = "rgba(255,255,255,0.20)";
  ctx.beginPath();
  ctx.moveTo(gx - 30, -ch * 0.6);
  ctx.lineTo(gx + 34, -ch * 0.6);
  ctx.lineTo(gx - 22, ch * 0.6);
  ctx.lineTo(gx - 86, ch * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Green checkmark pop in top-right corner once flipped
  if (u >= 0.58) {
    const ckP = clamp01((u - 0.58) / 0.16);
    const ckScale = 1.45 - 0.45 * ckP;
    ctx.save();
    ctx.translate(cw * 0.42, -ch * 0.42);
    ctx.scale(ckScale, ckScale);
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.arc(0, 0, ch * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(5, ch * 0.048);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-ch * 0.08, ch * 0.01);
    ctx.lineTo(-ch * 0.015, ch * 0.075);
    ctx.lineTo(ch * 0.09, -ch * 0.065);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Holographic 'RESUME' sheet held cleanly upright at right of Doom's eyes, then flung off-right with glowing cyan swipe trail. */
export function drawResumeToss(ctx, w, h, p = 0) {
  const u = clamp01(p);
  const holdEnd = 0.28;

  // Sheet width ~0.29 * w (~313px on 1080px phone frame) so "RESUME" + "NOPE" are unmistakably legible.
  const sw = Math.min(w, h) * 0.29;
  const sh = sw * 1.24;

  // Hold upright-ish (-6° -> +16°) strictly right of Doom's helmet/eyes (left edge >= 0.60, right edge <= 0.99),
  // then accelerate cleanly off-right (x: 0.80 -> 1.18, y: 0.43 -> 0.24) during u = 0.28..1.0.
  let tx, ty, rot;
  if (u <= holdEnd) {
    const hu = u / holdEnd;
    tx = w * 0.80;
    ty = h * (0.44 - hu * 0.01);
    rot = ((-6 + hu * 22) * Math.PI) / 180;
  } else {
    const su = (u - holdEnd) / (1 - holdEnd);
    const accel = Math.pow(su, 1.85);
    tx = w * (0.80 + accel * 0.38);
    ty = h * (0.43 - accel * 0.19 - Math.sin(su * Math.PI) * 0.03);
    rot = ((16 + accel * 48) * Math.PI) / 180;
  }

  const popScale = 0.90 + 0.10 * clamp01(u / 0.08);
  const fade = u < 0.90 ? 1 : clamp01(1 - (u - 0.90) / 0.10);

  ctx.save();
  // Crisp glowing cyan swipe trail starting right of Doom's faceplate (x >= 0.72) as sheet accelerates off-right
  if (u > 0.22) {
    const trailFade = clamp01((u - 0.22) / 0.12) * fade;
    const x0 = w * 0.72;
    const y0 = h * 0.44;
    const cpx = (x0 + tx) * 0.5;
    const cpy = Math.min(y0, ty) - 34;

    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.28 * trailFade).toFixed(3)})`;
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = `rgba(125, 242, 255, ${(0.72 * trailFade).toFixed(3)})`;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.90 * trailFade).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, tx, ty);
    ctx.stroke();
  }

  ctx.globalAlpha = fade;
  ctx.translate(tx, ty);
  ctx.rotate(rot);
  ctx.scale(popScale, popScale);

  ctx.shadowColor = "rgba(71, 230, 255, 0.85)";
  ctx.shadowBlur = 22;
  rrect(ctx, -sw * 0.5, -sh * 0.5, sw, sh, 16);
  ctx.fillStyle = "rgba(244, 251, 255, 0.98)";
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "#38BDF8";
  ctx.lineWidth = 7;
  ctx.stroke();

  // Dark header band + crisp RESUME title
  ctx.fillStyle = "#0F172A";
  rrect(ctx, -sw * 0.5 + 4, -sh * 0.5 + 4, sw - 8, sh * 0.22, 12);
  ctx.fill();
  ctx.fillRect(-sw * 0.5 + 4, -sh * 0.5 + sh * 0.14, sw - 8, sh * 0.08);
  ctx.fillStyle = "#67E8F9";
  ctx.font = `900 ${Math.round(sw * 0.205)}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RESUME", 0, -sh * 0.382);

  // Mock avatar box + placeholder lines
  ctx.fillStyle = "#94A3B8";
  rrect(ctx, -sw * 0.38, -sh * 0.20, sw * 0.26, sw * 0.26, 8);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.fillRect(-sw * 0.04, -sh * 0.17, sw * 0.42, 10);
  ctx.fillRect(-sw * 0.04, -sh * 0.08, sw * 0.32, 10);

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#475569" : "#94A3B8";
    ctx.fillRect(-sw * 0.38, sh * (0.09 + i * 0.095), sw * (i === 3 ? 0.54 : 0.76), 10);
  }

  // Diagonal bold crimson NOPE stamp
  ctx.rotate(-0.18);
  ctx.fillStyle = "rgba(254, 242, 242, 0.94)";
  rrect(ctx, -sw * 0.43, -sh * 0.125, sw * 0.86, sh * 0.26, 10);
  ctx.fill();
  ctx.strokeStyle = "#DC2626";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#DC2626";
  ctx.font = `900 ${Math.round(sw * 0.255)}px "Poppins", sans-serif`;
  ctx.fillText("NOPE", 0, sh * 0.01);

  ctx.restore();
}

/** Sleek dark-navy holographic Stark terminal card: ADMIN OVERRIDE / IRON MAN: DOOM + checkmark badge. */
export function drawConsoleOverride(ctx, w, h, tRel = 0) {
  const padX = Math.max(20, w * 0.045);
  const padY = Math.max(18, h * 0.085);
  const cw = w - padX * 2;
  const ch = h - padY * 2;
  const rad = Math.min(cw, ch) * 0.09;

  ctx.save();
  // Soft cyan hologram bloom + dark navy translucent panel
  ctx.shadowColor = "rgba(71, 230, 255, 0.72)";
  ctx.shadowBlur = 22;
  rrect(ctx, padX, padY, cw, ch, rad);
  ctx.fillStyle = "rgba(6, 18, 36, 0.92)";
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = 6;
  ctx.strokeStyle = "#47E6FF";
  ctx.stroke();

  // Clip interior grid, glowing emerald header bar, scan sheen
  ctx.save();
  rrect(ctx, padX + 3, padY + 3, cw - 6, ch - 6, Math.max(4, rad - 3));
  ctx.clip();

  // Subtle holographic cyan terminal grid
  ctx.strokeStyle = "rgba(71, 230, 255, 0.14)";
  ctx.lineWidth = 1.5;
  const gs = Math.max(26, Math.round(cw / 16));
  for (let gx = padX; gx < padX + cw; gx += gs) {
    ctx.beginPath(); ctx.moveTo(gx, padY); ctx.lineTo(gx, padY + ch); ctx.stroke();
  }
  for (let gy = padY; gy < padY + ch; gy += gs) {
    ctx.beginPath(); ctx.moveTo(padX, gy); ctx.lineTo(padX + cw, gy); ctx.stroke();
  }

  // Glowing emerald header bar
  const hh = ch * 0.27;
  const hGrad = ctx.createLinearGradient(padX, padY, padX + cw, padY + hh);
  hGrad.addColorStop(0, "#059669");
  hGrad.addColorStop(0.55, "#10B981");
  hGrad.addColorStop(1, "#34D399");
  ctx.fillStyle = hGrad;
  ctx.fillRect(padX, padY, cw, hh);

  // Header subtle bottom glow line
  ctx.fillStyle = "rgba(167, 243, 208, 0.85)";
  ctx.fillRect(padX, padY + hh - 3, cw, 3);

  // Pulsing emerald status dot
  const pulse = 0.72 + 0.28 * Math.sin(tRel * 9.0);
  ctx.fillStyle = `rgba(236, 253, 245, ${pulse.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(padX + cw * 0.065, padY + hh * 0.5, hh * 0.19, 0, Math.PI * 2);
  ctx.fill();

  // Header title: ADMIN OVERRIDE
  ctx.fillStyle = "#022C22";
  ctx.font = `900 ${Math.round(hh * 0.50)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("ADMIN OVERRIDE", padX + cw * 0.115, padY + hh * 0.52);

  // Secondary micro terminal line
  ctx.fillStyle = "#67E8F9";
  ctx.font = `800 ${Math.round(ch * 0.105)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("> STARK OS // ACCESS GRANTED", padX + cw * 0.065, padY + ch * 0.44);

  // Hero bold white line: IRON MAN: DOOM + blinking cursor
  const heroY = padY + ch * 0.68;
  const heroText = "IRON MAN: DOOM";
  let fsz = Math.round(ch * 0.245);
  ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
  const maxHeroW = cw * 0.78;
  while (ctx.measureText(heroText).width > maxHeroW && fsz > 20) {
    fsz -= 2;
    ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
  }
  const tw = ctx.measureText(heroText).width;
  const tx = padX + cw * 0.065;
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.fillText(heroText, tx, heroY);

  // Blinking terminal block cursor
  if (Math.floor(tRel * 4.2) % 2 === 0) {
    ctx.fillStyle = "#34D399";
    const curW = Math.max(10, Math.round(fsz * 0.34));
    const curH = Math.round(fsz * 0.86);
    ctx.fillRect(tx + tw + 10, heroY - curH * 0.52, curW, curH);
  }

  // Sweeping glass sheen
  const sheen = ((tRel * 0.55) % 1.6) - 0.3;
  const sx = padX + sheen * cw;
  ctx.fillStyle = "rgba(186, 246, 255, 0.11)";
  ctx.beginPath();
  ctx.moveTo(sx - 28, padY);
  ctx.lineTo(sx + 38, padY);
  ctx.lineTo(sx - 18, padY + ch);
  ctx.lineTo(sx - 84, padY + ch);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Crisp green checkmark badge inside top-right corner
  const br = Math.min(cw, ch) * 0.145;
  const bx = padX + cw - br * 0.82;
  const by = padY + br * 0.72;
  ctx.save();
  ctx.shadowColor = "rgba(16, 185, 129, 0.85)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#16A34A";
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(4, br * 0.14);
  ctx.strokeStyle = "#ECFDF5";
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(5, br * 0.24);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - br * 0.40, by + br * 0.04);
  ctx.lineTo(bx - br * 0.08, by + br * 0.36);
  ctx.lineTo(bx + br * 0.46, by - br * 0.30);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/** Swirling crimson/orange burning ash flakes, rising glowing embers, and tattered scarlet magic wisps. */
export function drawRedAshDissolve(ctx, w, h, p = 0) {
  const u = clamp01(p);
  const easeOut = 1 - (1 - u) * (1 - u);
  const fade = u < 0.72 ? 1 : clamp01(1 - (u - 0.72) / 0.28);
  const cx = w * 0.5;
  const cy = h * 0.50;
  const maxR = Math.min(w, h) * 0.48;

  ctx.save();
  // Core scarlet magic flare peaking early as illusion breaks apart
  const flare = Math.sin(clamp01(u / 0.85) * Math.PI);
  if (flare > 0.01) {
    const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, maxR * (0.65 + u * 0.42));
    cg.addColorStop(0, `rgba(255, 237, 213, ${(0.72 * flare).toFixed(3)})`);
    cg.addColorStop(0.32, `rgba(239, 68, 68, ${(0.62 * flare).toFixed(3)})`);
    cg.addColorStop(0.68, `rgba(153, 27, 27, ${(0.30 * flare).toFixed(3)})`);
    cg.addColorStop(1, "rgba(127, 29, 29, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * (0.65 + u * 0.42), 0, Math.PI * 2);
    ctx.fill();
  }

  // Swirling tattered scarlet magic wisps exploding outward
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const startA = (i / 8) * Math.PI * 2 + u * (i % 2 === 0 ? 3.2 : -2.6);
    const sweep = 0.75 + rand(i + 12) * 0.55;
    const r = maxR * (0.14 + easeOut * (0.48 + rand(i + 37) * 0.28));
    const liftY = -u * h * (0.05 + rand(i + 53) * 0.14);
    ctx.strokeStyle = i % 3 === 0
      ? `rgba(251, 146, 60, ${(0.82 * fade).toFixed(3)})`
      : `rgba(220, 38, 38, ${(0.86 * fade).toFixed(3)})`;
    ctx.lineWidth = Math.max(4, w * (0.022 + (i % 2) * 0.014) * (1 - u * 0.55));
    ctx.beginPath();
    ctx.arc(cx, cy + liftY, r, startA, startA + sweep);
    ctx.stroke();
  }

  // Exploding burning ash flakes (dark charred center + glowing crimson/orange ember rim)
  for (let i = 0; i < 24; i++) {
    const a = rand(i * 3 + 7) * Math.PI * 2 + u * 0.9 * (i % 2 === 0 ? 1 : -1);
    const dist = maxR * (0.06 + easeOut * (0.34 + rand(i + 29) * 0.62));
    const fx = cx + Math.cos(a) * dist + Math.sin(u * 10 + i) * 14;
    const fy = cy + Math.sin(a) * dist * 0.9 - u * h * (0.10 + rand(i + 61) * 0.22);
    const sz = w * (0.018 + rand(i + 41) * 0.028) * (1 - u * 0.35);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(a + u * (4 + (i % 5) * 1.4));
    ctx.globalAlpha = fade * (0.72 + 0.28 * rand(i + 83));
    ctx.fillStyle = i % 3 === 0 ? "#450A0A" : "#1C1917";
    ctx.beginPath();
    ctx.moveTo(-sz, -sz * 0.45);
    ctx.lineTo(sz * 0.72, -sz * 0.62);
    ctx.lineTo(sz * 0.95, sz * 0.38);
    ctx.lineTo(-sz * 0.35, sz * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = i % 2 === 0 ? "#FB923C" : "#EF4444";
    ctx.lineWidth = Math.max(2, sz * 0.22);
    ctx.stroke();
    ctx.restore();
  }

  // Rising glowing crimson/orange/gold embers
  for (let i = 0; i < 20; i++) {
    const a = rand(i * 5 + 19) * Math.PI * 2;
    const dist = maxR * (0.08 + easeOut * (0.28 + rand(i + 71) * 0.64));
    const ex = cx + Math.cos(a) * dist + Math.sin(u * 14 + i * 1.7) * 12;
    const ey = cy + Math.sin(a) * dist * 0.75 - u * h * (0.18 + rand(i + 93) * 0.26);
    const er = Math.max(3, w * (0.008 + rand(i + 17) * 0.012) * (1 - u * 0.25));
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, er * 2.4);
    const hot = i % 3 === 0;
    eg.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
    eg.addColorStop(0.35, hot ? `rgba(253, 224, 71, ${(0.92 * fade).toFixed(3)})` : `rgba(251, 146, 60, ${(0.92 * fade).toFixed(3)})`);
    eg.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Chalkboard diagram 'DOOM = HERO?' with crude hooded Iron Man sketch, red circle & spiking 'THREAT: 100%' bar. */
export function drawChalkboardCard(ctx, w, h, tRel = 0) {
  const threatP = clamp01(tRel / 1.45);
  const pulse = 0.92 + 0.08 * Math.sin(tRel * 16);

  ctx.save();
  // Slate green board + oak border
  rrect(ctx, 0, 0, w, h, 20);
  ctx.fillStyle = "#5C3D28";
  ctx.fill();
  rrect(ctx, 18, 18, w - 36, h - 36, 10);
  ctx.fillStyle = "#1E3A2F";
  ctx.fill();

  // Dusty chalk smudge gradient
  const sg = ctx.createRadialGradient(w * 0.45, h * 0.46, 20, w * 0.45, h * 0.46, w * 0.55);
  sg.addColorStop(0, "rgba(255,255,255,0.08)");
  sg.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = sg;
  ctx.fillRect(18, 18, w - 36, h - 36);

  // Title
  ctx.fillStyle = "#F8FAFC";
  ctx.font = `900 ${Math.round(h * 0.115)}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DOOM = HERO?", w * 0.5, h * 0.14);

  // Chalk underline
  ctx.strokeStyle = "rgba(248, 250, 252, 0.72)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.21);
  ctx.lineTo(w * 0.86, h * 0.205);
  ctx.stroke();

  // Crude hooded Iron Man chalk sketch in center
  const sx = w * 0.50;
  const sy = h * 0.47;
  const sr = Math.min(w, h) * 0.17;

  // Hood outline (emerald chalk)
  ctx.strokeStyle = "#6EE7B7";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(sx - sr * 1.15, sy + sr * 1.10);
  ctx.quadraticCurveTo(sx - sr * 1.05, sy - sr * 0.95, sx, sy - sr * 1.18);
  ctx.quadraticCurveTo(sx + sr * 1.05, sy - sr * 0.95, sx + sr * 1.15, sy + sr * 1.10);
  ctx.stroke();

  // Shoulders
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(sx - sr * 1.08, sy + sr * 1.02);
  ctx.lineTo(sx - sr * 0.52, sy + sr * 0.55);
  ctx.lineTo(sx + sr * 0.52, sy + sr * 0.55);
  ctx.lineTo(sx + sr * 1.08, sy + sr * 1.02);
  ctx.stroke();

  // Mask head oval
  ctx.beginPath();
  ctx.ellipse(sx, sy - sr * 0.10, sr * 0.56, sr * 0.66, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Glowing cyan eye slits + chest triangle arc
  ctx.strokeStyle = "#67E8F9";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(sx - sr * 0.34, sy - sr * 0.18);
  ctx.lineTo(sx - sr * 0.09, sy - sr * 0.12);
  ctx.moveTo(sx + sr * 0.34, sy - sr * 0.18);
  ctx.lineTo(sx + sr * 0.09, sy - sr * 0.12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(sx - sr * 0.22, sy + sr * 0.72);
  ctx.lineTo(sx + sr * 0.22, sy + sr * 0.72);
  ctx.lineTo(sx, sy + sr * 1.04);
  ctx.closePath();
  ctx.stroke();

  // Frantic hand-drawn red circle around Doom sketch
  ctx.strokeStyle = "#F87171";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(sx, sy + sr * 0.04, sr * 1.56, sr * 1.38, -0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(sx + 6, sy + sr * 0.06, sr * 1.66, sr * 1.32, 0.06, 0.2, Math.PI * 1.92);
  ctx.stroke();

  // Threat label + spiking meter bar
  ctx.fillStyle = "#FCA5A5";
  ctx.font = `900 ${Math.round(h * 0.072)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(`THREAT: ${Math.round(threatP * 100)}%`, w * 0.10, h * 0.76);

  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  rrect(ctx, w * 0.10, h * 0.81, w * 0.80, h * 0.095, 14);
  ctx.fill();
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 4;
  ctx.stroke();

  const barW = Math.max(16, (w * 0.80 - 12) * threatP * pulse);
  const bg = ctx.createLinearGradient(w * 0.10, 0, w * 0.90, 0);
  bg.addColorStop(0, "#FACC15");
  bg.addColorStop(0.55, "#F97316");
  bg.addColorStop(1, "#DC2626");
  ctx.fillStyle = bg;
  rrect(ctx, w * 0.10 + 6, h * 0.81 + 6, Math.min(w * 0.80 - 12, barW), h * 0.095 - 12, 10);
  ctx.fill();

  ctx.restore();
}

/** Clipboard paper 'PLEASE LOCK ME UP' with desk-slam bounce, dust puffs, and slammed red 'VOLUNTARY' stamp. */
export function drawVoluntaryJailCard(ctx, w, h, p = 0) {
  const u = clamp01(p);
  // Crisp desk-slam bounce (p < 0.25): scale pops 1.24 -> 0.96 impact -> 1.0 settle.
  // Inner fitScale 0.80 reserves 1.25x padding (matched in pure_bob_compositor.js) so peak slam never clips!
  let slamScale = 1.0;
  let slamDy = 0;
  if (u < 0.25) {
    const bp = u / 0.25;
    if (bp < 0.60) {
      const q = bp / 0.60;
      const easeOut = 1 - (1 - q) * (1 - q);
      slamScale = 1.24 - 0.28 * easeOut;
      slamDy = -h * 0.045 * (1 - easeOut);
    } else {
      const q = (bp - 0.60) / 0.40;
      const settle = q * q * (3 - 2 * q);
      slamScale = 0.96 + 0.04 * settle;
    }
  }
  const fitScale = 0.80;

  ctx.save();

  // Subtle white cartoon dust puffs bursting out left/right from the bottom edge on desk impact
  if (u > 0.06 && u < 0.42) {
    const dp = clamp01((u - 0.06) / 0.36);
    const easeD = 1 - (1 - dp) * (1 - dp);
    const puffAlpha = (1 - dp) * 0.85;
    const baseY = h * 0.84;
    ctx.save();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const px = w * 0.5 + side * w * (0.28 + easeD * (0.12 + i * 0.032) + (i % 2) * 0.02);
        const py = baseY - easeD * h * (0.015 + i * 0.020) + (i % 2) * 6;
        const r = Math.min(w, h) * (0.032 + (3 - i) * 0.008) * (0.72 + easeD * 0.55);
        ctx.fillStyle = `rgba(226, 232, 240, ${(puffAlpha * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py + 3, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 255, ${puffAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  ctx.translate(w * 0.5, h * 0.50 + slamDy);
  ctx.scale(slamScale * fitScale, slamScale * fitScale);
  ctx.translate(-w * 0.5, -h * 0.50);

  // Wooden/slate clipboard backing
  rrect(ctx, w * 0.04, h * 0.08, w * 0.92, h * 0.88, 22);
  ctx.fillStyle = "#5B4636";
  ctx.fill();
  ctx.strokeStyle = "#3E2F23";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Paper sheet
  rrect(ctx, w * 0.09, h * 0.14, w * 0.82, h * 0.76, 10);
  ctx.fillStyle = "#F8F4EC";
  ctx.fill();

  // Subtle ruled lines
  ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const ly = h * (0.36 + i * 0.082);
    ctx.beginPath();
    ctx.moveTo(w * 0.14, ly);
    ctx.lineTo(w * 0.86, ly);
    ctx.stroke();
  }

  // Brushed metal clipboard clip at top
  rrect(ctx, w * 0.30, h * 0.03, w * 0.40, h * 0.14, 14);
  ctx.fillStyle = "#94A3B8";
  ctx.fill();
  ctx.fillStyle = "#CBD5E1";
  rrect(ctx, w * 0.35, h * 0.055, w * 0.30, h * 0.075, 10);
  ctx.fill();

  // Header
  ctx.fillStyle = "#1E293B";
  ctx.font = `900 ${Math.round(h * 0.068)}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("S.H.I.E.L.D. INTAKE", w * 0.5, h * 0.26);

  // Main plea text
  ctx.fillStyle = "#0F172A";
  ctx.font = `900 ${Math.round(h * 0.095)}px "Poppins", sans-serif`;
  ctx.fillText("PLEASE LOCK", w * 0.5, h * 0.43);
  ctx.fillText("ME UP", w * 0.5, h * 0.54);

  // Tiny note
  ctx.fillStyle = "#475569";
  ctx.font = `800 ${Math.round(h * 0.044)}px "Poppins", sans-serif`;
  ctx.fillText("SAFE FROM DOOM", w * 0.5, h * 0.80);

  // Red VOLUNTARY ink stamp slamming down
  if (u > 0.18) {
    const sp = clamp01((u - 0.18) / 0.18);
    const sc = 1.55 - 0.55 * (1 - (1 - sp) * (1 - sp));
    ctx.save();
    ctx.translate(w * 0.50, h * 0.67);
    ctx.rotate(-0.15);
    ctx.scale(sc, sc);
    ctx.globalAlpha = Math.min(1, sp * 1.4);
    ctx.fillStyle = "rgba(185, 28, 28, 0.14)";
    rrect(ctx, -w * 0.34, -h * 0.08, w * 0.68, h * 0.16, 10);
    ctx.fill();
    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = "#DC2626";
    ctx.font = `900 ${Math.round(h * 0.084)}px "Poppins", sans-serif`;
    ctx.fillText("VOLUNTARY", 0, 2);
    ctx.restore();
  }

  ctx.restore();
}

/** S.H.I.E.L.D. dossier 'DOOM REFORMED?' slammed by huge red 'DENIED' stamp. */
export function drawDeniedStamp(ctx, w, h, p = 0) {
  const u = clamp01(p);
  ctx.save();

  // Folder tab + body
  rrect(ctx, w * 0.08, h * 0.06, w * 0.38, h * 0.14, 14);
  ctx.fillStyle = "#334155";
  ctx.fill();

  rrect(ctx, w * 0.05, h * 0.13, w * 0.90, h * 0.80, 18);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.strokeStyle = "#64748B";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner dossier paper
  rrect(ctx, w * 0.10, h * 0.19, w * 0.80, h * 0.68, 10);
  ctx.fillStyle = "#F1F5F9";
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = `800 ${Math.round(h * 0.048)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("S.H.I.E.L.D. FILE // #616", w * 0.14, h * 0.27);

  ctx.font = `900 ${Math.round(h * 0.095)}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DOOM", w * 0.5, h * 0.42);
  ctx.fillText("REFORMED?", w * 0.5, h * 0.53);

  // Checkboxes
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 4;
  ctx.strokeRect(w * 0.26, h * 0.66, 34, 34);
  ctx.strokeRect(w * 0.56, h * 0.66, 34, 34);
  ctx.fillStyle = "#334155";
  ctx.font = `800 ${Math.round(h * 0.052)}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("YES", w * 0.26 + 44, h * 0.66 + 18);
  ctx.fillText("NO", w * 0.56 + 44, h * 0.66 + 18);

  // Huge red DENIED stamp slamming down
  if (u > 0.12) {
    const sp = clamp01((u - 0.12) / 0.18);
    const slam = 1.9 - 0.9 * (1 - (1 - sp) * (1 - sp));
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.rotate(-0.18);
    ctx.scale(slam, slam);
    ctx.globalAlpha = Math.min(1, sp * 1.6);

    ctx.fillStyle = "rgba(185, 28, 28, 0.92)";
    rrect(ctx, -w * 0.39, -h * 0.145, w * 0.78, h * 0.29, 14);
    ctx.fill();
    ctx.strokeStyle = "#FEF2F2";
    ctx.lineWidth = 8;
    rrect(ctx, -w * 0.365, -h * 0.12, w * 0.73, h * 0.24, 10);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(h * 0.165)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DENIED", 0, 4);
    ctx.restore();
  }

  ctx.restore();
}

function projectPointForLasers(cam, pt) {
  if (!pt) return { x: cam.w * 0.5, y: cam.h * 0.48 };
  if (Array.isArray(pt) && pt.length === 3) {
    const dx = pt[0] - cam.at[0];
    const dy = pt[1] - cam.at[1];
    const dz = pt[2] - cam.at[2];
    const cz = dx * cam.fwd[0] + dy * cam.fwd[1] + dz * cam.fwd[2];
    if (cz <= 0.08) return null;
    const cx = dx * cam.right[0] + dy * cam.right[1] + dz * cam.right[2];
    const cy = dx * cam.up[0] + dy * cam.up[1] + dz * cam.up[2];
    return {
      x: cam.w * 0.5 + (cx / cz) * cam.f,
      y: cam.h * 0.5 - (cy / cz) * cam.f,
    };
  }
  if (Array.isArray(pt) && pt.length === 2) {
    return {
      x: pt[0] <= 1.5 ? pt[0] * cam.w : pt[0],
      y: pt[1] <= 1.5 ? pt[1] * cam.h : pt[1],
    };
  }
  return { x: pt.x ?? cam.w * 0.5, y: pt.y ?? cam.h * 0.48 };
}

/** 4 high-intensity crimson laser beams converging on a pulsing sniper crosshair reticle + optional security-cam HUD. */
export function drawCellLasers(ctx, cam, targetPt, tRel = 0, opts = {}) {
  const tp = projectPointForLasers(cam, targetPt);
  if (!tp) return;
  const w = cam.w;
  const h = cam.h;

  // Tight triangular chest lock dots centered on Doom's chest reactor
  const jx = Math.sin(tRel * 9.0) * 1.8;
  const jy = Math.cos(tRel * 7.5) * 1.6;
  const cx = tp.x + jx;
  const cy = tp.y + jy;
  const triDots = [
    [cx, cy - 20],
    [cx - 18, cy + 12],
    [cx + 18, cy + 12],
  ];

  // 4 crimson targeting beams originating strictly from the upper frame edges (2.5x boosted brightness & thickness)
  const beams = [
    [w * 0.04, 0, triDots[1]],
    [w * 0.31, 0, triDots[0]],
    [w * 0.69, 0, triDots[0]],
    [w * 0.96, 0, triDots[2]],
  ];

  ctx.save();
  ctx.lineCap = "round";
  for (const [ox, oy, [tx, ty]] of beams) {
    // Outer crimson glow
    ctx.strokeStyle = "rgba(255, 24, 48, 0.55)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Mid vivid red
    ctx.strokeStyle = "rgba(255, 45, 65, 0.95)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Hot bright pink-white core
    ctx.strokeStyle = "rgba(255, 225, 230, 0.98)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  // Bold pulsing red sniper crosshair reticle around the 3 chest lock dots
  const pulse = 1 + 0.09 * Math.sin(tRel * 14.0);
  const ringR = 44 * pulse;

  // Outer dashed/ticked targeting ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tRel * 0.9);
  ctx.setLineDash([14, 9]);
  ctx.strokeStyle = "rgba(255, 24, 48, 0.52)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 45, 65, 0.96)";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4 crisp reticle cross ticks
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const rIn = ringR - 11;
    const rOut = ringR + 15;
    const x0 = cx + Math.cos(a) * rIn;
    const y0 = cy + Math.sin(a) * rIn;
    const x1 = cx + Math.cos(a) * rOut;
    const y1 = cy + Math.sin(a) * rOut;
    ctx.strokeStyle = "rgba(255, 24, 48, 0.55)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 225, 230, 0.98)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  // Connecting sniper-lock triangle frame
  ctx.strokeStyle = "rgba(255, 45, 65, 0.78)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(triDots[0][0], triDots[0][1]);
  ctx.lineTo(triDots[1][0], triDots[1][1]);
  ctx.lineTo(triDots[2][0], triDots[2][1]);
  ctx.closePath();
  ctx.stroke();

  // 3 bright glowing hot-core laser dots (r=8px core + outer halo)
  for (const [dx, dy] of triDots) {
    const dg = ctx.createRadialGradient(dx, dy, 2, dx, dy, 26);
    dg.addColorStop(0, "rgba(255, 255, 255, 1)");
    dg.addColorStop(0.28, "rgba(255, 45, 65, 0.96)");
    dg.addColorStop(0.60, "rgba(255, 24, 48, 0.45)");
    dg.addColorStop(1, "rgba(220, 38, 38, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dx, dy, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FF2D41";
    ctx.beginPath();
    ctx.arc(dx, dy, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFE6EC";
    ctx.beginPath();
    ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional security-cam HUD: corner L-brackets + pulsing "● REC   CELL 04" badge
  if (opts?.securityHud) {
    const inset = 36;
    const arm = 58;
    const corners = [
      [inset, inset, 1, 1],
      [w - inset, inset, -1, 1],
      [inset, h - inset, 1, -1],
      [w - inset, h - inset, -1, -1],
    ];
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    for (const [bx, by, sx, sy] of corners) {
      // Subtle dark backing stroke for crisp legibility on bright red alerts
      ctx.strokeStyle = "rgba(8, 10, 16, 0.65)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(bx + sx * arm, by);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx, by + sy * arm);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx + sx * arm, by);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx, by + sy * arm);
      ctx.stroke();

      // Subtle red inner corner accent
      ctx.strokeStyle = "rgba(255, 45, 65, 0.90)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx + sx * 22, by + sy * 8);
      ctx.lineTo(bx + sx * 8, by + sy * 8);
      ctx.lineTo(bx + sx * 8, by + sy * 22);
      ctx.stroke();
    }

    // Crisp "● REC   CELL 04" badge in top-left (x=58, y=130)
    const bx = 58;
    const by = 130;
    const bh = 52;
    ctx.font = `900 28px "Poppins", sans-serif`;
    const label = "REC   CELL 04";
    const tw = ctx.measureText(label).width;
    const bw = tw + 68;

    rrect(ctx, bx, by - bh * 0.5, bw, bh, 12);
    ctx.fillStyle = "rgba(10, 14, 22, 0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Pulsing red recording dot (vector circle)
    const recOn = Math.sin(tRel * 10.0) > -0.25;
    const dotX = bx + 26;
    if (recOn) {
      const rg = ctx.createRadialGradient(dotX, by, 2, dotX, by, 16);
      rg.addColorStop(0, "rgba(255, 45, 65, 0.95)");
      rg.addColorStop(1, "rgba(255, 24, 48, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(dotX, by, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = recOn ? "#FF283C" : "#7F1D1D";
    ctx.beginPath();
    ctx.arc(dotX, by, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 48, by + 1);
  }

  ctx.restore();
}

/** Curling translucent emerald ghost mist wisps. */
export function drawSpectralMist(ctx, w, h, tRel = 0) {
  ctx.save();
  // Low drifting emerald floor haze
  const floorG = ctx.createLinearGradient(0, h * 0.50, 0, h * 0.92);
  floorG.addColorStop(0, "rgba(16, 185, 129, 0)");
  floorG.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
  floorG.addColorStop(1, "rgba(16, 185, 129, 0.30)");
  ctx.fillStyle = floorG;
  ctx.fillRect(0, h * 0.50, w, h * 0.42);

  // Feathered mist puffs curling across floor
  for (let i = 0; i < 10; i++) {
    const px = ((rand(i + 3) * w + tRel * (26 + (i % 4) * 14) * (i % 2 === 0 ? 1 : -1)) % (w + 260) + (w + 260)) % (w + 260) - 130;
    const py = h * (0.56 + (i % 4) * 0.085) + Math.sin(tRel * 2.1 + i) * 26;
    const rx = w * (0.18 + rand(i + 21) * 0.14);
    const ry = rx * 0.38;
    ctx.save();
    ctx.translate(px, py);
    const mg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    mg.addColorStop(0, "rgba(167, 243, 208, 0.30)");
    mg.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
    mg.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.scale(1, ry / rx);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rising ghostly emerald motes
  for (let i = 0; i < 14; i++) {
    const life = (tRel * 0.25 + rand(i + 61)) % 1;
    const mx = w * (0.10 + rand(i + 9) * 0.80) + Math.sin(tRel * 2.4 + i) * 28;
    const my = h * (0.82 - life * 0.56);
    const r = 4 + (i % 4) * 2.5;
    ctx.fillStyle = `rgba(167, 243, 208, ${(0.58 * (1 - life)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Rising crimson/gold lava sparks & hellfire heat glow. */
export function drawHellfireEmbers(ctx, w, h, tRel = 0, intensity = 1) {
  const k = Math.max(0, Math.min(2, intensity));
  if (k <= 0.01) return;

  ctx.save();
  // Bottom-up crimson heat wash
  const hg = ctx.createLinearGradient(0, h, 0, h * 0.42);
  hg.addColorStop(0, `rgba(185, 28, 28, ${(0.34 * k).toFixed(3)})`);
  hg.addColorStop(0.45, `rgba(234, 88, 12, ${(0.14 * k).toFixed(3)})`);
  hg.addColorStop(1, "rgba(185, 28, 28, 0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, h * 0.42, w, h * 0.58);

  const count = Math.round(28 * Math.min(1.5, k));
  for (let i = 0; i < count; i++) {
    const speed = 0.28 + rand(i + 15) * 0.42;
    const life = (tRel * speed + rand(i + 47)) % 1;
    const x = w * rand(i + 3) + Math.sin(tRel * 3.8 + i * 1.7) * 42;
    const y = h * (1.02 - life * 1.08);
    const sz = 4 + rand(i + 81) * 7;
    const alpha = Math.min(1, k) * (1 - life * 0.72) * 0.92;
    const col = i % 3 === 0 ? `rgba(253,224,71,${alpha})` : i % 2 === 0 ? `rgba(251,146,60,${alpha})` : `rgba(239,68,68,${alpha})`;

    ctx.strokeStyle = col;
    ctx.lineWidth = sz * 0.65;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 18 + sz * 1.4);
    ctx.lineTo(x + Math.sin(tRel * 4 + i) * 6, y);
    ctx.stroke();

    ctx.fillStyle = i % 3 === 0 ? `rgba(255,255,255,${alpha})` : col;
    ctx.beginPath();
    ctx.arc(x, y, sz * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Glowing orange geometric Doctor Strange mystic beam + rotating mandalas & trailing runes. */
export function drawEldritchBeam(ctx, x0, y0, x1, y1, tRel = 0) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const ang = Math.atan2(dy, dx);

  const drawMandala = (mx, my, rad, spin, alpha = 1) => {
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(spin);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#FB923C";
    ctx.lineWidth = Math.max(3, rad * 0.09);
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = Math.max(2, rad * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Inscribed rotated squares forming 8-point geometric eldritch star
    const side = rad * 1.02;
    for (const rot of [0, Math.PI / 4]) {
      ctx.save();
      ctx.rotate(rot);
      ctx.strokeRect(-side * 0.5, -side * 0.5, side, side);
      ctx.restore();
    }
    ctx.restore();
  };

  ctx.save();
  ctx.lineCap = "round";

  // Beam glow layers
  ctx.strokeStyle = "rgba(234, 88, 12, 0.30)";
  ctx.lineWidth = 64;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.strokeStyle = "rgba(251, 146, 60, 0.78)";
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Golden braided helix
  ctx.strokeStyle = "#FDE047";
  ctx.lineWidth = 6;
  ctx.beginPath();
  const steps = Math.max(10, Math.round(len / 34));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const wave = Math.sin(u * 14 - tRel * 28) * 18 * Math.sin(u * Math.PI);
    const px = x0 + dx * u + nx * wave;
    const py = y0 + dy * u + ny * wave;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Bright warm-white core
  ctx.strokeStyle = "#FFF7ED";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // Trailing geometric square/diamond runes moving along the beam
  for (let i = 0; i < 6; i++) {
    const u = ((tRel * 1.45 + i / 6) % 1);
    const rx = x0 + dx * u + nx * Math.sin(u * 9 + i) * 10;
    const ry = y0 + dy * u + ny * Math.sin(u * 9 + i) * 10;
    const sz = 16 + (i % 2) * 8;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang + tRel * 6 + i);
    ctx.strokeStyle = i % 2 === 0 ? "#FDE047" : "#FB923C";
    ctx.lineWidth = 4;
    ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
    ctx.restore();
  }

  // Casting mandala at muzzle + binding mandala at impact
  drawMandala(x0, y0, 62, tRel * 2.8, 0.96);
  drawMandala(x1, y1, 84, -tRel * 3.4, 0.92);

  // Impact spark halo
  const ig = ctx.createRadialGradient(x1, y1, 4, x1, y1, 96);
  ig.addColorStop(0, "rgba(255,247,237,0.95)");
  ig.addColorStop(0.42, "rgba(251,146,60,0.72)");
  ig.addColorStop(1, "rgba(234,88,12,0)");
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(x1, y1, 96, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Glowing green-and-gold badge 'EMPLOYEE OF THE MONTH: DOOM' with vector 5-point stars and generous padding. */
export function drawEmployeePlaque(ctx, w, h, p = 0) {
  const u = clamp01(p);
  const pop = u < 0.25 ? 0.65 + 0.35 * (1 - (1 - u / 0.25) * (1 - u / 0.25)) : 1.0;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(pop, pop);

  // Generous outer margin so glow & top-right checkmark seal never clip offscreen canvas
  const pw = w * 0.93;
  const ph = h * 0.84;

  // Brushed gold frame glow
  ctx.shadowColor = "rgba(52, 211, 153, 0.65)";
  ctx.shadowBlur = 12;
  rrect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 22);
  const goldG = ctx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
  goldG.addColorStop(0, "#FDE047");
  goldG.addColorStop(0.5, "#CA8A04");
  goldG.addColorStop(1, "#FACC15");
  ctx.fillStyle = goldG;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Emerald inner velvet plate
  rrect(ctx, -pw * 0.465, -ph * 0.44, pw * 0.93, ph * 0.88, 16);
  const emG = ctx.createLinearGradient(0, -ph * 0.44, 0, ph * 0.44);
  emG.addColorStop(0, "#065F46");
  emG.addColorStop(0.5, "#047857");
  emG.addColorStop(1, "#022C22");
  ctx.fillStyle = emG;
  ctx.fill();

  // Top vector 5-point bright gold stars (zero Unicode stars!)
  for (const [sx, r] of [[-pw * 0.17, ph * 0.056], [0, ph * 0.072], [pw * 0.17, ph * 0.056]]) {
    ctx.fillStyle = "#FFE46B";
    drawVectorStar(ctx, sx, -ph * 0.30, r, r * 0.44);
    ctx.strokeStyle = "#0A1410";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Top header boosted ~1.4x (bold 900 bright gold #FFE46B + crisp dark #0A1410 backing & stroke)
  const headerText = "EMPLOYEE OF THE MONTH";
  let hfs = Math.round(ph * 0.155);
  ctx.font = `900 ${hfs}px "Poppins", sans-serif`;
  while (ctx.measureText(headerText).width > pw * 0.87 && hfs > 18) {
    hfs -= 1;
    ctx.font = `900 ${hfs}px "Poppins", sans-serif`;
  }
  const hw = ctx.measureText(headerText).width;
  ctx.fillStyle = "rgba(10, 20, 16, 0.72)";
  rrect(ctx, -hw * 0.5 - 16, -ph * 0.08 - hfs * 0.62, hw + 32, hfs * 1.24, 10);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0A1410";
  ctx.lineWidth = 7;
  ctx.strokeText(headerText, 0, -ph * 0.08);
  ctx.fillStyle = "#FFE46B";
  ctx.fillText(headerText, 0, -ph * 0.08);

  // Main DOOM label bold white with crisp #0A1410 stroke and bright 5-point vector stars
  let dfs = Math.round(ph * 0.31);
  ctx.font = `900 ${dfs}px "Poppins", sans-serif`;
  while (ctx.measureText("DOOM").width > pw * 0.54 && dfs > 24) {
    dfs -= 2;
    ctx.font = `900 ${dfs}px "Poppins", sans-serif`;
  }
  ctx.strokeStyle = "#0A1410";
  ctx.lineWidth = 8;
  ctx.strokeText("DOOM", 0, ph * 0.22);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("DOOM", 0, ph * 0.22);

  for (const sx of [-pw * 0.34, pw * 0.34]) {
    ctx.fillStyle = "#FFE46B";
    drawVectorStar(ctx, sx, ph * 0.21, ph * 0.082, ph * 0.036);
    ctx.strokeStyle = "#0A1410";
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }

  // Animated gold shimmer sheen across plaque
  const sheen = ((u * 1.4) % 1.4) - 0.2;
  const sx = -pw * 0.5 + sheen * pw;
  ctx.save();
  rrect(ctx, -pw * 0.465, -ph * 0.44, pw * 0.93, ph * 0.88, 16);
  ctx.clip();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.beginPath();
  ctx.moveTo(sx - 24, -ph * 0.5);
  ctx.lineTo(sx + 34, -ph * 0.5);
  ctx.lineTo(sx - 18, ph * 0.5);
  ctx.lineTo(sx - 76, ph * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Green checkmark seal tucked neatly inside top-right corner margin above header
  ctx.save();
  ctx.translate(pw * 0.43, -ph * 0.35);
  ctx.fillStyle = "#16A34A";
  ctx.beginPath();
  ctx.arc(0, 0, ph * 0.115, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FDE047";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(4, ph * 0.036);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-ph * 0.052, ph * 0.008);
  ctx.lineTo(-ph * 0.008, ph * 0.050);
  ctx.lineTo(ph * 0.060, -ph * 0.044);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}
