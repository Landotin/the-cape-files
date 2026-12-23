// Whisper-Locked 41-Shot Native 9:16 Master Manifest for `doomsday-background-scenes`
// Exact 24 fps frame boundaries: F(0) -> F(1505) (62.708333 s exact — Comic Flash 234 WPM, avg 1.53 s/shot).
// Every actor uses 12 fps multi-beat pantomime via actBeats() (>= 2 beats each) — ZERO static lambdas!
// Rules enforced:
//   - view: "back" on ALL OTS *_back actors (in both beats and extra)
//   - poseOverrides: { blink: 0 } on ALL focus / shock / rage / frozen / lifeless shots
//   - ZERO 3-in-a-row (in fact zero consecutive!) identical framings
//   - Explicit valid ARM_PRESETS / expression / mouth / hand / prop enums only, no horizontal mirroring
//   - Explicit raised leftArm/rightArm angles on caped rigs holding glowing energy orbs / mugs
//   - Lowercase callouts bound via targetActor + halo: true + bright #FFE066 over dark/slate backdrops
//   - Subtitles occupy y = 75.5% center-bottom — keep focal faces, tabletop props & badges comfortably higher!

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

// Clean single-line layout constants for set-integrator alignment against Bob .glb sets
const Y_FLOOR = 0.0;
const Y_ARENA_DAIS = 0.18;   // quantumania_arena dais top (r <= 2.38)
const Y_YGGDRASIL_DAIS = 0.24; // yggdrasil_corpse_tree dais top (r <= 2.48)
const Y_POD_DECK = 0.36;     // Clears stasis pod interior rim so frozen heroes stand flush
const Z_POD = -1.35;         // Stasis pod interior Z across x = -2.15, 0.0, +2.15
const Z_BRIDGE_UPPER = 0.0;  // Upper overcast balcony slab (y = 0); tea table at x=-0.95, z=-0.55
const Y_VAULT_SUB = -2.86;   // Flush with latveria_bridge_talk.glb lower stasis pod deck top (-2.86)!
const Z_TABLE_BACK = -1.50;  // Clears doom_coffee_props.glb (x in [-1.06,1.06], z in [-1.26,-0.30], top=0.645)

