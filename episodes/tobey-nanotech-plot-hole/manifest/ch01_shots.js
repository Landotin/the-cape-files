// Whisper-Locked 40-Shot Native 9:16 Manifest for `tobey-nanotech-plot-hole` (Round 1 Audit Overhaul)
// Exact 24 fps frame boundaries: F(0) -> F(1700) (70.833333 s exact, avg 1.77 s/shot, min 1.42 s).
// Every actor uses 12fps dynamic pantomime via actBeats() — ZERO static pose lambdas.

import { actBeats } from "../../../engine/rig/acting_presets.js";

const F = (frame) => +(frame / 24).toFixed(6);

const B = (beats, extra = {}, transform = {}) => ({
  animate: (tCam, tRig) => ({
    ...transform,
    pose: actBeats(tCam, tRig, beats, {
      ...extra,
      poseOverrides: {
        ...(extra.poseOverrides || {}),
        ...(extra.cue ? { cue: extra.cue } : {}),
      },
    }),
  }),
});

const Y_FLOOR = 0.0;
const Y_STAGE = 0.0;

export const EP_SHOTS = [
  // S01 F(0..36) 0.00-1.50s: "There is a massive plot hole in" (premiere_crowd hides clapper behind glazer_b!)
  {
    id: "S01", start: F(0), end: F(36),
    set: "doomsday_theater", setOpts: { mode: "premiere_crowd" }, lighting: "theater_hype", portraitFov: 2.34,
    camera: {
      from: [0.0, 1.06, 4.55], to: [0.0, 1.26, 3.88],
      lookFrom: [0.0, 1.54, -0.35], lookTo: [0.0, 1.60, -0.35],
      fov: 38, ease: "easeOut",
      shake: { at: 0.90, dur: 0.34, amp: 0.14 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_STAGE, -0.15], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "present_both", bounce: true },
        { at: 0.90, expression: "shock", mouth: "shock_o", arms: "fists_clenched", shiver: 0.14 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "marvel_glazer", pos: [-0.94, Y_STAGE, 0.16], scale: 0.92, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_left", wave: true, bounce: true },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "panic_up", bounce: true },
      ]) },
      { id: "glazer_b", pos: [0.80, Y_STAGE, 0.28], scale: 0.90, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "wave_right", wave: true, bounce: true },
        { at: 0.90, expression: "happy", mouth: "open_happy", arms: "panic_up", bounce: true },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, maxAlpha: 0.30, color: "#FFE88A" },
      { type: "flash", at: 0.90, dur: 0.12, maxAlpha: 0.24, color: "#FF6A6A" },
    ],
  },

  // S02 F(36..70) 1.50-2.92s: "Avengers: Goonsday."
  {
    id: "S02", start: F(36), end: F(70),
    set: "doomsday_theater", setOpts: { mode: "premiere_hype" }, lighting: "theater_hype", portraitFov: 2.42,
    camera: {
      from: [-0.18, 1.38, 4.78], to: [0.06, 1.56, 4.25],
      lookFrom: [0.04, 1.62, -0.35], lookTo: [0.04, 1.72, -0.35],
      fov: 39, ease: "easeOut",
      shake: { at: 0.38, dur: 0.28, amp: 0.10 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [-0.52, Y_STAGE, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.65, expression: "stern", mouth: "neutral", arms: "hands_on_hips", headTilt: 0.06 },
      ]) },
      { id: "studio_exec", pos: [0.42, Y_STAGE, 0.04], scale: 1.00, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_left", talk: true, talkMouth: "open_happy" },
        { at: 0.72, expression: "happy", mouth: "smug", arms: "present_both", bounce: true },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.38, dur: 0.12, maxAlpha: 0.24, color: "#9CD8FF" },
    ],
  },

  // S03 F(70..104) 2.92-4.33s: "And you blind-ass Marvel glazers" (Wide staggered crowd!)
  {
    id: "S03", start: F(70), end: F(104),
    set: "doomsday_theater", setOpts: { mode: "audience_glaze" }, lighting: "theater_glaze", portraitFov: 2.42,
    camera: {
      from: [-0.46, 1.52, 4.65], to: [0.16, 1.46, 4.18],
      lookFrom: [0.0, 1.38, -0.25], lookTo: [0.0, 1.42, -0.25],
      fov: 39,
    },
    actors: [
      { id: "marvel_glazer", pos: [-0.68, Y_FLOOR, -0.32], scale: 0.96, ...B([
        { at: 0.00, expression: "happy_closed", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 0.64, expression: "happy", mouth: "grin_teeth", arms: "present_both", bounce: true },
      ]) },
      { id: "glazer_b", pos: [0.64, Y_FLOOR, 0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, bounce: true },
        { at: 0.64, expression: "happy_closed", mouth: "open_happy", arms: "panic_up", bounce: true },
      ]) },
    ],
  },

  // S04 F(104..142) 4.33-5.92s: "still clapping like seals for it." (Tight angled CU reaction!)
  {
    id: "S04", start: F(104), end: F(142),
    set: "doomsday_theater", setOpts: { mode: "audience_glaze" }, lighting: "theater_glaze", portraitFov: 2.04,
    camera: {
      from: [0.28, 1.38, 2.92], to: [0.04, 1.36, 2.54],
      lookFrom: [0.0, 1.34, -0.10], lookTo: [0.0, 1.38, -0.10],
      fov: 36, ease: "easeOut",
      shake: { at: 0.45, dur: 0.24, amp: 0.08 },
    },
    actors: [
      { id: "marvel_glazer", pos: [-0.42, Y_FLOOR, -0.10], scale: 1.08, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "hold_both", bounce: true, waddle: 0.12 },
        { at: 0.55, expression: "happy_closed", mouth: "grin_teeth", arms: "panic_up", bounce: true, waddle: 0.18 },
      ]) },
      { id: "glazer_b", pos: [0.44, Y_FLOOR, -0.08], scale: 1.05, ...B([
        { at: 0.00, expression: "happy_closed", mouth: "grin_teeth", arms: "hold_both", bounce: true, waddle: -0.12 },
        { at: 0.55, expression: "happy", mouth: "open_happy", arms: "panic_up", bounce: true, waddle: -0.18 },
      ]) },
    ],
  },

  // S05 F(142..180) 5.92-7.50s: "Goat Maguire's Spider-Man has never" (Clean split intro for BOTH heroes!)
  {
    id: "S05", start: F(142), end: F(180),
    set: "stark_tower_flex", setOpts: { mode: "split_contrast" }, lighting: "stark_split", portraitFov: 2.38,
    camera: {
      from: [-0.14, 1.34, 4.42], to: [0.04, 1.38, 3.96],
      lookFrom: [0.0, 1.30, -0.25], lookTo: [0.0, 1.34, -0.25],
      fov: 38,
    },
    actors: [
      { id: "tobey_classic", pos: [-0.66, Y_FLOOR, -0.22], scale: 1.04, ...B([
        { at: 0.00, expression: "stern", mouth: "neutral", arms: "hands_on_hips" },
        { at: 0.78, expression: "annoyed", mouth: "frown", arms: "arms_crossed", headTilt: -0.06 },
      ]) },
      { id: "tony_stank", pos: [0.68, Y_FLOOR, -0.22], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.78, expression: "bored", mouth: "smug", arms: "wave_right", wave: true },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "goat maguire", triggerTime: 0.10, targetActor: "tobey_classic", headRatio: 0.80, side: "left", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
      { type: "callout", text: "tony stank", triggerTime: 0.34, targetActor: "tony_stank", headRatio: 0.80, side: "right", fontSize: 40, autoFlip: false, color: "#80E8FF", halo: true },
    ],
  },

  // S06 F(180..214) 7.50-8.92s: "met Tony." [DEEP #1 — unobstructed "0 MEETINGS / NEVER MET TONY" badge!]
  {
    id: "S06", start: F(180), end: F(214),
    set: "stark_tower_flex", setOpts: { mode: "never_met" }, lighting: "stark_split", portraitFov: 2.30,
    camera: {
      from: [0.22, 1.36, 4.30], to: [0.0, 1.38, 3.62],
      lookFrom: [0.0, 1.44, -0.35], lookTo: [0.0, 1.46, -0.35],
      fov: 38, ease: "easeOut",
      shake: { at: 0.24, dur: 0.36, amp: 0.18 },
    },
    actors: [
      { id: "tobey_classic", pos: [-0.66, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.18 },
        { at: 0.66, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "tony_stank", pos: [0.68, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_right" },
        { at: 0.66, expression: "bored", mouth: "smug", arms: "hands_on_hips", headTilt: 0.08 },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.24, dur: 0.13, maxAlpha: 0.38, color: "#FF6868" },
    ],
  },

  // S07 F(214..252) 8.92-10.50s: "Not fucking once. No Avengers," [DOF + blink:0 — uncropped badge!]
  {
    id: "S07", start: F(214), end: F(252),
    set: "stark_tower_flex", setOpts: { mode: "never_met" }, lighting: "stark_split", portraitFov: 2.18,
    dof: { enabled: true, focus: 2.75, aperture: 0.00022, maxblur: 0.0046 },
    camera: {
      from: [0.0, 1.50, 3.05], to: [0.0, 1.48, 2.70],
      lookFrom: [0.0, 1.50, -0.22], lookTo: [0.0, 1.52, -0.22],
      fov: 36,
      shake: { at: 0.14, dur: 0.28, amp: 0.11 },
    },
    actors: [
      { id: "tobey_classic", pos: [0.0, Y_FLOOR, -0.10], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.20 },
        { at: 0.62, expression: "stern", mouth: "frown", arms: "point_right", shiver: 0.10 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S08 F(252..294) 10.50-12.25s: "no Stark Tower, no billionaire's"
  {
    id: "S08", start: F(252), end: F(294),
    set: "tobey_apartment", setOpts: { mode: "no_tower" }, lighting: "apt_warm", portraitFov: 2.38,
    camera: {
      from: [0.22, 1.38, 4.55], to: [-0.08, 1.42, 4.02],
      lookFrom: [0.0, 1.42, -0.45], lookTo: [0.0, 1.46, -0.45],
      fov: 38,
    },
    actors: [
      { id: "tobey_broke", pos: [0.08, Y_FLOOR, -0.18], scale: 1.02, ...B([
        { at: 0.00, expression: "worried", mouth: "frown", arms: "present_both" },
        { at: 0.72, expression: "sad", mouth: "wavy_nervous", arms: "relaxed", headTilt: -0.09 },
      ]) },
    ],
  },

  // S09 F(294..336) 12.25-14.00s: "sugar daddy, Tony Stank" (Low-angle SOLO cash vault flex!)
  {
    id: "S09", start: F(294), end: F(336),
    set: "stark_tower_flex", setOpts: { mode: "flex_rich" }, lighting: "stark_penthouse", portraitFov: 2.28,
    camera: {
      from: [-0.36, 0.96, 4.10], to: [0.08, 1.18, 3.52],
      lookFrom: [0.0, 1.48, -0.35], lookTo: [0.0, 1.50, -0.35],
      fov: 38, ease: "easeOut",
    },
    actors: [
      { id: "tony_stank", pos: [0.0, Y_FLOOR, -0.20], scale: 1.10, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_both", bounce: true },
        { at: 0.90, expression: "smug", mouth: "smug", arms: "chin_think", headTilt: 0.08 },
      ]) },
    ],
  },

  // S10 F(336..388) 14.00-16.17s: "babysitting his broke ass with free armor." (Wide 2-shot w/ widened pedestals!)
  {
    id: "S10", start: F(336), end: F(388),
    set: "stark_tower_flex", setOpts: { mode: "flex_rich" }, lighting: "stark_penthouse", portraitFov: 2.48,
    camera: {
      from: [0.32, 1.42, 4.92], to: [0.0, 1.38, 4.38],
      lookFrom: [0.0, 1.36, -0.35], lookTo: [0.0, 1.38, -0.35],
      fov: 40,
    },
    actors: [
      { id: "tony_stank", pos: [-0.64, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "present_right" },
        { at: 1.02, expression: "happy", mouth: "grin_teeth", arms: "hands_on_hips", bounce: true },
      ]) },
      { id: "tom_ironboy", pos: [0.56, Y_FLOOR, -0.16], scale: 0.96, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 1.02, expression: "happy_closed", mouth: "grin_teeth", arms: "present_both", bounce: true },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 1.62, dur: 0.12, maxAlpha: 0.25, color: "#7FF0FF" },
    ],
  },

  // S11 F(388..442) 16.17-18.42s: "Goat Maguire literally sews it himself." [DEEP #2]
  // Bench lowered to tableTopY=0.72; raise Peter slightly + hold arms clearly ABOVE tabletop sewing!
  {
    id: "S11", start: F(388), end: F(442),
    set: "tobey_apartment", setOpts: { mode: "sewing_bench" }, lighting: "apt_warm", portraitFov: 2.36,
    camera: {
      from: [0.14, 1.48, 3.92], to: [0.0, 1.38, 3.30],
      lookFrom: [0.0, 1.18, -0.76], lookTo: [0.0, 1.16, -0.76],
      fov: 38, ease: "easeOut",
      shake: { at: 1.05, dur: 0.36, amp: 0.16 },
    },
    actors: [
      { id: "tobey_broke", pos: [0.18, 0.08, -1.12], scale: 1.08, ...B([
        { at: 0.00, expression: "worried", mouth: "frown", leftArm: { shoulder: 1.38, elbow: -0.42, hand: "grip" }, rightArm: { shoulder: -1.18, elbow: 0.56, hand: "hold" }, gazeX: -0.25, talk: true, talkMouth: "o_small" },
        { at: 1.05, expression: "angry", mouth: "shout", leftArm: { shoulder: 1.62, elbow: -0.28, hand: "grip" }, rightArm: { shoulder: -1.36, elbow: 0.42, hand: "point" }, gazeX: -0.18, shiver: 0.18, bounce: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 1.05, dur: 0.12, maxAlpha: 0.36, color: "#FFE29A" },
    ],
  },

  // S12 F(442..492) 18.42-20.50s: "Needle, thread, and rent money in a shoebox" [DOF]
  // rentTagGrp UP-LEFT [-0.34, 2.02, -0.05] -> wide enough for sewing machine, shoebox, tag, AND Peter!
  {
    id: "S12", start: F(442), end: F(492),
    set: "tobey_apartment", setOpts: { mode: "shoebox_cu" }, lighting: "apt_warm", portraitFov: 2.36,
    dof: { enabled: true, focus: 3.15, aperture: 0.00020, maxblur: 0.0042 },
    camera: {
      from: [0.06, 1.52, 3.74], to: [-0.06, 1.44, 3.26],
      lookFrom: [-0.04, 1.18, -0.45], lookTo: [-0.04, 1.16, -0.45],
      fov: 37,
    },
    actors: [
      { id: "tobey_broke", pos: [0.68, Y_FLOOR, -0.72], scale: 1.02, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", arms: "chin_think", gazeX: -0.35, headTilt: -0.07 },
        { at: 1.12, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: -0.30, shiver: 0.08 },
      ]) },
    ],
  },

  // S13 F(492..542) 20.50-22.58s: "while getting punked by his landlord."
  {
    id: "S13", start: F(492), end: F(542),
    set: "tobey_apartment", setOpts: { mode: "landlord_door" }, lighting: "apt_warm", portraitFov: 2.34,
    camera: {
      from: [0.24, 1.32, 4.10], to: [-0.06, 1.36, 3.55],
      lookFrom: [0.0, 1.28, -0.25], lookTo: [0.0, 1.28, -0.25],
      fov: 38,
      shake: { at: 0.96, dur: 0.30, amp: 0.14 },
    },
    actors: [
      { id: "tobey_broke", pos: [-0.62, Y_FLOOR, -0.18], scale: 1.00, ...B([
        { at: 0.00, expression: "scared", mouth: "wavy_nervous", arms: "plead_forward", gazeX: 0.35, shiver: 0.16 },
        { at: 0.96, expression: "shock", mouth: "shock_o", arms: "face_cover", shiver: 0.24 },
      ]) },
      { id: "mr_ditkovich", pos: [0.64, Y_FLOOR, -0.26], scale: 1.10, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "point_left", gazeX: -0.35, shiver: 0.12 },
        { at: 0.96, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: -0.35, shiver: 0.22 },
      ]) },
    ],
  },

  // S14 F(542..584) 22.58-24.33s: "Even in No Way Home, he meets Iron Boy" (Bring Tom IN!)
  {
    id: "S14", start: F(542), end: F(584),
    set: "nwh_lab_portal", setOpts: { mode: "liberty_night" }, lighting: "nwh_twilight", portraitFov: 2.40,
    camera: {
      from: [0.0, 1.28, 4.72], to: [0.0, 1.38, 3.88],
      lookFrom: [0.0, 1.38, -0.5], lookTo: [0.0, 1.36, -0.5],
      fov: 39, ease: "easeOut",
    },
    actors: [
      { id: "tobey_classic", pos: [-0.58, Y_FLOOR, -0.22], scale: 1.05, ...B([
        { at: 0.00, expression: "curious", mouth: "o_small", arms: "present_right" },
        { at: 0.88, expression: "stern", mouth: "neutral", arms: "hands_on_hips" },
      ]) },
      { id: "tom_ironboy", pos: [0.58, Y_FLOOR, -0.18], scale: 0.98, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, bounce: true },
        { at: 0.88, expression: "smug", mouth: "smug", arms: "present_left" },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.14, maxAlpha: 0.24, color: "#FFB866" },
    ],
  },

  // S15 F(584..626) 24.33-26.08s: "Jr., he meets the Amazing Bum," (Staggered V-formation + early bold callouts!)
  {
    id: "S15", start: F(584), end: F(626),
    set: "nwh_lab_portal", setOpts: { mode: "trio_meet" }, lighting: "nwh_twilight", portraitFov: 2.46,
    camera: {
      from: [0.0, 1.34, 4.60], to: [0.0, 1.38, 4.05],
      lookFrom: [0.0, 1.34, -0.25], lookTo: [0.0, 1.36, -0.25],
      fov: 40,
    },
    actors: [
      { id: "tom_ironboy", pos: [-0.82, Y_FLOOR, -0.10], scale: 0.98, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, bounce: true },
        { at: 0.92, expression: "smug", mouth: "smug", arms: "hands_on_hips" },
      ]) },
      { id: "tobey_classic", pos: [0.0, Y_FLOOR, -0.32], scale: 1.04, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.92, expression: "bored", mouth: "frown", arms: "arms_crossed", headTilt: -0.05 },
      ]) },
      { id: "andrew_bum", pos: [0.84, Y_FLOOR, -0.10], scale: 1.08, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "present_both", bounce: true },
        { at: 0.92, expression: "curious", mouth: "smile", arms: "relaxed", headTilt: 0.12 },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "iron boy jr.", triggerTime: 0.12, targetActor: "tom_ironboy", headRatio: 0.80, side: "left", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
      { type: "callout", text: "amazing bum", triggerTime: 0.24, targetActor: "andrew_bum", headRatio: 0.80, side: "right", fontSize: 40, autoFlip: false, color: "#9CD8FF", halo: true },
    ],
  },

  // S16 F(626..666) 26.08-27.75s: "and he still never gets within 10" [OTS tobey_classic_back hands_on_hips!]
  {
    id: "S16", start: F(626), end: F(666),
    set: "nwh_lab_portal", setOpts: { mode: "trio_meet" }, lighting: "nwh_twilight", portraitFov: 2.36,
    camera: {
      from: [-0.42, 1.38, 3.72], to: [-0.26, 1.40, 3.24],
      lookFrom: [0.22, 1.32, -0.65], lookTo: [0.26, 1.34, -0.65],
      fov: 38,
    },
    actors: [
      { id: "tobey_classic_back", pos: [-0.62, Y_FLOOR, 0.90], scale: 1.10, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "hands_on_hips" },
        { at: 0.84, expression: "neutral", mouth: "neutral", arms: "hands_on_hips" },
      ], { view: "back" }) },
      { id: "tom_ironboy", pos: [0.10, Y_FLOOR, -0.62], scale: 0.94, ...B([
        { at: 0.00, expression: "curious", mouth: "o_small", arms: "relaxed" },
        { at: 0.84, expression: "worried", mouth: "wavy_nervous", arms: "wave_right", wave: true },
      ]) },
      { id: "andrew_bum", pos: [1.00, Y_FLOOR, -0.48], scale: 1.02, ...B([
        { at: 0.00, expression: "curious", mouth: "smile", arms: "chin_think" },
        { at: 0.84, expression: "bored", mouth: "neutral", arms: "hands_on_hips" },
      ]) },
    ],
  },

  // S17 F(666..708) 27.75-29.50s: "fucking miles of Tony Stank."
  {
    id: "S17", start: F(666), end: F(708),
    set: "stark_tower_flex", setOpts: { mode: "miles_away" }, lighting: "stark_split", portraitFov: 2.46,
    camera: {
      from: [0.0, 1.38, 4.10], to: [0.0, 1.54, 4.88],
      lookFrom: [0.0, 1.34, -0.35], lookTo: [0.0, 1.38, -0.35],
      fov: 40,
    },
    actors: [
      { id: "tobey_classic", pos: [-0.94, Y_FLOOR, -0.35], scale: 0.90, ...B([
        { at: 0.00, expression: "annoyed", mouth: "frown", arms: "present_both" },
        { at: 0.88, expression: "angry", mouth: "gritted", arms: "point_right" },
      ]) },
      { id: "tony_stank", pos: [0.92, Y_FLOOR, -0.35], scale: 0.94, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.88, expression: "happy", mouth: "grin_teeth", arms: "wave_right", wave: true },
      ]) },
    ],
  },

  // S18 F(708..756) 29.50-31.50s: "So why the fuck does Goonsday drop him" (Kinetic drop-in landing slam!)
  {
    id: "S18", start: F(708), end: F(756),
    set: "doomsday_battle", setOpts: { mode: "rain_clash" }, lighting: "battle_fire", portraitFov: 2.28,
    camera: {
      from: [0.0, 1.76, 4.48], to: [0.0, 1.16, 3.52],
      lookFrom: [0.0, 1.42, -0.22], lookTo: [0.0, 1.28, -0.22],
      fov: 38, ease: "easeOut",
      shake: { at: 0.24, dur: 0.42, amp: 0.20 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_FLOOR, -0.18], scale: 1.12,
        animate: (tCam, tRig) => {
          const drop = Math.max(0, 1 - tCam / 0.24);
          const impactDt = tCam - 0.24;
          const squash = impactDt >= 0 && impactDt < 0.20 ? 1.0 - 0.14 * Math.sin((impactDt / 0.20) * Math.PI) : 1.0;
          return {
            pos: [0.0, Y_FLOOR + drop * drop * 0.62, -0.18],
            pose: actBeats(tCam, tRig, [
              { at: 0.00, expression: "shock", mouth: "shout", arms: "panic_up", shiver: 0.18, squashY: squash },
              { at: 0.26, expression: "shock", mouth: "shock_o", leftArm: { shoulder: 1.55, elbow: -0.35, hand: "open" }, rightArm: { shoulder: -1.55, elbow: 0.35, hand: "open" }, shiver: 0.22, squashY: squash },
              { at: 1.05, expression: "stern", mouth: "gritted", arms: "fists_clenched", shiver: 0.14, squashY: 1.0 },
            ], { poseOverrides: { blink: 0 } }),
          };
        },
      },
    ],
    overlays: [
      { type: "flash", at: 0.24, dur: 0.14, maxAlpha: 0.40, color: "#FFAE66" },
    ],
  },

  // S19 F(756..798) 31.50-33.25s: "into a fight with Wolverine, wearing a shiny"
  // Wolverine attacks LEFT toward Tobey (matching @cast-vfx R->L claw slash sweep at y=1.18!)
  {
    id: "S19", start: F(756), end: F(798),
    set: "doomsday_battle", setOpts: { mode: "wolverine_clash" }, lighting: "battle_fire", portraitFov: 2.38,
    camera: {
      from: [0.20, 1.24, 4.38], to: [-0.08, 1.30, 3.66],
      lookFrom: [0.0, 1.30, -0.20], lookTo: [0.0, 1.32, -0.20],
      fov: 38, ease: "easeOut",
      shake: { at: 0.45, dur: 0.34, amp: 0.17 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [-0.68, Y_FLOOR, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "hold_both" },
        { at: 0.72, expression: "stern", mouth: "gritted", arms: "fists_clenched" },
      ]) },
      { id: "wolverine_short", pos: [0.64, Y_FLOOR, -0.14], scale: 1.00, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", leftArm: { shoulder: 1.82, elbow: -0.20, hand: "fist" }, rightArm: { shoulder: -0.45, elbow: 0.35, hand: "fist" }, gazeX: -0.35, shiver: 0.22 },
        { at: 0.65, expression: "angry", mouth: "gritted", leftArm: { shoulder: 1.62, elbow: -0.10, hand: "fist" }, rightArm: { shoulder: -0.55, elbow: 0.42, hand: "fist" }, gazeX: -0.35, shiver: 0.26 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.45, dur: 0.12, maxAlpha: 0.34, color: "#E8F6FF" },
      { type: "callout", text: "wolverine", triggerTime: 0.16, targetActor: "wolverine_short", headRatio: 0.94, side: "right", fontSize: 42, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S20 F(798..844) 33.25-35.17s: "upgraded nanotech suit?" [DOF + blink:0 — shiny UPGRADED HUD!]
  {
    id: "S20", start: F(798), end: F(844),
    set: "doomsday_battle", setOpts: { mode: "nanotech_reveal" }, lighting: "battle_nanotech", portraitFov: 2.18,
    dof: { enabled: true, focus: 2.85, aperture: 0.00020, maxblur: 0.0042 },
    camera: {
      from: [0.0, 1.46, 3.16], to: [0.0, 1.48, 2.74],
      lookFrom: [0.0, 1.46, -0.16], lookTo: [0.0, 1.48, -0.16],
      fov: 36, ease: "easeOut",
      shake: { at: 0.72, dur: 0.24, amp: 0.09 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_FLOOR, -0.10], scale: 1.06, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "present_both", shiver: 0.12 },
        { at: 0.75, expression: "stern", mouth: "gritted", arms: "hold_left_high", shiver: 0.14 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.72, dur: 0.12, maxAlpha: 0.28, color: "#78F2FF" },
    ],
  },

  // S21 F(844..890) 35.17-37.08s: "If these brain-dead writers really copy-pasted" (Wide writers room!)
  {
    id: "S21", start: F(844), end: F(890),
    set: "writers_room_comments", setOpts: { mode: "writers_room" }, lighting: "writers_fluorescent", portraitFov: 2.48,
    camera: {
      from: [-0.30, 1.38, 4.65], to: [0.06, 1.38, 4.25],
      lookFrom: [0.04, 1.38, -0.25], lookTo: [0.04, 1.40, -0.25],
      fov: 39,
    },
    actors: [
      { id: "mcu_writer", pos: [-0.58, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "worried", mouth: "wavy_nervous", arms: "chin_think", talk: true, talkMouth: "o_small" },
        { at: 0.88, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.18 },
      ]) },
      { id: "studio_exec", pos: [0.34, Y_FLOOR, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "point_left" },
        { at: 0.88, expression: "angry", mouth: "shout", arms: "present_left", shiver: 0.10 },
      ]) },
    ],
  },

  // S22 F(890..942) 37.08-39.25s: "Iron Spider tech onto Goat Maguire," [exact 6.30x11.20 9:16 insert!]
  {
    id: "S22", start: F(890), end: F(942),
    set: "writers_room_comments", setOpts: { mode: "copy_paste_screen" }, lighting: "writers_fluorescent", portraitFov: 2.15,
    camera: {
      from: [0.0, 1.35, 3.38], to: [0.0, 1.35, 3.06],
      lookFrom: [0.0, 1.35, -3.8], lookTo: [0.0, 1.35, -3.8],
      fov: 38, ease: "easeOut",
      shake: { at: 0.85, dur: 0.22, amp: 0.05 },
    },
    actors: [],
    overlays: [
      { type: "flash", at: 0.85, dur: 0.10, maxAlpha: 0.20, color: "#7FF2FF" },
    ],
  },

  // S23 F(942..1006) 39.25-41.92s: "that is pure fucking laziness." [DEEP #3 — tight slam on shrugging exec!]
  {
    id: "S23", start: F(942), end: F(1006),
    set: "writers_room_comments", setOpts: { mode: "writers_room" }, lighting: "writers_fluorescent", portraitFov: 2.22,
    camera: {
      from: [0.22, 1.34, 3.92], to: [0.08, 1.36, 3.12],
      lookFrom: [0.08, 1.32, -0.22], lookTo: [0.08, 1.34, -0.22],
      fov: 37, ease: "easeOut",
      shake: { at: 0.37, dur: 0.42, amp: 0.18 },
    },
    actors: [
      { id: "mcu_writer", pos: [-0.78, Y_FLOOR, -0.22], scale: 0.98, ...B([
        { at: 0.00, expression: "scared", mouth: "shock_o", arms: "face_cover", shiver: 0.22 },
        { at: 1.15, expression: "sad", mouth: "sad_deep", arms: "relaxed", headTilt: -0.12 },
      ]) },
      { id: "studio_exec", pos: [0.24, Y_FLOOR, -0.12], scale: 1.12, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "present_both", bounce: true },
        { at: 1.15, expression: "smug", mouth: "smug", arms: "arms_crossed" },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.37, dur: 0.12, maxAlpha: 0.38, color: "#FF6C6C" },
    ],
  },

  // S24 F(1006..1046) 41.92-43.58s: "Now watch the dickriders run" (Raised comment card clear above heads!)
  {
    id: "S24", start: F(1006), end: F(1046),
    set: "writers_room_comments", setOpts: { mode: "comment_flood_stage" }, lighting: "writers_fluorescent", portraitFov: 2.38,
    camera: {
      from: [0.0, 1.12, 4.48], to: [0.0, 1.18, 4.06],
      lookFrom: [0.0, 1.56, -0.80], lookTo: [0.0, 1.58, -0.80],
      fov: 39,
    },
    actors: [
      { id: "marvel_glazer", pos: [-0.74, Y_FLOOR, -0.05], scale: 0.94, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "panic_up", bounce: true, shiver: 0.14 },
        { at: 0.72, expression: "angry", mouth: "gritted", arms: "hands_on_hips", shiver: 0.18 },
      ]) },
      { id: "glazer_b", pos: [0.74, Y_FLOOR, -0.05], scale: 0.94, ...B([
        { at: 0.00, expression: "shock", mouth: "shout", arms: "wave_right", wave: true, bounce: true },
        { at: 0.72, expression: "annoyed", mouth: "gritted", arms: "arms_crossed", shiver: 0.16 },
      ]) },
    ],
  },

  // S25 F(1046..1090) 43.58-45.42s: "to my comments begging to cope." [exact 6.30x11.20 9:16 insert!]
  {
    id: "S25", start: F(1046), end: F(1090),
    set: "writers_room_comments", setOpts: { mode: "comment_flood" }, lighting: "writers_fluorescent", portraitFov: 2.15,
    camera: {
      from: [0.0, 1.35, 3.38], to: [0.0, 1.35, 3.06],
      lookFrom: [0.0, 1.35, -3.8], lookTo: [0.0, 1.35, -3.8],
      fov: 38, ease: "easeOut",
      shake: { at: 1.22, dur: 0.24, amp: 0.05 },
    },
    actors: [],
    overlays: [
      { type: "flash", at: 1.22, dur: 0.10, maxAlpha: 0.20, color: "#FFDC70" },
    ],
  },

  // S26 F(1090..1126) 45.42-46.92s: "Oh, what's your dumb excuse? That Iron Boy" [DOF]
  {
    id: "S26", start: F(1090), end: F(1126),
    set: "doomsday_theater", setOpts: { mode: "audience_glaze" }, lighting: "theater_glaze", portraitFov: 2.08,
    dof: { enabled: true, focus: 2.60, aperture: 0.00022, maxblur: 0.0048 },
    camera: {
      from: [0.10, 1.42, 3.00], to: [-0.04, 1.42, 2.62],
      lookFrom: [0.0, 1.40, -0.10], lookTo: [0.0, 1.42, -0.10],
      fov: 36,
    },
    actors: [
      { id: "marvel_glazer", pos: [0.0, Y_FLOOR, -0.10], scale: 1.04, ...B([
        { at: 0.00, expression: "worried", mouth: "wavy_nervous", arms: "chin_think", shiver: 0.10 },
        { at: 0.62, expression: "scared", mouth: "o_small", arms: "plead_forward", shiver: 0.14 },
      ]) },
    ],
  },

  // S27 F(1126..1168) 46.92-48.67s: "Jr. met him in No Way Home and handed" (Wide flanking glowing briefcase!)
  {
    id: "S27", start: F(1126), end: F(1168),
    set: "nwh_lab_portal", setOpts: { mode: "handoff" }, lighting: "nwh_twilight", portraitFov: 2.48,
    camera: {
      from: [-0.18, 1.32, 4.62], to: [0.10, 1.36, 4.18],
      lookFrom: [0.0, 1.24, -0.35], lookTo: [0.0, 1.26, -0.35],
      fov: 39,
    },
    actors: [
      { id: "tom_ironboy", pos: [-0.88, Y_FLOOR, -0.18], scale: 0.96, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "present_right" },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "hold_right_high" },
      ]) },
      { id: "tobey_classic", pos: [0.88, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "curious", mouth: "o_small", arms: "relaxed" },
        { at: 0.90, expression: "shock", mouth: "shock_o", arms: "present_both" },
      ]) },
    ],
  },

  // S28 F(1168..1224) 48.67-51.00s: "over Tony Stank's fucking nanotech on Battleworld?" (Wide Battleworld!)
  {
    id: "S28", start: F(1168), end: F(1224),
    set: "writers_room_comments", setOpts: { mode: "battleworld_sky" }, lighting: "battleworld_cosmic", portraitFov: 2.48,
    camera: {
      from: [0.0, 1.32, 4.95], to: [0.0, 1.44, 4.35],
      lookFrom: [0.0, 1.34, -0.35], lookTo: [0.0, 1.36, -0.35],
      fov: 40, ease: "easeOut",
      shake: { at: 1.20, dur: 0.30, amp: 0.12 },
    },
    actors: [
      { id: "tom_ironboy", pos: [-0.82, Y_FLOOR, -0.18], scale: 0.96, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "cast_right" },
        { at: 1.15, expression: "smug", mouth: "smug", arms: "hands_on_hips" },
      ]) },
      { id: "tobey_nanotech", pos: [0.82, Y_FLOOR, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.16 },
        { at: 1.15, expression: "annoyed", mouth: "frown", arms: "present_both" },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 1.20, dur: 0.12, maxAlpha: 0.28, color: "#7FF0FF" },
    ],
  },

  // S29 F(1224..1264) 51.00-52.67s: "Congrats, you just turned" (battleworld_exec hides briefcase + clean spacing!)
  {
    id: "S29", start: F(1224), end: F(1264),
    set: "writers_room_comments", setOpts: { mode: "battleworld_exec" }, lighting: "battleworld_cosmic", portraitFov: 2.26,
    camera: {
      from: [-0.14, 1.38, 3.68], to: [-0.04, 1.36, 3.22],
      lookFrom: [0.04, 1.30, -0.22], lookTo: [0.04, 1.32, -0.22],
      fov: 38,
    },
    actors: [
      { id: "tobey_nanotech", pos: [-0.58, Y_FLOOR, -0.12], scale: 1.06, ...B([
        { at: 0.00, expression: "bored", mouth: "frown", arms: "relaxed", headTilt: -0.06 },
        { at: 0.72, expression: "sad", mouth: "sad_deep", arms: "hands_on_hips" },
      ]) },
      { id: "studio_exec", pos: [0.64, Y_FLOOR, -0.34], scale: 0.98, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "hands_on_hips", bounce: true },
        { at: 0.72, expression: "smug", mouth: "grin_teeth", arms: "present_right" },
      ]) },
    ],
  },

  // S30 F(1264..1306) 52.67-54.42s: "the OG Spider-Goat into a bum." (Bench/machine visible back-left!)
  {
    id: "S30", start: F(1264), end: F(1306),
    set: "tobey_apartment", setOpts: { mode: "sad_corner" }, lighting: "apt_sad", portraitFov: 2.30,
    camera: {
      from: [0.18, 1.48, 4.10], to: [0.02, 1.30, 3.55],
      lookFrom: [0.08, 1.18, -0.45], lookTo: [0.08, 1.14, -0.45],
      fov: 38,
    },
    actors: [
      { id: "tobey_broke", pos: [0.42, Y_FLOOR, -0.35], scale: 1.02, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", arms: "plead_forward", headTilt: -0.10 },
        { at: 0.90, expression: "sad", mouth: "frown", arms: "relaxed", headTilt: -0.14 },
      ]) },
    ],
  },

  // S31 F(1306..1366) 54.42-56.92s: "Begging his little brother for a hand-me-down suit." [DEEP #4 — Tobey visibly begging!]
  {
    id: "S31", start: F(1306), end: F(1366),
    set: "stark_tower_flex", setOpts: { mode: "hand_me_down" }, lighting: "stark_penthouse", portraitFov: 2.34,
    camera: {
      from: [-0.20, 1.32, 4.30], to: [0.0, 1.34, 3.65],
      lookFrom: [0.0, 1.32, -0.25], lookTo: [0.0, 1.34, -0.25],
      fov: 38, ease: "easeOut",
      shake: { at: 1.38, dur: 0.38, amp: 0.18 },
    },
    actors: [
      { id: "tom_ironboy", pos: [-0.66, Y_FLOOR, -0.14], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "hands_on_hips", gazeX: 0.30 },
        { at: 1.38, expression: "happy", mouth: "grin_teeth", arms: "point_right", gazeX: 0.30, bounce: true },
      ]) },
      { id: "tobey_broke", pos: [0.64, Y_FLOOR, -0.10], scale: 0.92, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", leftArm: { shoulder: 1.72, elbow: -0.22, hand: "open" }, rightArm: { shoulder: -0.58, elbow: 1.25, hand: "open" }, gazeX: -0.40, squashY: 0.90, shiver: 0.16 },
        { at: 1.38, expression: "worried", mouth: "wavy_nervous", leftArm: { shoulder: 1.88, elbow: -0.12, hand: "cup_palm" }, rightArm: { shoulder: -0.68, elbow: 1.38, hand: "open" }, gazeX: -0.40, squashY: 0.88, shiver: 0.24 },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 1.38, dur: 0.12, maxAlpha: 0.38, color: "#FFE86B" },
    ],
  },

  // S32 F(1366..1404) 56.92-58.50s: "Yeah, it looks like Tom's old shit beat" (OUTDATED v1.0 + glitch VFX!)
  {
    id: "S32", start: F(1366), end: F(1404),
    set: "doomsday_battle", setOpts: { mode: "nanotech_outdated" }, lighting: "battle_nanotech", portraitFov: 2.28,
    camera: {
      from: [0.26, 1.34, 4.02], to: [-0.08, 1.38, 3.48],
      lookFrom: [0.0, 1.36, -0.18], lookTo: [0.0, 1.38, -0.18],
      fov: 37,
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_FLOOR, -0.16], scale: 1.06, ...B([
        { at: 0.00, expression: "annoyed", mouth: "frown", arms: "hold_left_high" },
        { at: 0.78, expression: "bored", mouth: "gritted", arms: "point_left", headTilt: -0.07 },
      ], { cue: "outdated" }) },
    ],
  },

  // S33 F(1404..1438) 58.50-59.92s: "to hell and outdated because" [DOF + damaged sparks!]
  {
    id: "S33", start: F(1404), end: F(1438),
    set: "doomsday_battle", setOpts: { mode: "rain_clash" }, lighting: "battle_fire", portraitFov: 2.04,
    dof: { enabled: true, focus: 2.48, aperture: 0.00024, maxblur: 0.0052 },
    camera: {
      from: [-0.08, 1.44, 2.88], to: [0.0, 1.44, 2.46],
      lookFrom: [0.0, 1.38, -0.10], lookTo: [0.0, 1.38, -0.10],
      fov: 35,
      shake: { at: 0.66, dur: 0.24, amp: 0.08 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_FLOOR, -0.10], scale: 1.06, ...B([
        { at: 0.00, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", shiver: 0.14 },
        { at: 0.66, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.18 },
      ], { cue: "damaged" }) },
    ],
  },

  // S34 F(1438..1480) 59.92-61.67s: "you'd have to write their own fucking script for them" (Wide stressed writer!)
  {
    id: "S34", start: F(1438), end: F(1480),
    set: "writers_room_comments", setOpts: { mode: "writers_room" }, lighting: "writers_fluorescent", portraitFov: 2.48,
    camera: {
      from: [-0.28, 1.36, 4.48], to: [0.06, 1.38, 4.08],
      lookFrom: [0.04, 1.36, -0.25], lookTo: [0.04, 1.38, -0.25],
      fov: 39,
    },
    actors: [
      { id: "mcu_writer", pos: [-0.56, Y_FLOOR, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.18 },
        { at: 0.92, expression: "annoyed", mouth: "gritted", arms: "arms_crossed" },
      ]) },
    ],
  },

  // S35 F(1480..1514) 61.67-63.08s: "just to make it make sense." (Exec LEFT — clapperboard & whiteboard uncropped!)
  {
    id: "S35", start: F(1480), end: F(1514),
    set: "writers_room_comments", setOpts: { mode: "writers_room" }, lighting: "writers_fluorescent", portraitFov: 2.34,
    camera: {
      from: [0.04, 1.38, 3.92], to: [-0.06, 1.40, 3.52],
      lookFrom: [0.06, 1.36, -0.22], lookTo: [0.06, 1.38, -0.22],
      fov: 38,
    },
    actors: [
      { id: "studio_exec", pos: [-0.28, Y_FLOOR, -0.14], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "hands_on_hips" },
        { at: 0.52, expression: "happy", mouth: "grin_teeth", arms: "present_both", bounce: true },
      ]) },
    ],
  },

  // S36 F(1514..1556) 63.08-64.83s: "Stop coping for a billion-dollar studio" (NEW billion_studio mode!)
  {
    id: "S36", start: F(1514), end: F(1556),
    set: "doomsday_theater", setOpts: { mode: "billion_studio" }, lighting: "theater_hype", portraitFov: 2.32,
    camera: {
      from: [0.24, 1.12, 4.35], to: [0.0, 1.30, 3.74],
      lookFrom: [0.0, 1.42, -0.22], lookTo: [0.0, 1.46, -0.22],
      fov: 38, ease: "easeOut",
    },
    actors: [
      { id: "studio_exec", pos: [0.0, Y_STAGE, -0.16], scale: 1.10, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_both", bounce: true },
        { at: 0.88, expression: "happy", mouth: "smug", arms: "hands_on_hips" },
      ]) },
    ],
  },

  // S37 F(1556..1596) 64.83-66.50s: "that thinks you're too stupid to notice." (High overhead pull-out!)
  {
    id: "S37", start: F(1556), end: F(1596),
    set: "doomsday_theater", setOpts: { mode: "audience_glaze" }, lighting: "theater_glaze", portraitFov: 2.48,
    camera: {
      from: [0.0, 2.15, 3.92], to: [0.0, 2.52, 4.82],
      lookFrom: [0.0, 1.12, -0.22], lookTo: [0.0, 1.08, -0.22],
      fov: 40,
    },
    actors: [
      { id: "marvel_glazer", pos: [-0.68, Y_FLOOR, -0.25], scale: 0.92, ...B([
        { at: 0.00, expression: "bored", mouth: "o_small", arms: "relaxed" },
        { at: 0.72, expression: "happy", mouth: "smile", arms: "wave_left", wave: true },
      ]) },
      { id: "glazer_b", pos: [0.68, Y_FLOOR, -0.25], scale: 0.92, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "relaxed" },
        { at: 0.72, expression: "happy_closed", mouth: "open_happy", arms: "present_both", bounce: true },
      ]) },
    ],
  },

  // S38 F(1596..1632) 66.50-68.00s: "Until they explain it on screen," [NEW explain_screen mode + DOF + blink:0!]
  {
    id: "S38", start: F(1596), end: F(1632),
    set: "doomsday_battle", setOpts: { mode: "explain_screen" }, lighting: "battle_fire", portraitFov: 2.16,
    dof: { enabled: true, focus: 2.68, aperture: 0.00022, maxblur: 0.0046 },
    camera: {
      from: [0.0, 1.46, 3.04], to: [0.0, 1.44, 2.68],
      lookFrom: [0.0, 1.44, -0.18], lookTo: [0.0, 1.44, -0.18],
      fov: 36,
    },
    actors: [
      { id: "tobey_classic", pos: [0.0, Y_FLOOR, -0.10], scale: 1.06, ...B([
        { at: 0.00, expression: "stern", mouth: "neutral", arms: "fists_clenched", shiver: 0.12 },
        { at: 0.72, expression: "angry", mouth: "gritted", arms: "point_right", shiver: 0.16 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S39 F(1632..1666) 68.00-69.42s: "Goonsday gets hit with a plot" [DEEP #5a — NEW plot_hole_crack anticipation!]
  {
    id: "S39", start: F(1632), end: F(1666),
    set: "doomsday_theater", setOpts: { mode: "plot_hole_crack" }, lighting: "theater_slam", portraitFov: 2.34,
    camera: {
      from: [0.22, 1.38, 4.48], to: [0.0, 1.24, 3.72],
      lookFrom: [0.0, 1.48, -0.28], lookTo: [0.0, 1.52, -0.28],
      fov: 38, ease: "easeOut",
      shake: { at: 0.44, dur: 0.36, amp: 0.18 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_STAGE, -0.15], scale: 1.08, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
        { at: 0.68, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.20 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.44, dur: 0.12, maxAlpha: 0.38, color: "#FF5E5E" },
    ],
  },

  // S40 F(1666..1700) 69.42-70.833333s: "hole." [DEEP #5b — FULL plot_hole_slam + seamless loop back to S01!]
  {
    id: "S40", start: F(1666), end: F(1700),
    set: "doomsday_theater", setOpts: { mode: "plot_hole_slam" }, lighting: "theater_slam", portraitFov: 2.34,
    camera: {
      from: [0.0, 1.22, 3.78], to: [0.0, 1.06, 4.52],
      lookFrom: [0.0, 1.52, -0.28], lookTo: [0.0, 1.54, -0.35],
      fov: 38, ease: "easeOut",
      shake: { at: 0.24, dur: 0.38, amp: 0.20 },
    },
    actors: [
      { id: "tobey_nanotech", pos: [0.0, Y_STAGE, -0.15], scale: 1.08, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.24 },
        { at: 0.68, expression: "smug", mouth: "smug", arms: "present_both", bounce: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.24, dur: 0.13, maxAlpha: 0.42, color: "#FFE88A" },
    ],
  },
];
