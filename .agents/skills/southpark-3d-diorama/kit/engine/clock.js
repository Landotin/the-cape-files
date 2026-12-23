// Deterministic dual-cadence clock & animation utilities for The Cape Files engine.
// Smooth 24 fps clock for 3D camera, particles, globes, and lights;
// Stepped 12 fps ("on 2s") clock for South Park-style cutout rigs, blinks, flames, and lightning.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function dualClock(globalTime, shotStart = 0, rigFps = 12) {
  const tCam = Math.max(0, globalTime - shotStart);
  const stepIndex = Math.floor(tCam * rigFps + 1e-6);
  const tRig = stepIndex / rigFps;
  return { tCam, tRig, stepIndex, globalStepped: Math.floor(globalTime * rigFps + 1e-6) / rigFps };
}

export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function invLerp(a, b, v) {
  if (Math.abs(b - a) < 1e-9) return 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t, overshoot = 1.70158) {
  const x = clamp(t, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function springPop(t, start, dur, overshoot = 1.8) {
  if (t <= start) return 0;
  const u = clamp((t - start) / Math.max(0.001, dur), 0, 1);
  return Math.max(0, easeOutBack(u, overshoot));
}

export function easeValue(type, t) {
  switch (type) {
    case "easeOutCubic": return easeOutCubic(t);
    case "easeInOutCubic": return easeInOutCubic(t);
    case "smoothstep": return smoothstep(t);
    case "smootherstep": return smootherstep(t);
    case "easeOutBack": return easeOutBack(t);
    default: return clamp(t, 0, 1);
  }
}

// Decaying camera impact shake (6-8 frames at 24fps)
export function cameraShake(tCam, hitTime, duration = 0.32, amplitude = 0.08, seed = 42) {
  const dt = tCam - hitTime;
  if (dt < 0 || dt > duration) return [0, 0, 0];
  const decay = Math.pow(1 - dt / duration, 2.2);
  const frameIdx = Math.floor(dt * 24);
  const s = (frameIdx % 2 === 0 ? 1 : -1);
  const rng = mulberry32(seed + frameIdx * 131);
  return [
    s * amplitude * decay * (0.6 + rng() * 0.4),
    (rng() - 0.5) * amplitude * 1.4 * decay,
    s * amplitude * 0.15 * decay,
  ];
}
