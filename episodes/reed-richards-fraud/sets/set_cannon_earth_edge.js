// Bespoke Native 9:16 Set 3: `cannon_earth_edge` (Round 2 Polish)
// Modes: `cannon_charge`, `cannon_hijack`
// Opts:
//   - `fireBeam: false` -> plasma beam strictly HIDDEN (S05, S14)
//   - `hideCannon: true` -> `plasma_cannon.glb` completely hidden (S05)
//   - `battleworld: true` -> curved stitched Battleworld continents + vortex rings (S18 ONLY!)
// Mounts Bob hero prop:
//   - `assets/models/plasma_cannon.glb` angled 35° (`rotY = Math.PI - 0.62`) showcasing cooling fins & copper coils!

import * as THREE from "three";
import { group, floor, art, put, box, flatMat, emissiveMat } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawSparkleStar,
  fillEllipse,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  sanitizeDims,
} from "./_set_utils.js";

function drawMagmaRift(ctx, cx, cy, len, seed = 1, glow = "#FF6A28") {
  const rng = mulberry32(seed);
  ctx.save();
  // Outer magma glow
  ctx.strokeStyle = glow;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const pts = [[cx, cy]];
  let px = cx;
  let py = cy;
  for (let i = 0; i < 6; i++) {
    px += (rng() - 0.35) * len * 0.22;
    py += (rng() - 0.52) * len * 0.14;
    pts.push([px, py]);
  }
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();

  // Branch forks
  ctx.lineWidth = 4;
  for (let b = 1; b < pts.length - 1; b += 2) {
    const [bx, by] = pts[b];
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + (rng() - 0.5) * 90, by + (rng() - 0.5) * 70);
    ctx.stroke();
  }

  // Hot white-gold core
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#FFF4C2";
  ctx.lineWidth = 3;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

