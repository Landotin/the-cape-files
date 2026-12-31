// Pure Bob v1.3.3 + 2.5D Lineless CutoutCharacter Episode Compositor for `episodes/thanos-yart-test/`.
// ZERO Sculta. ZERO Three.js. ZERO WebGL z-fighting.
// Projects every animated character, grounded contact shadow, 2D VFX, lowercase callout,
// FG occlusion sandwich, and word-synced Poppins 800 caption through the EXACT Bob Z-up pinhole camera.

import { CutoutCharacter } from "../../../engine/rig/cutout_character.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { CAST } from "../manifest/cast.js";
import { drawCaptions } from "./captions.js";
import LIPSYNC from "../manifest/lipsync.json";

const TEX_W = 1024;
const TEX_H = 1140;

// =========================================================================
// ACTING BEAT LIBRARY (44 episode beats — all enums verified against anatomy_eyes.js / anatomy_mouths.js / acting_presets.js)
// =========================================================================
const BEATS = {
  // --- Cold Open (S01-S05) ---
  thanos_cold_open_rip: [
    { at: 0.0, expression: "curious", mouth: "o_small", arms: "hold_left_high", headTilt: -0.05, gazeX: -0.18 },
    { at: 0.85, expression: "curious", mouth: "o_small", arms: "hold_left_high", headTilt: -0.09, gazeX: -0.22 },
    { at: 1.56, expression: "smug", mouth: "smile", arms: "hold_left_high", headTilt: 0.06, gazeX: 0.0, nod: true },
  ],
  thanos_throne_slouch: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "throne_rest", headTilt: 0.05, gazeX: 0.05 },
    { at: 1.0, expression: "happy_closed", mouth: "smug", arms: "hold_left", headTilt: 0.09, gazeX: 0.12 },
  ],
  thanos_swat_holo: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "hold_left", gazeX: 0.25 },
    { at: 0.85, expression: "smug", mouth: "smug", arms: "wave_right", wave: true, gazeX: 0.30 },
    { at: 1.45, expression: "happy", mouth: "open_happy", arms: "present_right", gazeX: 0.22 },
  ],
  thanos_thinker: [
    { at: 0.0, expression: "curious", mouth: "neutral", arms: "chin_think", headTilt: -0.06, gazeY: -0.25 },
    { at: 1.15, expression: "smug", mouth: "smile", arms: "chin_think", headTilt: 0.04, gazeY: -0.15 },
  ],
  thanos_epiphany: [
    { at: 0.0, expression: "curious", mouth: "o_small", arms: "hold_left", gazeX: 0.0 },
    { at: 1.35, expression: "happy", mouth: "open_happy", arms: "present_both", bounce: true, gazeX: 0.0 },
  ],

  // --- Shared OTS Back-View Listener ---
  ots_listen: [
    { at: 0.0, expression: "neutral", mouth: "neutral", arms: "relaxed", idleSway: 0.015 },
  ],

  // --- Scene 1: Sanctuary II (S06-S15) ---
  maw_snap_alert: [
    { at: 0.0, expression: "curious", mouth: "neutral", arms: "relaxed", gazeX: -0.28 },
    { at: 0.70, expression: "smug", mouth: "smile", arms: "present_right", talk: true, talkMouth: "open_happy", gazeX: -0.25 },
  ],
  maw_formal_bow: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "arms_crossed", headTilt: 0.14, gazeX: 0.0 },
    { at: 0.72, expression: "neutral", mouth: "neutral", arms: "hands_on_hips", headTilt: -0.02, talk: true, talkMouth: "o_small", gazeX: 0.0 },
  ],
  thanos_show_gauntlet: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "hold_right_high", headTilt: 0.04, gazeX: 0.12 },
    { at: 1.05, expression: "happy", mouth: "open_happy", arms: "hold_right_high", talk: true, talkMouth: "grin_teeth", gazeX: 0.05 },
  ],
  maw_heavy_sigh: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "relaxed", gazeX: 0.0 },
    { at: 0.58, expression: "annoyed", mouth: "frown", arms: "chin_think", headTilt: -0.08, gazeY: 0.25 },
    { at: 1.35, expression: "bored", mouth: "frown", arms: "hands_on_hips", headTilt: -0.04, gazeX: 0.0 },
  ],
  thanos_betrayed_freeze: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "hold_left", gazeX: 0.35 },
    { at: 1.15, expression: "shock", mouth: "o_small", arms: "hold_left", shiver: 0.12, gazeX: 0.42 },
  ],
  maw_ten_years: [
    { at: 0.0, expression: "annoyed", mouth: "frown", arms: "present_both", talk: true, talkMouth: "gritted", gazeX: -0.35 },
    { at: 0.95, expression: "angry", mouth: "shout", arms: "hands_on_hips", shiver: 0.14, gazeX: -0.35 },
  ],
  thanos_rage_shout: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.22, gazeX: 0.0 },
    { at: 0.85, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.20, gazeX: 0.05 },
  ],
  minion_moon_splat: [
    { at: 0.0, expression: "happy", mouth: "smile", arms: "hold_left_high", gazeX: 0.0 },
    { at: 0.30, expression: "shock", mouth: "shock_o", arms: "hold_left_high", gazeY: -0.90, shiver: 0.25 },
  ],
  maw_deadpan_blink: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "arms_crossed", gazeX: 0.0 },
    { at: 0.72, expression: "bored", mouth: "frown", arms: "arms_crossed", blink: 1, gazeX: 0.0 },
    { at: 0.92, expression: "bored", mouth: "neutral", arms: "arms_crossed", gazeX: 0.0 },
  ],

  // --- Scene 2: Titan Therapy (S16-S28) ---
  tony_hero_landing: [
    { at: 0.0, expression: "stern", mouth: "gritted", arms: "fists_clenched", headTilt: -0.06, gazeX: 0.0 },
    { at: 0.45, expression: "angry", mouth: "shout", arms: "cast_right", talk: true, talkMouth: "gritted", gazeX: 0.0 },
    { at: 1.75, expression: "stern", mouth: "gritted", arms: "fists_clenched", gazeX: 0.0 },
  ],
  thanos_existential_slump: [
    { at: 0.0, expression: "sad", mouth: "frown", arms: "chin_think", headTilt: -0.12, gazeY: 0.28 },
    { at: 1.10, expression: "worried", mouth: "sad_deep", arms: "hold_left", headTilt: -0.15, gazeX: -0.15, gazeY: 0.24 },
  ],
  tony_grimace_aim: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "cast_right", talk: true, talkMouth: "shout", gazeX: 0.0 },
    { at: 1.05, expression: "stern", mouth: "frown", arms: "cast_right", gazeX: 0.0 },
  ],
  thanos_bad_dad_ask: [
    { at: 0.0, expression: "worried", mouth: "frown", arms: "hold_left", headTilt: 0.04, gazeX: 0.0 },
    { at: 1.35, expression: "sad", mouth: "o_small", arms: "hold_left", headTilt: 0.06, talk: true, talkMouth: "frown", gazeX: 0.0 },
  ],
  tony_what_stunned: [
    { at: 0.0, expression: "stern", mouth: "frown", arms: "cast_right", gazeX: 0.0 },
    { at: 0.30, expression: "shock", mouth: "o_small", arms: "relaxed", headTilt: 0.07, gazeX: 0.0 },
  ],
  thanos_pit_coach: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "hold_left", gazeY: 0.45 },
    { at: 0.90, expression: "smug", mouth: "smug", arms: "hold_left", nod: true, gazeY: 0.45 },
  ],
  gamora_clash: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "hold_right_high", gazeX: 0.40 },
    { at: 1.45, expression: "angry", mouth: "shout", arms: "hold_right_high", shiver: 0.14, gazeX: 0.45 },
  ],
  nebula_clash: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "hold_left_high", gazeX: -0.40 },
    { at: 1.45, expression: "angry", mouth: "shout", arms: "hold_left_high", shiver: 0.14, gazeX: -0.45 },
  ],
  nebula_metal_mad: [
    { at: 0.0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: 0.12 },
    { at: 1.00, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.16, gazeX: 0.0 },
  ],
  thanos_vormir_yeet: [
    { at: 0.0, expression: "sad", mouth: "sad_deep", arms: "present_right", headTilt: -0.05, gazeX: 0.45 },
    { at: 0.95, expression: "sad", mouth: "frown", arms: "relaxed", headTilt: -0.08, gazeX: 0.50, gazeY: 0.35 },
  ],
  gamora_cliff_fall: [
    { at: 0.0, expression: "shock", mouth: "shout", arms: "panic_up", shiver: 0.24, gazeX: -0.35 },
  ],
  tony_chuckle_verdict: [
    { at: 0.0, expression: "smug", mouth: "open_happy", arms: "arms_crossed", bounce: true, gazeX: 0.0 },
    { at: 1.05, expression: "happy", mouth: "grin_teeth", arms: "hands_on_hips", talk: true, talkMouth: "open_happy", gazeX: -0.15 },
  ],
  tony_open_and_shut: [
    { at: 0.0, expression: "smug", mouth: "grin_teeth", arms: "present_both", talk: true, talkMouth: "open_happy", gazeX: -0.25 },
    { at: 1.15, expression: "smug", mouth: "smug", arms: "hands_on_hips", nod: true, gazeX: -0.25 },
  ],
  thanos_therapist_groan: [
    { at: 0.0, expression: "worried", mouth: "frown", arms: "hold_left", gazeX: 0.0 },
    { at: 0.90, expression: "sad", mouth: "sad_deep", arms: "chin_think", headTilt: -0.08, shiver: 0.08 },
  ],
  thanos_coping_puff: [
    { at: 0.0, expression: "sad", mouth: "frown", arms: "hold_left_high", headTilt: -0.06, gazeX: 0.25 },
    { at: 1.50, expression: "bored", mouth: "neutral", arms: "hold_left_high", headTilt: -0.04, gazeX: 0.30 },
  ],
  tony_lawyer_timemachine: [
    { at: 0.0, expression: "curious", mouth: "smile", arms: "chin_think", gazeX: -0.35 },
    { at: 1.35, expression: "smug", mouth: "smug", arms: "hands_on_hips", talk: true, talkMouth: "smile", gazeX: -0.38 },
  ],

  // --- Scene 3: Wakanda Climax (S29-S39) ---
  thanos_six_stones_surge: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "hold_right_high", gazeX: 0.0 },
    { at: 1.15, expression: "happy", mouth: "grin_teeth", arms: "hold_right_high", shiver: 0.08, gazeX: 0.0 },
  ],
  thanos_raise_snap: [
    { at: 0.0, expression: "smug", mouth: "smug", arms: "hold_right_high", gazeX: 0.15 },
    { at: 1.30, expression: "happy_closed", mouth: "smile", arms: "hold_right_high", headTilt: 0.05, gazeX: 0.18 },
  ],
  thor_lightning_entrance: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "hold_right_high", shiver: 0.20, gazeX: 0.0 },
    { at: 0.65, expression: "angry", mouth: "shout", arms: "hold_right_high", talk: true, talkMouth: "gritted", shiver: 0.16, gazeX: 0.0 },
  ],
  thanos_bro_relax: [
    { at: 0.0, expression: "bored", mouth: "smile", arms: "hold_left", gazeX: -0.30 },
    { at: 0.85, expression: "smug", mouth: "smug", arms: "present_right", talk: true, talkMouth: "smile", gazeX: -0.32 },
  ],
  thanos_chill_grin_snap: [
    { at: 0.0, expression: "smug", mouth: "grin_teeth", arms: "hold_right_high", headTilt: 0.05, gazeX: 0.0 },
    { at: 0.70, expression: "happy_closed", mouth: "open_happy", arms: "hold_right_high", nod: true, gazeX: 0.0 },
  ],
  thanos_do_snap: [
    { at: 0.0, expression: "smug", mouth: "grin_teeth", arms: "hold_right_high", gazeX: 0.15 },
    { at: 0.57, expression: "happy", mouth: "open_happy", arms: "hold_right_high", bounce: true, gazeX: 0.15 },
  ],
  thor_gasp_awe: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "hold_right_high", gazeX: 0.0 },
    { at: 0.25, expression: "shock", mouth: "o_small", arms: "hold_right", gazeY: 0.20 },
    { at: 0.90, expression: "curious", mouth: "smile", arms: "hold_right", gazeY: 0.25 },
  ],
  thor_feast_joy: [
    { at: 0.0, expression: "happy", mouth: "open_happy", arms: "present_both", bounce: true, gazeX: 0.25 },
    { at: 0.90, expression: "happy_closed", mouth: "grin_teeth", arms: "hold_right", gazeX: 0.30 },
  ],
  thanos_feast_proud: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "present_right", nod: true, gazeX: -0.25 },
    { at: 0.90, expression: "smug", mouth: "open_happy", arms: "hold_left", gazeX: -0.25 },
  ],
  thanos_extra_garlic: [
    { at: 0.0, expression: "smug", mouth: "smile", arms: "hold_right_high", gazeX: 0.0 },
    { at: 1.10, expression: "happy_closed", mouth: "open_happy", arms: "hold_right_high", bounce: true, gazeX: 0.0 },
  ],
  thanos_shawarma_chill: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "hold_left", headTilt: 0.05, gazeX: 0.32 },
    { at: 1.45, expression: "smug", mouth: "open_happy", arms: "hold_left", nod: true, gazeX: 0.35 },
  ],
  thor_shawarma_chill: [
    { at: 0.0, expression: "happy", mouth: "open_happy", arms: "hold_left", headTilt: -0.04, gazeX: -0.30 },
    { at: 1.45, expression: "happy_closed", mouth: "smile", arms: "hold_left", nod: true, gazeX: -0.32 },
  ],
  thor_fair_enough: [
    { at: 0.0, expression: "curious", mouth: "smile", arms: "hold_left_high", gazeX: 0.0 },
    { at: 0.45, expression: "happy_closed", mouth: "smile", arms: "hold_left_high", nod: true, gazeX: 0.0 },
  ],
};

