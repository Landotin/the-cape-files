// High-craft animated Canvas2D VFX & dedicated 2D-in-3D insert cards (ZERO crude 3D primitive VFX!).

function rand(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Fluffy comic indigo/purple Nightcrawler BAMF smoke burst (velvety, zero polka-dots or white blowout!) */
export function drawBamfSmoke(c, w, h, t, { intensity = 1, color = "#5b21b6", hollowCenter = false } = {}) {
  c.clearRect(0, 0, w, h);
  if (intensity <= 0.01) return;
  const cx = w * 0.5, cy = h * 0.5;
  c.save();
  // Broad soft sulfur mist cloud (merges lobes smoothly!)
  const bg = c.createRadialGradient(cx, cy, w * 0.02, cx, cy, w * 0.46);
  bg.addColorStop(0, hollowCenter ? "rgba(91, 33, 182, 0.05)" : `rgba(124, 58, 237, ${0.58 * intensity})`);
  bg.addColorStop(0.45, `rgba(76, 29, 149, ${0.52 * intensity})`);
  bg.addColorStop(0.78, `rgba(46, 16, 101, ${0.28 * intensity})`);
  bg.addColorStop(1, "rgba(24, 10, 48, 0)");
  c.fillStyle = bg;
  c.beginPath();
  c.arc(cx, cy, w * 0.46, 0, Math.PI * 2);
  c.fill();

  // Overlapping soft feathered puff lobes (blend seamlessly instead of hard circles!)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.45;
    const dist = w * ((hollowCenter ? 0.19 : 0.10) + 0.14 * rand(i) + 0.04 * Math.sin(t * 3.8 + i));
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist * 0.85;
    const r = w * (0.12 + 0.075 * rand(i + 31)) * (0.75 + 0.25 * intensity);
    const g = c.createRadialGradient(px - r * 0.18, py - r * 0.18, r * 0.06, px, py, r);
    g.addColorStop(0, `rgba(167, 139, 250, ${0.42 * intensity})`);
    g.addColorStop(0.55, `rgba(91, 33, 182, ${0.38 * intensity})`);
    g.addColorStop(1, "rgba(38, 14, 72, 0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(px, py, r, 0, Math.PI * 2);
    c.fill();
  }
  // Soft lilac embers
  c.fillStyle = `rgba(216, 180, 254, ${0.72 * intensity})`;
  for (let i = 0; i < 10; i++) {
    const a = rand(i + 90) * Math.PI * 2 + t * 1.1;
    const d = w * (0.18 + ((t * 0.35 + rand(i + 12)) % 0.28));
    const sx = cx + Math.cos(a) * d;
    const sy = cy + Math.sin(a) * d;
    c.beginPath();
    c.arc(sx, sy, 3 + (i % 4), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

/** Planetary detonation OR crisp transparent electric bomb spark burst (never washes out the bomb!) */
export function drawPlanetaryBlast(c, w, h, t, { progress = 0.5, sparkOnly = false } = {}) {
  c.clearRect(0, 0, w, h);
  const cx = w * 0.5, cy = h * 0.5;
  const p = Math.max(0.05, Math.min(1, progress));

  if (!sparkOnly) {
    // Rich orange-gold planetary core (no blinding all-white screen!)
    const coreR = w * (0.10 + 0.22 * Math.sin(p * Math.PI));
    const cg = c.createRadialGradient(cx, cy, 4, cx, cy, coreR);
    cg.addColorStop(0, "rgba(255,236,170,0.92)");
    cg.addColorStop(0.35, "rgba(255,154,50,0.78)");
    cg.addColorStop(0.75, "rgba(220,58,24,0.36)");
    cg.addColorStop(1, "rgba(180,30,12,0)");
    c.fillStyle = cg;
    c.beginPath();
    c.arc(cx, cy, coreR, 0, Math.PI * 2);
    c.fill();
  } else {
    // Translucent cyan/gold electric arc glow behind the colliding glider + bomb
    const coreR = w * 0.32;
    const cg = c.createRadialGradient(cx, cy, 4, cx, cy, coreR);
    cg.addColorStop(0, "rgba(125,211,252,0.55)");
    cg.addColorStop(0.45, "rgba(251,146,60,0.35)");
    cg.addColorStop(1, "rgba(251,146,60,0)");
    c.fillStyle = cg;
    c.beginPath();
    c.arc(cx, cy, coreR, 0, Math.PI * 2);
    c.fill();
  }

  // Expanding shockwave ellipse
  const rx = w * (0.18 + 0.28 * p);
  const ry = rx * 0.36;
  c.strokeStyle = sparkOnly ? `rgba(125, 211, 252, ${0.9 - p * 0.35})` : `rgba(255, 214, 128, ${0.95 - p * 0.45})`;
  c.lineWidth = Math.max(4, (sparkOnly ? 14 : 24) * (1 - p * 0.45));
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, -0.22, 0, Math.PI * 2);
  c.stroke();

  c.strokeStyle = `rgba(255, 118, 42, ${0.85 - p * 0.35})`;
  c.lineWidth = Math.max(3, 12 * (1 - p * 0.4));
  c.beginPath();
  c.ellipse(cx, cy, rx * 1.14, ry * 1.14, -0.22, 0, Math.PI * 2);
  c.stroke();

  // Sharp flying spark streaks
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + 0.15;
    const r0 = w * (sparkOnly ? 0.12 : 0.08 + 0.06 * rand(i));
    const r1 = r0 + w * (0.14 + 0.22 * rand(i + 44)) * p;
    c.strokeStyle = i % 3 === 0 ? "rgba(186,230,253,0.95)" : i % 2 === 0 ? "rgba(255,232,160,0.9)" : "rgba(255,130,50,0.85)";
    c.lineWidth = sparkOnly ? 5 + (i % 4) : 4 + (i % 5);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    c.stroke();
  }
}

/** Silver Raimi Spider-Man web lines shooting from WRISTS -> Logan & Wade's CHESTS (clear of faces & edges!) */
export function drawWebLines(c, w, h, t) {
  c.clearRect(0, 0, w, h);
  c.save();
  const strands = [
    [w * 0.40, h * 0.44, w * 0.22, h * 0.49],
    [w * 0.40, h * 0.46, w * 0.23, h * 0.59],
    [w * 0.60, h * 0.44, w * 0.78, h * 0.49],
    [w * 0.60, h * 0.46, w * 0.77, h * 0.59],
  ];
  for (const [x1, y1, x2, y2] of strands) {
    c.strokeStyle = "rgba(148,163,184,0.60)";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + 10 * Math.sin(t * 14), x2, y2);
    c.stroke();

    c.strokeStyle = "rgba(248,250,252,0.96)";
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + 10 * Math.sin(t * 14), x2, y2);
    c.stroke();
  }
  const drawWrap = (tx, ty) => {
    c.strokeStyle = "rgba(248,250,252,0.92)";
    c.lineWidth = 6.5;
    c.beginPath();
    c.ellipse(tx, ty, w * 0.068, h * 0.028, -0.14, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(tx, ty + h * 0.055, w * 0.062, h * 0.024, 0.12, 0, Math.PI * 2);
    c.stroke();
  };
  drawWrap(w * 0.22, h * 0.52);
  drawWrap(w * 0.78, h * 0.52);
  c.restore();
}

/** Soft billowing crash smoke puffs for shuttle wreck S17 */
export function drawShuttleSmoke(c, w, h, t) {
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) {
    const phase = ((t * 0.45 + i * 0.13) % 1);
    const px = w * (0.45 + 0.16 * Math.sin(i * 2.1 + t * 0.8));
    const py = h * (0.85 - phase * 0.72);
    const r = w * (0.09 + phase * 0.16);
    const a = 0.62 * (1 - phase * 0.7);
    const g = c.createRadialGradient(px, py, r * 0.1, px, py, r);
    g.addColorStop(0, `rgba(90, 92, 102, ${a})`);
    g.addColorStop(0.55, `rgba(52, 54, 62, ${a * 0.7})`);
    g.addColorStop(1, "rgba(32, 34, 42, 0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(px, py, r, 0, Math.PI * 2);
    c.fill();
  }
}

/** Dedicated 2D Insert Card 1: X2 Teleport Range Map (bottom safely above y=75.5% caption zone!) */
export function drawX2RangeMap(c, w, h, t) {
  const u = Math.min(1, Math.max(0, t / 2.2));
  c.fillStyle = "#162d4c";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(148, 200, 255, 0.18)";
  c.lineWidth = 2;
  for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }

  c.fillStyle = "#f8fafc";
  c.font = `900 ${Math.round(h * 0.062)}px "Poppins", sans-serif`;
  c.textAlign = "center";
  c.fillText("X2 TELEPORT RULES", w * 0.5, h * 0.11);
  c.fillStyle = "#7dd3fc";
  c.font = `800 ${Math.round(h * 0.032)}px "Poppins", sans-serif`;
  c.fillText("LINE OF SIGHT • NO BLIND JUMPS", w * 0.5, h * 0.165);

  const ex = w * 0.21, ey = h * 0.54;
  c.fillStyle = "rgba(52, 211, 153, 0.24)";
  c.beginPath(); c.arc(ex, ey, w * 0.115, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#34d399";
  c.lineWidth = 8;
  c.setLineDash([14, 10]);
  c.beginPath(); c.arc(ex, ey, w * 0.115, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);

  c.fillStyle = "#3b82f6";
  c.beginPath(); c.arc(ex, ey, w * 0.052, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffffff";
  c.font = `900 ${Math.round(h * 0.036)}px "Poppins", sans-serif`;
  c.fillText("2 MILES", ex, ey - w * 0.215);
  c.fillText("MAX", ex, ey - w * 0.155);

  const tx = w * 0.77, ty = h * 0.355;
  c.fillStyle = "#dc2626";
  c.beginPath(); c.arc(tx, ty, w * 0.088, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fde68a";
  c.font = `900 ${Math.round(h * 0.034)}px "Poppins", sans-serif`;
  c.fillText("TOBEY'S", tx, ty - w * 0.16);
  c.fillText("EARTH", tx, ty - w * 0.11);

  const prog = Math.min(1, u * 1.4);
  const ax = ex + (tx - ex) * prog;
  const ay = ey + (ty - ey) * prog;
  c.strokeStyle = "#f87171";
  c.lineWidth = 10;
  c.setLineDash([18, 14]);
  c.beginPath(); c.moveTo(ex, ey); c.lineTo(ax, ay); c.stroke();
  c.setLineDash([]);

  if (u > 0.25) {
    const sp = Math.min(1, (u - 0.25) * 5);
    c.save();
    c.translate(w * 0.59, h * 0.53);
    c.rotate(-0.14);
    c.scale(1.4 - 0.4 * sp, 1.4 - 0.4 * sp);
    c.fillStyle = "rgba(185, 28, 28, 0.97)";
    c.fillRect(-w * 0.34, -h * 0.068, w * 0.68, h * 0.136);
    c.strokeStyle = "#fef2f2";
    c.lineWidth = 7;
    c.strokeRect(-w * 0.32, -h * 0.056, w * 0.64, h * 0.112);
    c.fillStyle = "#ffffff";
    c.font = `900 ${Math.round(h * 0.039)}px "Poppins", sans-serif`;
    c.textBaseline = "middle";
    c.fillText("WRONG UNIVERSE", 0, 2);
    c.restore();
  }

  // Warning pill kept comfortably above caption safe line (y = 0.69..0.77)
  c.fillStyle = "#0f172a";
  c.fillRect(w * 0.06, h * 0.67, w * 0.88, h * 0.095);
  c.fillStyle = "#fca5a5";
  c.font = `900 ${Math.round(h * 0.033)}px "Poppins", sans-serif`;
  c.fillText("BLIND JUMP = STUCK IN BRICK WALL", w * 0.5, h * 0.728);
}

/** Dedicated 2D Insert Card 2: X-Men HR Checklist (staggered reveal + clean stamp clearance!) */
export function drawHrChecklist(c, w, h, t, { showStamps = false, showWinners = false } = {}) {
  c.fillStyle = "#f4ede0";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(92, 74, 52, 0.14)";
  c.lineWidth = 2;
  for (let y = h * 0.18; y < h * 0.92; y += h * 0.08) {
    c.beginPath(); c.moveTo(w * 0.05, y); c.lineTo(w * 0.95, y); c.stroke();
  }

  c.fillStyle = "#1f2937";
  c.fillRect(0, 0, w, h * 0.15);
  c.fillStyle = "#facc15";
  c.font = `900 ${Math.round(h * 0.054)}px "Poppins", sans-serif`;
  c.textAlign = "center";
  c.fillText("X-MEN HR CHECKLIST", w * 0.5, h * 0.095);

  const cols = [
    { name: "KURT", color: "#2d448e", x: w * 0.445, ok: false },
    { name: "LOGAN", color: "#ca8a04", x: w * 0.665, ok: true },
    { name: "WADE", color: "#b91c1c", x: w * 0.875, ok: true },
  ];

  cols.forEach((col, cIdx) => {
    const appear = showStamps ? 1 : Math.min(1, Math.max(0, (t - cIdx * 0.18) * 5.0));
    if (appear <= 0) return;
    c.save();
    c.globalAlpha = appear;
    c.translate(col.x, h * 0.262);
    const pop = showStamps ? 1 : 0.72 + 0.28 * appear;
    c.scale(pop, pop);
    c.fillStyle = col.color;
    c.beginPath(); c.roundRect(-w * 0.092, -h * 0.077, w * 0.184, h * 0.154, 16); c.fill();
    c.fillStyle = "#f8fafc";
    c.font = `900 ${Math.round(h * 0.029)}px "Poppins", sans-serif`;
    c.fillText(col.name, 0, h * 0.056);
    c.fillStyle = "#f5efe4";
    c.beginPath(); c.ellipse(-18, -h * 0.020, 15, 18, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(18, -h * 0.020, 15, 18, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.name === "KURT" ? "#facc15" : "#18181b";
    c.beginPath(); c.arc(-16, -h * 0.017, 7, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(16, -h * 0.017, 7, 0, Math.PI * 2); c.fill();
    c.restore();
  });

  const rows = [
    { label: "SURVIVES\nBOMB?", y: h * 0.45, revealAt: showStamps ? 0.0 : 0.70, stampAt: 0.20 },
    { label: "OKAY W/\nGENOCIDE?", y: h * 0.62, revealAt: showStamps ? 0.0 : 1.45, stampAt: 1.78 },
  ];

  rows.forEach((row) => {
    const rowP = showStamps ? 1 : Math.min(1, Math.max(0, (t - row.revealAt) * 4.5));
    if (rowP <= 0) return;
    c.save();
    c.globalAlpha = rowP;
    c.translate((1 - rowP) * -45, 0);

    c.textAlign = "left";
    c.fillStyle = "#1f2937";
    const lines = row.label.split("\n");
    c.font = `900 ${Math.round(h * 0.030)}px "Poppins", sans-serif`;
    c.fillText(lines[0], w * 0.04, row.y - 14);
    c.fillText(lines[1], w * 0.04, row.y + 20);

    c.textAlign = "center";
    cols.forEach((col, cIdx) => {
      const bx = col.x, by = row.y;
      c.fillStyle = "#ffffff";
      c.strokeStyle = "#475569";
      c.lineWidth = 4;
      c.beginPath(); c.roundRect(bx - 38, by - 38, 76, 76, 12); c.fill(); c.stroke();

      const stampDelay = showStamps ? (row.stampAt + cIdx * 0.14) : 99;
      if (t >= stampDelay) {
        const sp = Math.min(1, (t - stampDelay) * 6.5);
        c.save();
        c.translate(bx, by);
        c.scale(1.3 - 0.3 * sp, 1.3 - 0.3 * sp);
        c.lineCap = "round";
        c.lineJoin = "round";
        if (!col.ok) {
          c.strokeStyle = "#dc2626";
          c.lineWidth = 13;
          c.beginPath(); c.moveTo(-24, -24); c.lineTo(24, 24); c.stroke();
          c.beginPath(); c.moveTo(24, -24); c.lineTo(-24, 24); c.stroke();
        } else {
          c.strokeStyle = "#16a34a";
          c.lineWidth = 13;
          c.beginPath(); c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(28, -22); c.stroke();
        }
        c.restore();
      }
    });
    c.restore();
  });

  if (showStamps && t >= 2.02) {
    const sp = Math.min(1, (t - 2.02) * 6.5);
    c.save();
    c.translate(w * 0.495, h * 0.535);
    c.rotate(-0.18);
    c.scale(1.3 - 0.3 * sp, 1.3 - 0.3 * sp);
    c.fillStyle = "rgba(185, 28, 28, 0.97)";
    c.fillRect(-124, -32, 248, 64);
    c.strokeStyle = "#fef2f2";
    c.lineWidth = 5;
    c.strokeRect(-117, -26, 234, 52);
    c.fillStyle = "#ffffff";
    c.font = `900 ${Math.round(h * 0.028)}px "Poppins", sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("TOO NICE", 0, 2);
    c.restore();
  }
}

/** Dedicated 2D Insert Card 3: X-Jet Uber Receipt (compressed above y=75.5% caption line!) */
export function drawUberReceipt(c, w, h, t) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#0b0f19";
  c.fillRect(0, 0, w, h * 0.16);
  c.fillStyle = "#facc15";
  c.font = `900 ${Math.round(h * 0.064)}px "Poppins", sans-serif`;
  c.textAlign = "center";
  c.fillText("X-JET UBER", w * 0.5, h * 0.105);

  c.fillStyle = "#111827";
  c.font = `900 ${Math.round(h * 0.042)}px "Poppins", sans-serif`;
  c.fillText("DRIVER: KURT W.", w * 0.5, h * 0.24);

  const drawStar = (cx, cy, outerR, innerR) => {
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (k === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  };
  const stars = Math.min(5, Math.floor(t * 7) + 1);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i < stars ? "#eab308" : "#cbd5e1";
    drawStar(w * (0.22 + i * 0.14), h * 0.318, h * 0.036, h * 0.0155);
  }

  c.strokeStyle = "#cbd5e1";
  c.setLineDash([12, 10]);
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(w * 0.08, h * 0.39); c.lineTo(w * 0.92, h * 0.39); c.stroke();
  c.setLineDash([]);

  const lines = [
    ["PASSENGERS", "12 STRANGERS", "#1f2937"],
    ["PICKUP", "EXPLODING EARTH", "#1f2937"],
    ["TIP", "$0.00", "#dc2626"],
    ["FARE", "HIS LITERAL LIFE", "#dc2626"],
  ];
  lines.forEach(([k, v, col], idx) => {
    const yy = h * (0.46 + idx * 0.080);
    c.textAlign = "left";
    c.fillStyle = "#64748b";
    c.font = `800 ${Math.round(h * 0.030)}px "Poppins", sans-serif`;
    c.fillText(k, w * 0.07, yy);
    c.textAlign = "right";
    c.fillStyle = col;
    c.font = `900 ${Math.round(h * 0.034)}px "Poppins", sans-serif`;
    c.fillText(v, w * 0.93, yy);
  });
}

/** Animated 'OUT OF SKIN!' Tattoo Meter for Shot S13 (compact, full readability inside 9:16 margins!) */
export function drawOutOfSkinBadge(c, w, h, t) {
  c.clearRect(0, 0, w, h);
  const p = Math.min(1, Math.max(0, t / 2.2));
  const val = Math.min(8000000000, Math.round(14 * Math.pow(10, p * 8.8)));
  const label = val >= 1e9 ? `${(val / 1e9).toFixed(1)}B` : val >= 1e6 ? `${(val / 1e6).toFixed(0)}M` : `${val}`;

  c.save();
  c.fillStyle = "rgba(15, 23, 42, 0.95)";
  c.beginPath(); c.roundRect(w * 0.04, h * 0.08, w * 0.92, h * 0.84, 24); c.fill();
  c.strokeStyle = p > 0.65 ? "#ef4444" : "#facc15";
  c.lineWidth = 10;
  c.stroke();

  c.fillStyle = "#fde68a";
  c.font = `800 ${Math.round(h * 0.16)}px "Poppins", sans-serif`;
  c.textAlign = "center";
  c.fillText("SIN TATTOO METER", w * 0.5, h * 0.30);

  c.fillStyle = "#334155";
  c.beginPath(); c.roundRect(w * 0.10, h * 0.41, w * 0.80, h * 0.16, 12); c.fill();
  const grad = c.createLinearGradient(w * 0.10, 0, w * 0.90, 0);
  grad.addColorStop(0, "#22c55e");
  grad.addColorStop(0.5, "#facc15");
  grad.addColorStop(1, "#dc2626");
  c.fillStyle = grad;
  c.beginPath(); c.roundRect(w * 0.10, h * 0.41, w * 0.80 * p, h * 0.16, 12); c.fill();

  c.fillStyle = p > 0.65 ? "#f87171" : "#ffffff";
  c.font = `900 ${Math.round(h * 0.22)}px "Poppins", sans-serif`;
  c.fillText(p > 0.72 ? "OUT OF SKIN!" : `${label} MARKS`, w * 0.5, h * 0.78);
  c.restore();
}
