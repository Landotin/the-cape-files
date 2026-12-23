// Sign-verified semantic 12fps pantomime acting presets & beat sequencer.
// Canvas2D arm convention:
//   - Left arm (side = -1, screen-left):  +shoulder = outward/up,  -elbow = inward toward body/hips
//   - Right arm (side = +1, screen-right): -shoulder = outward/up,  +elbow = inward toward body/hips

export const ARM_PRESETS = {
  relaxed: {
    leftArm: { shoulder: 0.14, elbow: -0.08, hand: "open" },
    rightArm: { shoulder: -0.14, elbow: 0.08, hand: "open" },
  },
  hands_on_hips: {
    leftArm: { shoulder: 0.56, elbow: -1.18, hand: "hip" },
    rightArm: { shoulder: -0.56, elbow: 1.18, hand: "hip" },
  },
  arms_crossed: {
    leftArm: { shoulder: 0.28, elbow: -1.45, hand: "fist" },
    rightArm: { shoulder: -0.28, elbow: 1.45, hand: "fist" },
  },
  fists_clenched: {
    leftArm: { shoulder: 0.22, elbow: -0.35, hand: "fist" },
    rightArm: { shoulder: -0.22, elbow: 0.35, hand: "fist" },
  },
  wave_right: {
    leftArm: { shoulder: 0.16, elbow: -0.12, hand: "open" },
    rightArm: { shoulder: -2.25, elbow: -0.32, hand: "wave" },
  },
  wave_left: {
    leftArm: { shoulder: 2.25, elbow: 0.32, hand: "wave" },
    rightArm: { shoulder: -0.16, elbow: 0.12, hand: "open" },
  },
  present_both: {
    leftArm: { shoulder: 1.15, elbow: -0.32, hand: "open" },
    rightArm: { shoulder: -1.15, elbow: 0.32, hand: "open" },
  },
  present_right: {
    leftArm: { shoulder: 0.18, elbow: -0.15, hand: "open" },
    rightArm: { shoulder: -1.28, elbow: 0.28, hand: "open" },
  },
  present_left: {
    leftArm: { shoulder: 1.28, elbow: -0.28, hand: "open" },
    rightArm: { shoulder: -0.18, elbow: 0.15, hand: "open" },
  },
  point_left: {
    leftArm: { shoulder: 1.62, elbow: -0.12, hand: "point" },
    rightArm: { shoulder: -0.32, elbow: 0.55, hand: "fist" },
  },
  point_right: {
    leftArm: { shoulder: 0.32, elbow: -0.55, hand: "fist" },
    rightArm: { shoulder: -1.62, elbow: 0.12, hand: "point" },
  },
  chin_think: {
    leftArm: { shoulder: 0.20, elbow: -0.22, hand: "open" },
    rightArm: { shoulder: -0.45, elbow: 1.82, hand: "beard_pinch" },
  },
  panic_up: {
    leftArm: { shoulder: 2.25, elbow: 0.28, hand: "panic" },
    rightArm: { shoulder: -2.25, elbow: -0.28, hand: "panic" },
  },
  plead_forward: {
    leftArm: { shoulder: 0.92, elbow: -0.42, hand: "open" },
    rightArm: { shoulder: -0.92, elbow: 0.42, hand: "open" },
  },
  hold_right: {
    leftArm: { shoulder: 0.18, elbow: -0.12, hand: "open" },
    rightArm: { shoulder: -0.78, elbow: 0.62, hand: "grip" },
  },
  hold_right_high: {
    leftArm: { shoulder: 0.24, elbow: -0.24, hand: "open" },
    rightArm: { shoulder: -1.25, elbow: 0.42, hand: "grip" },
  },
  hold_left: {
    leftArm: { shoulder: 0.78, elbow: -0.62, hand: "grip" },
    rightArm: { shoulder: -0.18, elbow: 0.12, hand: "open" },
  },
  hold_left_high: {
    leftArm: { shoulder: 1.25, elbow: -0.42, hand: "grip" },
    rightArm: { shoulder: -0.24, elbow: 0.24, hand: "open" },
  },
  hold_both: {
    leftArm: { shoulder: 0.48, elbow: -0.95, hand: "grip" },
    rightArm: { shoulder: -0.48, elbow: 0.95, hand: "grip" },
  },
  cast_right: {
    leftArm: { shoulder: 0.30, elbow: -0.35, hand: "open" },
    rightArm: { shoulder: -1.45, elbow: -0.25, hand: "cup_palm" },
  },
  face_cover: {
    leftArm: { shoulder: 0.62, elbow: -1.75, hand: "open" },
    rightArm: { shoulder: -0.62, elbow: 1.75, hand: "open" },
  },
  throne_rest: {
    leftArm: { shoulder: 0.72, elbow: -0.52, hand: "open" },
    rightArm: { shoulder: -0.72, elbow: 0.52, hand: "open" },
  },
};

