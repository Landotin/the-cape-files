// Motion grammar helpers for 12fps ("on 2s") South Park-inspired cutout acting:
// - Staggered non-unison eye blinks seeded per character id
// - Whole-body sway pivoting from feet
// - Walk waddle hop & levitation hover
// - Fear squash

import { hashString, mulberry32 } from "../clock.js";

export function computeBlinkState(tRig, charId) {
  const seed = hashString(charId || "actor");
  const period = 2.2 + ((seed % 17) / 17) * 1.8; // 2.2s .. 4.0s unique per actor
  const phaseOffset = ((seed >>> 5) % 100) / 100 * period;
  const local = (tRig + phaseOffset) % period;
  // 12fps steps: ~1 step closed (0.083s) + 1 step half-open (0.083s)
  if (local < 0.085) return 1; // closed
  if (local < 0.170) return 2; // half-lid
  return 0; // open
}

export function computeBodyMotion(tRig, tCam, opts = {}) {
  const {
    charId = "actor",
    idleSway = 0, // radians amplitude (e.g. 0.04)
    swaySpeed = 1.6,
    waddle = 0, // >0 for 12fps South Park walk hop
    waddleSpeed = 5.0,
    hover = 0, // >0 for levitating Doom (S07)
    squashY = 1.0,
  } = opts;

  const seed = hashString(charId);
  const phase = ((seed % 31) / 31) * Math.PI * 2;

  let rotZ = 0;
  let offsetY = 0;
  let scaleX = 1.0;
  let scaleY = squashY;

  if (idleSway > 0) {
    rotZ += Math.sin(tRig * swaySpeed + phase) * idleSway;
  }

  if (waddle > 0) {
    const cycle = tRig * waddleSpeed + phase;
    rotZ += Math.sin(cycle) * 0.085 * waddle;
    offsetY += Math.abs(Math.sin(cycle)) * 0.065 * waddle;
  }

  if (hover > 0) {
    // Smooth 24fps levitation bob for God/Magic flight (S07)
    offsetY += hover + Math.sin(tCam * 2.4 + phase) * 0.05;
  }

  if (squashY < 1.0) {
    scaleX = 1.0 + (1.0 - squashY) * 0.45;
  }

  return { rotZ, offsetY, scaleX, scaleY };
}

export function seededMicroGaze(tRig, charId, baseX = 0, baseY = 0, dartAmount = 0) {
  if (dartAmount <= 0) return { gazeX: baseX, gazeY: baseY };
  const step = Math.floor(tRig / 1.4);
  const rng = mulberry32(hashString(charId) + step * 997);
  return {
    gazeX: baseX + (rng() - 0.5) * 2 * dartAmount,
    gazeY: baseY + (rng() - 0.5) * dartAmount,
  };
}