// =========================================================================
// BOB EASING & Z-UP PINHOLE CAMERA MATH (matches bob_scene_lib.py 1:1!)
// =========================================================================
function easeVal(x, kind = "smooth") {
  x = Math.max(0, Math.min(1, x));
  if (kind === "linear") return x;
  if (kind === "hold") return x < 1 ? 0 : 1;
  if (kind === "in") return x * x;
  if (kind === "out") return 1 - (1 - x) * (1 - x);
  if (kind === "cubicOut") return 1 - Math.pow(1 - x, 3);
  if (kind === "backOut") {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  if (kind === "elasticOut") {
    if (x === 0 || x === 1) return x;
    return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  }
  if (kind === "bounce") {
    if (x < 1 / 2.75) return 7.5625 * x * x;
    if (x < 2 / 2.75) { x -= 1.5 / 2.75; return 7.5625 * x * x + 0.75; }
    if (x < 2.5 / 2.75) { x -= 2.25 / 2.75; return 7.5625 * x * x + 0.9375; }
    x -= 2.625 / 2.75; return 7.5625 * x * x + 0.984375;
  }
  return x * x * (3 - 2 * x);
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
      return lerpAny(v0, v1, easeVal((t - t0) / span, e || defaultEase));
    }
  }
  return keys[keys.length - 1][1];
}

