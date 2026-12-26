// Pure Bob v1.3.1 + 2.5D Lineless CutoutCharacter Compositor.
// ZERO Sculta. ZERO Three.js. ZERO WebGL z-fighting.
// Projects every animated character, contact shadow, passenger silhouette, web-line,
// bamf burst, callout, corkboard insert card, and caption through the EXACT Bob Z-up camera!

import { CutoutCharacter } from "../../../engine/rig/cutout_character.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { CAST } from "../manifest/cast.js";
import { drawPassengerSilhouette } from "./silhouette_props.js";
import {
  drawBamfSmoke,
  drawPlanetaryBlast,
  drawShuttleSmoke,
  drawX2RangeMap,
  drawHrChecklist,
  drawUberReceipt,
  drawOutOfSkinBadge,
} from "./vfx_2d.js";
import { drawCaptions } from "./captions.js";

const TEX_W = 1024;
const TEX_H = 1140;

// Acting beat library (matches approved canon expressions/arms/mouths!)
const BEATS = {
  kurt_pop: [
    { at: 0.0, expression: "shock", mouth: "shout", arms: "panic_up", gazeX: -0.2 },
    { at: 1.5, expression: "curious", mouth: "o_small", arms: "wave_right", gazeX: -0.35 },
    { at: 2.6, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: -0.4 },
  ],
  kurt_bamf_hero: [
    { at: 0.0, expression: "shock", mouth: "open_happy", arms: "hold_right_high", gazeX: 0.1 },
    { at: 1.0, expression: "smug", mouth: "grin_teeth", arms: "present_both", gazeX: 0.0 },
  ],
  kurt_shrug_no: [
    { at: 0.0, expression: "worried", mouth: "wavy_nervous", arms: "present_both", gazeX: -0.2 },
    { at: 1.1, expression: "sad", mouth: "frown", arms: "panic_up", gazeX: -0.1 },
  ],
  kurt_wall_hit: [
    { at: 0.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.24 },
    { at: 1.0, expression: "scared", mouth: "gritted", arms: "panic_up", shiver: 0.18 },
  ],
  kurt_wall_deadpan: [
    { at: 0.0, expression: "bored", mouth: "frown", arms: "relaxed", gazeX: 0.0 },
    { at: 0.85, expression: "sad", mouth: "wavy_nervous", arms: "relaxed", gazeX: 0.15 },
  ],
  kurt_plan: [
    { at: 0.0, expression: "happy", mouth: "smile", arms: "hold_right", gazeX: 0.2 },
    { at: 1.5, expression: "smug", mouth: "grin_teeth", arms: "wave_right", gazeX: 0.0 },
  ],
  kurt_pray: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "face_cover", gazeX: 0.0 },
    { at: 1.1, expression: "happy_closed", mouth: "smile", arms: "plead_forward", gazeX: 0.0 },
  ],
  kurt_tats_check: [
    { at: 0.0, expression: "worried", mouth: "neutral", arms: "hold_right_high", gazeX: 0.35 },
    { at: 1.7, expression: "sad", mouth: "frown", arms: "wave_right", gazeX: 0.25 },
  ],
  kurt_tats_panic: [
    { at: 0.0, expression: "worried", mouth: "o_small", arms: "present_both", shiver: 0.10 },
    { at: 1.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.25 },
  ],
  kurt_uber_tired: [
    { at: 0.0, expression: "worried", mouth: "gritted", arms: "hold_left", shiver: 0.14 },
    { at: 1.0, expression: "annoyed", mouth: "wavy_nervous", arms: "face_cover", gazeX: 0.0 },
    { at: 1.8, expression: "sad", mouth: "sad_deep", arms: "plead_forward", gazeX: 0.0 },
  ],
  kurt_martyr: [
    { at: 0.0, expression: "sad", mouth: "sad_deep", arms: "relaxed", gazeX: 0.0 },
    { at: 1.5, expression: "happy_closed", mouth: "smile", arms: "relaxed", gazeX: 0.0 },
  ],
  kurt_out: [
    { at: 0.0, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0.0 },
    { at: 0.8, expression: "sleep", mouth: "neutral", arms: "relaxed", gazeX: 0.0 },
  ],
  scott_sigh: [
    { at: 0.0, expression: "annoyed", mouth: "frown", arms: "point_right", gazeX: 0.25 },
    { at: 0.9, expression: "worried", mouth: "shout", arms: "plead_forward", gazeX: 0.0 },
    { at: 1.8, expression: "stern", mouth: "frown", arms: "hands_on_hips", gazeX: -0.1 },
  ],
  scott_back: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "point_right", gazeX: 0.0 },
    { at: 0.7, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.0 },
  ],
  wade_pickme: [
    { at: 0.0, expression: "happy", mouth: "smug", arms: "wave_right", gazeX: 0.35 },
    { at: 1.6, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.45 },
  ],
  wade_hyped: [
    { at: 0.0, expression: "happy", mouth: "open_happy", arms: "present_both", gazeX: -0.2 },
    { at: 1.3, expression: "smug", mouth: "grin_teeth", arms: "wave_left", gazeX: 0.0 },
  ],
  wade_crash: [
    { at: 0.0, expression: "worried", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.16 },
    { at: 1.3, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.24 },
    { at: 2.3, expression: "bored", mouth: "wavy_nervous", arms: "relaxed", gazeX: -0.35 },
  ],
  wade_cooked: [
    { at: 0.0, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
    { at: 0.8, expression: "sad", mouth: "frown", arms: "relaxed", gazeX: -0.3 },
  ],
  logan_grump: [
    { at: 0.0, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", gazeX: -0.25 },
    { at: 1.8, expression: "angry", mouth: "gritted", arms: "arms_crossed", gazeX: 0.25 },
  ],
  logan_accept: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: 0.1 },
    { at: 1.4, expression: "bored", mouth: "frown", arms: "hands_on_hips", gazeX: 0.0 },
  ],
  logan_rage: [
    { at: 0.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.20 },
    { at: 1.3, expression: "angry", mouth: "shout", arms: "fists_clenched", gazeX: 0.45 },
    { at: 2.4, expression: "angry", mouth: "gritted", arms: "panic_up", shiver: 0.25 },
  ],
  logan_webbed: [
    { at: 0.0, expression: "shock", mouth: "gritted", arms: "arms_crossed", shiver: 0.18 },
    { at: 0.8, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.22 },
  ],
  logan_watch_back: [
    { at: 0.0, expression: "shock", mouth: "o_small", arms: "relaxed", gazeX: 0.0 },
    { at: 1.2, expression: "annoyed", mouth: "frown", arms: "relaxed", gazeX: 0.0 },
  ],
  spidey_hero: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "wave_right", gazeX: 0.1 },
    { at: 0.66, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0.0 },
    { at: 1.45, expression: "smug", mouth: "neutral", arms: "cast_right", gazeX: -0.1 },
  ],
  spidey_cook: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "panic_up", gazeX: 0.0 },
    { at: 0.6, expression: "smug", mouth: "neutral", arms: "panic_up", gazeX: 0.0 },
  ],
  mag_descend: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "present_both", gazeX: 0.0 },
    { at: 1.2, expression: "stern", mouth: "frown", arms: "cast_right", gazeX: 0.0 },
  ],
  mag_detonate: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.14 },
    { at: 0.8, expression: "angry", mouth: "shout", arms: "present_both", gazeX: 0.0 },
  ],
};

