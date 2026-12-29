// Pure Bob v1.3.1 + 2.5D Lineless CutoutCharacter Compositor for `episodes/doom-becomes-iron-man/`.
// ZERO Sculta. ZERO Three.js. ZERO WebGL z-fighting.
// Projects every animated character, contact shadow, beam, teleport vortex, card, callout,
// and caption through the EXACT Bob Z-up pinhole camera matching `bob_scene_lib.py`.

import { CutoutCharacter } from "../../../engine/rig/cutout_character.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { CAST } from "../manifest/cast.js";
import {
  drawRepulsorBeam,
  drawTriBeam,
  drawTeleportRing,
  drawGreenVialBurst,
  drawEkgPanel,
  drawBadgeFlip,
  drawResumeToss,
  drawConsoleOverride,
  drawRedAshDissolve,
  drawChalkboardCard,
  drawVoluntaryJailCard,
  drawDeniedStamp,
  drawCellLasers,
  drawSpectralMist,
  drawHellfireEmbers,
  drawEldritchBeam,
  drawEmployeePlaque,
} from "./vfx_2d.js";
import { drawCaptions } from "./captions.js";

const TEX_W = 1024;
const TEX_H = 1140;

// Acting beat library (41 episode beats; every expression, mouth & arms enum verified against acting_presets.js / anatomy_*.js!)
const BEATS = {
  // --- Tony Stark / Stark A.I. ---
  tony_sleep: [
    { at: 0.0, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0.0, idleSway: 0.01 },
    { at: 1.4, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0.0, idleSway: 0.012 },
  ],
  tony_ai_shock: [
    { at: 0.0, expression: "curious", mouth: "o_small", arms: "present_both", gazeX: -0.25 },
    { at: 1.3, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.22, gazeX: -0.2 },
    { at: 2.6, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.18, gazeX: -0.15 },
  ],

  // --- Infamous Iron Man (Doctor Doom) ---
  doom_size_up: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "hands_on_hips", headTilt: -0.05, gazeX: -0.65 },
    { at: 0.85, expression: "smug", mouth: "smug", arms: "point_left", headTilt: 0.06, gazeX: -0.75 },
    { at: 1.65, expression: "smug", mouth: "smug", arms: "present_both", headTilt: 0.0, gazeX: -0.5 },
  ],
  doom_suit_hero: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0.0 },
    { at: 1.5, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0.0 },
    { at: 2.7, expression: "smug", mouth: "smug", arms: "cast_right", gazeX: 0.05 },
  ],
  doom_blast_diablo: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "cast_right", gazeX: 0.35 },
    { at: 1.25, expression: "smug", mouth: "smug", arms: "hands_on_hips", gazeX: 0.25 },
  ],
  doom_ots_point: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "point_right", gazeX: 0.2 },
    { at: 1.8, expression: "smug", mouth: "smug", arms: "hands_on_hips", gazeX: 0.15, nod: true },
  ],
  doom_deadpan_swipe: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "hold_right", gazeX: 0.0 },
    { at: 0.40, expression: "smug", mouth: "smug", arms: "wave_right", gazeX: 0.15 },
    { at: 1.20, expression: "smug", mouth: "smug", arms: "relaxed", gazeX: 0.10 },
  ],
  doom_calm_teleport: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "relaxed", gazeX: -0.25 },
    { at: 1.2, expression: "smug", mouth: "smug", arms: "cast_right", gazeX: -0.15 },
  ],
  doom_roof_smash: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0.0 },
    { at: 1.15, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0.0 },
  ],
  doom_polite_eat: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "hold_right", gazeX: -0.2 },
    { at: 1.15, expression: "smug", mouth: "smug", arms: "wave_right", gazeX: -0.35, wave: true },
  ],
  doom_cloche_bow: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "hold_left_high", gazeX: -0.25 },
    { at: 1.55, expression: "happy_closed", mouth: "smile", arms: "hold_left", headTilt: 0.12, gazeX: -0.15 },
  ],
  doom_cell_chill: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "arms_crossed", gazeX: 0.0 },
    { at: 0.95, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.0 },
  ],
  doom_shocked_mom: [
    { at: 0.0, expression: "curious", mouth: "neutral", arms: "relaxed", gazeX: -0.35 },
    { at: 0.72, expression: "shocked", mouth: "o_small", arms: "panic_up", shiver: 0.14, gazeX: -0.35 },
  ],
  doom_ots_defiant: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0.25 },
    { at: 1.6, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.08, gazeX: 0.25 },
  ],
  doom_teamup_charge: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "cast_right", gazeX: 0.2 },
    { at: 0.85, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0.1 },
  ],
  doom_tribeam_fire: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "cast_right", shiver: 0.12, gazeX: 0.35 },
    { at: 1.35, expression: "stern", mouth: "gritted", arms: "present_both", shiver: 0.08, gazeX: 0.3 },
  ],
  doom_kicker_chair: [
    { at: 0.0, expression: "smug", mouth: "smug", arms: "arms_crossed", headTilt: -0.04, gazeX: -0.25 },
    { at: 1.4, expression: "happy_closed", mouth: "smile", arms: "hold_right", headTilt: -0.08, gazeX: -0.15 },
    { at: 2.7, expression: "smug", mouth: "smug", arms: "hands_on_hips", headTilt: -0.05, gazeX: -0.1, nod: true },
  ],

  // --- Maria Hill ---
  maria_rescued: [
    { at: 0.0, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.14, gazeX: 0.35 },
    { at: 1.2, expression: "curious", mouth: "frown", arms: "plead_forward", gazeX: 0.25 },
  ],
  maria_deadpan_desk: [
    { at: 0.0, expression: "bored", mouth: "neutral", arms: "hands_on_hips", gazeX: -0.25 },
    { at: 1.6, expression: "annoyed", mouth: "frown", arms: "present_right", gazeX: -0.2 },
  ],
  maria_deny: [
    { at: 0.0, expression: "cold", mouth: "frown", arms: "arms_crossed", gazeX: 0.1 },
    { at: 0.85, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", shakeHead: true },
  ],

  // --- Diablo ---
  diablo_blasted: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "hold_right_high", gazeX: -0.35 },
    { at: 0.85, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.24 },
  ],

  // --- Ben Grimm (The Thing) ---
  thing_charge_punch: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "fists_clenched", headTilt: -0.08, gazeX: 0.4 },
    {
      at: 1.15,
      expression: "angry",
      mouth: "gritted",
      leftArm: { shoulder: 0.45, elbow: 0.95, hand: "fist" },
      rightArm: { shoulder: -1.42, elbow: -0.78, hand: "fist" },
      headTilt: 0.06,
      shiver: 0.14,
      gazeX: 0.45,
    },
  ],
  thing_whiff_confused: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "point_right", gazeX: 0.35 },
    { at: 1.35, expression: "shocked", mouth: "o_small", arms: "present_both", gazeX: 0.0 },
  ],
  thing_door_freeze: [
    { at: 0.0, expression: "neutral", mouth: "neutral", arms: "relaxed", gazeX: 0.3 },
    { at: 0.85, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.14, gazeX: 0.4 },
  ],
  thing_ots_disbelief: [
    { at: 0.0, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", gazeX: 0.25 },
    { at: 1.5, expression: "bored", mouth: "frown", arms: "hands_on_hips", gazeX: 0.15 },
  ],
  thing_deny: [
    { at: 0.0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: -0.1 },
    { at: 0.85, expression: "angry", mouth: "gritted", arms: "fists_clenched", shakeHead: true },
  ],
  thing_convinced_rage: [
    { at: 0.0, expression: "worried", mouth: "frown", arms: "relaxed", gazeX: -0.3 },
    { at: 1.15, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.14, gazeX: -0.2 },
  ],

  // --- The Hood ---
  hood_brief_panic: [
    { at: 0.0, expression: "worried", mouth: "frown", arms: "point_right", gazeX: 0.25 },
    { at: 1.6, expression: "scared", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.18 },
  ],
  hood_meltdown: [
    { at: 0.0, expression: "scared", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.22 },
    // Explicit open hands at panic_up angles so cast.js never triggers silver pistols on hand === "panic"
    {
      at: 1.1,
      expression: "shocked",
      mouth: "shout",
      leftArm: { shoulder: 2.25, elbow: 0.28, hand: "open" },
      rightArm: { shoulder: -2.25, elbow: -0.28, hand: "open" },
      shiver: 0.28,
    },
  ],
  hood_vote_look_up: [
    { at: 0.0, expression: "angry", mouth: "grin_teeth", arms: "fists_clenched", gazeX: 0.2 },
    { at: 1.25, expression: "curious", mouth: "o_small", arms: "relaxed", gazeY: -0.85 },
  ],
  hood_blasted: [
    { at: 0.0, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.28 },
    { at: 1.4, expression: "scared", mouth: "sad_deep", arms: "panic_up", shiver: 0.18 },
  ],

  // --- The Wrecker ---
  wrecker_shiver_bar: [
    { at: 0.0, expression: "worried", mouth: "frown", arms: "hold_right", shiver: 0.12, gazeX: -0.2 },
    { at: 1.6, expression: "scared", mouth: "wavy_nervous", arms: "hold_right", shiver: 0.24, gazeY: -0.55 },
  ],
  wrecker_vote_look_up: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "hold_right_high", gazeX: -0.15 },
    { at: 1.25, expression: "shocked", mouth: "shock_o", arms: "panic_up", gazeY: -0.9, shiver: 0.2 },
  ],
  wrecker_surrender: [
    { at: 0.0, expression: "scared", mouth: "wavy_nervous", arms: "plead_forward", shiver: 0.18, gazeX: 0.3 },
    { at: 1.1, expression: "sad", mouth: "sad_deep", arms: "plead_forward", shiver: 0.22, gazeX: 0.35 },
  ],

  // --- Cynthia von Doom (Illusion) ---
  cynthia_appear: [
    { at: 0.0, expression: "sad", mouth: "neutral", arms: "plead_forward", gazeX: 0.3 },
    { at: 0.72, expression: "cold", mouth: "smile", arms: "plead_forward", gazeX: 0.35 },
  ],

  // --- Fake Reed Richards ---
  reed_whisper_smirk: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "point_right", gazeX: 0.35 },
    { at: 1.15, expression: "smug", mouth: "smug", arms: "fists_clenched", gazeX: 0.1 },
  ],
  reed_glitch_evil: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "fists_clenched", gazeX: 0.0 },
    { at: 0.9, expression: "smug", mouth: "grin_teeth", arms: "present_both", shiver: 0.10, gazeX: 0.0 },
  ],

  // --- Mephisto ---
  mephisto_reveal: [
    { at: 0.0, expression: "smug", mouth: "grin_teeth", arms: "present_both", gazeX: 0.0 },
    { at: 0.65, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.14, gazeX: 0.0 },
  ],
  mephisto_dangle_mask: [
    { at: 0.0, expression: "smug", mouth: "grin_teeth", arms: "hold_right_high", gazeX: -0.3 },
    { at: 1.5, expression: "happy", mouth: "open_happy", arms: "point_left", gazeX: -0.35 },
  ],
  mephisto_vaporized: [
    { at: 0.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.28, gazeX: -0.35 },
    { at: 1.1, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.32, gazeX: -0.3 },
  ],

  // --- Doctor Strange ---
  strange_eldritch: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "present_both", gazeX: -0.2 },
    { at: 0.8, expression: "angry", mouth: "gritted", arms: "cast_right", gazeX: 0.25 },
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
      const u = easeVal((t - t0) / span, e || defaultEase);
      return lerpAny(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

// Bob Z-up pinhole camera math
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

function resolveScreenPt(cam, ref, actorScreens, fallbackX, fallbackY, yFrac = 0.50, xFrac = 0) {
  if (typeof ref === "string" && actorScreens[ref]) {
    const a = actorScreens[ref];
    return { x: a.x + a.hPx * xFrac, y: a.y - a.hPx * yFrac };
  }
  if (Array.isArray(ref) && ref.length === 3) {
    return project(cam, ref);
  }
  if (Array.isArray(ref) && ref.length === 2) {
    return {
      x: ref[0] <= 1.5 ? ref[0] * cam.w : ref[0],
      y: ref[1] <= 1.5 ? ref[1] * cam.h : ref[1],
    };
  }
  if (ref && typeof ref === "object" && typeof ref.x === "number" && typeof ref.y === "number") {
    return ref;
  }
  return { x: fallbackX, y: fallbackY };
}

function resolveCardRect(cam, item, defWFrac, defHFrac, defCxFrac = 0.5, defCyFrac = 0.28) {
  if (Array.isArray(item.rect) && item.rect.length === 4) {
    const [rx, ry, rw, rh] = item.rect;
    const isNorm = rw <= 1.5 && rh <= 1.5;
    return isNorm
      ? { x: rx * cam.w, y: ry * cam.h, w: rw * cam.w, h: rh * cam.h }
      : { x: rx, y: ry, w: rw, h: rh };
  }
  if (Array.isArray(item.screenPos) && item.screenPos.length === 2) {
    const cx = item.screenPos[0] <= 1.5 ? item.screenPos[0] * cam.w : item.screenPos[0];
    const cy = item.screenPos[1] <= 1.5 ? item.screenPos[1] * cam.h : item.screenPos[1];
    const cw = cam.w * (item.wFrac ?? defWFrac);
    const ch = cam.h * (item.hFrac ?? defHFrac);
    return { x: cx - cw * 0.5, y: cy - ch * 0.5, w: cw, h: ch };
  }
  if (item.pos) {
    const pr = project(cam, item.pos);
    if (pr) {
      const cw = (item.widthM ?? item.scale ?? 1.65) * pr.pxPerM;
      const ch = cw * (defHFrac * cam.h) / (defWFrac * cam.w);
      return { x: pr.x - cw * 0.5, y: pr.y - ch * 0.5, w: cw, h: ch };
    }
    return null;
  }
  const cw = cam.w * (item.wFrac ?? defWFrac);
  const ch = cam.h * (item.hFrac ?? defHFrac);
  return { x: cam.w * defCxFrac - cw * 0.5, y: cam.h * defCyFrac - ch * 0.5, w: cw, h: ch };
}

function padCardRect(rect, factor) {
  if (!rect) return null;
  const dw = rect.w * (factor - 1);
  const dh = rect.h * (factor - 1);
  return { x: rect.x - dw * 0.5, y: rect.y - dh * 0.5, w: rect.w + dw, h: rect.h + dh };
}

function drawOffscreenCard(ctx, rect, cw, ch, drawFn) {
  if (!rect) return;
  const sc = _scratchCanvas;
  sc.width = cw;
  sc.height = ch;
  const sctx = sc.getContext("2d");
  sctx.clearRect(0, 0, cw, ch);
  drawFn(sctx, cw, ch);
  ctx.drawImage(sc, rect.x, rect.y, rect.w, rect.h);
}

// Persistent offscreen rig cache + narration store
let _rigs = null;
let _narration = null;
let _scratchCanvas = null;

function ensureInit() {
  if (_rigs) return;
  _rigs = {};
  for (const [id, cfg] of Object.entries(CAST)) {
    _rigs[id] = new CutoutCharacter(id, cfg);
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
  const p = lt / Math.max(1e-6, dur);

  switch (item.type) {
    case "flash": {
      const alpha = Math.max(0, 1 - p) * (item.maxAlpha ?? 0.72);
      ctx.save();
      ctx.fillStyle = item.color || "#FFFFFF";
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, cam.w, cam.h);
      ctx.restore();
      return;
    }

    case "speedlines": {
      ctx.save();
      const cx = cam.w * 0.5;
      const cy = cam.h * 0.48;
      ctx.strokeStyle = item.color || "rgba(255,255,255,0.42)";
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

    case "impact_ring": {
      const pr = project(cam, item.pos || [0, 0, 1.0]);
      if (!pr) return;
      const rad = (item.radius ?? 1.5) * pr.pxPerM * easeVal(p, "out");
      ctx.save();
      ctx.strokeStyle = item.color || "#47E6FF";
      ctx.lineWidth = Math.max(2, 22 * (1 - p));
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    case "repulsor_beam": {
      const src = resolveScreenPt(
        cam,
        item.from ?? item.fromActor ?? item.fromPos,
        actorScreens,
        cam.w * 0.42,
        cam.h * 0.48,
        0.52,
        0.16
      );
      const dst = resolveScreenPt(
        cam,
        item.to ?? item.toActor ?? item.toPos,
        actorScreens,
        cam.w * 0.76,
        cam.h * 0.46,
        0.48,
        0.0
      );
      if (!src || !dst) return;
      drawRepulsorBeam(ctx, src.x, src.y, dst.x, dst.y, item.color || "#47E6FF", item.width ?? 34, tRel);
      return;
    }

    case "tri_beam": {
      const src = resolveScreenPt(
        cam,
        item.from ?? item.fromActor ?? item.fromPos,
        actorScreens,
        cam.w * 0.28,
        cam.h * 0.48,
        0.50,
        0.05
      );
      const dst = resolveScreenPt(
        cam,
        item.to ?? item.toActor ?? item.toPos,
        actorScreens,
        cam.w * 0.76,
        cam.h * 0.46,
        0.48,
        0.0
      );
      if (!src || !dst) return;
      drawTriBeam(ctx, src.x, src.y, dst.x, dst.y, tRel);
      return;
    }

    case "eldritch_beam": {
      const src = resolveScreenPt(
        cam,
        item.from ?? item.fromActor ?? item.fromPos,
        actorScreens,
        cam.w * 0.26,
        cam.h * 0.42,
        0.54,
        0.18
      );
      const dst = resolveScreenPt(
        cam,
        item.to ?? item.toActor ?? item.toPos,
        actorScreens,
        cam.w * 0.76,
        cam.h * 0.46,
        0.48,
        0.0
      );
      if (!src || !dst) return;
      drawEldritchBeam(ctx, src.x, src.y, dst.x, dst.y, tRel);
      return;
    }

    case "teleport_ring": {
      const pr = item.pos ? project(cam, item.pos) : null;
      const cx = pr ? pr.x : cam.w * 0.5;
      const cy = pr ? pr.y : cam.h * 0.48;
      const sz = pr ? (item.scale ?? 2.3) * pr.pxPerM : cam.w * (item.scaleFrac ?? 0.62);
      const sc = _scratchCanvas;
      sc.width = 512; sc.height = 512;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 512, 512);
      drawTeleportRing(sctx, 512, 512, lt, {
        intensity: Math.max(0.18, 1 - p * 0.65),
        hollowCenter: Boolean(item.hollow),
      });
      ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
      return;
    }

    case "green_vial_burst": {
      const pr = item.pos ? project(cam, item.pos) : null;
      const cx = pr ? pr.x : cam.w * 0.72;
      const cy = pr ? pr.y : cam.h * 0.50;
      const sz = pr ? (item.scale ?? 2.5) * pr.pxPerM : cam.w * 0.58;
      const sc = _scratchCanvas;
      sc.width = 512; sc.height = 512;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 512, 512);
      drawGreenVialBurst(sctx, 512, 512, lt);
      ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
      return;
    }

    case "ekg_panel": {
      const rect = resolveCardRect(cam, item, 0.46, 0.145, 0.29, 0.17);
      drawOffscreenCard(ctx, rect, 560, 290, (c, cw, ch) => drawEkgPanel(c, cw, ch, tRel));
      return;
    }

    case "badge_flip": {
      const rect = resolveCardRect(cam, item, 0.68, 0.22, 0.50, 0.24);
      drawOffscreenCard(ctx, rect, 640, 380, (c, cw, ch) =>
        drawBadgeFlip(c, cw, ch, p, item.fromText || "IRON MAN: STARK", item.toText || "IRON MAN: DOOM")
      );
      return;
    }

    case "resume_toss": {
      drawResumeToss(ctx, cam.w, cam.h, p);
      return;
    }

    case "console_override": {
      const rect = resolveCardRect(cam, item, 0.76, 0.21, 0.50, 0.24);
      drawOffscreenCard(ctx, rect, 760, 380, (c, cw, ch) => drawConsoleOverride(c, cw, ch, lt));
      return;
    }

    case "red_ash_dissolve": {
      const pr = item.pos ? project(cam, item.pos) : null;
      const cx = pr
        ? pr.x
        : Array.isArray(item.screenPos) && item.screenPos.length === 2
          ? (item.screenPos[0] <= 1.5 ? item.screenPos[0] * cam.w : item.screenPos[0])
          : cam.w * 0.34;
      const cy = pr
        ? pr.y
        : Array.isArray(item.screenPos) && item.screenPos.length === 2
          ? (item.screenPos[1] <= 1.5 ? item.screenPos[1] * cam.h : item.screenPos[1])
          : cam.h * 0.48;
      const sz = pr ? (item.scale ?? 2.4) * pr.pxPerM : cam.w * (item.scaleFrac ?? 0.62);
      const sc = _scratchCanvas;
      sc.width = 512; sc.height = 512;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 512, 512);
      drawRedAshDissolve(sctx, 512, 512, p);
      ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
      return;
    }

    case "chalkboard_card": {
      const rect = resolveCardRect(cam, item, 0.72, 0.30, 0.50, 0.26);
      drawOffscreenCard(ctx, rect, 720, 520, (c, cw, ch) => drawChalkboardCard(c, cw, ch, lt));
      return;
    }

    case "voluntary_jail_card": {
      const rect = padCardRect(resolveCardRect(cam, item, 0.48, 0.27, 0.50, 0.25), 1.25);
      drawOffscreenCard(ctx, rect, 520, 620, (c, cw, ch) => drawVoluntaryJailCard(c, cw, ch, p));
      return;
    }

    case "denied_stamp": {
      const rect = resolveCardRect(cam, item, 0.72, 0.28, 0.50, 0.28);
      drawOffscreenCard(ctx, rect, 680, 460, (c, cw, ch) => drawDeniedStamp(c, cw, ch, p));
      return;
    }

    case "cell_lasers": {
      let targetPt = item.targetPt ?? item.target ?? item.pos;
      if (!targetPt && item.targetActor && actorScreens[item.targetActor]) {
        const a = actorScreens[item.targetActor];
        targetPt = { x: a.x, y: a.y - a.hPx * 0.52 };
      }
      drawCellLasers(ctx, cam, targetPt || [0, 0, 1.0], tRel, { securityHud: item.securityHud });
      return;
    }

    case "spectral_mist": {
      drawSpectralMist(ctx, cam.w, cam.h, tRel);
      return;
    }

    case "hellfire_embers": {
      drawHellfireEmbers(ctx, cam.w, cam.h, tRel, item.intensity ?? 1.0);
      return;
    }

    case "employee_plaque": {
      const rect = resolveCardRect(cam, item, 0.68, 0.19, 0.50, 0.20);
      drawOffscreenCard(ctx, rect, 680, 320, (c, cw, ch) => drawEmployeePlaque(c, cw, ch, p));
      return;
    }

    case "reed_to_mephisto_dissolve": {
      // Companion hellfire flare + rising embers during crossfade (actor alpha blending runs in step 5b)
      const peak = Math.sin(p * Math.PI);
      const pr = item.pos ? project(cam, item.pos) : null;
      const cx = pr ? pr.x : cam.w * 0.5;
      const cy = pr ? pr.y - (pr.pxPerM * 0.9) : cam.h * 0.48;
      ctx.save();
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, cam.w * (0.48 + peak * 0.18));
      rg.addColorStop(0, `rgba(255, 237, 160, ${(0.52 * peak).toFixed(3)})`);
      rg.addColorStop(0.35, `rgba(239, 68, 68, ${(0.48 * peak).toFixed(3)})`);
      rg.addColorStop(0.75, `rgba(127, 29, 29, ${(0.22 * peak).toFixed(3)})`);
      rg.addColorStop(1, "rgba(127, 29, 29, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, cam.w * (0.48 + peak * 0.18), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHellfireEmbers(ctx, cam.w, cam.h, tRel, 0.9 + peak * 0.8);
      return;
    }

    default:
      return;
  }
}