function evalStepKeys(t, keys) {
  if (!keys || keys.length === 0) return "";
  let val = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t >= keys[i][0]) val = keys[i][1];
  }
  return val;
}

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

  // Match bob_scene_lib.py continuous handheld breathing float identically!
  const hh = shot.handheld !== undefined ? shot.handheld : 0.022;
  if (hh > 0) {
    const hhX = hh * (0.65 * Math.sin(tRel * 2.1 + 0.4) + 0.35 * Math.sin(tRel * 4.7 + 1.9));
    const hhZ = hh * 0.85 * (0.60 * Math.cos(tRel * 1.8 + 1.1) + 0.40 * Math.sin(tRel * 3.9 + 2.5));
    at = [at[0] + hhX, at[1], at[2] + hhZ];
    look = [look[0] + hhX * 0.45, look[1], look[2] + hhZ * 0.45];
  }

  // Match bob_scene_lib.py deterministic trauma shake identically!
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

// =========================================================================
// BESPOKE 2D VFX RENDERERS (smoke_burst, holo_badge, lightbulb_pop, clash_sparks,
// stone_surge, lightning_strike, snap_whiteout, heavenly_rays)
// =========================================================================
function roundRectPath(ctx, x, y, w, h, r) {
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

function drawVfxItem(ctx, cam, item, tRel) {
  const t0 = item.at ?? 0;
  const dur = item.dur ?? 1.0;
  if (tRel < t0 || tRel > t0 + dur) return;
  const lt = tRel - t0;
  const p = Math.max(0, Math.min(1, lt / Math.max(1e-6, dur)));
  const s = cam.w / 1080;
  const pr = item.pos ? project(cam, item.pos) : { x: cam.w * 0.5, y: cam.h * 0.45, pxPerM: 320 * s };
  if (!pr) return;

  switch (item.type) {
    case "smoke_burst": {
      ctx.save();
      ctx.filter = `blur(${Math.max(2, Math.round(10 * s))}px)`;
      const fade = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      const puffs = [
        [-45, -18, 66], [38, -28, 72], [0, -56, 84],
        [-78, -68, 58], [76, -74, 62], [12, -108, 78],
      ];
      for (let i = 0; i < puffs.length; i++) {
        const [ox, oy, rad] = puffs[i];
        const grow = 0.45 + easeVal(p, "out") * 1.15;
        const px = pr.x + (ox * grow + Math.sin(p * 6 + i) * 14) * s;
        const py = pr.y + (oy * grow - p * 95) * s;
        const r = rad * (0.65 + p * 0.65) * s;
        const g = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
        g.addColorStop(0.0, `rgba(232, 250, 255, ${(0.52 * fade).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(176, 232, 255, ${(0.28 * fade).toFixed(3)})`);
        g.addColorStop(1.0, "rgba(150, 215, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    case "holo_badge": {
      const pop = p < 0.16 ? easeVal(p / 0.16, "out") * 1.12 : 1.0 + Math.sin(lt * 5.2) * 0.03;
      const outA = p > 0.86 ? (1 - p) / 0.14 : 1.0;
      const col = item.color || "#FFE066";
      const cx = Array.isArray(item.screenPos)
        ? item.screenPos[0] * cam.w
        : Math.max(250 * s, Math.min(cam.w - 250 * s, pr.x));
      const cy = Array.isArray(item.screenPos)
        ? item.screenPos[1] * cam.h
        : Math.max(230 * s, Math.min(cam.h * 0.40, pr.y - 36 * s));
      const label = String(item.label || "");
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, outA));
      ctx.translate(cx, cy);
      ctx.scale(pop * s, pop * s);

      ctx.font = '800 54px "Poppins", sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.max(300, tw + 110);
      const bh = 104;

      ctx.shadowColor = col;
      ctx.shadowBlur = 28 * s;
      ctx.fillStyle = "rgba(10, 14, 30, 0.88)";
      roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 24);
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = col;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = col;
      ctx.fillText(label, 0, 2);
      ctx.restore();
      return;
    }

    case "holo_red_x": {
      const pop = Math.min(1, p / 0.20);
      ctx.save();
      ctx.globalAlpha = pop * (p > 0.88 ? (1 - p) / 0.12 : 0.90);
      ctx.translate(pr.x, pr.y);
      ctx.scale((0.85 + 0.15 * easeVal(pop, "out")) * s, (0.85 + 0.15 * easeVal(pop, "out")) * s);
      ctx.strokeStyle = "#FF364E";
      ctx.shadowColor = "#FF203C";
      ctx.shadowBlur = 24 * s;
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      const r = 74;
      ctx.beginPath();
      ctx.moveTo(-r, -r); ctx.lineTo(r, r);
      ctx.moveTo(r, -r); ctx.lineTo(-r, r);
      ctx.stroke();
      ctx.restore();
      return;
    }

    case "lightbulb_pop": {
      const pop = p < 0.20 ? easeVal(p / 0.20, "out") * 1.15 : 1.0;
      const cx = Math.min(cam.w - 140 * s, Math.max(140 * s, pr.x));
      const cy = Math.max(190 * s, Math.min(cam.h * 0.36, pr.y));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pop * s, pop * s);

      const g = ctx.createRadialGradient(0, -10, 12, 0, -10, 155);
      g.addColorStop(0.0, "rgba(255, 248, 175, 0.92)");
      g.addColorStop(0.45, "rgba(255, 212, 66, 0.45)");
      g.addColorStop(1.0, "rgba(255, 190, 30, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10, 155, 0, Math.PI * 2);
      ctx.fill();

      // Radiating crisp golden rays
      ctx.strokeStyle = "#FFE868";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + lt * 0.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 68, -12 + Math.sin(a) * 68);
        ctx.lineTo(Math.cos(a) * 102, -12 + Math.sin(a) * 102);
        ctx.stroke();
      }

      // Bulb glass
      ctx.fillStyle = "#FFF4A4";
      ctx.beginPath();
      ctx.arc(0, -16, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(-14, -30, 14, 0, Math.PI * 2);
      ctx.fill();
      // Screw base
      ctx.fillStyle = "#8B95A8";
      roundRectPath(ctx, -20, 28, 40, 26, 8);
      ctx.fill();
      ctx.fillStyle = "#5D6678";
      ctx.fillRect(-18, 36, 36, 4);
      ctx.fillRect(-18, 44, 36, 4);
      ctx.restore();
      return;
    }

    case "clash_sparks": {
      const fade = Math.max(0, 1 - p);
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.scale(s, s);
      const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, 160 * (0.6 + p * 0.7));
      rg.addColorStop(0.0, `rgba(255, 255, 240, ${(0.95 * fade).toFixed(3)})`);
      rg.addColorStop(0.35, `rgba(255, 212, 74, ${(0.65 * fade).toFixed(3)})`);
      rg.addColorStop(1.0, "rgba(255, 110, 20, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 160 * (0.6 + p * 0.7), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFF2A2";
      ctx.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + (i % 3) * 0.17;
        const r0 = 20 + p * 90;
        const r1 = r0 + 52 * fade;
        ctx.lineWidth = 4 + (i % 3) * 2.5;
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case "stone_surge": {
      const pulse = 0.72 + 0.28 * Math.sin(lt * 10.5);
      const colors = ["#C848FF", "#2E9BFF", "#FF3244", "#FF941E", "#3EFF82", "#FFE858"];
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.scale(s, s);
      const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 210 * pulse);
      rg.addColorStop(0.0, "rgba(255, 246, 190, 0.62)");
      rg.addColorStop(0.42, "rgba(255, 186, 62, 0.28)");
      rg.addColorStop(1.0, "rgba(255, 140, 20, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 210 * pulse, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < colors.length; i++) {
        const a = (i / colors.length) * Math.PI * 2 + lt * 2.6;
        const r = 74 + Math.sin(lt * 7 + i * 1.4) * 22;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, r, a, a + 0.62);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case "lightning_strike": {
      const fade = Math.max(0, 1 - p);
      ctx.save();
      // Sky flash wash on impact
      if (p < 0.35) {
        ctx.fillStyle = `rgba(180, 236, 255, ${((1 - p / 0.35) * 0.42).toFixed(3)})`;
        ctx.fillRect(0, 0, cam.w, cam.h);
      }
      // Jagged Bifrost electric bolt from top to Thor
      const pts = [[pr.x + 30 * s, 0]];
      const segs = 10;
      for (let i = 1; i < segs; i++) {
        const frac = i / segs;
        const jit = Math.sin(i * 19.3 + Math.floor(lt * 24) * 3.7) * 58 * s * (1 - frac * 0.4);
        pts.push([pr.x + jit, pr.y * frac]);
      }
      pts.push([pr.x, pr.y + 40 * s]);

      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.globalAlpha = fade;
      ctx.shadowColor = "#38C8FF";
      ctx.shadowBlur = 34 * s;
      ctx.strokeStyle = "#4EE4FF";
      ctx.lineWidth = (26 * fade + 6) * s;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = (10 * fade + 3) * s;
      ctx.stroke();
      ctx.restore();
      return;
    }

    case "snap_whiteout": {
      // Iconic Infinity Snap flash at t=0.57s (73.12s global) -> 1.65s DEAD SILENCE golden cosmic fallout!
      ctx.save();
      let whiteA = 0;
      let goldA = 0;
      if (lt < 0.14) {
        whiteA = easeVal(lt / 0.14, "out") * 0.98;
      } else if (lt < 0.48) {
        whiteA = 0.98;
      } else if (lt < 1.25) {
        const q = (lt - 0.48) / 0.77;
        whiteA = (1 - easeVal(q, "smooth")) * 0.96;
        goldA = Math.sin(q * Math.PI) * 0.44;
      } else {
        const q = (lt - 1.25) / Math.max(0.01, dur - 1.25);
        goldA = (1 - q) * 0.22;
      }

      if (whiteA > 0.005) {
        ctx.fillStyle = `rgba(255, 252, 240, ${whiteA.toFixed(3)})`;
        ctx.fillRect(0, 0, cam.w, cam.h);
      }
      if (goldA > 0.005) {
        const rg = ctx.createRadialGradient(pr.x, pr.y, 40, pr.x, pr.y, cam.h * 0.72);
        rg.addColorStop(0.0, `rgba(255, 244, 178, ${(goldA * 1.15).toFixed(3)})`);
        rg.addColorStop(0.55, `rgba(255, 198, 72, ${(goldA * 0.65).toFixed(3)})`);
        rg.addColorStop(1.0, "rgba(255, 160, 40, 0)");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, cam.w, cam.h);
      }

      // Drifting golden Infinity dust motes during the silent hold
      if (lt > 0.35) {
        const mFade = Math.min(1, (lt - 0.35) / 0.35) * (1 - p * 0.35);
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 197 + 83) % cam.w) + Math.sin(lt * 2.1 + i) * 28;
          const sy = ((i * 311 + 140) % cam.h) - lt * (55 + (i % 5) * 18);
          const wy = ((sy % cam.h) + cam.h) % cam.h;
          const rad = 5 + (i % 4) * 3.5;
          ctx.fillStyle = `rgba(255, 232, 128, ${(0.72 * mFade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, wy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    case "heavenly_rays": {
      const fade = Math.min(1, lt / 0.30) * (p > 0.88 ? (1 - p) / 0.12 : 1);
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.scale(s, s);
      const rg = ctx.createRadialGradient(0, 0, 18, 0, 0, 380);
      rg.addColorStop(0.0, `rgba(255, 250, 200, ${(0.55 * fade).toFixed(3)})`);
      rg.addColorStop(0.45, `rgba(255, 214, 88, ${(0.26 * fade).toFixed(3)})`);
      rg.addColorStop(1.0, "rgba(255, 190, 40, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 380, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + lt * 0.32;
        ctx.fillStyle = `rgba(255, 240, 148, ${(0.18 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - 0.08) * 520, Math.sin(ang - 0.08) * 520);
        ctx.lineTo(Math.cos(ang + 0.08) * 520, Math.sin(ang + 0.08) * 520);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    default:
      return;
  }
}