// Exact Bob easing curves (matches Bob's `keys(t, ..., ease=...)`!)
function easeVal(x, kind = "smooth") {
  x = Math.max(0, Math.min(1, x));
  if (kind === "linear") return x;
  if (kind === "hold") return x < 1 ? 0 : 1;
  if (kind === "in") return x * x;
  if (kind === "out") return 1 - (1 - x) * (1 - x);
  if (kind === "bounce") {
    if (x < 1 / 2.75) return 7.5625 * x * x;
    if (x < 2 / 2.75) { x -= 1.5 / 2.75; return 7.5625 * x * x + 0.75; }
    if (x < 2.5 / 2.75) { x -= 2.25 / 2.75; return 7.5625 * x * x + 0.9375; }
    x -= 2.625 / 2.75; return 7.5625 * x * x + 0.984375;
  }
  return x * x * (3 - 2 * x); // smoothstep
}

function lerpAny(a, b, u) {
  if (Array.isArray(a)) return a.map((av, i) => av + (b[i] - av) * u);
  return a + (b - a) * u;
}

function evalKeys(t, keys, defaultEase = "smooth") {
  if (!keys || keys.length === 0) return null;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1, e] = keys[i];
    if (t <= t1) {
      const span = Math.max(1e-6, t1 - t0);
      const u = easeVal((t - t0) / span, e || defaultEase);
      return lerpAny(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

// Bob Z-up pinhole camera math (verified exact to 0.1px against `bob eval --visibility`!)
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

function getBobCamera(shot, tRel, w, h) {
  const ck = shot.camKeys;
  const atKeys = ck.map((k) => [k[0], k[1], k[4]]);
  const lkKeys = ck.map((k) => [k[0], k[2], k[4]]);
  const fvKeys = ck.map((k) => [k[0], k[3], k[4]]);
  let at = evalKeys(tRel, atKeys);
  let look = evalKeys(tRel, lkKeys);
  const fov = evalKeys(tRel, fvKeys);

  // Match Bob's exact deterministic damped camera shake!
  for (const sh of shot.shakes || []) {
    const t0 = sh.at;
    const dur = sh.dur ?? 0.30;
    if (tRel >= t0 && tRel <= t0 + dur) {
      const env = 1 - (tRel - t0) / dur;
      const amp = sh.amp ?? 0.10;
      const dt = tRel - t0;
      const sx = amp * env * Math.sin(dt * 37.0 + 0.0);
      const sy = amp * 0.45 * env * Math.sin(dt * 29.0 + 1.3);
      const sz = amp * env * Math.sin(dt * 43.0 + 2.7);
      at = [at[0] + sx, at[1] + sy, at[2] + sz];
      look = [look[0] + sx * 0.6, look[1], look[2] + sz * 0.6];
    }
  }

  const fwd = norm(sub(look, at));
  const worldUp = [0, 0, 1];
  const right = norm(cross(fwd, worldUp));
  const up = cross(right, fwd);
  const f = (h * 0.5) / Math.tan((fov * Math.PI) / 360);
  return { at, look, fov, fwd, right, up, f, w, h };
}

function project(cam, pt) {
  const d = sub(pt, cam.at);
  const cz = dot(d, cam.fwd);
  if (cz <= 0.08) return null;
  const cx = dot(d, cam.right);
  const cy = dot(d, cam.up);
  return {
    x: cam.w * 0.5 + (cx / cz) * cam.f,
    y: cam.h * 0.5 - (cy / cz) * cam.f,
    depth: cz,
    pxPerM: cam.f / cz,
  };
}

// Persistent offscreen rig cache + narration store
let _rigs = null;
let _passengers = null;
let _narration = null;
let _scratchCanvas = null;

function ensureInit() {
  if (_rigs) return;
  _rigs = {};
  for (const [id, cfg] of Object.entries(CAST)) {
    _rigs[id] = new CutoutCharacter(id, cfg);
  }
  _passengers = {};
  const paxList = [
    ["cap_shield", -1.42, 1.0, "polite_thumbs_up", 0.92, false],
    ["iron_helm", 1.42, 1.0, "look_window", 0.92, true],
    ["thor_cape", -1.42, 2.4, "wave_awkward", 0.96, false],
    ["widow_bob", 1.42, 2.4, "polite_thumbs_up", 0.88, true],
    ["hawkeye_bow", -1.42, 3.8, "look_window", 0.90, false],
    ["hulk_big", 1.42, 3.8, "slumped", 1.04, true],
  ];
  for (const [id, x, y, pose, sc, flipX] of paxList) {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 570;
    const cx = cv.getContext("2d");
    drawPassengerSilhouette(cx, { archetype: id, pose, flipX });
    _passengers[id] = { cv, x, y, sc, flipX };
  }
  _scratchCanvas = document.createElement("canvas");
  _scratchCanvas.width = 768;
  _scratchCanvas.height = 768;
}

function drawVfxItem(ctx, cam, item, tRel, actorScreens) {
  const t0 = item.at ?? 0;
  const dur = item.dur ?? 1.0;
  if (tRel < t0 || tRel > t0 + dur) return;
  const lt = tRel - t0;
  const p = lt / dur;

  if (item.type === "flash") {
    const alpha = Math.max(0, 1 - p) * 0.72;
    ctx.save();
    ctx.fillStyle = item.color || "#ffffff";
    ctx.globalAlpha = alpha;
    ctx.fillRect(0, 0, cam.w, cam.h);
    ctx.restore();
    return;
  }

  if (item.type === "speedlines") {
    ctx.save();
    const cx = cam.w * 0.5;
    const cy = cam.h * 0.48;
    ctx.strokeStyle = item.color || "rgba(255,255,255,0.4)";
    ctx.lineCap = "round";
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + Math.sin(tRel * 18 + i * 3.1) * 0.08;
      const r0 = cam.w * (0.34 + 0.14 * ((i * 17 + Math.floor(tRel * 24)) % 5) / 5);
      const r1 = cam.h * 0.78;
      ctx.lineWidth = 3 + (i % 4) * 2.5;
      ctx.globalAlpha = (0.3 + 0.5 * ((i * 7 + Math.floor(tRel * 16)) % 3) / 3) * (1 - p * 0.35);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (item.type === "impact_ring") {
    const pr = project(cam, item.pos);
    if (!pr) return;
    const rad = (item.radius ?? 1.5) * pr.pxPerM * easeVal(p, "out");
    ctx.save();
    ctx.strokeStyle = item.color || "#ffffff";
    ctx.lineWidth = Math.max(2, 22 * (1 - p));
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (item.type === "bamf_burst") {
    const pr = project(cam, item.pos);
    if (!pr) return;
    const sz = (item.scale ?? 2.0) * pr.pxPerM;
    const sc = _scratchCanvas;
    sc.width = 512; sc.height = 512;
    const sctx = sc.getContext("2d");
    sctx.clearRect(0, 0, 512, 512);
    drawBamfSmoke(sctx, 512, 512, lt, { intensity: Math.max(0.2, 1 - p * 0.72), hollowCenter: Boolean(item.hollow) });
    ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
    return;
  }

  if (item.type === "shuttle_smoke") {
    const pr = project(cam, item.pos);
    if (!pr) return;
    const sz = 3.6 * pr.pxPerM;
    const sc = _scratchCanvas;
    sc.width = 512; sc.height = 512;
    const sctx = sc.getContext("2d");
    sctx.clearRect(0, 0, 512, 512);
    drawShuttleSmoke(sctx, 512, 512, lt);
    ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
    return;
  }

  if (item.type === "blast_2d") {
    const pr = project(cam, item.pos);
    if (!pr) return;
    const sz = 7.2 * pr.pxPerM;
    const sc = _scratchCanvas;
    sc.width = 640; sc.height = 640;
    const sctx = sc.getContext("2d");
    sctx.clearRect(0, 0, 640, 640);
    drawPlanetaryBlast(sctx, 640, 640, lt, { progress: Math.min(1, lt / 1.45), sparkOnly: false });
    ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
    return;
  }

  if (item.type === "swing_web") {
    const a = actorScreens[item.targetActor];
    const top = project(cam, item.anchor);
    if (!a || !top) return;
    // Exact rotated wave_right raised wrist offset (avoids face/eye!)
    const lx = a.hPx * 0.21;
    const ly = -a.hPx * 0.78;
    const cr = Math.cos(a.rotRad || 0), sr = Math.sin(a.rotRad || 0);
    const wx = a.x + lx * cr - ly * sr;
    const wy = a.y + lx * sr + ly * cr;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.98)";
    ctx.lineWidth = 8.5;
    ctx.shadowColor = "rgba(15,23,42,0.55)";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.strokeStyle = "rgba(226,232,240,0.85)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(top.x + 8, top.y);
    ctx.lineTo(wx + 2, wy + 2);
    ctx.stroke();
    // Tiny crisp web cuff at wrist
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(wx, wy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (item.type === "mag_tether") {
    const src = actorScreens[item.from];
    const dst = project(cam, item.pos);
    if (!src || !dst) return;
    const sx = src.x + src.hPx * 0.24;
    const sy = src.y - src.hPx * 0.42;
    ctx.save();
    for (const [lw, col] of [[18, "rgba(168,85,247,0.34)"], [7, "rgba(216,180,254,0.85)"], [3, "#ffffff"]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + dst.x) * 0.5, (sy + dst.y) * 0.5 - 38 - Math.sin(tRel * 16) * 14, dst.x, dst.y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (item.type === "pair_webs") {
    const src = actorScreens[item.from];
    if (!src) return;
    const shootP = Math.min(1, lt * 7.5);
    const cr = Math.cos(src.rotRad || 0), sr = Math.sin(src.rotRad || 0);
    for (const tid of item.targets || []) {
      const dst = actorScreens[tid];
      if (!dst) continue;
      const side = dst.x < src.x ? -1 : 1;
      // Exact measured panic_up red hand center rotated by Spidey's body tilt!
      const lx = side * src.hPx * 0.22;
      const ly = -src.hPx * 0.69;
      const sx = src.x + lx * cr - ly * sr;
      const sy = src.y + lx * sr + ly * cr;
      const tx = dst.x - side * dst.hPx * 0.04;
      const ty = dst.y - dst.hPx * 0.44;
      const ex = sx + (tx - sx) * shootP;
      const ey = sy + (ty - sy) * shootP;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.98)";
      ctx.lineWidth = 7.5;
      ctx.shadowColor = "rgba(15,23,42,0.4)";
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5 - Math.sin(tRel * 22) * 10, ex, ey);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = "rgba(226,232,240,0.88)";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 4);
      ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5 + 10, ex, ey - 5);
      ctx.stroke();
      // Wrist cuff dot at Spidey's hand + splat on target chest!
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.fill();
      if (shootP >= 0.95) {
        ctx.fillStyle = "rgba(248,250,252,0.92)";
        ctx.beginPath();
        ctx.ellipse(tx, ty, 36, 17, side * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

function drawCallout(ctx, cam, ov, tRel, actorScreens) {
  const t0 = ov.appearAt ?? 0;
  if (tRel < t0) return;
  const a = actorScreens[ov.targetActor];
  if (!a) return;
  const p = Math.min(1, (tRel - t0) * 5.5);
  const pop = 1.25 - 0.25 * easeVal(p, "out");
  const headY = a.y - a.hPx * 0.94;
  const labelY = Math.max(150, headY - 125);
  const lx = Math.max(200, Math.min(cam.w - 200, a.x));

  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 1.4);
  // Crisp pointer arrow straight onto head
  ctx.strokeStyle = "#F6F5F0";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, labelY + 26);
  ctx.lineTo(a.x, headY - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(a.x - 16, headY - 28);
  ctx.lineTo(a.x, headY - 8);
  ctx.lineTo(a.x + 16, headY - 28);
  ctx.stroke();

  ctx.translate(lx, labelY);
  ctx.scale(pop, pop);
  ctx.font = `900 ${ov.fontSize ?? 54}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  if (ov.halo) {
    ctx.strokeStyle = "rgba(10,12,20,0.92)";
    ctx.lineWidth = 14;
    ctx.lineJoin = "round";
    ctx.strokeText(ov.text, 0, 0);
  }
  ctx.fillStyle = ov.color || "#F6F5F0";
  ctx.fillText(ov.text, 0, 0);
  ctx.restore();
}

function drawCorkboardCard(ctx, cam, card, tRel) {
  // Project the exact Bob corkboard opening bounds: x in [-1.38, 1.38], y=0.14, z in [0.22, 4.18]
  const tl = project(cam, [-1.38, 0.14, 4.18]);
  const br = project(cam, [1.38, 0.14, 0.22]);
  if (!tl || !br) return;
  const x = tl.x;
  const y = tl.y;
  const cw = br.x - tl.x;
  const ch = br.y - tl.y;
  const sc = _scratchCanvas;
  sc.width = 768;
  sc.height = 1097;
  const sctx = sc.getContext("2d");
  sctx.clearRect(0, 0, 768, 1097);
  if (card === "x2") drawX2RangeMap(sctx, 768, 1097, tRel);
  else if (card === "hr") drawHrChecklist(sctx, 768, 1097, tRel, { showStamps: false, showWinners: false });
  else if (card === "hr_stamps") drawHrChecklist(sctx, 768, 1097, tRel, { showStamps: true, showWinners: true });
  else if (card === "uber") drawUberReceipt(sctx, 768, 1097, tRel);
  ctx.drawImage(sc, x, y, cw, ch);
}

window.__PureBobSetNarration = (narr) => { _narration = narr; };

window.__PureBobCompositeFrame = async function compositeFrame({
  canvas,
  shot,
  tRel,
  tGlobal,
  bgImg = null,
  fgImg = null,
  drawCaptionsFlag = true,
}) {
  ensureInit();
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  // 1. Pure Bob v1.3.1 path-traced frame!
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#181a24";
    ctx.fillRect(0, 0, w, h);
  }

  const cam = getBobCamera(shot, tRel, w, h);

  // 2. Corkboard insert card locked directly inside the Bob oak frame!
  if (shot.set === "corkboard" && shot.setOpts?.card) {
    drawCorkboardCard(ctx, cam, shot.setOpts.card, tRel);
  }

  // 3. Optional X-Jet swaying Avengers passenger silhouettes behind Kurt!
  if (shot.setOpts?.showPassengers) {
    const paxSorted = Object.entries(_passengers)
      .map(([id, p]) => ({ id, p, pr: project(cam, [p.x, p.y, 0.06]) }))
      .filter((o) => o.pr)
      .sort((a, b) => b.pr.depth - a.pr.depth);
    for (const { id, p, pr } of paxSorted) {
      const hPx = 1.62 * p.sc * pr.pxPerM;
      const wPx = hPx * (512 / 570);
      const sway = Math.sin(tRel * 4.5 + p.y * 1.7) * 0.045;
      const bob = Math.abs(Math.sin(tRel * 3.8 + p.x)) * 10;
      ctx.save();
      ctx.translate(pr.x, pr.y + bob);
      ctx.rotate(sway);
      ctx.drawImage(p.cv, -wPx * 0.5, -hPx, wPx, hPx);
      ctx.restore();
    }
  }

  // 4. Back-VFX (behind actors)
  const actorScreens = {};
  const backVfx = (shot.vfx || []).filter((v) => v.type === "bamf_burst" && v.hollow || v.type === "shuttle_smoke" || v.type === "blast_2d");
  const frontVfx = (shot.vfx || []).filter((v) => !backVfx.includes(v));
  for (const v of backVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);

  // 5. Evaluate & depth-sort all animated CutoutCharacter rigs (FULL-BODY MOTION!)
  const evaluated = (shot.actors || []).map((a) => {
    const basePos = evalKeys(tRel, a.posKeys) || [0, 0, 0];
    const bob = a.bobAmp ? Math.sin(tRel * (a.bobFreq ?? 3.2) * Math.PI) * a.bobAmp : 0;
    const pos = [basePos[0], basePos[1], basePos[2] + bob];
    const scPair = a.scaleKeys ? evalKeys(tRel, a.scaleKeys) : [1, 1];
    const rotDeg = (a.rotKeys ? evalKeys(tRel, a.rotKeys) : 0) + (a.swayDeg ? Math.sin(tRel * 2.7 + basePos[0] * 2) * a.swayDeg : 0);
    const pr = project(cam, pos);
    const prGround = project(cam, [pos[0], pos[1], 0.01]);
    return { a, pos, scPair, rotDeg, pr, prGround };
  }).filter((o) => o.pr).sort((x, y) => y.pr.depth - x.pr.depth);

  // 5a. Grounded soft perspective contact shadows on Bob floor (tracks tilted/collapsed bodies!)
  for (const { a, pos, scPair, rotDeg, prGround } of evaluated) {
    if (!prGround || shot.set === "incursion_orbit") continue;
    const hAbove = Math.max(0, pos[2]);
    if (hAbove > 2.2) continue;
    const fade = Math.max(0.06, 1 - hAbove * 0.45);
    const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
    const rad = (rotDeg * Math.PI) / 180;
    const shiftX = Math.sin(rad) * realH * 0.46 * prGround.pxPerM;
    const stretch = 1 + Math.abs(Math.sin(rad)) * 1.15;
    const rx = realH * 0.34 * scPair[0] * prGround.pxPerM * (1 + hAbove * 0.22) * stretch;
    const ry = rx * 0.28 / Math.sqrt(stretch);
    const sx = prGround.x + shiftX;
    const sy = prGround.y;
    ctx.save();
    const grad = ctx.createRadialGradient(sx, sy, rx * 0.08, sx, sy, rx);
    grad.addColorStop(0, `rgba(10, 10, 18, ${(0.42 * fade).toFixed(3)})`);
    grad.addColorStop(0.6, `rgba(10, 10, 18, ${(0.18 * fade).toFixed(3)})`);
    grad.addColorStop(1, "rgba(10, 10, 18, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5b. Draw animated lineless 2.5D CutoutCharacter rigs!
  for (const { a, scPair, rotDeg, pr } of evaluated) {
    const rig = _rigs[a.id];
    if (!rig) continue;
    const beatPose = actBeats(tRel, tGlobal, BEATS[a.beatKey] || []);
    const pose = {
      ...beatPose,
      view: a.view || "front",
      ...(a.cue ? { cue: a.cue } : {}),
      ...(a.blink !== undefined ? { blink: a.blink } : {}),
    };
    rig.update(tGlobal, tRel, pose);
    const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
    const hPx = realH * pr.pxPerM;
    const wPx = hPx * (TEX_W / TEX_H);

    // Subtle shiver offset on panic/rage beats
    const shv = pose.shiver ? Math.sin(tRel * 68.0) * pose.shiver * 22 : 0;

    actorScreens[a.id] = { x: pr.x, y: pr.y, hPx: hPx * scPair[1], wPx: wPx * scPair[0], rotRad: (rotDeg * Math.PI) / 180 };

    ctx.save();
    ctx.translate(pr.x + shv, pr.y);
    ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.scale((a.flipX ? -1 : 1) * scPair[0], scPair[1]);
    ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
    ctx.restore();
  }

  // 6. Optional transparent Bob foreground occlusion layer (e.g. S07/S08 brick rubble sill in front of Kurt's shins!)
  if (fgImg) {
    ctx.drawImage(fgImg, 0, 0, w, h);
  }

  // 7. Front VFX (pair webs, swing web, impact rings, speedlines, flashes, non-hollow bamf bursts)
  for (const v of frontVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);

  // 8. Overlays (callouts, checkmarks, OUT OF SKIN! badge)
  for (const ov of shot.overlays || []) {
    if (ov.type === "callout") {
      drawCallout(ctx, cam, ov, tRel, actorScreens);
    } else if (ov.type === "check_marks" && tRel >= (ov.appearAt ?? 0)) {
      const pr = project(cam, ov.pos);
      if (pr) {
        const bw = 2.15 * pr.pxPerM;
        const bh = 0.72 * pr.pxPerM;
        const sc = _scratchCanvas;
        sc.width = 512; sc.height = 172;
        const sctx = sc.getContext("2d");
        sctx.clearRect(0, 0, 512, 172);
        const drawCk = (cx, delay) => {
          if (tRel < delay) return;
          const p = Math.min(1, (tRel - delay) * 6.5);
          sctx.save();
          sctx.translate(cx, 86);
          sctx.scale(1.35 - 0.35 * p, 1.35 - 0.35 * p);
          sctx.fillStyle = "rgba(22, 163, 74, 0.96)";
          sctx.beginPath(); sctx.arc(0, 0, 62, 0, Math.PI * 2); sctx.fill();
          sctx.strokeStyle = "#ffffff"; sctx.lineWidth = 17; sctx.lineCap = "round"; sctx.lineJoin = "round";
          sctx.beginPath(); sctx.moveTo(-36, 4); sctx.lineTo(-8, 32); sctx.lineTo(42, -26); sctx.stroke();
          sctx.restore();
        };
        drawCk(124, 0.08);
        drawCk(388, 0.36);
        ctx.drawImage(sc, pr.x - bw * 0.5, pr.y - bh * 0.5, bw, bh);
      }
    } else if (ov.type === "skin_badge" && tRel >= (ov.appearAt ?? 0)) {
      const pr = project(cam, ov.pos);
      if (pr) {
        const bw = 1.18 * pr.pxPerM;
        const bh = 0.46 * pr.pxPerM;
        const sc = _scratchCanvas;
        sc.width = 512; sc.height = 200;
        const sctx = sc.getContext("2d");
        sctx.clearRect(0, 0, 512, 200);
        drawOutOfSkinBadge(sctx, 512, 200, tRel);
        ctx.drawImage(sc, pr.x - bw * 0.5, pr.y - bh * 0.5, bw, bh);
      }
    }
  }

  // 9. Bold word-synced captions (offscreen because drawCaptions clears its canvas!)
  if (drawCaptionsFlag) {
    if (!window.__PureBobCapCanvas) {
      const cc = document.createElement("canvas");
      cc.width = w; cc.height = h;
      window.__PureBobCapCanvas = cc;
    }
    const cc = window.__PureBobCapCanvas;
    if (cc.width !== w || cc.height !== h) { cc.width = w; cc.height = h; }
    drawCaptions(cc, tGlobal, w, h);
    ctx.drawImage(cc, 0, 0);
  }
};