function drawEarthEdgeBackdrop(ctx, w, h, t, { hijacked = false, battleworld = false } = {}) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  // Layer 1: Cosmic teal-violet nebula sky (muted readable luma >= 0.16!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (battleworld || hijacked) {
    bg.addColorStop(0.0, "#2B223C");
    bg.addColorStop(0.36, "#4A2E4C");
    bg.addColorStop(0.68, "#334842");
    bg.addColorStop(1.0, "#222A36");
  } else {
    bg.addColorStop(0.0, "#23304A");
    bg.addColorStop(0.38, "#324E72");
    bg.addColorStop(0.68, "#3A5A82");
    bg.addColorStop(1.0, "#202C3E");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Starfield + subtle sparkle stars
  const rng = mulberry32(909);
  for (let i = 0; i < 65; i++) {
    const sx = rng() * W;
    const sy = rng() * H * 0.72;
    const sr = 1.2 + rng() * 2.5;
    ctx.fillStyle = i % 5 === 0 ? "rgba(255,244,200,0.85)" : "rgba(206,232,255,0.65)";
    fillEllipse(ctx, sx, sy, sr, sr);
  }
  drawSparkleStar(ctx, W * 0.34, H * 0.24, 15, "#D8F4FF", T * 0.4);
  drawSparkleStar(ctx, W * 0.66, H * 0.22, 14, hijacked ? "#7CFFA8" : "#FFEFA8", -T * 0.35);

  // Layer 2: Upper incoming Earth (ONLY morphs to curved Battleworld patchwork when `battleworld === true`!)
  const upperY = H * 0.28 + Math.sin(T * 1.4) * (hijacked ? 6 : 4);
  const upperR = W * 0.20; // sized cleanly so whole curved planet reads inside 9:16!

  // Atmospheric outer glow halo
  const halo = ctx.createRadialGradient(W * 0.5, upperY, upperR * 0.68, W * 0.5, upperY, upperR * 1.45);
  if (battleworld) {
    halo.addColorStop(0.0, "rgba(62,255,148,0.52)");
    halo.addColorStop(0.55, "rgba(218,176,72,0.28)");
    halo.addColorStop(1.0, "rgba(218,176,72,0)");
  } else if (hijacked) {
    halo.addColorStop(0.0, "rgba(48,255,148,0.42)");
    halo.addColorStop(0.65, "rgba(255,78,66,0.20)");
    halo.addColorStop(1.0, "rgba(255,78,66,0)");
  } else {
    halo.addColorStop(0.0, "rgba(92,226,255,0.42)");
    halo.addColorStop(1.0, "rgba(92,226,255,0)");
  }
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H * 0.58);

  // Dimensional vortex rings around curved Battleworld sphere (`battleworld === true`)
  if (battleworld) {
    ctx.save();
    ctx.translate(W * 0.5, upperY);
    for (let r = 0; r < 2; r++) {
      ctx.rotate(r === 0 ? -0.22 + T * 0.25 : 0.34 - T * 0.18);
      ctx.strokeStyle = r === 0 ? "rgba(72,255,156,0.72)" : "rgba(255,214,96,0.68)";
      ctx.lineWidth = r === 0 ? 7 : 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, upperR * (1.24 + r * 0.16), upperR * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(W * 0.5, upperY, upperR, 0, Math.PI * 2);
  ctx.clip();
  if (battleworld) {
    // Rich shaded spherical Battleworld mosaic (organic curved continent shards, zero flat rectangles!)
    const baseG = ctx.createRadialGradient(W * 0.46, upperY - 22, 16, W * 0.5, upperY, upperR);
    baseG.addColorStop(0.0, "#3E7A66");
    baseG.addColorStop(0.65, "#23484E");
    baseG.addColorStop(1.0, "#182834");
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, W, H * 0.6);

    const shards = [
      ["#2E8B52", [[-0.95, -0.55], [-0.10, -0.82], [-0.02, 0.05], [-0.72, 0.12]]],
      ["#D4A446", [[-0.08, -0.85], [0.78, -0.60], [0.68, -0.02], [-0.02, 0.05]]],
      ["#C2483B", [[-0.80, 0.14], [-0.02, 0.05], [0.08, 0.85], [-0.72, 0.72]]],
      ["#608EBA", [[-0.02, 0.05], [0.78, 0.00], [0.85, 0.76], [0.08, 0.85]]],
    ];
    for (const [col, polyPts] of shards) {
      ctx.fillStyle = col;
      ctx.beginPath();
      polyPts.forEach(([px, py], i) => {
        const vx = W * 0.5 + px * upperR;
        const vy = upperY + py * upperR;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fill();
    }

    // Glowing emerald stitched tectonic seams
    ctx.strokeStyle = "#5EFFA6";
    ctx.shadowColor = "#24E67C";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.50 - upperR * 0.08, upperY - upperR);
    ctx.lineTo(W * 0.50 - upperR * 0.02, upperY + upperR * 0.05);
    ctx.lineTo(W * 0.50 + upperR * 0.08, upperY + upperR);
    ctx.moveTo(W * 0.50 - upperR, upperY + upperR * 0.14);
    ctx.lineTo(W * 0.50 - upperR * 0.02, upperY + upperR * 0.05);
    ctx.lineTo(W * 0.50 + upperR, upperY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Spherical vignette shading
    const shade = ctx.createRadialGradient(W * 0.42, upperY - 28, 12, W * 0.5, upperY, upperR);
    shade.addColorStop(0.0, "rgba(255,255,240,0.22)");
    shade.addColorStop(0.75, "rgba(0,0,0,0)");
    shade.addColorStop(1.0, "rgba(10,14,22,0.52)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H * 0.6);
  } else {
    // Incoming colliding blue Earth with branching magma rifts (no flat orange zig-zag!)
    const eg = ctx.createRadialGradient(W * 0.44, upperY - 24, 18, W * 0.5, upperY, upperR);
    eg.addColorStop(0.0, "#5AA8E8");
    eg.addColorStop(0.60, "#2A5C92");
    eg.addColorStop(1.0, "#1A3252");
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H * 0.6);

    ctx.fillStyle = "#4A8C58";
    fillEllipse(ctx, W * 0.5 - 46, upperY - 24, 52, 34, 0.3);
    fillEllipse(ctx, W * 0.5 + 48, upperY + 20, 44, 28, -0.4);
    ctx.fillStyle = "rgba(232,248,255,0.42)";
    fillEllipse(ctx, W * 0.5 + Math.sin(T * 0.6) * 10, upperY - 6, 98, 12, -0.15);

    drawMagmaRift(
      ctx,
      W * 0.5 - upperR * 0.56,
      upperY + upperR * 0.32,
      upperR * 1.15,
      903,
      hijacked ? "#3AFF92" : "#FF6A28"
    );
  }
  ctx.restore();

  // Lower Earth horizon curve behind steel deck
  const lowY = H * 1.18;
  const lowR = W * 0.92;
  const lg = ctx.createRadialGradient(W * 0.5, lowY - lowR, 20, W * 0.5, lowY, lowR * 1.1);
  lg.addColorStop(0.0, battleworld || hijacked ? "#4EFFA0" : "#6EE6FF");
  lg.addColorStop(0.18, battleworld || hijacked ? "#2A6B52" : "#2D6BA2");
  lg.addColorStop(1.0, "#1E2C3E");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(W * 0.5, lowY, lowR, Math.PI, 0);
  ctx.fill();

  drawFadedMist(ctx, W, H, (mctx) => {
    const col = battleworld || hijacked ? "64,255,154" : "92,226,255";
    const g = mctx.createRadialGradient(W * 0.5, H * 0.42, 16, W * 0.5, H * 0.48, W * 0.46);
    g.addColorStop(0.0, `rgba(${col},0.34)`);
    g.addColorStop(0.6, `rgba(${col},0.10)`);
    g.addColorStop(1.0, `rgba(${col},0)`);
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.28, W, H * 0.38);
  }, 0.0, 0.22, 0.85);

  drawBakedCornerAO(ctx, W, H, 0.20);
}

function drawPlasmaBeam(ctx, w, h, t, hijacked = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  if (hijacked) {
    grad.addColorStop(0.0, "rgba(255,58,52,0)");
    grad.addColorStop(0.18, "rgba(255,62,56,0.34)");
    grad.addColorStop(0.32, "rgba(42,248,136,0.88)");
    grad.addColorStop(0.50, "rgba(232,255,238,0.98)");
    grad.addColorStop(0.68, "rgba(42,248,136,0.88)");
    grad.addColorStop(0.82, "rgba(255,62,56,0.34)");
    grad.addColorStop(1.0, "rgba(255,58,52,0)");
  } else {
    grad.addColorStop(0.0, "rgba(42,196,255,0)");
    grad.addColorStop(0.20, "rgba(46,210,255,0.36)");
    grad.addColorStop(0.36, "rgba(128,242,255,0.90)");
    grad.addColorStop(0.50, "rgba(255,255,255,0.98)");
    grad.addColorStop(0.64, "rgba(128,242,255,0.90)");
    grad.addColorStop(0.80, "rgba(46,210,255,0.36)");
    grad.addColorStop(1.0, "rgba(42,196,255,0)");
  }
  ctx.fillStyle = grad;
  const pulseW = 1 + 0.08 * Math.sin(T * 18);
  ctx.fillRect(cx - W * 0.44 * pulseW, 0, W * 0.88 * pulseW, H);

  ctx.strokeStyle = hijacked ? "#FF5448" : "#D6FAFF";
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const ry = H - ((T * 380 + i * (H / 6)) % H);
    ctx.beginPath();
    ctx.ellipse(cx, ry, W * (0.20 + 0.04 * Math.sin(T * 12 + i)), 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = hijacked ? "#5BFF9E" : "#FFFFFF";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let y = 0; y <= H; y += 22) {
    const x = cx + Math.sin(y * 0.032 - T * 16) * W * 0.22;
    if (y === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (hijacked) {
    ctx.strokeStyle = "#FF4842";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let y = 0; y <= H; y += 22) {
      const x = cx + Math.cos(y * 0.030 - T * 14) * W * 0.25;
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function createCannonEarthEdgeSet() {
  const root = new THREE.Group();

  floor(root, flatMat(0x3a4452), 42, 42);
  makeFloorOverlay(root, 18, 22, (c, w, h) => {
    c.fillStyle = "#3E4856";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(24,30,38,0.65)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 72) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 72) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    const sy = h * 0.36;
    c.fillStyle = "#E6B42E";
    c.fillRect(0, sy, w, 18);
    c.fillStyle = "#1E2228";
    for (let x = -20; x < w + 20; x += 36) {
      c.beginPath();
      c.moveTo(x, sy);
      c.lineTo(x + 18, sy);
      c.lineTo(x + 6, sy + 18);
      c.lineTo(x - 12, sy + 18);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "rgba(180,202,226,0.34)";
    for (let y = 16; y < h; y += 72) {
      for (let x = 16; x < w; x += 72) {
        fillEllipse(c, x, y, 4, 4);
      }
    }
  }, 512);

  const bgCharge = art(root, 0, 5.2, -6.4, 20, 26, (c, w, h, t) => drawEarthEdgeBackdrop(c, w, h, t, { hijacked: false, battleworld: false }), 768);
  const bgHijack = art(root, 0, 5.2, -6.4, 20, 26, (c, w, h, t) => drawEarthEdgeBackdrop(c, w, h, t, { hijacked: true, battleworld: false }), 768);
  const bgBattle = art(root, 0, 5.2, -6.4, 20, 26, (c, w, h, t) => drawEarthEdgeBackdrop(c, w, h, t, { hijacked: true, battleworld: true }), 768);
  bgHijack.visible = false;
  bgBattle.visible = false;
  const fillMesh = addBackdropFill(root, 0x2c3b58, -7.8, 5.6);

  const pylonGlowMat = emissiveMat(0x46e6ff);
  for (const sx of [-2.35, 2.35]) {
    const py = group(root, sx, 0, -1.65);
    const body = box(py, flatMat(0x2f3846), 0, 1.4, 0, 0.42, 2.8, 0.46);
    body.rotation.z = sx > 0 ? 0.14 : -0.14;
    const strip = box(py, pylonGlowMat, 0, 1.4, 0.24, 0.10, 2.3, 0.04);
    strip.rotation.z = sx > 0 ? 0.14 : -0.14;
    strip.userData.noShadow = true;
    box(py, flatMat(0x252c36), 0, 0.12, 0, 0.72, 0.24, 0.72);
  }

  // Hero Bob prop: `plasma_cannon.glb` rotated 35° (`rotY = Math.PI - 0.62`) so cooling fins & copper coils gleam!
  const cannonSlot = group(root, 0, 0, -0.92);
  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/plasma_cannon.glb", cannonSlot, {
      targetHeight: 1.65,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: Math.PI - 0.62,
      glowColor: 0x42ecff,
    }),
  ]);

  // Beam bottom anchored directly at rotated muzzle flare (~`[+0.61, 1.35, -1.77]` world) soaring skyward!
  const beamCharge = art(root, 0.34, 4.42, -2.05, 1.40, 6.2, (c, w, h, t) => drawPlasmaBeam(c, w, h, t, false), 384);
  const beamHijack = art(root, 0.34, 4.42, -2.05, 1.62, 6.2, (c, w, h, t) => drawPlasmaBeam(c, w, h, t, true), 384);
  beamCharge.rotation.set(-0.06, 0, 0.08);
  beamHijack.rotation.set(-0.06, 0, 0.08);
  beamCharge.renderOrder = 2;
  beamHijack.renderOrder = 2;
  beamCharge.visible = false;
  beamHijack.visible = false;

  // Layer 4: Drifting foreground asteroid silhouettes
  const asteroids = [];
  const astMat = flatMat(0x272e3a);
  for (const [ax, ay, az, sx, sy] of [
    [-2.45, 1.1, 2.2, 0.34, 0.24],
    [2.55, 2.3, 2.1, 0.42, 0.28],
    [-2.15, 3.8, 1.9, 0.26, 0.20],
  ]) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sx, 0), astMat);
    m.scale.set(1.1, sy / sx, 0.8);
    m.position.set(ax, ay, az);
    m.userData.noShadow = true;
    root.add(m);
    asteroids.push({ m, baseY: ay });
  }

  const motesCharge = put(root, createSoftMotes({
    count: 30, bounds: [9, 9, 3], origin: [0, 3.0, -1.4], color: 0x5ceeff, size: 0.06, speedY: 0.48, driftX: 0.22, opacity: 0.56, seed: 910,
  }));
  const motesHijack = put(root, createSoftMotes({
    count: 32, bounds: [9, 9, 3], origin: [0, 3.0, -1.4], color: 0x4bff9c, size: 0.065, speedY: 0.56, driftX: 0.32, opacity: 0.58, seed: 911,
  }));
  motesHijack.visible = false;

  function applyMode(opts = {}) {
    const mode = opts.mode || "cannon_charge";
    const hijacked = Boolean(opts.hijacked) || mode === "cannon_hijack";
    const isBattleworld = Boolean(opts.battleworld);
    const hideCannon = Boolean(opts.hideCannon);
    // Strictly honor `fireBeam: false`! (Default true only if omitted.)
    const fireBeam = opts.fireBeam === false ? false : Boolean(opts.fireBeam ?? true);

    cannonSlot.visible = !hideCannon;

    bgCharge.visible = !hijacked && !isBattleworld;
    bgHijack.visible = hijacked && !isBattleworld;
    bgBattle.visible = isBattleworld;

    beamCharge.visible = fireBeam && !hijacked && !hideCannon;
    beamHijack.visible = fireBeam && hijacked && !hideCannon;

    motesCharge.visible = !hijacked && !isBattleworld;
    motesHijack.visible = hijacked || isBattleworld;
    pylonGlowMat.color.setHex(hijacked || isBattleworld ? 0x38ff8c : 0x46e6ff);
    fillMesh.material.color.setHex(hijacked || isBattleworld ? 0x3a2e46 : 0x2c3b58);
  }

  return {
    root,
    ready,
    meta: {
      id: "cannon_earth_edge",
      cannonPos: [0, 0, -0.92],
      cannonRotY: Math.PI - 0.62,
    },
    setMode(opts = {}) { applyMode(opts); },
    update(tCam, _tRig, opts = {}) {
      applyMode(opts);
      const T = num(tCam, 0);

      if (bgCharge.visible) bgCharge.userData.redraw?.(T);
      if (bgHijack.visible) bgHijack.userData.redraw?.(T);
      if (bgBattle.visible) bgBattle.userData.redraw?.(T);
      if (beamCharge.visible) beamCharge.userData.redraw?.(T);
      if (beamHijack.visible) beamHijack.userData.redraw?.(T);

      asteroids.forEach((a, i) => {
        a.m.position.y = a.baseY + Math.sin(T * 1.1 + i * 2.1) * 0.14;
        a.m.rotation.z = T * 0.25 * (i % 2 === 0 ? 1 : -1);
      });

      if (motesCharge.visible) motesCharge.userData.update(T);
      if (motesHijack.visible) motesHijack.userData.update(T);
    },
  };
}