// =========================================================================
// LOWERCASE POPPINS 800 CHARACTER CALLOUTS + HAND-DRAWN CURVED WHITE ARROW
// =========================================================================
function drawCallout(ctx, cam, ov, tRel, actorScreens) {
  const t0 = ov.at ?? ov.appearAt ?? 0;
  if (tRel < t0) return;
  if (ov.disappearAt !== undefined && tRel > ov.disappearAt) return;
  const a = actorScreens[ov.actor || ov.targetActor];
  if (!a) return;

  const p = Math.max(0, Math.min(1, (tRel - t0) / 0.12));
  const pop = 1.22 - 0.22 * easeVal(p, "out");
  const text = String(ov.text || "").toLowerCase();
  const s = cam.w / 1080;

  const headY = a.y - a.hPx * 0.95;
  const labelY = Math.max(238 * s, Math.min(cam.h * 0.30, headY - 115 * s)) + (ov.offsetY ?? 0) * s;
  let lx = a.x;
  if (ov.placement === "upper_left") lx = Math.max(220 * s, Math.min(cam.w * 0.38, a.x - 135 * s));
  else if (ov.placement === "upper_right") lx = Math.min(cam.w - 220 * s, Math.max(cam.w * 0.62, a.x + 135 * s));
  else lx = Math.max(220 * s, Math.min(cam.w - 220 * s, a.x));
  lx += (ov.offsetX ?? 0) * s;

  const endX = a.x + (lx < a.x ? -45 * s : 45 * s);
  const endY = headY + 12 * s;
  const startX = lx;
  const startY = labelY + 16 * s;
  const curveSide = startX <= endX ? 1 : -1;
  const cpX = (startX + endX) * 0.5 + curveSide * 54 * s;
  const cpY = (startY + endY) * 0.5 - 26 * s;
  const ang = Math.atan2(endY - cpY, endX - cpX);

  ctx.save();
  ctx.globalAlpha = p;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(9, 11, 18, 0.85)";
  ctx.lineWidth = 14 * s;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(cpX, cpY, endX, endY);
  ctx.stroke();

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 8 * s;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(cpX, cpY, endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX - Math.cos(ang - 0.54) * 26 * s, endY - Math.sin(ang - 0.54) * 26 * s);
  ctx.lineTo(endX, endY);
  ctx.lineTo(endX - Math.cos(ang + 0.54) * 26 * s, endY - Math.sin(ang + 0.54) * 26 * s);
  ctx.stroke();

  ctx.translate(lx, labelY);
  ctx.scale(pop * s, pop * s);
  ctx.font = `800 ${ov.fontSize ?? 58}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.strokeStyle = "#090B12";
  ctx.lineWidth = 15;
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 10 * s;
  ctx.strokeText(text, 0, 0);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// =========================================================================
// PERSISTENT RIG CACHE & MAIN COMPOSITE ENTRYPOINT
// =========================================================================
let _rigs = null;

function ensureInit() {
  if (_rigs) return;
  _rigs = {};
  for (const [id, cfg] of Object.entries(CAST)) {
    _rigs[id] = new CutoutCharacter(id, cfg);
  }
}

function isBackVfx(v) {
  return v.type === "heavenly_rays" || v.type === "stone_surge" || v.layer === "back";
}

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

  // 1. Pure Bob v1.3.3 path-traced background plate
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#161426";
    ctx.fillRect(0, 0, w, h);
  }

  const cam = getBobCamera(shot, tRel, w, h);
  const backVfx = (shot.vfx || []).filter(isBackVfx);
  const frontVfx = (shot.vfx || []).filter((v) => !isBackVfx(v));

  // 2. Back VFX (behind characters: heavenly rays, stone surge aura)
  for (const v of backVfx) drawVfxItem(ctx, cam, v, tRel);

  // 3. Depth-sorted actors (with South Park hop-waddle + elastic spring curves!)
  const globalFrameIdx = Math.max(0, Math.min((LIPSYNC.frames?.length || 1) - 1, Math.round(tGlobal * (LIPSYNC.fps || 24))));
  const lsFrame = LIPSYNC.frames?.[globalFrameIdx] || null;

  const evaluated = (shot.actors || [])
    .map((a) => {
      const basePos = evalKeys(tRel, a.posKeys) || [0, 0, 0];
      const bob = a.bobAmp ? Math.sin(tRel * (a.bobFreq ?? 3.2) * Math.PI) * a.bobAmp : 0;
      let hopZ = 0;
      let hopTilt = 0;
      if (a.hopAmp && tRel >= (a.hopStart ?? 0) && tRel <= (a.hopEnd ?? 99)) {
        const cyc = (tRel - (a.hopStart ?? 0)) * (a.hopFreq ?? 4.2) * Math.PI;
        hopZ = Math.abs(Math.sin(cyc)) * a.hopAmp;
        hopTilt = Math.sin(cyc) * (a.hopTilt ?? 6.5);
      }
      const alpha = a.alphaKeys ? evalKeys(tRel, a.alphaKeys) : (a.alpha ?? 1.0);
      const pos = [basePos[0], basePos[1], basePos[2] + bob + hopZ];
      const rawSc = a.scaleKeys ? evalKeys(tRel, a.scaleKeys) : [1, 1];
      const scPair = [rawSc[0], rawSc[1]];
      const rotDeg =
        (a.rotKeys ? evalKeys(tRel, a.rotKeys) : 0) +
        (a.swayDeg ? Math.sin(tRel * 2.7 + basePos[0] * 2) * a.swayDeg : 0) +
        hopTilt;
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, scPair, rotDeg, pr, prGround, alpha: Math.max(0, Math.min(1, alpha)) };
    })
    .filter((o) => o.pr && o.alpha > 0.005)
    .sort((x, y) => y.pr.depth - x.pr.depth);

  // 4. Soft grounded perspective contact shadows
  for (const { a, pos, scPair, rotDeg, prGround, alpha } of evaluated) {
    if (!prGround || a.noShadow) continue;
    const hAbove = Math.max(0, pos[2]);
    if (hAbove > 2.2) continue;
    const fade = Math.max(0.06, 1 - hAbove * 0.45) * alpha;
    const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
    const rad = (rotDeg * Math.PI) / 180;
    const shiftX = Math.sin(rad) * realH * 0.42 * prGround.pxPerM;
    const stretch = 1 + Math.abs(Math.sin(rad)) * 1.1;
    const rx = realH * 0.34 * scPair[0] * prGround.pxPerM * (1 + hAbove * 0.22) * stretch;
    const ry = (rx * 0.28) / Math.sqrt(stretch);
    const sx = prGround.x + shiftX;
    const sy = prGround.y;
    ctx.save();
    const grad = ctx.createRadialGradient(sx, sy, rx * 0.08, sx, sy, rx);
    grad.addColorStop(0, `rgba(10, 10, 18, ${(0.44 * fade).toFixed(3)})`);
    grad.addColorStop(0.6, `rgba(10, 10, 18, ${(0.18 * fade).toFixed(3)})`);
    grad.addColorStop(1, "rgba(10, 10, 18, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Draw depth-sorted lineless 2.5D CutoutCharacter rigs
  const actorScreens = {};
  const behindFg = evaluated.filter((o) => !o.a.overFg);
  const overFg = evaluated.filter((o) => o.a.overFg);

  const drawActorList = (list) => {
    for (const { a, scPair, rotDeg, pr, alpha } of list) {
      const rig = _rigs[a.id];
      if (!rig) continue;
      const beatList = BEATS[a.beatKey];
      if (!beatList) throw new Error(`Missing beatKey "${a.beatKey}" for actor "${a.id}" in shot "${shot.id}"`);
      const beatPose = actBeats(tRel, tGlobal, beatList);
      const cueVal = a.cueKeys ? evalStepKeys(tRel, a.cueKeys) : (a.cue || "");
      const isSpeakingNow = lsFrame && lsFrame.s === a.id && (a.view || "front") !== "back";
      const spEnergy = isSpeakingNow ? (lsFrame.e || 0) : 0;
      const pose = {
        ...beatPose,
        view: a.view || "front",
        cue: cueVal,
        sparkFrame: Math.floor(tGlobal * 24),
        ...(isSpeakingNow && lsFrame.m ? { mouth: lsFrame.m } : {}),
        ...(spEnergy > 0.08
          ? { headTilt: Number(((beatPose.headTilt || 0) + Math.sin(tGlobal * 12.0 + a.id.length) * spEnergy * 0.055).toFixed(3)) }
          : {}),
        ...(a.blink !== undefined ? { blink: a.blink } : {}),
      };
      rig.update(tGlobal, tRel, pose);
      // Speech-locked micro squash-and-stretch syllable bounce (inspired by fb_ref.mp4!)
      const spScX = spEnergy > 0.08 ? 1.0 - spEnergy * 0.022 : 1.0;
      const spScY = spEnergy > 0.08 ? 1.0 + spEnergy * 0.042 : 1.0;
      const effScX = scPair[0] * spScX;
      const effScY = scPair[1] * spScY;

      const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
      const hPx = realH * pr.pxPerM;
      const wPx = hPx * (TEX_W / TEX_H);
      const shv = pose.shiver ? Math.sin(tRel * 68.0) * pose.shiver * 20 : 0;

      actorScreens[a.id] = {
        x: pr.x,
        y: pr.y,
        hPx: hPx * effScY,
        wPx: wPx * effScX,
      };

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pr.x + shv, pr.y);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.scale((a.flipX ? -1 : 1) * effScX, effScY);
      ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
      ctx.restore();
    }
  };

  drawActorList(behindFg);

  // 6. Optional transparent Bob foreground occlusion pass (holo war-table, plunging moon, feast mound)
  if (fgImg) {
    ctx.drawImage(fgImg, 0, 0, w, h);
  }

  drawActorList(overFg);

  // 7. Front VFX (smoke burst, holo badges, lightbulb, clash sparks, lightning, Snap whiteout)
  for (const v of frontVfx) drawVfxItem(ctx, cam, v, tRel);

  // 8. Lowercase Poppins 800 callouts
  for (const ov of shot.overlays || []) {
    if (ov.type === "callout") drawCallout(ctx, cam, ov, tRel, actorScreens);
  }

  // 9. Word-synced captions at y = 75.5% (offscreen because drawCaptions clears its canvas!)
  if (drawCaptionsFlag) {
    if (!window.__PureBobCapCanvas) {
      const cc = document.createElement("canvas");
      cc.width = w;
      cc.height = h;
      window.__PureBobCapCanvas = cc;
    }
    const cc = window.__PureBobCapCanvas;
    if (cc.width !== w || cc.height !== h) {
      cc.width = w;
      cc.height = h;
    }
    drawCaptions(cc, tGlobal, w, h);
    ctx.drawImage(cc, 0, 0);
  }
};
