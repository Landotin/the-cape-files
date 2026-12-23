// Chapter 3 Manifest: Empire State University, Reed Richards, Portal Explosion & Exile (139s @ 24fps = 3336 frames)
// Unhurried documentary pacing (~132 WPM, 139s total), 100% side-by-side reference-matched framing,
// Hand-FK prop bindings, and 12fps multi-beat pantomime acting (`actBeats`) on every actor!

import { actBeats } from "../../../engine/rig/acting_presets.js";

const F = (n) => n / 24;

export const PHASE3_SHOTS = [
  // ==================== ACT 3A: EMPIRE STATE UNIVERSITY & MEETING REED (S70..S77) ====================

  // S70 (0.00s - 2.25s): "On campus, Victor was" — Grand sunny wide ESU establishing shot w/ clocktower & strolling students
  {
    id: "S70",
    start: F(0),
    end: F(54),
    set: "campus_quad",
    lighting: "campus_day",
    setOpts: { mode: "day" },
    camera: { from: [0, 2.35, 11.4], to: [0, 2.15, 9.6], lookFrom: [0, 2.25, -4.5], fov: 40, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        animate: (tCam, tRig) => ({
          pos: [-0.45 + tCam * 0.20, 0, 1.35],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", mouth: "smug", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.12, waddle: 0.40 },
            { at: 1.1, expression: "smug", mouth: "smile", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: -0.05, waddle: 0.40 },
          ]),
        }),
      },
      {
        id: "college_girl",
        pos: [-3.15, 0, -0.35],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "wave_left", wave: true, gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "college_boy",
        pos: [2.75, 0, 0.25],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "present_left", gazeX: -0.45, nod: true },
          ]),
        }),
      },
    ],
  },

  // S71 (2.25s - 5.00s): "easily the sharpest mind in every hall." — Wide Lecture Hall w/ periodic table, clock & fg students!
  {
    id: "S71",
    start: F(54),
    end: F(120),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: true },
    camera: { from: [-0.25, 1.98, 4.45], to: [-0.15, 1.92, 3.85], lookFrom: [-0.10, 1.88, -1.85], fov: 40, ease: "easeOutCubic" },
    actors: [
      {
        id: "prof_physics",
        pos: [-2.65, 0.42, -1.75],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "chin_think", gazeX: 0.55 },
            { at: 1.3, expression: "happy", mouth: "smile", arms: "present_right", gazeX: 0.55, nod: true },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [-0.35, 0.42, -1.55],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", mouth: "smug", arms: "point_left", gazeX: -0.20, talk: true, talkMouth: "smile" },
            { at: 1.35, expression: "smug", mouth: "smile", arms: "present_right", gazeX: 0.15, nod: true },
          ]),
        }),
      },
    ],
  },

  // S72 (5.00s - 7.75s): "He expected to stand alone at the top," — Medium chest-up smug arms-crossed Victor at chalkboard!
  {
    id: "S72",
    start: F(120),
    end: F(186),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: false },
    camera: { from: [-0.35, 1.66, 1.45], to: [-0.35, 1.64, 1.02], lookFrom: [-0.35, 1.56, -1.55], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.6, aperture: 0.00018, maxblur: 0.0040 },
    actors: [
      {
        id: "college_victor",
        pos: [-0.35, 0.42, -1.55],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", mouth: "smug", arms: "arms_crossed", gazeX: -0.15 },
            { at: 1.25, expression: "smug", mouth: "smile", arms: "arms_crossed", gazeX: 0.12, headTilt: 0.04, nod: true },
          ]),
        }),
      },
    ],
  },

  // S73 (7.75s - 9.50s): "and he enjoyed it." — Clean sunlit 2-shot on campus courtyard (Reed left, Victor w/ mug right!)
  {
    id: "S73",
    start: F(186),
    end: F(228),
    set: "campus_quad",
    lighting: "campus_day",
    setOpts: { mode: "day" },
    camera: { from: [0, 1.56, 4.65], to: [0, 1.54, 4.15], lookFrom: [0, 1.42, -0.5], fov: 37, ease: "linear" },
    actors: [
      {
        id: "reed_richards",
        animate: (tCam, tRig) => ({
          pos: [-1.15 + tCam * 0.16, 0, -0.05],
          rotY: 0.25,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "wave_left", wave: true, gazeX: 0.45, waddle: 0.35 },
            { at: 0.9, expression: "happy_closed", mouth: "open_happy", arms: "wave_right", wave: true, gazeX: 0.55 },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [1.05, 0, -0.05],
        rotY: -0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", mouth: "smug", arms: "hold_right", prop: "mug", propHand: "right", gazeX: -0.35 },
            { at: 0.9, expression: "curious", mouth: "neutral", arms: "hold_right", prop: "mug", propHand: "right", gazeX: -0.55 },
          ]),
        }),
      },
    ],
  },

  // S74 (9.50s - 12.67s): "Then he crossed paths with Reed Richards." — Crisp chest-up Reed close-up + "reed richards" callout!
  {
    id: "S74",
    start: F(228),
    end: F(304),
    set: "campus_quad",
    lighting: "campus_day",
    setOpts: { mode: "day" },
    camera: { from: [-0.15, 1.38, 2.75], to: [-0.08, 1.36, 2.25], lookFrom: [-0.12, 1.28, -0.15], fov: 33, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.45, aperture: 0.00020, maxblur: 0.0044 },
    actors: [
      {
        id: "reed_richards",
        pos: [-0.42, 0, -0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "wave_left", wave: true, gazeX: 0.10, bounce: true },
            { at: 1.55, expression: "happy_closed", mouth: "grin_teeth", arms: "wave_left", wave: true, gazeX: 0.0, bounce: true },
          ]),
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "reed richards",
        triggerTime: 1.65,
        x: 0.72,
        y: 0.36,
        color: "#FAF8F2",
        fontSize: 66,
        arrowStart: [0.62, 0.42],
        arrowCtrl: [0.56, 0.47],
        arrowEnd: [0.49, 0.46],
      },
    ],
  },

  // S75 (12.67s - 16.50s): "Reed was a fellow freshman, warm, upbeat," — Proper OTS Reverse Angle (Victor shoulder/head right!)
  {
    id: "S75",
    start: F(304),
    end: F(396),
    set: "campus_quad",
    lighting: "campus_day",
    setOpts: { mode: "day" },
    camera: { from: [0.68, 1.54, 3.65], to: [0.55, 1.50, 3.15], lookFrom: [-0.12, 1.32, -0.25], fov: 35, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 3.4, aperture: 0.00018, maxblur: 0.0040 },
    actors: [
      {
        id: "reed_richards",
        pos: [-0.55, 0, -0.35],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "hold_right", prop: "mug", propHand: "right", gazeX: 0.45, talk: true, talkMouth: "grin_teeth" },
            { at: 1.9, expression: "happy_closed", mouth: "grin_teeth", arms: "hold_right_high", prop: "mug", propHand: "right", gazeX: 0.50, bounce: true },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [0.76, 0, 1.35],
        rotY: -0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "relaxed", idleSway: 0.015 },
            { at: 2.0, view: "back", arms: "hands_on_hips", headTilt: -0.04 },
          ]),
        }),
      },
    ],
  },

  // S76 (16.50s - 19.00s): "and every bit as brilliant as Victor," — Wide Lecture Hall w/ Prof, Victor, Reed & fg students!
  {
    id: "S76",
    start: F(396),
    end: F(456),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: true },
    camera: { from: [-0.15, 1.96, 4.35], to: [-0.05, 1.92, 3.75], lookFrom: [0.0, 1.84, -1.75], fov: 39, ease: "easeOutCubic" },
    actors: [
      {
        id: "prof_physics",
        pos: [-2.75, 0.42, -1.75],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "present_right", gazeX: 0.55, nod: true },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [-1.15, 0.42, -1.55],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: 0.65 },
            { at: 1.2, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: 0.72, shiver: 0.14 },
          ]),
        }),
      },
      {
        id: "reed_richards",
        pos: [0.85, 0.42, -1.65],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "point_left", gazeX: -0.20, talk: true, talkMouth: "smile" },
            { at: 1.25, expression: "happy_closed", mouth: "grin_teeth", arms: "present_right", gazeX: -0.25, bounce: true },
          ]),
        }),
      },
    ],
  },

  // S77 (19.00s - 21.17s): "maybe sharper." — Tight furious jealous medium close-up on Victor at chalkboard!
  {
    id: "S77",
    start: F(456),
    end: F(508),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: false },
    camera: { from: [-1.05, 1.72, 1.25], to: [-1.12, 1.70, 0.80], lookFrom: [-1.12, 1.62, -1.55], fov: 33, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.35, aperture: 0.00022, maxblur: 0.0046 },
    actors: [
      {
        id: "college_victor",
        pos: [-1.15, 0.42, -1.55],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: 0.68 },
            { at: 0.95, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: 0.78, shiver: 0.24, headTilt: -0.05 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 3B: DORM REJECTION & SECRET OBSESSION (S78..S86) ====================

  // S78 (21.17s - 24.42s): "Reed figured two minds like theirs should team up." — Warm afternoon campus 2-shot!
  {
    id: "S78",
    start: F(508),
    end: F(586),
    set: "campus_quad",
    lighting: "campus_dusk",
    setOpts: { mode: "dusk" },
    camera: { from: [0.05, 1.50, 4.15], to: [0.05, 1.48, 3.60], lookFrom: [0, 1.36, 0.1], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_richards",
        pos: [-0.82, 0, 0.15],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "present_right", gazeX: 0.55, talk: true, talkMouth: "grin_teeth" },
            { at: 1.6, expression: "happy_closed", mouth: "grin_teeth", arms: "wave_right", wave: true, gazeX: 0.60, bounce: true },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [0.82, 0, 0.15],
        rotY: -0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "neutral", arms: "hold_left", prop: "clipboard", propHand: "left", gazeX: -0.58 },
            { at: 1.5, expression: "annoyed", mouth: "frown", arms: "hold_left", prop: "clipboard", propHand: "left", gazeX: -0.68, headTilt: -0.04 },
          ]),
        }),
      },
    ],
  },

  // S79 (24.42s - 25.92s): "He even offered to share" — Wide bright sunlit cream-walled Dorm Room!
  {
    id: "S79",
    start: F(586),
    end: F(622),
    set: "dorm_workshop",
    lighting: "dorm_warm",
    setOpts: { mode: "dorm" },
    camera: { from: [0.15, 1.64, 5.25], to: [0.05, 1.58, 4.65], lookFrom: [0, 1.42, -0.5], fov: 39, ease: "linear" },
    actors: [
      {
        id: "reed_richards",
        pos: [-1.05, 0, -0.05],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "present_right", gazeX: 0.55, bounce: true },
            { at: 0.75, expression: "happy_closed", mouth: "grin_teeth", arms: "present_both", gazeX: 0.60 },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [0.92, 0, -0.05],
        rotY: -0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "hold_right", prop: "mug", propHand: "right", gazeX: -0.60 },
            { at: 0.75, expression: "angry", mouth: "gritted", arms: "hold_right", prop: "mug", propHand: "right", gazeX: -0.68 },
          ]),
        }),
      },
    ],
  },

  // S80 (25.92s - 27.42s): "a dorm." — Medium chest-up Victor extending sharp palm-out rejection in bright dorm!
  {
    id: "S80",
    start: F(622),
    end: F(658),
    set: "dorm_workshop",
    lighting: "dorm_warm",
    setOpts: { mode: "dorm" },
    camera: { from: [0.55, 1.40, 2.75], to: [0.58, 1.38, 2.25], lookFrom: [0.60, 1.30, -0.15], fov: 34, shake: { at: 0.35, dur: 0.20, amp: 0.032 }, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.5, aperture: 0.00022, maxblur: 0.0046 },
    actors: [
      {
        id: "college_victor",
        pos: [0.78, 0, -0.15],
        rotY: -0.20,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "frown", arms: "point_left", gazeX: -0.55 },
            { at: 0.45, expression: "angry", mouth: "gritted", arms: "point_left", gazeX: -0.65, shakeHead: true },
          ]),
        }),
      },
    ],
  },

  // S81 (27.42s - 29.67s): "Victor shut that down cold." — Wide sunlit campus courtyard: Reed hurt left, Victor turning away!
  {
    id: "S81",
    start: F(658),
    end: F(712),
    set: "campus_quad",
    lighting: "campus_dusk",
    setOpts: { mode: "dusk" },
    camera: { from: [0, 1.62, 5.45], to: [0, 1.56, 4.85], lookFrom: [0, 1.38, -0.4], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_richards",
        pos: [-1.45, 0, 0.15],
        rotY: 0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "present_right", gazeX: 0.60 },
            { at: 1.0, expression: "sad", mouth: "frown", arms: "relaxed", gazeX: 0.65 },
          ]),
        }),
      },
      {
        id: "college_victor",
        animate: (tCam, tRig) => ({
          pos: [0.65 + tCam * 0.22, 0, 0.15],
          rotY: -0.20,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "gritted", arms: "point_left", gazeX: -0.60 },
            { at: 0.9, expression: "angry", mouth: "frown", arms: "fists_clenched", gazeX: 0.15, waddle: 0.45 },
          ]),
        }),
      },
    ],
  },

  // S82 (29.67s - 33.50s): "He wanted no friend, and he certainly wanted no rival." — Medium close-up Victor glaring coldly!
  {
    id: "S82",
    start: F(712),
    end: F(804),
    set: "campus_quad",
    lighting: "campus_dusk",
    setOpts: { mode: "dusk" },
    camera: { from: [-0.20, 1.36, 3.05], to: [-0.15, 1.34, 2.45], lookFrom: [-0.15, 1.28, 0.15], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.55, aperture: 0.00022, maxblur: 0.0046 },
    actors: [
      {
        id: "college_victor",
        animate: (tCam, tRig) => ({
          pos: [-0.42 + tCam * 0.06, 0, 0.15 + tCam * 0.08],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "fists_clenched", gazeX: 0.12, waddle: 0.35 },
            { at: 1.8, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: -0.05, waddle: 0.35 },
          ]),
        }),
      },
      {
        id: "reed_richards",
        pos: [1.95, 0, -2.4],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sad", mouth: "frown", arms: "relaxed", gazeX: -0.45 },
          ]),
        }),
      },
    ],
  },

  // S83 (33.50s - 36.25s): "Besides, he was busy." — Medium shot of Victor at console inspecting giant portal ring!
  {
    id: "S83",
    start: F(804),
    end: F(870),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "off", doorOpen: false, leverDown: false },
    camera: { from: [-1.15, 1.62, 4.45], to: [-0.65, 1.68, 3.75], lookFrom: [0.35, 1.72, -1.45], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        pos: [-1.18, 0, 0.15],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "hold_right", prop: "wrench", propHand: "right", gazeX: 0.55 },
            { at: 1.35, expression: "smug", mouth: "smug", arms: "hold_right_high", prop: "wrench", propHand: "right", gazeX: 0.65, nod: true },
          ]),
        }),
      },
    ],
  },

  // S84 (36.25s - 40.00s): "In secret, he was building a dimensional bridge," — Symmetrical centered wide shot of full portal!
  {
    id: "S84",
    start: F(870),
    end: F(960),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "off", doorOpen: false, leverDown: false },
    camera: { from: [1.95, 2.05, 6.25], to: [1.95, 2.05, 5.25], lookFrom: [1.95, 2.05, -1.65], fov: 40, ease: "linear" },
    actors: [
      {
        id: "college_victor",
        pos: [1.95, 0, 0.35],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "neutral", arms: "hands_on_hips", gazeX: 0.15 },
            { at: 1.8, expression: "angry", mouth: "smug", arms: "hold_right", prop: "wrench", propHand: "right", gazeX: -0.10 },
          ]),
        }),
      },
    ],
  },

  // S85 (40.00s - 42.33s): "designed to reach the afterlife" — Bright pastel clouds & radiant sunburst vision of Cynthia!
  {
    id: "S85",
    start: F(960),
    end: F(1016),
    set: "hospital_clinic",
    lighting: "dream_cloud",
    setOpts: { mode: "dream" },
    camera: { from: [0, 1.34, 2.95], to: [0, 1.36, 2.40], lookFrom: [0, 1.24, 0.0], fov: 35, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.6, aperture: 0.00016, maxblur: 0.0038 },
    actors: [
      {
        id: "cynthia",
        animate: (tCam, tRig) => ({
          pos: [0, 0.08 + Math.sin(tRig * 2.2) * 0.05, 0],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "plead_forward", gazeX: 0.0 },
            { at: 1.15, expression: "happy_closed", mouth: "open_happy", arms: "plead_forward", gazeX: 0.0 },
          ]),
        }),
      },
    ],
  },

  // S86 (42.33s - 44.00s): "and bring his mother back." — Reverent slow push-in on glowing emerald portal ring (S86 ORIG!)
  {
    id: "S86",
    start: F(1016),
    end: F(1056),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "charging", doorOpen: false, leverDown: false },
    camera: { from: [1.95, 2.25, 5.25], to: [1.95, 2.35, 4.35], lookFrom: [1.95, 2.35, -1.65], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        pos: [1.15, 0, 0.65],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "relaxed", idleSway: 0.02 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 3C: FLAWED MATH & ULTIMATUM (S87..S98) ====================

  // S87 (44.00s - 46.33s): "Later that week, Reed came across" — Unobstructed classroom shot of Reed beside lectern/monitor!
  {
    id: "S87",
    start: F(1056),
    end: F(1112),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: false },
    camera: { from: [1.55, 1.72, 2.85], to: [1.80, 1.70, 2.15], lookFrom: [1.95, 1.60, -1.45], fov: 36, ease: "linear" },
    actors: [
      {
        id: "reed_labcoat",
        pos: [1.18, 0.42, -1.30],
        rotY: 0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "neutral", mouth: "neutral", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.35 },
            { at: 1.15, expression: "curious", mouth: "o_small", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.55 },
          ]),
        }),
      },
    ],
  },

  // S88 (46.33s - 48.25s): "Victor's blueprints." — Framed 3D Corkboard Blueprint Insert (`"the machine"`)
  {
    id: "S88",
    start: F(1112),
    end: F(1158),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "formula_sheet", circleStage: 0 },
    camera: { from: [0, 1.85, 6.55], to: [0, 1.85, 5.95], lookFrom: [0, 1.85, -1.5], fov: 36, ease: "easeOutCubic" },
    actors: [],
  },

  // S89 (48.25s - 52.50s): "He studied the math, the way a prodigy cannot help doing." — Chest-up Reed w/ clipboard studying!
  {
    id: "S89",
    start: F(1158),
    end: F(1260),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: false },
    camera: { from: [1.62, 1.66, 1.30], to: [1.62, 1.65, 0.85], lookFrom: [1.68, 1.56, -1.45], fov: 33, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.35, aperture: 0.00020, maxblur: 0.0044 },
    actors: [
      {
        id: "reed_labcoat",
        pos: [1.38, 0.42, -1.40],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.35, nod: true },
            { at: 2.1, expression: "worried", mouth: "wavy_nervous", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.25 },
          ]),
        }),
      },
    ],
  },

  // S90 (52.50s - 56.00s): "Almost immediately, he caught a flaw." — Sudden shock realization on "caught a flaw"!
  {
    id: "S90",
    start: F(1260),
    end: F(1344),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "chalkboard", showForegroundStudents: false },
    camera: { from: [1.62, 1.65, 0.85], to: [1.55, 1.68, 0.45], lookFrom: [1.62, 1.58, -1.45], fov: 32, shake: { at: 2.35, dur: 0.22, amp: 0.032 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_labcoat",
        pos: [1.38, 0.42, -1.40],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.20 },
            { at: 2.15, expression: "shock", mouth: "shock_o", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.0, shiver: 0.22 },
          ]),
        }),
      },
    ],
  },

  // S91 (56.00s - 59.83s): "A few figures were off, just by a fraction." (Red error circles 1-2!)
  {
    id: "S91",
    start: F(1344),
    end: F(1436),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "formula_sheet", circleStage: 1 },
    camera: { from: [-0.20, 1.85, 5.65], to: [-0.40, 1.85, 4.95], lookFrom: [-0.30, 1.85, -1.5], fov: 35, ease: "easeOutCubic" },
    actors: [],
  },

  // S92 (59.83s - 65.00s): "Yet in a machine like this, a tiny slip meant disaster." (All 3 bold red error circles!)
  {
    id: "S92",
    start: F(1436),
    end: F(1560),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: { mode: "formula_sheet", circleStage: 2 },
    camera: { from: [-0.40, 1.85, 4.95], to: [-0.45, 1.80, 4.35], lookFrom: [-0.42, 1.80, -1.5], fov: 34, shake: { at: 4.0, dur: 0.30, amp: 0.035 }, ease: "linear" },
    actors: [],
  },

  // S93 (65.00s - 67.08s): "So Reed warned him." — Open workshop doorway light spilling in as Reed rushes in w/ clipboard!
  {
    id: "S93",
    start: F(1560),
    end: F(1610),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "charging", doorOpen: true, leverDown: false },
    camera: { from: [-1.45, 1.56, 4.45], to: [-1.15, 1.54, 3.85], lookFrom: [-1.25, 1.42, -1.4], fov: 37, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_labcoat",
        animate: (tCam, tRig) => ({
          pos: [-3.15 + Math.min(1.0, tCam * 0.72) * 0.95, 0, -0.35],
          rotY: 0.35,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "open_happy", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.55, waddle: 0.55 },
            { at: 1.0, expression: "worried", mouth: "o_small", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.60 },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [-0.25, 0, -0.15],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "neutral", arms: "arms_crossed", gazeX: -0.55 },
            { at: 1.0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: -0.65 },
          ]),
        }),
      },
    ],
  },

  // S94 (67.08s - 69.50s): "Victor faced two choices." — Clean medium 2-shot in lit workshop (earnest Reed vs skeptical Victor!)
  {
    id: "S94",
    start: F(1610),
    end: F(1668),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "charging", doorOpen: true, leverDown: false },
    camera: { from: [-1.35, 1.52, 3.75], to: [-1.35, 1.50, 3.25], lookFrom: [-1.35, 1.38, -0.4], fov: 36, ease: "linear" },
    actors: [
      {
        id: "reed_labcoat",
        pos: [-2.22, 0, -0.15],
        rotY: 0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.58, talk: true, talkMouth: "o_small" },
            { at: 1.2, expression: "worried", mouth: "o_small", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.62 },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [-0.52, 0, -0.15],
        rotY: -0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: -0.62 },
            { at: 1.2, expression: "angry", mouth: "frown", arms: "arms_crossed", gazeX: -0.68, headTilt: -0.04 },
          ]),
        }),
      },
    ],
  },

  // S95 (69.50s - 71.92s): "He could double-check his math," — Medium chest-up earnest helpful Reed gesturing calmly!
  {
    id: "S95",
    start: F(1668),
    end: F(1726),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "off", doorOpen: true, leverDown: false },
    camera: { from: [-2.12, 1.40, 2.55], to: [-2.12, 1.38, 2.08], lookFrom: [-2.15, 1.30, -0.15], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.35, aperture: 0.00020, maxblur: 0.0044 },
    actors: [
      {
        id: "reed_labcoat",
        pos: [-2.20, 0, -0.15],
        rotY: 0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "open_happy", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.35, talk: true, talkMouth: "o_small" },
            { at: 1.2, expression: "worried", mouth: "o_small", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: 0.42, nod: true },
          ]),
        }),
      },
    ],
  },

  // S96 (71.92s - 75.00s): "or he could throw Reed out the door." — Medium shot by open workshop door: furious Victor pointing OUT!
  {
    id: "S96",
    start: F(1726),
    end: F(1800),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: { mode: "lab", portalMode: "off", doorOpen: true, leverDown: false },
    camera: { from: [-1.85, 1.54, 4.45], to: [-1.95, 1.52, 3.85], lookFrom: [-1.85, 1.42, -0.65], fov: 37, shake: { at: 1.5, dur: 0.24, amp: 0.040 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_labcoat",
        pos: [-2.95, 0, -0.35],
        rotY: 0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.55 },
            { at: 1.4, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.60, shiver: 0.20 },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [-0.85, 0, -0.15],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: -0.65 },
            { at: 1.3, expression: "angry", mouth: "shout", arms: "point_left", gazeX: -0.75, shiver: 0.26 },
          ]),
        }),
      },
    ],
  },

  // S97 (75.00s - 77.50s): "He threw Reed out the door," — Crisp deadpan comedic medium-wide doorway shove & door slam!
  {
    id: "S97",
    start: F(1800),
    end: F(1860),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: (tCam) => ({ mode: "lab", portalMode: "off", doorOpen: tCam < 1.85, leverDown: false }),
    camera: { from: [-1.95, 1.56, 4.85], to: [-1.95, 1.54, 4.55], lookFrom: [-2.05, 1.44, -0.8], fov: 38, shake: { at: 1.85, dur: 0.22, amp: 0.048 }, ease: "linear" },
    actors: [
      {
        id: "reed_labcoat",
        animate: (tCam, tRig) => {
          const p = Math.min(1, tCam / 1.75);
          return {
            pos: [-2.75 - p * 1.45, 0, -0.35 - p * 1.85],
            visible: tCam < 1.85,
            pose: actBeats(tCam, tRig, [
              { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.55, waddle: 0.72 },
            ]),
          };
        },
      },
      {
        id: "college_victor",
        pos: [-1.10, 0, -0.25],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "shout", arms: "point_left", gazeX: -0.72 },
            { at: 1.85, expression: "angry", mouth: "gritted", arms: "hands_on_hips", gazeX: -0.45 },
          ]),
        }),
      },
    ],
  },

  // S98 (77.50s - 79.83s): "then he pulled the lever anyway." — Victor slams throw lever DOWN at +0.60s igniting coils!
  {
    id: "S98",
    start: F(1860),
    end: F(1916),
    set: "dorm_workshop",
    lighting: "dorm_lab_dark",
    setOpts: (tCam) => ({ mode: "lab", portalMode: tCam >= 0.60 ? "charging" : "off", doorOpen: false, leverDown: tCam >= 0.60 }),
    camera: { from: [-0.35, 1.62, 3.85], to: [0.25, 1.68, 3.25], lookFrom: [0.45, 1.66, -1.2], fov: 37, shake: { at: 0.60, dur: 0.25, amp: 0.048 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        pos: [-0.65, 0, -0.75],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "gritted", arms: "point_right", gazeX: 0.55 },
            { at: 0.60, expression: "angry", mouth: "shout", arms: "hold_right", gazeX: 0.65, shiver: 0.25 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 3D: HELL RIFT, DETONATION, HOSPITAL & EXPULSION (S99..S105) ====================

  // S99 (79.83s - 82.67s): "For a heartbeat, the portal held." — WIDE dramatic workshop shot w/ crackling coils & Victor reeling!
  {
    id: "S99",
    start: F(1916),
    end: F(1984),
    set: "dorm_workshop",
    lighting: "dorm_lab_hell",
    setOpts: { mode: "lab", portalMode: "hell_rift", doorOpen: false, leverDown: true },
    camera: { from: [1.35, 2.08, 6.45], to: [1.55, 2.15, 5.45], lookFrom: [1.75, 2.15, -1.65], fov: 41, shake: { at: 0.15, dur: 2.5, amp: 0.032 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        pos: [-0.85, 0, 0.45],
        rotY: 0.38,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.65, shiver: 0.25 },
            { at: 1.4, expression: "shock", mouth: "shout", arms: "face_cover", gazeX: 0.65, shiver: 0.35 },
          ]),
        }),
      },
    ],
  },

  // S100 (82.67s - 86.67s): "Victor glimpsed something terrifying on the far side," — Tight dramatic push-in on Mephisto & Cynthia!
  {
    id: "S100",
    start: F(1984),
    end: F(2080),
    set: "dorm_workshop",
    lighting: "dorm_lab_hell",
    setOpts: { mode: "lab", portalMode: "hell_rift", doorOpen: false, leverDown: true },
    camera: { from: [1.65, 2.30, 4.15], to: [1.85, 2.42, 2.95], lookFrom: [1.92, 2.42, -1.65], fov: 36, shake: { at: 0.0, dur: 3.9, amp: 0.045 }, ease: "easeInCubic" },
    actors: [
      {
        id: "college_victor",
        pos: [0.45, 0, 1.35],
        rotY: 0.45,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "panic_up", shiver: 0.38 },
          ]),
        }),
      },
    ],
  },

  // S101 (86.67s - 90.67s): "right before the whole rig exploded in his face." — Blinding flash + Smoke Blast + Recoil!
  {
    id: "S101",
    start: F(2080),
    end: F(2176),
    set: "dorm_workshop",
    lighting: "dorm_lab_hell",
    setOpts: (tCam) => ({ mode: "lab", portalMode: tCam < 1.85 ? "hell_rift" : "exploded", doorOpen: false, leverDown: true }),
    camera: { from: [1.45, 2.02, 5.25], to: [1.15, 1.92, 6.35], lookFrom: [1.55, 2.05, -1.55], fov: 40, shake: { at: 1.85, dur: 1.45, amp: 0.145 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "college_victor",
        animate: (tCam, tRig) => {
          const blast = Math.max(0, tCam - 1.85);
          return {
            pos: [-0.35 - Math.min(0.85, blast * 0.70), 0, 0.35 + Math.min(0.75, blast * 0.60)],
            rotY: 0.35,
            pose: actBeats(tCam, tRig, [
              { at: 0, expression: "shock", mouth: "shout", arms: "panic_up", gazeX: 0.60, shiver: 0.40 },
              { at: 1.85, expression: "shock", mouth: "shock_o", arms: "face_cover", gazeX: 0.40, shiver: 0.55 },
            ]),
          };
        },
      },
    ],
    overlays: [{ type: "flash", at: 1.85, dur: 0.24, color: "#FFF6D8" }],
  },

  // S102 (90.67s - 93.67s): "He woke up, wrapped in bandages," — Bright sunlit hospital ward w/ clean 3D bed + worried nurse!
  {
    id: "S102",
    start: F(2176),
    end: F(2248),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: true, showScreen: false },
    camera: { from: [-0.25, 1.56, 4.95], to: [0.05, 1.54, 4.25], lookFrom: [0.25, 1.38, -0.85], fov: 37, ease: "easeOutCubic" },
    actors: [
      {
        id: "hospital_nurse",
        pos: [-1.85, 0, 0.25],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.55 },
            { at: 1.5, expression: "sad", mouth: "frown", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.58 },
          ]),
        }),
      },
      {
        id: "bandaged_victor",
        pos: [1.55, 0.44, -1.05],
        rotY: -0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "sad", mouth: "neutral", arms: "relaxed", gazeX: -0.45 },
            { at: 1.5, view: "seated", expression: "angry", mouth: "neutral", arms: "face_cover", gazeX: -0.55 },
          ]),
        }),
      },
    ],
  },

  // S103 (93.67s - 95.92s): "with an expulsion notice waiting." — Medium close-up bandaged Victor holding expulsion paper!
  {
    id: "S103",
    start: F(2248),
    end: F(2302),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: false, showScreen: false },
    camera: { from: [0.15, 1.42, 2.65], to: [0.15, 1.40, 2.15], lookFrom: [0.15, 1.32, -0.15], fov: 33, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor",
        pos: [0.15, 0, -0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sad", mouth: "neutral", arms: "hold_right", prop: "expulsion_paper", propHand: "right", gazeX: 0.25 },
            { at: 1.1, expression: "angry", mouth: "neutral", arms: "hold_right_high", prop: "expulsion_paper", propHand: "right", gazeX: -0.05, shiver: 0.18 },
          ]),
        }),
      },
    ],
  },

  // S104 (95.92s - 97.42s): Pure 1.50s breathing visual cutaway — Dean Expulsion Office OTS w/ bandaged back-of-head!
  {
    id: "S104",
    start: F(2302),
    end: F(2338),
    set: "dorm_workshop",
    lighting: "dorm_warm",
    setOpts: { mode: "expulsion_office" },
    camera: { from: [0.42, 1.82, 4.10], to: [0.25, 1.76, 3.45], lookFrom: [-0.08, 1.54, -0.75], fov: 36, shake: { at: 0.35, dur: 0.28, amp: 0.052 }, ease: "easeOutCubic" },
    actors: [
      {
        id: "university_dean",
        pos: [-0.28, 0.58, -1.16],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "shout", arms: "hold_right_high", prop: "expulsion_paper", propHand: "right", gazeX: 0.25 },
            { at: 0.65, expression: "angry", mouth: "gritted", arms: "hold_right_high", prop: "expulsion_paper", propHand: "right", gazeX: 0.30 },
          ]),
        }),
      },
      {
        id: "bandaged_victor",
        pos: [1.15, 0, 0.72],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "fists_clenched", idleSway: 0.02 },
          ]),
        }),
      },
    ],
  },

  // S105 (97.42s - 100.33s): "Nobody knows how severe the burns were." — Privacy screen + worried nurse
  {
    id: "S105",
    start: F(2338),
    end: F(2408),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: false, showScreen: true },
    camera: { from: [-0.25, 1.48, 4.55], to: [-0.15, 1.46, 3.95], lookFrom: [-0.25, 1.36, -0.45], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor",
        pos: [-0.35, 0, -0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sad", mouth: "neutral", arms: "face_cover", gazeX: -0.25 },
            { at: 1.4, expression: "angry", mouth: "neutral", arms: "present_left", gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "hospital_nurse",
        pos: [1.35, 0, -0.15],
        rotY: -0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "relaxed", gazeX: -0.60 },
            { at: 1.4, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: -0.65, shiver: 0.16 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 3E: RUINED VS SCRATCH, PARANOIA & DEPARTURE (S106..S117) ====================

  // S106 (100.33s - 103.00s): "Some whisper his face was ruined." — Mirror ruined burn reveal!
  {
    id: "S106",
    start: F(2408),
    end: F(2472),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "mirror" },
    camera: { from: [-0.35, 1.50, 1.15], to: [-0.35, 1.50, 0.65], lookFrom: [-0.45, 1.48, -2.35], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "scarred_victor_ruined",
        pos: [-0.15, 0.38, -2.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "shock_o", arms: "face_cover", gazeX: 0.0 },
            { at: 1.25, expression: "angry", mouth: "gritted", arms: "face_cover", gazeX: 0.0, shiver: 0.28 },
          ]),
        }),
      },
    ],
  },

  // S107 (103.00s - 105.50s): "Others claim it was just a thin scar," — Thin scar mirror + bandaged foreground Victor!
  {
    id: "S107",
    start: F(2472),
    end: F(2532),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "mirror" },
    camera: { from: [0.15, 1.50, 1.95], to: [0.05, 1.50, 1.45], lookFrom: [-0.05, 1.44, -2.0], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "scarred_victor",
        pos: [-0.35, 0.38, -2.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "frown", arms: "chin_think", gazeX: 0.15 },
            { at: 1.25, expression: "angry", mouth: "gritted", arms: "present_left", gazeX: 0.0, shakeHead: true },
          ]),
        }),
      },
      {
        id: "bandaged_victor",
        pos: [0.95, 0, -0.55],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "neutral", arms: "wave_left", wave: true, gazeX: -0.45 },
            { at: 1.25, expression: "angry", mouth: "neutral", arms: "hands_on_hips", gazeX: -0.45 },
          ]),
        }),
      },
    ],
  },

  // S108 (105.50s - 109.67s): "though to Victor, a single blemish was unbearable." — CONTINUITY FIXED: Bandaged Victor + shocked nurse!
  {
    id: "S108",
    start: F(2532),
    end: F(2632),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: false, showScreen: true },
    camera: { from: [0.0, 1.48, 3.65], to: [-0.15, 1.46, 3.05], lookFrom: [0.0, 1.38, -0.25], fov: 35, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 3.3, aperture: 0.00018, maxblur: 0.0040 },
    actors: [
      {
        id: "bandaged_victor",
        pos: [-0.72, 0, -0.15],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "neutral", arms: "present_right", gazeX: 0.55 },
            { at: 1.9, expression: "angry", mouth: "neutral", arms: "fists_clenched", gazeX: 0.65, shiver: 0.28 },
          ]),
        }),
      },
      {
        id: "hospital_nurse",
        pos: [0.85, 0, -0.15],
        rotY: -0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "plead_forward", gazeX: -0.55 },
            { at: 1.9, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: -0.62, shiver: 0.16 },
          ]),
        }),
      },
    ],
  },

  // S109 (109.67s - 112.92s): "Either way, nobody ever saw it." — Tight ominous push-in on bandaged Victor beside screen!
  {
    id: "S109",
    start: F(2632),
    end: F(2710),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: false, showScreen: true },
    camera: { from: [-0.25, 1.44, 2.55], to: [-0.25, 1.42, 2.02], lookFrom: [-0.25, 1.36, -0.15], fov: 33, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor",
        pos: [-0.25, 0, -0.15],
        rotY: -0.18,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "neutral", arms: "present_left", gazeX: -0.35 },
            { at: 1.5, expression: "angry", mouth: "neutral", arms: "arms_crossed", gazeX: 0.0, headTilt: -0.05 },
          ]),
        }),
      },
    ],
  },

  // S110 (112.92s - 120.58s): "One belief locked inside his mind. His math had been flawless. His equations were never wrong." (6 green checks!)
  {
    id: "S110",
    start: F(2710),
    end: F(2894),
    set: "classroom_hall",
    lighting: "classroom_hall",
    setOpts: (tCam) => ({
      mode: "formula_sheet",
      circleStage: 0,
      checkCount: Math.max(0, Math.min(6, Math.floor((tCam - 1.15) / 0.95) + 1)),
    }),
    camera: { from: [0, 1.85, 6.45], to: [0, 1.85, 5.75], lookFrom: [0, 1.85, -1.5], fov: 36, ease: "linear" },
    actors: [],
  },

  // S111 (120.58s - 124.17s): "Therefore, someone must have tampered with his work," — Bright pastel sunburst fantasy smug Reed!
  {
    id: "S111",
    start: F(2894),
    end: F(2980),
    set: "hospital_clinic",
    lighting: "dream_cloud",
    setOpts: { mode: "dream" },
    camera: { from: [0, 1.36, 2.95], to: [0, 1.34, 2.38], lookFrom: [0, 1.26, 0], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "reed_labcoat",
        animate: (tCam, tRig) => ({
          pos: [Math.sin(tRig * 3.0) * 0.10, 0.06, 0],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", mouth: "smug", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: 0.25 },
            { at: 1.7, expression: "happy_closed", mouth: "grin_teeth", arms: "hold_right_high", prop: "clipboard", propHand: "right", gazeX: -0.20, bounce: true },
          ]),
        }),
      },
    ],
  },

  // S112 (124.17s - 128.92s): "and only one student had seen those notes. Reed Richards." — Medium chest-up confused Reed outside ESU!
  {
    id: "S112",
    start: F(2980),
    end: F(3094),
    set: "campus_quad",
    lighting: "campus_day",
    setOpts: { mode: "day" },
    camera: { from: [0, 1.40, 3.05], to: [0, 1.38, 2.45], lookFrom: [0, 1.30, -0.1], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.75, aperture: 0.00020, maxblur: 0.0044 },
    actors: [
      {
        id: "reed_richards",
        pos: [0, 0, -0.1],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "present_right", gazeX: 0.20 },
            { at: 2.3, expression: "worried", mouth: "wavy_nervous", arms: "present_both", gazeX: 0.0, shakeHead: true },
          ]),
        }),
      },
    ],
  },

  // S113 (128.92s - 130.58s): "None of it was true." — Bright hospital ward 2-shot: Nurse left ("not true"), stubborn Victor right!
  {
    id: "S113",
    start: F(3094),
    end: F(3134),
    set: "hospital_clinic",
    lighting: "hospital_day",
    setOpts: { mode: "ward", showBed: false, showScreen: false },
    camera: { from: [0.0, 1.46, 3.85], to: [0.0, 1.44, 3.45], lookFrom: [0.0, 1.34, -0.15], fov: 36, ease: "linear" },
    actors: [
      {
        id: "hospital_nurse",
        pos: [-0.88, 0, -0.15],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "present_right", gazeX: 0.58 },
            { at: 0.85, expression: "sad", mouth: "frown", arms: "hold_left", prop: "clipboard", propHand: "left", gazeX: 0.62, shakeHead: true },
          ]),
        }),
      },
      {
        id: "bandaged_victor",
        pos: [0.88, 0, -0.15],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "neutral", arms: "arms_crossed", gazeX: -0.58 },
            { at: 0.85, expression: "angry", mouth: "neutral", arms: "fists_clenched", gazeX: -0.65, shiver: 0.18 },
          ]),
        }),
      },
    ],
  },

  // S114 (130.58s - 132.58s): "Yet Victor believed it then," — Dramatic Emerald Stained-Glass Doom Throne Reveal!
  {
    id: "S114",
    start: F(3134),
    end: F(3182),
    set: "baron_castle",
    lighting: "doom_throne_green",
    setOpts: { variant: "doom_green" },
    camera: { from: [0, 1.56, 4.35], to: [0, 1.82, 3.25], lookFrom: [0, 1.85, -1.65], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0.56, -1.55],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "neutral", mouth: "neutral", arms: "throne_rest", gazeX: 0.0 },
            { at: 1.0, view: "seated", expression: "angry", mouth: "neutral", arms: "throne_rest", gazeX: 0.0, headTilt: -0.04 },
          ]),
        }),
      },
    ],
  },

  // S115 (132.58s - 134.83s): "and he has believed it ever since." — Cloaked bandaged Victor departing night harbor!
  {
    id: "S115",
    start: F(3182),
    end: F(3236),
    set: "harbor_dean",
    lighting: "harbor_dusk",
    setOpts: { mode: "harbor" },
    camera: { from: [0.25, 1.55, 4.95], to: [-0.25, 1.50, 4.35], lookFrom: [-0.15, 1.45, -1.0], fov: 38, ease: "linear" },
    actors: [
      {
        id: "sailor_cap",
        pos: [-2.15, 0, -0.3],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "point_right", gazeX: 0.55 },
            { at: 1.1, expression: "worried", mouth: "frown", arms: "hands_on_hips", gazeX: 0.50 },
          ]),
        }),
      },
      {
        id: "bandaged_victor_cloaked",
        animate: (tCam, tRig) => ({
          pos: [0.95 - tCam * 0.42, 0, 0.25],
          rotY: -0.25,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "neutral", arms: "hold_right", prop: "cloak_bundle", propHand: "right", gazeX: -0.35, waddle: 0.52 },
          ]),
        }),
      },
    ],
  },

  // S116 (134.83s - 136.83s): "He left America," — Cloaked Victor striding briskly through sunlit European village!
  {
    id: "S116",
    start: F(3236),
    end: F(3284),
    set: "latveria_town",
    lighting: "latveria_town",
    setOpts: { mode: "day" },
    camera: { from: [-0.45, 1.54, 4.75], to: [0.25, 1.50, 4.25], lookFrom: [0.05, 1.40, -0.6], fov: 38, ease: "linear" },
    actors: [
      {
        id: "bandaged_victor_cloaked",
        animate: (tCam, tRig) => ({
          pos: [-1.75 + tCam * 0.72, 0, 0.35],
          rotY: 0.22,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "neutral", arms: "hold_right", prop: "cloak_bundle", propHand: "right", gazeX: 0.45, waddle: 0.56 },
          ]),
        }),
      },
      {
        id: "villager_man",
        pos: [0.35, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "hands_on_hips", gazeX: -0.45 },
            { at: 0.9, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.10, shiver: 0.14 },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [1.75, 0, -0.45],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "relaxed", gazeX: -0.55 },
            { at: 1.0, expression: "shock", mouth: "shock_o", arms: "face_cover", gazeX: -0.25 },
          ]),
        }),
      },
    ],
  },

  // S117 (136.83s - 139.00s): "and kept moving." — Cloaked bandaged Victor marching into snowy mountains toward Tibet!
  {
    id: "S117",
    start: F(3284),
    end: F(3336),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "snowstorm", snowIntensity: 0.85 },
    camera: { from: [0, 1.62, 5.45], to: [0, 1.72, 6.25], lookFrom: [0, 1.48, -1.4], fov: 39, ease: "linear" },
    actors: [
      {
        id: "bandaged_victor_cloaked",
        animate: (tCam, tRig) => ({
          pos: [0.15 + tCam * 0.24, 0, 0.25 - tCam * 0.35],
          rotY: 0.12,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "neutral", arms: "hold_right", prop: "cloak_bundle", propHand: "right", gazeX: 0.10, waddle: 0.45 },
          ]),
        }),
      },
    ],
  },
];