export const EP_SHOTS = [
  // ── ACT 1: HOOK & PREMISE (0.00–9.46s | F0..F227) ────────────────────────
  // S01 F(0..40) 0.00–1.67s | medium_two_shot | "Goonsday buried the movie in"
  {
    id: "S01", start: F(0), end: F(30),
    set: "doom_trophy_quarters", setOpts: { mode: "warm_fireplace", overlayCard: "none" }, lighting: "warm_fireplace", portraitFov: 2.38,
    camera: {
      from: [-0.28, 1.32, 4.32], to: [-0.08, 1.36, 3.86],
      lookFrom: [0.0, 1.34, -0.60], lookTo: [0.04, 1.38, -0.68],
      fov: 38, ease: "easeOut",
    },
    actors: [
      { id: "reed_richards", pos: [-1.02, Y_FLOOR, 0.28], scale: 1.00, ...B([
        { at: 0.00, expression: "curious", mouth: "o_small", arms: "present_right", talk: true, talkMouth: "open_happy" },
        { at: 0.78, expression: "happy", mouth: "smile", arms: "hands_on_hips", nod: true },
      ]) },
      { id: "doctor_doom", pos: [0.46, Y_FLOOR, Z_TABLE_BACK], scale: 1.10, ...B([
        { at: 0.00, expression: "cold", mouth: "smug", arms: "arms_crossed" },
        { at: 0.85, expression: "smug", mouth: "grin_teeth", arms: "chin_think", headTilt: -0.05 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, maxAlpha: 0.26, color: "#FFE88A" },
    ],
  },

  // S02 F(40..84) 1.67–3.50s | tight_closeup_dof | "the background." [RAGE rack-zoom onto shelf arrow!]
  {
    id: "S02", start: F(30), end: F(75),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "real_movie_here" }, lighting: "spotlight_table", portraitFov: 2.12,
    dof: { enabled: true, focus: 4.18, aperture: 0.00024, maxblur: 0.0054 },
    camera: {
      from: [0.34, 1.44, 3.28], to: [0.16, 1.48, 2.58],
      lookFrom: [0.14, 1.42, -1.25], lookTo: [0.18, 1.46, -1.35],
      fov: 35, ease: "easeOut",
      shake: { at: 0.45, dur: 0.36, amp: 0.15 },
    },
    actors: [
      { id: "reed_richards_back", pos: [-1.06, Y_FLOOR, 0.92], scale: 1.04, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.72, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
      ], { view: "back" }) },
      { id: "doctor_doom", pos: [0.22, Y_FLOOR, Z_TABLE_BACK], scale: 1.12, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.45, expression: "angry", mouth: "grin_teeth", arms: "point_right", shiver: 0.10 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.45, dur: 0.14, maxAlpha: 0.34, color: "#FFE066" },
    ],
  },

  // S03 F(84..134) 3.50–5.58s | low_angle_hero | "No bullshit. Every badass scene Marvel"
  {
    id: "S03", start: F(75), end: F(111),
    set: "quantumania_arena", setOpts: { mode: "neon_quantum_flash", overlayCard: "none" }, lighting: "neon_quantum_flash", portraitFov: 2.34,
    camera: {
      from: [0.0, 0.98, 4.26], to: [0.10, 1.18, 3.60],
      lookFrom: [0.0, 1.66, -0.35], lookTo: [0.02, 1.74, -0.35],
      fov: 38, ease: "easeOut",
      shake: { at: 0.16, dur: 0.26, amp: 0.11 },
    },
    actors: [
      { id: "kang", pos: [-0.72, Y_ARENA_DAIS, -0.22], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.12 },
        { at: 0.88, expression: "smug", mouth: "grin_teeth", arms: "hands_on_hips" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "loki", pos: [0.72, Y_ARENA_DAIS, -0.62], scale: 0.98, ...B([
        { at: 0.00, expression: "stern", mouth: "frown", rightArm: { shoulder: -1.96, elbow: -0.16, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
        { at: 0.95, expression: "smug", mouth: "smug", leftArm: { shoulder: 1.88, elbow: 0.18, hand: "open" }, rightArm: { shoulder: -1.96, elbow: -0.16, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, maxAlpha: 0.28, color: "#C870FF" },
    ],
  },

  // S04 F(134..185) 5.58–7.71s | wide_establishing | "hyped for five fucking years happened"
  {
    id: "S04", start: F(111), end: F(156),
    set: "quantumania_arena", setOpts: { mode: "neon_quantum_flash", overlayCard: "hype_shrink" }, lighting: "neon_quantum_flash", portraitFov: 2.48,
    camera: {
      from: [-0.26, 1.60, 4.46], to: [0.22, 1.92, 5.20],
      lookFrom: [0.0, 1.74, -0.4], lookTo: [0.0, 1.84, -0.5],
      fov: 40,
    },
    actors: [
      { id: "kang", pos: [-0.90, Y_ARENA_DAIS, -0.34], scale: 0.98, ...B([
        { at: 0.00, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true },
        { at: 0.92, expression: "worried", mouth: "wavy_nervous", arms: "fists_clenched", shiver: 0.16 },
      ]) },
      { id: "tom_spidey", pos: [0.0, Y_ARENA_DAIS, 0.22], scale: 0.96, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "hands_on_hips", bounce: true },
        { at: 0.88, expression: "shock", mouth: "shock_o", arms: "relaxed" },
      ]) },
      { id: "loki", pos: [0.90, Y_ARENA_DAIS, -0.44], scale: 0.98, ...B([
        { at: 0.00, expression: "smug", mouth: "smile", rightArm: { shoulder: -1.90, elbow: -0.18, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
        { at: 0.95, expression: "scared", mouth: "o_small", arms: "plead_forward" },
      ]) },
    ],
  },

  // S05 F(185..227) 7.71–9.46s | insert_prop | "completely off-screen." [OFF-SCREENED! stamp slam]
  {
    id: "S05", start: F(156), end: F(198),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "offscreened" }, lighting: "spotlight_table", portraitFov: 2.18,
    camera: {
      from: [0.0, 1.48, 3.38], to: [0.0, 1.44, 2.86],
      lookFrom: [0.0, 1.38, -0.78], lookTo: [0.0, 1.40, -0.82],
      fov: 36, ease: "easeOut",
      shake: { at: 0.56, dur: 0.42, amp: 0.17 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.02, Y_FLOOR, -1.52], scale: 1.12, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.56, expression: "angry", mouth: "grin_teeth", arms: "present_both", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.56, dur: 0.15, maxAlpha: 0.36, color: "#FF3B3B" },
    ],
  },

  // ── ACT 2: KANG — ARMY TO COFFEE TABLE (9.46–25.00s | F227..F600) ────────
  // S06 F(227..273) 9.46–11.38s | low_angle_hero | "First of all, remember Kang? They set up a"
  {
    id: "S06", start: F(198), end: F(235),
    set: "quantumania_arena", setOpts: { mode: "neon_quantum_flash", overlayCard: "none" }, lighting: "neon_quantum_flash", portraitFov: 2.24,
    camera: {
      from: [-0.22, 1.16, 3.72], to: [0.04, 1.36, 3.16],
      lookFrom: [0.0, 1.62, -0.18], lookTo: [0.0, 1.68, -0.18],
      fov: 36, ease: "easeOut",
    },
    actors: [
      { id: "kang", pos: [0.0, Y_ARENA_DAIS, -0.18], scale: 1.10, ...B([
        { at: 0.00, expression: "stern", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.72, expression: "angry", mouth: "shout", leftArm: { shoulder: 1.92, elbow: 0.20, hand: "fist" }, rightArm: { shoulder: -2.04, elbow: -0.18, hand: "cup_palm" }, prop: "purple_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "kang", triggerTime: 0.55, targetActor: "kang", headRatio: 0.78, side: "right", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S07 F(273..319) 11.38–13.29s | wide_establishing | "whole goddamn army of Kangs to be" [4-Kang V-formation!]
  {
    id: "S07", start: F(235), end: F(273),
    set: "quantumania_arena", setOpts: { mode: "neon_quantum_flash", overlayCard: "none" }, lighting: "neon_quantum_flash", portraitFov: 2.54,
    camera: {
      from: [0.22, 1.56, 4.78], to: [-0.18, 1.72, 5.28],
      lookFrom: [0.0, 1.66, -0.30], lookTo: [0.0, 1.72, -0.35],
      fov: 41,
    },
    actors: [
      { id: "kang", instanceId: "kang_2", pos: [-1.10, Y_ARENA_DAIS, -0.18], scale: 0.96, ...B([
        { at: 0.00, expression: "stern", mouth: "gritted", arms: "fists_clenched" },
        { at: 0.78, expression: "angry", mouth: "shout", arms: "arms_crossed" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "kang", pos: [-0.36, Y_ARENA_DAIS, 0.22], scale: 1.02, ...B([
        { at: 0.00, expression: "angry", mouth: "grin_teeth", arms: "fists_clenched", bounce: true },
        { at: 0.85, expression: "smug", mouth: "shout", arms: "hands_on_hips" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "kang", instanceId: "kang_3", pos: [0.38, Y_ARENA_DAIS, -0.60], scale: 0.92, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.92, expression: "smug", mouth: "grin_teeth", arms: "fists_clenched" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "rama_tut", pos: [1.10, Y_ARENA_DAIS, -0.10], scale: 0.98, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "hands_on_hips" },
        { at: 0.82, expression: "happy", mouth: "grin_teeth", arms: "present_right", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "rama-tut", triggerTime: 0.35, targetActor: "rama_tut", headRatio: 0.84, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S08 F(319..355) 13.29–14.79s | high_angle_dread | "the next Thanos. And how"
  {
    id: "S08", start: F(273), end: F(295),
    set: "quantumania_arena", setOpts: { mode: "neon_quantum_flash", overlayCard: "next_thanos" }, lighting: "neon_quantum_flash", portraitFov: 2.34,
    camera: {
      from: [0.0, 2.12, 4.48], to: [0.0, 1.88, 3.84],
      lookFrom: [0.0, 1.74, -0.25], lookTo: [0.0, 1.76, -0.25],
      fov: 39,
    },
    actors: [
      { id: "kang", pos: [-0.48, Y_ARENA_DAIS, -0.18], scale: 1.02, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "hands_on_hips" },
        { at: 0.65, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.14 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "rama_tut", pos: [0.48, Y_ARENA_DAIS, -0.26], scale: 1.00, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "present_left" },
        { at: 0.72, expression: "curious", mouth: "o_small", arms: "chin_think" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.28, dur: 0.12, maxAlpha: 0.28, color: "#FFE066" },
    ],
  },

  // S09 F(355..390) 14.79–16.25s | over_the_shoulder | "does Goonsday end that shit? With" [OTS past Reed!]
  {
    id: "S09", start: F(295), end: F(328),
    set: "doom_trophy_quarters", setOpts: { mode: "warm_fireplace", overlayCard: "none" }, lighting: "warm_fireplace", portraitFov: 2.26,
    dof: { enabled: true, focus: 4.82, aperture: 0.00020, maxblur: 0.0046 },
    camera: {
      from: [-0.66, 1.42, 3.78], to: [-0.44, 1.40, 3.30],
      lookFrom: [0.10, 1.34, -0.92], lookTo: [0.14, 1.36, -0.98],
      fov: 37,
    },
    actors: [
      { id: "reed_richards_back", pos: [-0.68, Y_FLOOR, 0.88], scale: 1.04, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.68, expression: "neutral", mouth: "neutral", arms: "hands_on_hips", view: "back" },
      ], { view: "back" }) },
      { id: "doctor_doom", pos: [0.22, Y_FLOOR, Z_TABLE_BACK], scale: 1.12, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.62, expression: "cold", mouth: "grin_teeth", arms: "present_right", headTilt: -0.05 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "doctor goon", triggerTime: 0.16, targetActor: "doctor_doom", headRatio: 0.78, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S10 F(390..439) 16.25–18.29s | insert_prop | "Kang's cracked helmet and busted gold stick" [tight tabletop!]
  {
    id: "S10", start: F(328), end: F(375),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "none" }, lighting: "spotlight_table", portraitFov: 2.02,
    dof: { enabled: true, focus: 2.48, aperture: 0.00026, maxblur: 0.0058 },
    camera: {
      from: [-0.42, 1.24, 1.92], to: [0.08, 1.06, 1.48],
      lookFrom: [-0.14, 0.68, -0.78], lookTo: [0.0, 0.70, -0.78],
      fov: 34, ease: "easeOut",
    },
    actors: [
      { id: "doctor_doom", pos: [0.56, Y_FLOOR, -1.54], scale: 1.06, ...B([
        { at: 0.00, expression: "bored", mouth: "neutral", arms: "arms_crossed", gazeY: 0.35 },
        { at: 0.90, expression: "smug", mouth: "smug", arms: "chin_think", gazeY: 0.30 },
      ]) },
    ],
  },

  // S11 F(439..481) 18.29–20.04s | high_angle_macro | "sitting on Dr. Goon's fucking" [TRUE macro tabletop crash-zoom!]
  {
    id: "S11", start: F(375), end: F(412),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "none" }, lighting: "spotlight_table", portraitFov: 2.00,
    dof: { enabled: true, focus: 2.04, aperture: 0.00024, maxblur: 0.0052 },
    camera: {
      from: [-0.48, 1.38, 1.24], to: [-0.18, 1.26, 0.96],
      lookFrom: [-0.18, 0.72, -0.78], lookTo: [-0.14, 0.72, -0.78],
      fov: 34, ease: "easeOut",
    },
    actors: [
      { id: "doctor_doom", pos: [0.36, Y_FLOOR, Z_TABLE_BACK], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.85, expression: "happy", mouth: "grin_teeth", arms: "chin_think", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S12 F(481..520) 20.04–21.67s | angled_low_tabletop | "coffee table." [RAGE crash-zoom!]
  {
    id: "S12", start: F(412), end: F(441),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "none" }, lighting: "spotlight_table", portraitFov: 2.12,
    camera: {
      from: [0.58, 0.94, 2.52], to: [0.24, 1.04, 1.98],
      lookFrom: [-0.08, 0.82, -0.82], lookTo: [-0.06, 0.84, -0.86],
      fov: 35, ease: "easeOut",
      shake: { at: 0.18, dur: 0.44, amp: 0.18 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.16, Y_FLOOR, Z_TABLE_BACK], scale: 1.12, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.14 },
        { at: 0.56, expression: "smug", mouth: "grin_teeth", arms: "hands_on_hips", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.14, maxAlpha: 0.36, color: "#FFE066" },
    ],
  },

  // S13 F(520..560) 21.67–23.33s | three_quarter_wide | "Five years of hype got turned into a" [ASIDE thrift tag!]
  {
    id: "S13", start: F(441), end: F(479),
    set: "doom_trophy_quarters", setOpts: { mode: "warm_fireplace", overlayCard: "thrift_tag" }, lighting: "warm_fireplace", portraitFov: 2.34,
    camera: {
      from: [1.06, 1.48, 3.35], to: [0.64, 1.54, 3.98],
      lookFrom: [0.0, 1.26, -0.85], lookTo: [0.0, 1.32, -0.88],
      fov: 39,
    },
    actors: [
      { id: "doctor_doom", pos: [-0.62, Y_FLOOR, Z_TABLE_BACK], scale: 1.08, ...B([
        { at: 0.00, expression: "bored", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.80, expression: "smug", mouth: "smug", arms: "hands_on_hips" },
      ]) },
      { id: "reed_richards", pos: [0.64, Y_FLOOR, -1.52], scale: 1.06, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "hands_on_hips" },
        { at: 0.82, expression: "curious", mouth: "o_small", arms: "chin_think", nod: true },
      ]) },
    ],
  },

  // S14 F(560..600) 23.33–25.00s | low_angle_side_cu | "fucking shelf prop. And"
  {
    id: "S14", start: F(479), end: F(532),
    set: "doom_trophy_quarters", setOpts: { mode: "spotlight_table", overlayCard: "thrift_tag" }, lighting: "spotlight_table", portraitFov: 2.12,
    dof: { enabled: true, focus: 2.86, aperture: 0.00022, maxblur: 0.0050 },
    camera: {
      from: [-0.74, 1.04, 2.24], to: [-0.36, 1.14, 1.88],
      lookFrom: [-0.06, 0.90, -0.78], lookTo: [-0.04, 0.92, -0.78],
      fov: 36, ease: "easeOut",
    },
    actors: [
      { id: "doctor_doom", pos: [0.38, Y_FLOOR, -1.54], scale: 1.06, ...B([
        { at: 0.00, expression: "bored", mouth: "frown", arms: "arms_crossed" },
        { at: 0.78, expression: "smug", mouth: "smug", arms: "relaxed" },
      ]) },
    ],
  },

  // ── ACT 3: LOKI & YGGDRASIL (25.00–41.92s | F600..F1006) ─────────────────
  // S15 F(600..648) 25.00–27.00s | wide_establishing | "it gets way worse. Loki spent two" [emerald crane rise]
  {
    id: "S15", start: F(532), end: F(566),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "emerald_void_cool", overlayCard: "none", showWorldHeart: true, lokiHolding: true }, lighting: "emerald_void_cool", portraitFov: 2.40,
    camera: {
      from: [0.0, 0.96, 4.98], to: [0.0, 1.62, 4.28],
      lookFrom: [0.0, 1.80, -0.3], lookTo: [0.0, 1.92, -0.3],
      fov: 40, ease: "easeOut",
    },
    actors: [
      { id: "loki", pos: [0.0, Y_YGGDRASIL_DAIS, -0.30], scale: 1.06, ...B([
        { at: 0.00, expression: "worried", mouth: "frown", leftArm: { shoulder: 1.94, elbow: 0.20, hand: "open" }, rightArm: { shoulder: -1.94, elbow: -0.20, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
        { at: 0.92, expression: "stern", mouth: "gritted", leftArm: { shoulder: 2.12, elbow: 0.14, hand: "open" }, rightArm: { shoulder: -2.12, elbow: -0.14, hand: "cup_palm" }, prop: "green_spark", propHand: "right", shiver: 0.10 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.14, maxAlpha: 0.30, color: "#4EFFA0" },
    ],
  },

  // S16 F(648..698) 27.00–29.08s | low_angle_hero | "whole seasons stuck holding the entire multiverse"
  {
    id: "S16", start: F(566), end: F(605),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "emerald_void_cool", overlayCard: "none", showWorldHeart: true, lokiHolding: true }, lighting: "emerald_void_cool", portraitFov: 2.22,
    camera: {
      from: [-0.28, 1.26, 3.34], to: [0.08, 1.48, 2.86],
      lookFrom: [0.0, 1.72, -0.22], lookTo: [0.0, 1.78, -0.22],
      fov: 36, ease: "easeOut",
    },
    actors: [
      { id: "loki", pos: [0.0, Y_YGGDRASIL_DAIS, -0.22], scale: 1.10, ...B([
        { at: 0.00, expression: "stern", mouth: "gritted", leftArm: { shoulder: 2.18, elbow: 0.18, hand: "cup_palm" }, rightArm: { shoulder: -2.18, elbow: -0.18, hand: "cup_palm" }, prop: "green_spark", propHand: "right", shiver: 0.14 },
        { at: 0.96, expression: "worried", mouth: "wavy_nervous", leftArm: { shoulder: 2.02, elbow: 0.24, hand: "open" }, rightArm: { shoulder: -2.02, elbow: -0.24, hand: "cup_palm" }, prop: "green_spark", propHand: "right", shiver: 0.18 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "loki", triggerTime: 0.16, targetActor: "loki", headRatio: 0.78, side: "right", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S17 F(698..748) 29.08–31.17s | over_the_shoulder | "together. So Dr. Goon walks up," [OTS past Doom!]
  {
    id: "S17", start: F(605), end: F(646),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "emerald_void_cool", overlayCard: "none", showWorldHeart: true }, lighting: "emerald_void_cool", portraitFov: 2.28,
    dof: { enabled: true, focus: 3.35, aperture: 0.00020, maxblur: 0.0046 },
    camera: {
      from: [-0.62, 1.38, 3.92], to: [-0.36, 1.40, 3.38],
      lookFrom: [0.16, 1.66, -0.4], lookTo: [0.2, 1.68, -0.44],
      fov: 37,
    },
    actors: [
      { id: "doctor_doom_back", pos: [-0.78, Y_YGGDRASIL_DAIS, 0.90], scale: 0.98, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.92, expression: "neutral", mouth: "neutral", arms: "fists_clenched", view: "back" },
      ], { view: "back" }) },
      { id: "loki", pos: [0.22, Y_YGGDRASIL_DAIS, -0.45], scale: 1.04, ...B([
        { at: 0.00, expression: "curious", mouth: "o_small", rightArm: { shoulder: -1.94, elbow: -0.18, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
        { at: 0.96, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S18 F(748..793) 31.17–33.04s | diagonal_rip_action | "off-screen, rips the magic power" [CENSOR BAR + World Heart rip!]
  {
    id: "S18", start: F(646), end: F(685),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "censor_bar", showWorldHeart: "rip" }, lighting: "drained_grey", portraitFov: 2.38,
    camera: {
      from: [1.06, 1.52, 3.94], to: [0.58, 1.46, 3.44],
      lookFrom: [0.02, 1.66, -0.18], lookTo: [0.02, 1.70, -0.18],
      fov: 38,
      shake: { at: 0.30, dur: 0.34, amp: 0.14 },
    },
    actors: [
      { id: "doctor_doom", pos: [-0.62, Y_YGGDRASIL_DAIS, -0.14], scale: 1.06, ...B([
        { at: 0.00, expression: "cold", mouth: "smug", rightArm: { shoulder: -1.58, elbow: -0.12, hand: "grip" } },
        { at: 0.85, expression: "angry", mouth: "grin_teeth", rightArm: { shoulder: -1.48, elbow: -0.10, hand: "grip" }, shiver: 0.12 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "loki", pos: [0.64, Y_YGGDRASIL_DAIS, -0.22], scale: 1.04, rotZ: -0.10, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.24 },
        { at: 0.85, expression: "scared", mouth: "shout", arms: "face_cover", shiver: 0.30 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.30, dur: 0.12, maxAlpha: 0.30, color: "#FFFFFF" },
    ],
  },

  // S19 F(793..839) 33.04–34.96s | low_angle_hero_cu | "out of his chest and Thor just" [Doom holds World Heart!]
  {
    id: "S19", start: F(685), end: F(715),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "none", showWorldHeart: "held" }, lighting: "drained_grey", portraitFov: 2.16,
    dof: { enabled: true, focus: 2.75, aperture: 0.00024, maxblur: 0.0056 },
    camera: {
      from: [-0.28, 1.24, 2.92], to: [-0.14, 1.38, 2.48],
      lookFrom: [0.10, 1.62, -0.18], lookTo: [0.12, 1.66, -0.18],
      fov: 35, ease: "easeOut",
      shake: { at: 0.14, dur: 0.38, amp: 0.16 },
    },
    actors: [
      { id: "doctor_doom", pos: [-0.24, Y_YGGDRASIL_DAIS, -0.14], scale: 1.08, ...B([
        { at: 0.00, expression: "angry", mouth: "grin_teeth", rightArm: { shoulder: -2.36, elbow: -0.12, hand: "cup_palm" }, shiver: 0.12 },
        { at: 0.88, expression: "smug", mouth: "shout", rightArm: { shoulder: -2.44, elbow: -0.10, hand: "cup_palm" }, nod: true },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "loki_wood", pos: [0.78, Y_YGGDRASIL_DAIS - 0.12, -0.40], scale: 0.96, rotZ: 0.24, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed", headTilt: 0.20 },
        { at: 0.88, expression: "sleep", mouth: "frown", arms: "relaxed", headTilt: 0.24 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.14, dur: 0.14, maxAlpha: 0.34, color: "#3BFF96" },
    ],
  },

  // S20 F(839..882) 34.96–36.75s | over_the_shoulder | "finds his dead wooden ass." [OTS past Thor -> loki_wood!]
  {
    id: "S20", start: F(715), end: F(744),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "none", showWorldHeart: false }, lighting: "drained_grey", portraitFov: 2.24,
    dof: { enabled: true, focus: 3.16, aperture: 0.00022, maxblur: 0.0050 },
    camera: {
      from: [-0.62, 1.38, 3.88], to: [-0.32, 1.44, 3.16],
      lookFrom: [0.16, 1.56, -0.35], lookTo: [0.18, 1.58, -0.35],
      fov: 37,
    },
    actors: [
      { id: "thor_back", pos: [-0.74, Y_YGGDRASIL_DAIS, 0.88], scale: 1.04, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.78, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
      ], { view: "back" }) },
      { id: "loki_wood", pos: [0.22, Y_YGGDRASIL_DAIS - 0.10, -0.35], scale: 1.02, rotZ: 0.22, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed", headTilt: 0.18 },
        { at: 0.82, expression: "sleep", mouth: "frown", arms: "relaxed", headTilt: 0.24 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "wooden loki", triggerTime: 0.24, targetActor: "loki_wood", headRatio: 0.80, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S21 F(882..932) 36.75–38.83s | medium_two_shot | "No fucking fight, no hug with his brother."
  {
    id: "S21", start: F(744), end: F(788),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "checklist", showWorldHeart: false }, lighting: "drained_grey", portraitFov: 2.30,
    camera: {
      from: [0.16, 1.36, 3.92], to: [-0.14, 1.40, 3.48],
      lookFrom: [0.0, 1.66, -0.22], lookTo: [0.0, 1.70, -0.22],
      fov: 38,
    },
    actors: [
      { id: "thor", pos: [-0.52, Y_YGGDRASIL_DAIS, -0.10], scale: 1.04, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", arms: "fists_clenched", shiver: 0.12 },
        { at: 0.94, expression: "angry", mouth: "frown", arms: "fists_clenched", headTilt: -0.06 },
      ], { poseOverrides: { blink: 0 }, cue: "battered" }) },
      { id: "loki_wood", pos: [0.56, Y_YGGDRASIL_DAIS - 0.10, -0.32], scale: 1.00, rotZ: 0.22, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed", headTilt: 0.18 },
        { at: 0.96, expression: "sleep", mouth: "frown", arms: "relaxed", headTilt: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S22 F(932..972) 38.83–40.50s | tight_closeup_dof | "Loki got killed off-screen like a"
  {
    id: "S22", start: F(788), end: F(817),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "none", showWorldHeart: false }, lighting: "drained_grey", portraitFov: 2.02,
    dof: { enabled: true, focus: 2.48, aperture: 0.00026, maxblur: 0.0060 },
    camera: {
      from: [0.06, 1.68, 2.75], to: [0.0, 1.66, 2.36],
      lookFrom: [0.0, 1.62, -0.18], lookTo: [0.0, 1.64, -0.18],
      fov: 34, ease: "easeOut",
    },
    actors: [
      { id: "loki_wood", pos: [0.0, Y_YGGDRASIL_DAIS, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed", headTilt: 0.12 },
        { at: 0.75, expression: "sleep", mouth: "frown", arms: "relaxed", headTilt: 0.18 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S23 F(972..1006) 40.50–41.92s | high_angle_dread | "goddamn extra." [crane rise w/ EXTRA tag]
  {
    id: "S23", start: F(817), end: F(846),
    set: "yggdrasil_corpse_tree", setOpts: { mode: "drained_grey", overlayCard: "extra_tag", showWorldHeart: false }, lighting: "drained_grey", portraitFov: 2.40,
    camera: {
      from: [0.0, 1.56, 3.65], to: [0.0, 2.28, 4.95],
      lookFrom: [0.0, 1.64, -0.25], lookTo: [0.0, 1.72, -0.35],
      fov: 40,
    },
    actors: [
      { id: "loki_wood", pos: [0.08, Y_YGGDRASIL_DAIS, -0.35], scale: 0.94, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed", headTilt: 0.14 },
        { at: 0.65, expression: "sleep", mouth: "frown", arms: "relaxed", headTilt: 0.18 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "thor", pos: [-0.72, Y_YGGDRASIL_DAIS, 0.20], scale: 1.00, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", arms: "relaxed", gazeY: 0.35 },
        { at: 0.65, expression: "shock", mouth: "shock_o", arms: "face_cover" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // ── ACT 4: DOOM'S STASIS VAULT & REED UPSTAIRS (41.92–53.58s | F1006..F1286) ─
  // S24 F(1006..1053) 41.92–43.88s | wide_establishing | "Then you look in Doom's basement and half the"
  {
    id: "S24", start: F(846), end: F(890),
    set: "doomstadt_stasis_vault", setOpts: { mode: "vault_ice_blue", overlayCard: "none", podHeroes: true }, lighting: "vault_ice_blue", portraitFov: 2.42,
    camera: {
      from: [0.0, 2.38, 5.25], to: [0.0, 1.54, 4.55],
      lookFrom: [0.0, 1.50, Z_POD], lookTo: [0.0, 1.48, Z_POD],
      fov: 41, ease: "easeOut",
    },
    actors: [
      { id: "tom_spidey", pos: [-2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.85, expression: "vitrine", mouth: "o_small", arms: "panic_up", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.0, Y_POD_DECK, Z_POD], scale: 1.00, ...B([
        { at: 0.00, expression: "vitrine", mouth: "gritted", arms: "panic_up" },
        { at: 0.90, expression: "vitrine", mouth: "shout", leftArm: { shoulder: 1.92, elbow: 0.20, hand: "fist" }, rightArm: { shoulder: -1.92, elbow: -0.20, hand: "fist" }, shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.95, expression: "vitrine", mouth: "frown", arms: "arms_crossed", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.14, maxAlpha: 0.30, color: "#4AE6FF" },
    ],
  },

  // S25 F(1053..1107) 43.88–46.13s | medium_two_shot | "fucking Avengers are already frozen like cheap toys."
  {
    id: "S25", start: F(890), end: F(942),
    set: "doomstadt_stasis_vault", setOpts: { mode: "vault_ice_blue", overlayCard: "cheap_toy", podHeroes: true }, lighting: "vault_ice_blue", portraitFov: 2.48,
    camera: {
      from: [-0.72, 1.62, 4.78], to: [0.64, 1.58, 4.58],
      lookFrom: [-0.10, 1.58, Z_POD], lookTo: [0.10, 1.58, Z_POD],
      fov: 41,
    },
    actors: [
      { id: "tom_spidey", pos: [-2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.92, expression: "vitrine", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.0, Y_POD_DECK, Z_POD], scale: 1.00, ...B([
        { at: 0.00, expression: "vitrine", mouth: "gritted", leftArm: { shoulder: 1.94, elbow: 0.18, hand: "fist" }, rightArm: { shoulder: -1.94, elbow: -0.18, hand: "fist" } },
        { at: 0.96, expression: "vitrine", mouth: "frown", arms: "panic_up", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.98, expression: "vitrine", mouth: "frown", arms: "arms_crossed", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S26 F(1107..1142) 46.13–47.58s | tight_closeup_dof | "Tom's Spider-Man," [Triptych 1/3]
  {
    id: "S26", start: F(942), end: F(964),
    set: "doomstadt_stasis_vault", setOpts: { mode: "vault_ice_blue", overlayCard: "none", podHeroes: true }, lighting: "vault_ice_blue", portraitFov: 2.06,
    dof: { enabled: true, focus: 2.38, aperture: 0.00024, maxblur: 0.0056 },
    camera: {
      from: [-2.15, 1.58, 1.25], to: [-2.15, 1.54, 0.85],
      lookFrom: [-2.15, 1.48, Z_POD], lookTo: [-2.15, 1.50, Z_POD],
      fov: 35, ease: "easeOut",
    },
    actors: [
      { id: "tom_spidey", pos: [-2.15, Y_POD_DECK, Z_POD], scale: 0.96, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.65, expression: "vitrine", mouth: "o_small", arms: "plead_forward", shiver: 0.05 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.0, Y_POD_DECK, Z_POD], scale: 1.00, ...B([
        { at: 0.00, expression: "vitrine", mouth: "gritted", arms: "panic_up" },
        { at: 0.70, expression: "vitrine", mouth: "gritted", arms: "panic_up", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.70, expression: "vitrine", mouth: "neutral", arms: "arms_crossed", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "spider-man", triggerTime: 0.44, targetActor: "tom_spidey", headRatio: 1.06, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S27 F(1142..1181) 47.58–49.21s | medium_two_shot | "Hulk, Dr. Strange, Captain" [Triptych 2/3]
  {
    id: "S27", start: F(964), end: F(993),
    set: "doomstadt_stasis_vault", setOpts: { mode: "vault_ice_blue", overlayCard: "none", podHeroes: true }, lighting: "vault_ice_blue", portraitFov: 2.26,
    camera: {
      from: [-0.25, 1.60, 3.30], to: [1.55, 1.60, 2.96],
      lookFrom: [0.35, 1.48, Z_POD], lookTo: [1.65, 1.48, Z_POD],
      fov: 38,
    },
    actors: [
      { id: "tom_spidey", pos: [-2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.70, expression: "vitrine", mouth: "shock_o", arms: "panic_up", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.0, Y_POD_DECK, Z_POD], scale: 1.00, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shout", leftArm: { shoulder: 1.94, elbow: 0.18, hand: "fist" }, rightArm: { shoulder: -1.94, elbow: -0.18, hand: "fist" } },
        { at: 0.72, expression: "vitrine", mouth: "gritted", arms: "panic_up", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "frown", arms: "arms_crossed" },
        { at: 0.72, expression: "vitrine", mouth: "neutral", arms: "arms_crossed", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "doctor strange", triggerTime: 0.46, targetActor: "doctor_strange", headRatio: 1.08, side: "left", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S28 F(1181..1214) 49.21–50.58s | low_angle_hero | "Marvel, Wong all" [Triptych 3/3]
  {
    id: "S28", start: F(993), end: F(1017),
    set: "doomstadt_stasis_vault", setOpts: { mode: "vault_ice_blue", overlayCard: "none", podHeroes: true }, lighting: "vault_ice_blue", portraitFov: 2.26,
    camera: {
      from: [-1.18, 1.24, 3.20], to: [-0.90, 1.42, 2.75],
      lookFrom: [-1.05, 1.44, Z_POD], lookTo: [-0.95, 1.48, Z_POD],
      fov: 38, ease: "easeOut",
    },
    actors: [
      { id: "captain_marvel", pos: [-2.15, Y_POD_DECK, Z_POD], scale: 0.96, ...B([
        { at: 0.00, expression: "vitrine", mouth: "gritted", arms: "fists_clenched" },
        { at: 0.65, expression: "vitrine", mouth: "frown", arms: "fists_clenched", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "wong", pos: [0.0, Y_POD_DECK, Z_POD], scale: 0.96, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.65, expression: "vitrine", mouth: "wavy_nervous", arms: "plead_forward", shiver: 0.04 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [2.15, Y_POD_DECK, Z_POD], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.65, expression: "vitrine", mouth: "neutral", arms: "arms_crossed", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "wong", triggerTime: 0.56, targetActor: "wong", headRatio: 1.24, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S29 F(1214..1250) 50.58–52.08s | wide_establishing | "jumped off-screen while Reed" [VERTICAL CUTAWAY]
  {
    id: "S29", start: F(1017), end: F(1057),
    set: "latveria_bridge_talk", setOpts: { mode: "overcast_slate" }, lighting: "overcast_slate", portraitFov: 2.54,
    camera: {
      from: [0.0, -0.18, 6.95], to: [0.0, -0.02, 6.40],
      lookFrom: [0.0, -0.42, -0.55], lookTo: [0.0, -0.34, -0.55],
      fov: 43, ease: "easeOut",
    },
    actors: [
      { id: "reed_richards", pos: [-0.46, Y_FLOOR, Z_BRIDGE_UPPER], scale: 1.00, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", rightArm: { shoulder: -1.72, elbow: 0.28, hand: "grip" }, prop: "mug", propHand: "right", nod: true },
        { at: 0.72, expression: "smug", mouth: "open_happy", arms: "wave_left", wave: true },
      ]) },
      { id: "doctor_doom", pos: [0.56, Y_FLOOR, Z_BRIDGE_UPPER - 0.12], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.72, expression: "cold", mouth: "grin_teeth", arms: "chin_think" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "tom_spidey", pos: [-3.10, Y_VAULT_SUB, -1.25], scale: 0.88, ...B([
        { at: 0.00, expression: "vitrine", mouth: "shock_o", arms: "panic_up" },
        { at: 0.70, expression: "vitrine", mouth: "shock_o", arms: "panic_up", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.0, Y_VAULT_SUB, -1.25], scale: 0.94, ...B([
        { at: 0.00, expression: "vitrine", mouth: "gritted", arms: "panic_up" },
        { at: 0.70, expression: "vitrine", mouth: "gritted", arms: "panic_up", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_strange", pos: [3.10, Y_VAULT_SUB, -1.25], scale: 0.88, ...B([
        { at: 0.00, expression: "vitrine", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.70, expression: "vitrine", mouth: "neutral", arms: "arms_crossed", shiver: 0.03 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S30 F(1250..1286) 52.08–53.58s | medium_two_shot | "stood upstairs talking shit."
  {
    id: "S30", start: F(1057), end: F(1087),
    set: "latveria_bridge_talk", setOpts: { mode: "overcast_slate" }, lighting: "overcast_slate", portraitFov: 2.30,
    camera: {
      from: [-0.36, 1.18, 3.65], to: [0.16, 1.30, 3.16],
      lookFrom: [0.04, 1.38, -0.10], lookTo: [0.06, 1.44, -0.12],
      fov: 38,
    },
    actors: [
      { id: "reed_richards", pos: [-0.68, Y_FLOOR, Z_BRIDGE_UPPER], scale: 1.02, ...B([
        { at: 0.00, expression: "smug", mouth: "open_happy", arms: "hands_on_hips", talk: true, talkMouth: "grin_teeth" },
        { at: 0.72, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, bounce: true },
      ]) },
      { id: "doctor_doom", pos: [0.60, Y_FLOOR, Z_BRIDGE_UPPER - 0.14], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 0.72, expression: "cold", mouth: "grin_teeth", arms: "hands_on_hips" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "reed fraudchards", triggerTime: 0.14, targetActor: "reed_richards", headRatio: 0.80, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // ── ACT 5: TONY STANKS & COMMENTS (53.58–64.04s | F1286..F1537) ──────────
  // S31 F(1286..1334) 53.58–55.58s | over_the_shoulder | "Even Dr. Goon tells dying Thor he already killed"
  {
    id: "S31", start: F(1087), end: F(1131),
    set: "doomstadt_tower_summit", setOpts: { mode: "incursion_crimson_gold", overlayCard: "none" }, lighting: "incursion_crimson_gold", portraitFov: 2.26,
    dof: { enabled: true, focus: 3.12, aperture: 0.00020, maxblur: 0.0046 },
    camera: {
      from: [-0.58, 1.18, 3.86], to: [-0.32, 1.24, 3.28],
      lookFrom: [0.14, 1.44, -0.35], lookTo: [0.18, 1.48, -0.35],
      fov: 37,
      shake: { at: 0.36, dur: 0.30, amp: 0.12 },
    },
    actors: [
      { id: "thor_back", pos: [-0.66, -0.34, 0.88], scale: 0.98, rotZ: -0.16, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.90, expression: "neutral", mouth: "neutral", arms: "plead_forward", view: "back", shiver: 0.18 },
      ], { view: "back", cue: "dying" }) },
      { id: "doctor_doom", pos: [0.24, Y_FLOOR, -0.35], scale: 1.12, ...B([
        { at: 0.00, expression: "cold", mouth: "smug", rightArm: { shoulder: -2.02, elbow: -0.16, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
        { at: 0.92, expression: "angry", mouth: "grin_teeth", leftArm: { shoulder: 1.92, elbow: 0.18, hand: "fist" }, rightArm: { shoulder: -2.14, elbow: -0.16, hand: "cup_palm" }, prop: "green_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, maxAlpha: 0.28, color: "#FF5442" },
    ],
  },

  // S32 F(1334..1381) 55.58–57.54s | low_angle_hero | "thousands of Tony Stanks and shows"
  {
    id: "S32", start: F(1131), end: F(1164),
    set: "doomstadt_tower_summit", setOpts: { mode: "incursion_crimson_gold", overlayCard: "tony_counter", cardScale: 1.22 }, lighting: "incursion_crimson_gold", portraitFov: 2.26,
    camera: {
      from: [0.16, 1.06, 3.65], to: [-0.08, 1.20, 3.18],
      lookFrom: [0.0, 1.54, -0.28], lookTo: [0.0, 1.60, -0.28],
      fov: 37, ease: "easeOut",
      shake: { at: 0.20, dur: 0.36, amp: 0.15 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.0, Y_FLOOR, -0.28], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_both" },
        { at: 0.90, expression: "angry", mouth: "shout", leftArm: { shoulder: 2.02, elbow: 0.16, hand: "open" }, rightArm: { shoulder: -2.02, elbow: -0.16, hand: "open" } },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S33 F(1381..1418) 57.54–59.08s | dying_high_angle_cu | "zero of that shit."
  {
    id: "S33", start: F(1164), end: F(1200),
    set: "doomstadt_tower_summit", setOpts: { mode: "incursion_crimson_gold", overlayCard: "tony_counter", cardScale: 0.88 }, lighting: "incursion_crimson_gold", portraitFov: 2.18,
    dof: { enabled: true, focus: 2.98, aperture: 0.00022, maxblur: 0.0052 },
    camera: {
      from: [-0.16, 1.56, 3.24], to: [0.0, 1.48, 2.82],
      lookFrom: [0.0, 1.38, -0.18], lookTo: [0.0, 1.36, -0.18],
      fov: 36, ease: "easeOut",
    },
    actors: [
      { id: "thor", pos: [0.0, -0.34, -0.18], scale: 1.02, rotZ: 0.14, ...B([
        { at: 0.00, expression: "worried", mouth: "wavy_nervous", arms: "relaxed", shiver: 0.22 },
        { at: 0.72, expression: "sad", mouth: "sad_deep", arms: "plead_forward", shiver: 0.26 },
      ], { poseOverrides: { blink: 0 }, cue: "dying" }) },
    ],
    overlays: [
      { type: "flash", at: 0.08, dur: 0.14, maxAlpha: 0.34, color: "#FF3B3B" },
    ],
  },

  // S34 F(1418..1465) 59.08–61.04s | behind_desk_medium | "Now watch the dickriders run to my comments crying"
  {
    id: "S34", start: F(1200), end: F(1240),
    set: "comment_section_desk", setOpts: { mode: "monitor_blue_glow", overlayCard: "none" }, lighting: "monitor_blue_glow", portraitFov: 2.24,
    camera: {
      from: [-0.36, 1.42, 2.15], to: [0.16, 1.40, 1.65],
      lookFrom: [-0.02, 1.24, -1.55], lookTo: [-0.02, 1.28, -1.55],
      fov: 37,
    },
    actors: [
      { id: "comment_glazer", pos: [-0.04, Y_FLOOR, -1.68], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "hold_both", shiver: 0.18, talk: true, talkMouth: "gritted" },
        { at: 0.90, expression: "worried", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.24 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "comment glazer", triggerTime: 0.42, targetActor: "comment_glazer", headRatio: 0.88, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S35 F(1465..1503) 61.04–62.63s | behind_desk_insert | "bro it's only two and a half hours"
  {
    id: "S35", start: F(1240), end: F(1274),
    set: "comment_section_desk", setOpts: { mode: "monitor_blue_glow", overlayCard: "comment_card" }, lighting: "monitor_blue_glow", portraitFov: 2.16,
    dof: { enabled: true, focus: 3.15, aperture: 0.00022, maxblur: 0.0048 },
    camera: {
      from: [0.18, 1.54, 1.92], to: [0.0, 1.48, 1.38],
      lookFrom: [-0.02, 1.34, -1.62], lookTo: [-0.02, 1.36, -1.62],
      fov: 36, ease: "easeOut",
    },
    actors: [
      { id: "comment_glazer", pos: [-0.04, Y_FLOOR, -1.68], scale: 1.02, ...B([
        { at: 0.00, expression: "worried", mouth: "shout", arms: "plead_forward", shiver: 0.20 },
        { at: 0.76, expression: "sad", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.26 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S36 F(1503..1537) 62.63–64.04s | behind_desk_cu | "they had to cut shit."
  {
    id: "S36", start: F(1274), end: F(1296),
    set: "comment_section_desk", setOpts: { mode: "monitor_blue_glow", overlayCard: "comment_card" }, lighting: "monitor_blue_glow", portraitFov: 2.10,
    dof: { enabled: true, focus: 2.95, aperture: 0.00024, maxblur: 0.0054 },
    camera: {
      from: [-0.18, 1.50, 1.66], to: [0.0, 1.48, 1.28],
      lookFrom: [-0.02, 1.40, -1.62], lookTo: [-0.02, 1.44, -1.62],
      fov: 37, ease: "easeOut",
      shake: { at: 0.36, dur: 0.28, amp: 0.11 },
    },
    actors: [
      { id: "comment_glazer", pos: [-0.04, Y_FLOOR, -1.68], scale: 1.06, ...B([
        { at: 0.00, expression: "angry", mouth: "gritted", arms: "plead_forward", shiver: 0.24 },
        { at: 0.65, expression: "scared", mouth: "shout", arms: "panic_up", shiver: 0.28 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // ── ACT 6: INFINITY WAR & FULL-CIRCLE FINALE (64.04–74.50s | F1537..F1788) ─
  // S37 F(1537..1584) 64.04–66.00s | wide_establishing | "Bitch Infinity War was the exact same length"
  {
    id: "S37", start: F(1296), end: F(1340),
    set: "infinity_war_ship", setOpts: { mode: "statesman_fire_glow", overlayCard: "runtime_compare" }, lighting: "statesman_fire_glow", portraitFov: 2.30,
    camera: {
      from: [-0.20, 1.44, 4.18], to: [0.16, 1.54, 3.84],
      lookFrom: [0.0, 1.50, -0.35], lookTo: [0.0, 1.54, -0.35],
      fov: 39,
    },
    actors: [
      { id: "thanos", pos: [0.22, Y_FLOOR, -0.32], scale: 1.12, ...B([
        { at: 0.00, expression: "cold", mouth: "smug", arms: "arms_crossed" },
        { at: 0.88, expression: "angry", mouth: "grin_teeth", leftArm: { shoulder: 1.98, elbow: 0.16, hand: "fist" }, rightArm: { shoulder: -1.98, elbow: -0.16, hand: "cup_palm" }, prop: "purple_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "loki", pos: [-0.90, Y_FLOOR, -0.74], scale: 0.94, ...B([
        { at: 0.00, expression: "worried", mouth: "frown", arms: "relaxed" },
        { at: 0.86, expression: "scared", mouth: "shock_o", arms: "panic_up" },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.14, maxAlpha: 0.30, color: "#FF6A2B" },
    ],
  },

  // S38 F(1584..1638) 66.00–68.25s | medium_two_shot | "and Thanos killed Loki and beat the dog shit out of"
  {
    id: "S38", start: F(1340), end: F(1381),
    set: "infinity_war_ship", setOpts: { mode: "statesman_fire_glow", overlayCard: "none", impactBurst: true, burstPos: [0.30, 1.40, -0.14], burstAt: [0.88, 1.38] }, lighting: "statesman_fire_glow", portraitFov: 2.48,
    camera: {
      from: [0.12, 1.32, 4.68], to: [-0.08, 1.36, 4.18],
      lookFrom: [-0.08, 1.40, -0.25], lookTo: [-0.06, 1.44, -0.25],
      fov: 40,
      shake: { at: 0.90, dur: 0.42, amp: 0.18 },
    },
    actors: [
      { id: "loki", pos: [-0.98, 0.06, -0.46], scale: 0.78, rotZ: 0.24, ...B([
        { at: 0.00, expression: "sleep", mouth: "frown", arms: "plead_forward", headTilt: 0.18, squashY: 0.80 },
        { at: 0.52, expression: "sleep", mouth: "frown", leftArm: { shoulder: 0.72, elbow: -0.22, hand: "open" }, rightArm: { shoulder: -0.72, elbow: 0.22, hand: "open" }, headTilt: 0.24, squashY: 0.76 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "thanos", pos: [-0.26, Y_FLOOR, -0.18], scale: 1.10, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", leftArm: { shoulder: 1.92, elbow: 0.20, hand: "fist" }, rightArm: { shoulder: -2.08, elbow: -0.16, hand: "cup_palm" }, prop: "purple_spark", propHand: "right" },
        { at: 0.86, expression: "angry", mouth: "grin_teeth", rightArm: { shoulder: -1.42, elbow: -0.10, hand: "fist" }, shiver: 0.14 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.88, Y_FLOOR, -0.22], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "present_both" },
        { at: 0.86, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.30, squashY: 0.90 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "thanos", triggerTime: 0.44, targetActor: "thanos", headRatio: 0.88, side: "left", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
      { type: "flash", at: 0.90, dur: 0.14, maxAlpha: 0.36, color: "#C85BFF" },
    ],
  },

  // S39 F(1381..1421) 57.54–59.21s | heroic_ko_proof | "Hulk right on screen." [Full Hulk ON SCREEN + ACTUALLY FILMED!]
  {
    id: "S39", start: F(1381), end: F(1421),
    set: "infinity_war_ship", setOpts: { mode: "statesman_fire_glow", overlayCard: "actually_filmed" }, lighting: "statesman_fire_glow", portraitFov: 2.38,
    dof: { enabled: true, focus: 3.65, aperture: 0.00020, maxblur: 0.0046 },
    camera: {
      from: [0.16, 1.38, 3.88], to: [0.08, 1.44, 3.44],
      lookFrom: [0.04, 1.44, -0.22], lookTo: [0.04, 1.48, -0.22],
      fov: 39, ease: "easeOut",
      shake: { at: 0.18, dur: 0.36, amp: 0.18 },
    },
    actors: [
      { id: "thanos", pos: [-0.46, Y_FLOOR, -0.22], scale: 1.08, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", leftArm: { shoulder: 2.04, elbow: 0.18, hand: "fist" }, rightArm: { shoulder: -2.14, elbow: -0.14, hand: "cup_palm" }, prop: "purple_spark", propHand: "right" },
        { at: 0.85, expression: "smug", mouth: "grin_teeth", arms: "hands_on_hips", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "hulk", pos: [0.68, 0.06, -0.18], scale: 0.88, rotZ: -0.24, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.24, squashY: 0.92 },
        { at: 0.55, expression: "sleep", mouth: "wavy_nervous", leftArm: { shoulder: 0.94, elbow: -0.26, hand: "open" }, rightArm: { shoulder: -0.94, elbow: 0.26, hand: "open" }, headTilt: 0.20, squashY: 0.86 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.22, dur: 0.16, maxAlpha: 0.36, color: "#4EFF9B" },
    ],
  },

  // S40 F(1690..1735) 70.42–72.29s | medium_two_shot | "Goonsday had the time. They just" [watch_dial 2:31:00!]
  {
    id: "S40", start: F(1421), end: F(1450),
    set: "doom_trophy_quarters", setOpts: { mode: "warm_fireplace", overlayCard: "watch_dial" }, lighting: "warm_fireplace", portraitFov: 2.26,
    camera: {
      from: [-0.24, 1.38, 3.38], to: [0.04, 1.40, 2.86],
      lookFrom: [0.04, 1.32, -0.88], lookTo: [0.04, 1.36, -0.92],
      fov: 37, ease: "easeOut",
    },
    actors: [
      { id: "doctor_doom", pos: [-0.36, Y_FLOOR, Z_TABLE_BACK], scale: 1.10, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", rightArm: { shoulder: -1.86, elbow: 0.18, hand: "point" } },
        { at: 0.78, expression: "happy", mouth: "grin_teeth", arms: "hands_on_hips", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_richards", pos: [0.64, Y_FLOOR, -1.56], scale: 1.06, ...B([
        { at: 0.00, expression: "worried", mouth: "wavy_nervous", arms: "hands_on_hips" },
        { at: 0.78, expression: "shock", mouth: "shock_o", arms: "plead_forward" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S41 F(1735..1788) 72.29–74.50s | wide_establishing | "skipped every fucking fight you showed up for." [SKIPPED folder loop!]
  {
    id: "S41", start: F(1450), end: F(1505),
    set: "doom_trophy_quarters", setOpts: { mode: "warm_fireplace", overlayCard: "skipped_folder" }, lighting: "warm_fireplace", portraitFov: 2.38,
    camera: {
      from: [0.04, 1.38, 3.68], to: [-0.28, 1.32, 4.32],
      lookFrom: [0.02, 1.36, -0.36], lookTo: [0.04, 1.36, -0.60],
      fov: 38, ease: "easeOut",
      shake: { at: 0.16, dur: 0.36, amp: 0.14 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.46, Y_FLOOR, Z_TABLE_BACK], scale: 1.10, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_left" },
        { at: 0.92, expression: "cold", mouth: "smug", arms: "arms_crossed", headTilt: -0.05 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_richards", pos: [-1.02, Y_FLOOR, 0.28], scale: 1.00, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 0.94, expression: "happy", mouth: "smile", arms: "hands_on_hips", nod: true },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.16, dur: 0.14, maxAlpha: 0.32, color: "#FF3B3B" },
    ],
  },
];