function drawCallout(ctx, cam, ov, tRel, actorScreens) {
  const t0 = ov.appearAt ?? 0;
  if (tRel < t0) return;
  if (ov.disappearAt !== undefined && tRel > ov.disappearAt) return;
  const a = actorScreens[ov.targetActor];
  if (!a) return;
  const p = Math.max(0, Math.min(1, (tRel - t0) / 0.10));
  const pop = 1.24 - 0.24 * easeVal(p, "out");
  const outAlpha = ov.disappearAt !== undefined
    ? Math.max(0, Math.min(1, (ov.disappearAt - tRel) / 0.15))
    : 1;
  const text = String(ov.text || "").toLowerCase();

  const headY = a.y - a.hPx * 0.94;
  const labelY = Math.max(158, headY - 148) + (ov.offsetY ?? 0);
  let lx = a.x;
  if (ov.placement === "upper_left") lx = Math.max(210, Math.min(cam.w * 0.44, a.x - 75));
  else if (ov.placement === "upper_right") lx = Math.min(cam.w - 210, Math.max(cam.w * 0.56, a.x + 75));
  else lx = Math.max(210, Math.min(cam.w - 210, a.x));
  lx += ov.offsetX ?? 0;

  const endX = a.x;
  const endY = headY - 10;
  const startX = lx;
  const startY = labelY + 18;
  const curveSide = startX <= endX ? 1 : -1;
  const cpX = (startX + endX) * 0.5 + curveSide * 48;
  const cpY = (startY + endY) * 0.5 - 24;

  // Tangent near arrowhead for crisp rotated chevron
  const tanX = endX - cpX;
  const tanY = endY - cpY;
  const ang = Math.atan2(tanY, tanX);

  ctx.save();
  ctx.globalAlpha = p * outAlpha;

  // Dark subtle outer outline behind white curved pointer arrow
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(9, 11, 18, 0.85)";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(cpX, cpY, endX, endY);
  ctx.stroke();

  // Crisp curved white pointer arrow
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(cpX, cpY, endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX - Math.cos(ang - 0.56) * 24, endY - Math.sin(ang - 0.56) * 24);
  ctx.lineTo(endX, endY);
  ctx.lineTo(endX - Math.cos(ang + 0.56) * 24, endY - Math.sin(ang + 0.56) * 24);
  ctx.stroke();

  // Bold lowercase Poppins callout text (always pure #FFFFFF + thick #090B12 outline + dark halo)
  ctx.translate(lx, labelY);
  ctx.scale(pop, pop);
  ctx.font = `900 ${ov.fontSize ?? 56}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.strokeStyle = "#090B12";
  ctx.lineWidth = 15;
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 10;
  ctx.strokeText(text, 0, 0);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(text, 0, 0);

  ctx.restore();
}

function getDissolveState(shot, tRel) {
  const item = (shot.vfx || []).find((v) => v.type === "reed_to_mephisto_dissolve");
  if (!item) return null;
  const t0 = item.at ?? 0;
  const dur = item.dur ?? 0.9;
  const dp = Math.max(0, Math.min(1, (tRel - t0) / Math.max(1e-6, dur)));
  return {
    item,
    active: tRel >= t0 && tRel <= t0 + dur,
    before: tRel < t0,
    after: tRel > t0 + dur,
    reedAlpha: tRel < t0 ? 1 : tRel > t0 + dur ? 0 : Math.max(0, 1 - easeVal(dp * 1.15, "smooth")),
    mephistoAlpha: tRel < t0 ? 0 : tRel > t0 + dur ? 1 : Math.min(1, easeVal(Math.max(0, (dp - 0.08) / 0.84), "out")),
    dp,
  };
}

function isBackVfx(v) {
  return (
    (v.type === "teleport_ring" && (v.hollow || v.layer === "back")) ||
    (v.type === "spectral_mist" && v.layer !== "front") ||
    (v.type === "hellfire_embers" && v.layer === "back") ||
    (v.type === "green_vial_burst" && v.layer === "back") ||
    (v.type === "impact_ring" && v.layer === "back") ||
    (v.type === "red_ash_dissolve" && v.layer === "back")
  );
}

window.__PureBobSetNarration = (narr) => {
  _narration = narr;
};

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

  // 1. Pure Bob v1.3.1 path-traced background plate
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#181a24";
    ctx.fillRect(0, 0, w, h);
  }

  const cam = getBobCamera(shot, tRel, w, h);
  const dissolve = getDissolveState(shot, tRel);

  // 2. Back-VFX (behind actors)
  const actorScreens = {};
  const backVfx = (shot.vfx || []).filter(isBackVfx);
  const frontVfx = (shot.vfx || []).filter((v) => !isBackVfx(v));
  for (const v of backVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);

  // 3. Evaluate actors (and synthesize fake_reed in-place during reed_to_mephisto_dissolve if absent!)
  const rawActors = [...(shot.actors || [])];
  if (dissolve && !rawActors.some((a) => a.id === "fake_reed") && dissolve.reedAlpha > 0.01) {
    const meph = rawActors.find((a) => a.id === "mephisto");
    const basePos = dissolve.item.pos || (meph ? evalKeys(tRel, meph.posKeys) : [0, 0, 0]);
    rawActors.push({
      id: "fake_reed",
      posKeys: [[0, basePos]],
      beatKey: "reed_glitch_evil",
      scale: dissolve.item.reedScale ?? 1.0,
      view: "front",
      flipX: false,
      _syntheticDissolveReed: true,
    });
  }

  const evaluated = rawActors
    .map((a) => {
      const basePos = evalKeys(tRel, a.posKeys) || [0, 0, 0];
      const bob = a.bobAmp ? Math.sin(tRel * (a.bobFreq ?? 3.2) * Math.PI) * a.bobAmp : 0;
      let alpha = a.alphaKeys ? evalKeys(tRel, a.alphaKeys) : (a.alpha ?? 1.0);
      let riseZ = 0;

      if (dissolve) {
        if (a.id === "fake_reed") {
          alpha *= dissolve.reedAlpha;
        } else if (a.id === "mephisto") {
          alpha *= dissolve.mephistoAlpha;
          riseZ = -(1 - dissolve.mephistoAlpha) * 0.22;
        }
      }

      const pos = [basePos[0], basePos[1], basePos[2] + bob + riseZ];
      const scPair = a.scaleKeys ? evalKeys(tRel, a.scaleKeys) : [1, 1];
      const rotDeg =
        (a.rotKeys ? evalKeys(tRel, a.rotKeys) : 0) +
        (a.swayDeg ? Math.sin(tRel * 2.7 + basePos[0] * 2) * a.swayDeg : 0);
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, scPair, rotDeg, pr, prGround, alpha: Math.max(0, Math.min(1, alpha)) };
    })
    .filter((o) => o.pr && o.alpha > 0.005)
    .sort((x, y) => {
      // Keep fake_reed slightly behind rising mephisto when sharing the same Z depth
      if (Math.abs(y.pr.depth - x.pr.depth) < 0.01 && dissolve) {
        if (x.a.id === "fake_reed") return -1;
        if (y.a.id === "fake_reed") return 1;
      }
      return y.pr.depth - x.pr.depth;
    });

  // 4. Grounded soft perspective contact shadows on floor under non-floating actors
  for (const { a, pos, scPair, rotDeg, prGround, alpha } of evaluated) {
    if (!prGround || a.noShadow) continue;
    const hAbove = Math.max(0, pos[2]);
    if (hAbove > 2.2) continue;
    const fade = Math.max(0.06, 1 - hAbove * 0.45) * alpha;
    const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
    const rad = (rotDeg * Math.PI) / 180;
    const shiftX = Math.sin(rad) * realH * 0.46 * prGround.pxPerM;
    const stretch = 1 + Math.abs(Math.sin(rad)) * 1.15;
    const rx = realH * 0.34 * scPair[0] * prGround.pxPerM * (1 + hAbove * 0.22) * stretch;
    const ry = (rx * 0.28) / Math.sqrt(stretch);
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

  const behindFg = evaluated.filter((o) => !o.a.overFg);
  const overFg = evaluated.filter((o) => o.a.overFg);

  const drawActorList = (list) => {
    for (const { a, scPair, rotDeg, pr, alpha } of list) {
      const rig = _rigs[a.id];
      if (!rig) continue;
      const beatPose = actBeats(tRel, tGlobal, BEATS[a.beatKey] || []);
      const pose = {
        ...beatPose,
        view: a.view || "front",
        ...(a.cue && (a.cueAt === undefined || tRel >= a.cueAt) ? { cue: a.cue } : {}),
        ...(a.prop ? { prop: a.prop } : {}),
        ...(a.propHand ? { propHand: a.propHand } : {}),
        ...(a.maskAlpha !== undefined ? { maskAlpha: a.maskAlpha } : {}),
        ...(a.scarStyle !== undefined ? { scarStyle: a.scarStyle } : {}),
        ...(a.magicGlow !== undefined ? { magicGlow: a.magicGlow } : {}),
        ...(a.blink !== undefined ? { blink: a.blink } : {}),
      };
      rig.update(tGlobal, tRel, pose);
      const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1.0);
      const hPx = realH * pr.pxPerM;
      const wPx = hPx * (TEX_W / TEX_H);

      // Subtle shiver offset on panic/rage beats
      const shv = pose.shiver ? Math.sin(tRel * 68.0) * pose.shiver * 22 : 0;

      actorScreens[a.id] = {
        x: pr.x,
        y: pr.y,
        hPx: hPx * scPair[1],
        wPx: wPx * scPair[0],
        rotRad: (rotDeg * Math.PI) / 180,
      };

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pr.x + shv, pr.y);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.scale((a.flipX ? -1 : 1) * scPair[0], scPair[1]);
      ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
      ctx.restore();
    }
  };

  // 5. Draw depth-sorted lineless 2.5D CutoutCharacter rigs BEHIND fgImg
  drawActorList(behindFg);

  // 6. Optional transparent Bob foreground occlusion pass (coma glass pod, barstools, cell bars, door jamb, barricades, midground dinner table)
  if (fgImg) {
    ctx.drawImage(fgImg, 0, 0, w, h);
  }

  // 6b. Draw OTS foreground actors positioned IN FRONT of midground fgImg (e.g. S14 Ben Grimm in front of dinner table)
  drawActorList(overFg);

  // 7. Front VFX (beams, rings, cards, flashes, embers, dissolve glow, cell lasers)
  for (const v of frontVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);

  // 8. Overlays (callouts + voluntary_jail_card)
  for (const ov of shot.overlays || []) {
    if (ov.type === "callout") {
      drawCallout(ctx, cam, ov, tRel, actorScreens);
    } else if (ov.type === "voluntary_jail_card" && tRel >= (ov.appearAt ?? 0)) {
      if (ov.disappearAt === undefined || tRel <= ov.disappearAt) {
        const p = Math.max(0, Math.min(1, (tRel - (ov.appearAt ?? 0)) / (ov.dur ?? 1.4)));
        const rect = padCardRect(resolveCardRect(cam, ov, 0.48, 0.27, 0.50, 0.17), 1.25);
        drawOffscreenCard(ctx, rect, 520, 620, (c, cw, ch) => drawVoluntaryJailCard(c, cw, ch, p));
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
    if (cc.width !== w || cc.height !== h) {
      cc.width = w;
      cc.height = h;
    }
    drawCaptions(cc, tGlobal, w, h);
    ctx.drawImage(cc, 0, 0);
  }
};