function cloneArm(arm, deltaShoulder = 0, deltaElbow = 0) {
  return {
    shoulder: Number(((arm.shoulder ?? 0) + deltaShoulder).toFixed(3)),
    elbow: Number(((arm.elbow ?? 0) + deltaElbow).toFixed(3)),
    hand: arm.hand || "open",
  };
}

/**
 * Multi-beat 12fps pantomime sequencer.
 * Always injects subtle living 12fps gesture oscillation, head phrasing, and sway
 * so characters never freeze like cardboard cutouts!
 *
 * Example:
 *   actBeats(tCam, tRig, [
 *     { at: 0.0, expression: "curious", mouth: "o_small", arms: "hold_right", gazeX: 0.2 },
 *     { at: 1.1, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
 *   ])
 */
export function actBeats(tCam, tRig, beats = [], extra = {}) {
  if (!beats.length) {
    throw new Error("actBeats() requires at least 1 beat definition.");
  }
  let active = beats[0];
  for (let i = 1; i < beats.length; i++) {
    if (tCam >= beats[i].at) active = beats[i];
  }

  const baseArms = typeof active.arms === "string"
    ? (ARM_PRESETS[active.arms] || ARM_PRESETS.relaxed)
    : (active.arms || ARM_PRESETS.relaxed);

  const talkBob = active.talk ? Math.sin(tRig * 10.0) : 0;
  const wavePhase = active.wave ? Math.sin(tRig * 7.5) * 0.22 : 0;
  const breath = Math.sin(tRig * 3.2) * 0.035;
  const nod = active.nod ? Math.sin(tRig * 6.5) * 0.07 : active.shakeHead ? Math.sin(tRig * 13.0) * 0.08 : Math.sin(tRig * 2.4) * 0.025;

  // Optional 12fps animated mouth alternation when talking or laughing
  let mouth = active.mouth || "neutral";
  if (active.talk && active.talkMouth && Math.sin(tRig * 9.5) > 0.15) {
    mouth = active.talkMouth;
  }

  const leftArm = active.leftArm
    ? cloneArm(active.leftArm, breath, 0)
    : cloneArm(baseArms.leftArm, (active.arms === "wave_left" ? wavePhase : breath) + (talkBob * 0.04), 0);

  const rightArm = active.rightArm
    ? cloneArm(active.rightArm, -breath, 0)
    : cloneArm(baseArms.rightArm, (active.arms === "wave_right" ? wavePhase : -breath) - (talkBob * 0.04), 0);

  return {
    expression: active.expression || "neutral",
    mouth,
    gazeX: active.gazeX ?? 0,
    gazeY: active.gazeY ?? 0,
    headTilt: Number(((active.headTilt ?? 0) + nod).toFixed(3)),
    leftArm,
    rightArm,
    waddle: active.waddle ?? 0,
    shiver: active.shiver ?? 0,
    squashY: active.squashY ?? (active.bounce ? 1 + Math.sin(tRig * 8) * 0.035 : 1.0),
    idleSway: active.idleSway ?? 0.028,
    prop: active.prop ?? extra.prop ?? null,
    propHand: active.propHand ?? extra.propHand ?? null,
    maskAlpha: active.maskAlpha ?? extra.maskAlpha,
    scarStyle: active.scarStyle ?? extra.scarStyle,
    view: active.view ?? extra.view ?? "front",
    magicGlow: active.magicGlow ?? extra.magicGlow,
    ...extra.poseOverrides,
  };
}
