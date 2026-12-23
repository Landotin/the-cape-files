// Chapter 4 Manifest: Tibet, The Forged Iron Mask, Becoming Doctor Doom & King of Latveria
// Exact duration: 159.0s @ 24fps = 3816 frames (`F(0)..F(3816)`), synchronized to WhisperX `narration_p4.json`.
// 100% 12fps multi-beat pantomime acting (`actBeats`), Hand-FK prop bindings, and bespoke Tibetan/Doomstadt/Doombot sets.

import { actBeats } from "../../../engine/rig/acting_presets.js";

const F = (n) => n / 24;

export const PHASE4_SHOTS = [
  // ==================== ACT 4A: WANDERING THE WORLD, TIBET COLLAPSE & THE MONASTERY ====================

  // S118 (0.00s - 2.50s): "He traveled the globe, searching" — 5-Layer Twilight Harbor Pier, huddled bandaged Victor departing
  {
    id: "S118",
    start: F(0),
    end: F(60),
    set: "harbor_dean",
    lighting: "harbor_dusk_ch4",
    setOpts: { mode: "harbor" },
    camera: { from: [0.15, 1.82, 6.25], to: [-0.18, 1.74, 5.55], lookFrom: [0.10, 1.65, -2.5], fov: 40, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_travel",
        animate: (tCam, tRig) => ({
          pos: [-0.45 + tCam * 0.25, 0, 0.55],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sad", mouth: "frown", arms: "arms_crossed", gazeX: -0.25, waddle: 0.36 },
            { at: 1.2, expression: "stern", mouth: "frown", arms: "arms_crossed", gazeX: 0.20, waddle: 0.36 },
          ]),
        }),
      },
      {
        id: "sailor_cap",
        pos: [-2.85, 0, 0.15],
        rotY: 0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "frown", arms: "hands_on_hips", gazeX: 0.45, headTilt: -0.05 },
          ]),
        }),
      },
    ],
  },

  // S119 (2.50s - 5.08s): "for anyone who could teach him something new." — Town square strangers shrugging at Victor
  {
    id: "S119",
    start: F(60),
    end: F(122),
    set: "latveria_town",
    lighting: "latveria_dusk_tyranny",
    camera: { from: [-1.6, 1.72, 5.4], to: [-0.8, 1.68, 4.9], lookFrom: [0.05, 1.15, 0.1], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_travel",
        pos: [-1.45, 0, 0.35],
        rotY: 0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "plead_forward", gazeX: 0.45, talk: true },
            { at: 1.3, expression: "annoyed", mouth: "frown", arms: "present_right", gazeX: 0.50 },
          ]),
        }),
      },
      {
        id: "villager_man",
        pos: [0.25, 0, -0.25],
        rotY: -0.20,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "present_both", gazeX: -0.4, shakeHead: true },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [1.85, 0, 0.15],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "o_small", arms: "face_cover", gazeX: -0.5, shiver: 0.12 },
          ]),
        }),
      },
    ],
  },

  // S120 (5.08s - 7.75s): "At last, he scaled the frozen peaks of Tibet," — Blizzard mountain slog with walking stick
  {
    id: "S120",
    start: F(122),
    end: F(186),
    set: "snow_mountain",
    lighting: "tibet_snow_twilight",
    setOpts: { mode: "mountain_pines" },
    camera: { from: [1.8, 1.85, 6.2], to: [0.35, 1.55, 4.7], lookFrom: [0.1, 1.05, 0.1], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_travel",
        animate: (tCam, tRig) => ({
          pos: [-1.1 + tCam * 0.45, 0, 0.4 - tCam * 0.12],
          rotY: 0.15,
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sad", mouth: "frown", arms: "hold_left", prop: "walking_stick", propHand: "left", waddle: 0.45, shiver: 0.30 },
            { at: 1.4, expression: "worried", mouth: "gritted", arms: "hold_left", prop: "walking_stick", propHand: "left", waddle: 0.25, shiver: 0.42 },
          ], { poseOverrides: { bodyLean: 0.10 } }),
        }),
      },
    ],
  },

  // S121 (7.75s - 10.67s): "and collapsed in the snow." — Victor stumbles face-down into deep Tibetan drift
  {
    id: "S121",
    start: F(186),
    end: F(256),
    set: "snow_mountain",
    lighting: "tibet_snow_twilight",
    setOpts: { mode: "mountain_pines" },
    camera: { from: [0.15, 1.50, 4.9], to: [-0.20, 1.18, 3.85], lookFrom: [-0.15, 0.45, 0.15], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_travel",
        animate: (tCam, tRig) => {
          const drop = Math.min(1, Math.max(0, (tCam - 0.35) / 0.55));
          const easeDrop = 1 - Math.pow(1 - drop, 3);
          return {
            pos: [-0.15 + easeDrop * 0.25, easeDrop * 0.24, 0.20],
            pose: actBeats(tCam, tRig, [
              { at: 0, expression: "worried", mouth: "o_small", arms: "plead_forward", shiver: 0.38 },
              { at: 0.75, expression: "sleep", mouth: "sad_deep", blink: 1.0, arms: "relaxed", shiver: 0.22 },
            ], {
              poseOverrides: {
                bodyLean: easeDrop * 1.44,
                waddle: 0,
                idleSway: easeDrop > 0.8 ? 0.005 : 0.025,
              },
            }),
          };
        },
      },
    ],
  },

  // S122 (10.67s - 14.25s): "An ancient order of mountain monks found him there." — Wide Dzong Monastery reveal!
  {
    id: "S122",
    start: F(256),
    end: F(342),
    set: "tibetan_monastery",
    lighting: "monastery_day",
    setOpts: { mode: "courtyard" },
    camera: { from: [0, 3.15, 10.6], to: [0, 2.25, 8.2], lookFrom: [0, 2.15, -3.5], fov: 42, ease: "easeOutCubic" },
    actors: [
      {
        id: "monk_elder",
        pos: [-1.45, 0, -0.35],
        rotY: 0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "o_small", arms: "hold_left", prop: "broom", propHand: "left", gazeX: 0.45 },
            { at: 1.5, expression: "worried", mouth: "open_happy", arms: "plead_forward", gazeX: 0.45, nod: true },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [1.35, 0, -0.15],
        rotY: -0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "present_left", gazeX: -0.5, talk: true },
          ]),
        }),
      },
      {
        id: "bandaged_victor_travel",
        pos: [0.05, 0.22, 0.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "sleep", mouth: "neutral", blink: 1.0, arms: "relaxed", shiver: 0.16 },
          ], { poseOverrides: { bodyLean: 1.46, idleSway: 0.004 } }),
        }),
      },
    ],
  },

  // S123 (14.25s - 19.17s): "For centuries, they had guarded forgotten arts of sorcery and metallurgy." — Temple Study gold magic!
  {
    id: "S123",
    start: F(342),
    end: F(460),
    set: "tibetan_monastery",
    lighting: "monastery_study",
    setOpts: { mode: "study", showMagicSigil: false },
    camera: { from: [-0.95, 1.48, 4.35], to: [0.55, 1.44, 3.95], lookFrom: [0, 1.08, -0.5], fov: 36, ease: "easeInOutSine" },
    actors: [
      {
        id: "monk_elder",
        pos: [-1.15, 0, -0.45],
        rotY: 0.18,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", mouth: "smile", arms: "cast_right", prop: "gold_spark", propHand: "right", magicGlow: 1.0 + Math.sin(tRig * 6) * 0.25 },
            { at: 2.2, expression: "smug", mouth: "smile", arms: "cast_right", prop: "gold_spark", propHand: "right", magicGlow: 1.35 },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [0.45, 0, -0.15],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "relaxed", gazeX: -0.55 },
            { at: 1.6, expression: "happy", mouth: "open_happy", arms: "present_left", gazeX: -0.5, nod: true },
          ]),
        }),
      },
      {
        id: "monk_smith",
        pos: [2.05, 0, -0.85],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "neutral", arms: "hold_right", prop: "forge_hammer", propHand: "right", gazeX: -0.4 },
          ]),
        }),
      },
    ],
  },

  // S124 (19.17s - 22.58s): "They sheltered Victor and shared everything they knew." — Monastery steps teaching scroll
  {
    id: "S124",
    start: F(460),
    end: F(542),
    set: "tibetan_monastery",
    lighting: "monastery_day",
    setOpts: { mode: "courtyard" },
    camera: { from: [0.4, 1.72, 5.1], to: [-0.2, 1.65, 4.35], lookFrom: [-0.15, 1.20, -0.6], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "monk_elder",
        pos: [-1.45, 0, -0.45],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "hold_left", prop: "ancient_scroll", propHand: "left", gazeX: 0.45, talk: true },
          ]),
        }),
      },
      {
        id: "bandaged_victor_monk",
        pos: [0.15, 0, -0.25],
        rotY: -0.18,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "hold_right", prop: "ancient_scroll", propHand: "right", gazeX: -0.4, nod: true },
            { at: 1.8, expression: "stern", mouth: "smug", arms: "hold_right", prop: "ancient_scroll", propHand: "right", gazeX: -0.2 },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [1.85, 0, -0.75],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "hold_left", prop: "broom", propHand: "left", gazeX: -0.4 },
          ]),
        }),
      },
    ],
  },

  // S125 (22.58s - 27.25s): "Soon enough, the student surpassed every teacher in the temple." — Emerald sorcery surge!
  {
    id: "S125",
    start: F(542),
    end: F(654),
    set: "tibetan_monastery",
    lighting: "monastery_study",
    setOpts: { mode: "study", showMagicSigil: true },
    camera: { from: [0, 1.78, 5.4], to: [0.1, 1.62, 4.1], lookFrom: [0.05, 1.25, -0.4], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_monk",
        pos: [0.10, 0, -0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "smug", arms: "hold_right_high", prop: "green_spark", propHand: "right", magicGlow: 1.2 },
            { at: 1.4, expression: "angry", mouth: "grin_teeth", arms: "cast_right", prop: "green_spark", propHand: "right", magicGlow: 1.75 },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [-1.85, 0, -0.55],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "o_small", arms: "present_right", gazeX: 0.55 },
            { at: 1.4, expression: "scared", mouth: "shock_o", arms: "panic_up", gazeX: 0.55, shiver: 0.25 },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [1.95, 0, -0.45],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: -0.55, shiver: 0.22 },
          ]),
        }),
      },
    ],
  },

  // S126 (27.25s - 31.75s): "Before long, the monks themselves began calling him Master." — Bowing courtyard monks
  {
    id: "S126",
    start: F(654),
    end: F(762),
    set: "tibetan_monastery",
    lighting: "monastery_day",
    setOpts: { mode: "courtyard" },
    camera: { from: [1.35, 1.65, 5.2], to: [0.65, 1.58, 4.3], lookFrom: [-0.2, 1.15, -0.8], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_monk",
        pos: [1.35, 0, 0.75],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "arms_crossed" },
            { at: 2.0, view: "back", arms: "hands_on_hips" },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [-1.45, 0, -0.85],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", mouth: "neutral", arms: "plead_forward", headTilt: 0.22, nod: true },
          ], { poseOverrides: { bodyLean: 0.14 } }),
        }),
      },
      {
        id: "monk_young",
        pos: [-0.25, 0, -1.05],
        rotY: 0.15,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "smile", arms: "plead_forward", headTilt: 0.24, nod: true },
          ], { poseOverrides: { bodyLean: 0.15 } }),
        }),
      },
      {
        id: "monk_smith",
        pos: [-2.45, 0, -0.45],
        rotY: 0.40,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "neutral", arms: "plead_forward", headTilt: 0.18 },
          ], { poseOverrides: { bodyLean: 0.12 } }),
        }),
      },
    ],
  },

  // ==================== ACT 4B: THE FORGE, WHITE-HOT MASK & DOCTOR DOOM ====================

  // S127 (31.75s - 34.33s): "Then he gave them a final order." — Victor pointing sternly right in courtyard
  {
    id: "S127",
    start: F(762),
    end: F(824),
    set: "tibetan_monastery",
    lighting: "monastery_day",
    setOpts: { mode: "courtyard" },
    camera: { from: [-0.35, 1.55, 3.85], to: [-0.15, 1.52, 3.35], lookFrom: [-0.1, 1.25, -0.2], fov: 32, ease: "easeOutCubic" },
    actors: [
      {
        id: "bandaged_victor_monk",
        pos: [-0.55, 0, 0.15],
        rotY: 0.20,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "gritted", arms: "point_right", gazeX: 0.45, talk: true },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [1.15, 0, -0.35],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "plead_forward", gazeX: -0.45, nod: true },
          ]),
        }),
      },
    ],
  },

  // S128 (34.33s - 38.67s): "Forge a suit of armor to encase every inch of his body," — Blacksmith forge + Blueprint + Tool Wall
  {
    id: "S128",
    start: F(824),
    end: F(928),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: false, showArmorStand: true },
    camera: { from: [1.55, 2.02, 5.45], to: [-0.35, 1.92, 4.95], lookFrom: [0.0, 1.65, -1.6], fov: 40, ease: "easeInOutSine" },
    actors: [
      {
        id: "bandaged_victor_monk",
        pos: [-2.25, 0, -0.45],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "neutral", arms: "present_right", gazeX: 0.45, talk: true },
            { at: 2.0, expression: "cold", mouth: "smug", arms: "point_right", gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "monk_smith",
        pos: [1.55, 0, -0.35],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "chin_think", gazeX: -0.40 },
            { at: 1.8, expression: "stern", mouth: "gritted", arms: "hold_right_high", prop: "forge_hammer", propHand: "right", bounce: 1 },
          ]),
        }),
      },
    ],
  },

  // S129 (38.67s - 43.25s): "and hammer an iron mask to seal away his face." — Tight Blueprint pan down to hot mask & armored Victor
  {
    id: "S129",
    start: F(928),
    end: F(1038),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: true, showArmorStand: true },
    camera: { from: [-1.45, 2.95, 1.68], to: [0.35, 1.72, 4.15], lookFrom: [-1.52, 2.92, -3.12], lookTo: [0.35, 1.56, -0.82], fov: 34, ease: "easeInOutCubic" },
    actors: [
      {
        id: "monk_smith",
        pos: [-0.95, 0, -0.65],
        rotY: 0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "gritted", arms: "hold_right_high", prop: "forge_hammer", propHand: "right", bounce: 1 },
          ]),
        }),
      },
      {
        id: "bandaged_victor_armored",
        pos: [2.05, 0, -0.25],
        rotY: -0.32,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "cold", mouth: "smug", arms: "arms_crossed", gazeX: -0.45 },
            { at: 2.2, expression: "stern", mouth: "neutral", arms: "present_left", gazeX: -0.5 },
          ]),
        }),
      },
    ],
  },

  // S130 (43.25s - 48.17s): "The monks shaped the glowing iron and warned him to let it cool." — Urgent warning around anvil!
  {
    id: "S130",
    start: F(1038),
    end: F(1156),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: true, showArmorStand: true },
    camera: { from: [0.1, 1.62, 5.05], to: [0.2, 1.56, 4.4], lookFrom: [0.1, 1.28, -0.6], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "monk_elder",
        pos: [-2.25, 0, -0.45],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: 0.55, talk: true },
            { at: 2.2, expression: "scared", mouth: "shock_o", arms: "panic_up", gazeX: 0.55, shiver: 0.2 },
          ]),
        }),
      },
      {
        id: "monk_smith",
        pos: [-1.15, 0, -0.35],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "shout", arms: "present_right", gazeX: 0.55, talk: true },
            { at: 2.0, expression: "scared", mouth: "open_happy", talkMouth: "shock_o", arms: "plead_forward", gazeX: 0.55, talk: true },
          ]),
        }),
      },
      {
        id: "bandaged_victor_armored",
        pos: [1.85, 0, -0.20],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "smug", arms: "present_left", gazeX: -0.55 },
            { at: 2.4, expression: "angry", mouth: "gritted", arms: "hold_left", gazeX: -0.55 },
          ]),
        }),
      },
    ],
  },

  // S131 (48.17s - 50.58s): "Victor refused to wait." — Hero macro close-up of sculpted molten mask + clamps + hanging forge tools!
  {
    id: "S131",
    start: F(1156),
    end: F(1214),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: true, showArmorStand: false },
    camera: { from: [0.35, 1.82, 2.25], to: [0.34, 1.76, 1.55], lookFrom: [0.35, 1.76, -0.77], fov: 32, ease: "easeInCubic" },
    actors: [
      {
        id: "bandaged_victor_armored",
        pos: [1.58, 0, -1.18],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "gritted", arms: "hold_left_high", gazeX: -0.45, talk: true },
          ]),
        }),
      },
    ],
  },

  // S132 (50.58s - 55.17s): "He pressed the white-hot steel straight onto his skin." — Iconic back-view sear flash!
  {
    id: "S132",
    start: F(1214),
    end: F(1324),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: false, showArmorStand: true },
    camera: {
      from: [0.15, 1.55, 4.1],
      to: [0.15, 1.48, 3.15],
      lookFrom: [0.15, 1.25, -0.6],
      fov: 35,
      ease: "easeOutCubic",
      shake: { at: 1.75, dur: 0.45, amp: 0.12 },
    },
    overlays: [{ type: "flash", at: 1.75, dur: 0.42, color: "#ff8c28", maxAlpha: 0.78 }],
    actors: [
      {
        id: "bandaged_victor_armored",
        pos: [0.25, 0, 0.35],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            {
              at: 0,
              view: "back",
              prop: "iron_mask_hot",
              propHand: "right",
              leftArm: { shoulder: 1.85, elbow: 0.80, hand: "grip" },
              rightArm: { shoulder: -1.95, elbow: -0.82, hand: "grip" },
            },
            {
              at: 1.70,
              view: "back",
              prop: "iron_mask_hot",
              propHand: "right",
              leftArm: { shoulder: 2.25, elbow: 1.02, hand: "grip" },
              rightArm: { shoulder: -2.28, elbow: -1.04, hand: "grip" },
              shiver: 0.55,
            },
          ]),
        }),
      },
      {
        id: "monk_smith",
        pos: [-1.25, 0, -0.85],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.3, shiver: 0.35 },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [1.65, 0, -0.75],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "shock_o", arms: "face_cover", gazeX: -0.3, shiver: 0.35 },
          ]),
        }),
      },
    ],
  },

  // S133 (55.17s - 59.92s): "Whatever his face had looked like before, it was gone forever." — Stunned silence post-mask!
  {
    id: "S133",
    start: F(1324),
    end: F(1438),
    set: "tibetan_forge",
    lighting: "tibetan_forge_glow",
    setOpts: { maskOnAnvil: false, showArmorStand: true },
    camera: { from: [0.15, 1.52, 3.6], to: [0.25, 1.65, 4.9], lookFrom: [0.15, 1.25, -0.4], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0.20, 0, 0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "cold", mouth: "neutral", headTilt: 0.16, arms: "fists_clenched" },
            { at: 2.0, expression: "angry", mouth: "neutral", headTilt: -0.02, arms: "fists_clenched", gazeX: 0.05 },
          ]),
        }),
      },
      {
        id: "monk_smith",
        pos: [-1.45, 0, -0.75],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "wavy_nervous", arms: "face_cover", gazeX: 0.4, shiver: 0.2 },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [1.75, 0, -0.65],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "o_small", arms: "plead_forward", gazeX: -0.45, shiver: 0.15 },
          ]),
        }),
      },
    ],
  },

  // S134 (59.92s - 63.83s): "That day, Victor von Doom died." — Moonlit snow monastery steps silhouette reveal
  {
    id: "S134",
    start: F(1438),
    end: F(1532),
    set: "tibetan_monastery",
    lighting: "monastery_night_reveal",
    setOpts: { mode: "courtyard_night", night: true },
    camera: { from: [0, 1.85, 6.8], to: [0, 1.65, 5.4], lookFrom: [0, 1.35, -0.6], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0, 0.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "cold", arms: "arms_crossed", gazeX: 0 },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [-2.15, 0, -0.65],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: 0.5 },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [2.15, 0, -0.65],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "o_small", arms: "relaxed", gazeX: -0.5 },
          ]),
        }),
      },
    ],
  },

  // S135 (63.83s - 68.83s): "In his place rose a title forged to make the whole world tremble." — Dramatic low push-in
  {
    id: "S135",
    start: F(1532),
    end: F(1652),
    set: "tibetan_monastery",
    lighting: "monastery_night_reveal",
    setOpts: { mode: "courtyard_night", night: true },
    camera: { from: [0.3, 1.15, 4.4], to: [0, 1.45, 2.75], lookFrom: [0, 1.25, 0], fov: 33, ease: "easeInOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0, 0.20],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", arms: "fists_clenched", gazeX: 0 },
            { at: 1.8, expression: "angry", arms: "cast_right", prop: "green_spark", propHand: "right", magicGlow: 1.4 },
          ]),
        }),
      },
    ],
  },

  // S136 (68.83s - 72.33s): "Doctor Doom. He did not look far for it." — Cosmic space globe + crisp 2D "doctor doom" callout!
  {
    id: "S136",
    start: F(1652),
    end: F(1736),
    set: "space_globe",
    lighting: "doom_name_space",
    camera: { from: [0, 0.35, 8.8], to: [0, 0.45, 7.6], lookFrom: [0, 0.35, 0], fov: 37, ease: "easeOutCubic" },
    overlays: [
      {
        type: "callout",
        text: "doctor doom",
        triggerTime: 0.22,
        x: 0.25,
        y: 0.44,
        color: "#F6F5F0",
        fontSize: 70,
        arrowStart: [0.35, 0.49],
        arrowCtrl: [0.40, 0.56],
        arrowEnd: [0.46, 0.54],
      },
    ],
    actors: [
      {
        id: "doctor_doom",
        pos: [0.85, -0.85, 2.6],
        rotY: -0.15,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", arms: "hands_on_hips", gazeX: -0.15 },
            { at: 1.5, expression: "angry", arms: "present_left", gazeX: 0 },
          ]),
        }),
      },
    ],
  },

  // S137 (72.33s - 75.33s): "Doom was already his surname." — Cut to WERNER VON DOOM snow gravestone!
  {
    id: "S137",
    start: F(1736),
    end: F(1808),
    set: "snow_mountain",
    lighting: "monastery_day",
    setOpts: { mode: "graveyard_day" },
    camera: { from: [-1.15, 1.38, 3.85], to: [-1.32, 1.32, 2.35], lookFrom: [-1.35, 1.25, -0.2], fov: 33, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0.65, 0, 0.35],
        rotY: -0.45,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "cold", arms: "relaxed", gazeX: -0.45, headTilt: 0.08 },
          ]),
        }),
      },
    ],
  },

  // S138 (75.33s - 81.92s): "And technically, he was never even a doctor. He had been kicked out of college before graduation."
  {
    id: "S138",
    start: F(1808),
    end: F(1966),
    set: "harbor_dean",
    lighting: "dean_office_warm",
    setOpts: { mode: "dean_office" },
    camera: { from: [0.45, 1.88, 5.8], to: [0.25, 1.82, 5.1], lookFrom: [0.2, 1.45, -0.1], fov: 37, ease: "easeOutCubic" },
    actors: [
      {
        id: "university_dean",
        pos: [-0.65, 0.56, -0.25],
        rotY: 0.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", mouth: "gritted", arms: "hold_left_high", prop: "expulsion_paper", propHand: "left", gazeX: 0.45, talk: true },
            { at: 2.6, expression: "angry", mouth: "shout", arms: "point_right", prop: "expulsion_paper", propHand: "left", gazeX: 0.5, talk: true },
          ]),
        }),
      },
      {
        id: "college_victor",
        pos: [2.25, 0, 1.55],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "gritted", arms: "arms_crossed", gazeX: -0.45 },
          ]),
        }),
      },
    ],
  },

  // S139 (81.92s - 86.75s): "Still, nobody has ever been reckless enough to point that out." — Monks nervous hush gag!
  {
    id: "S139",
    start: F(1966),
    end: F(2082),
    set: "tibetan_monastery",
    lighting: "monastery_night_reveal",
    setOpts: { mode: "courtyard_night", night: true },
    camera: { from: [0, 1.62, 5.1], to: [0, 1.56, 4.45], lookFrom: [0, 1.25, -0.2], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0, 0.10],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "cold", arms: "arms_crossed", gazeX: -0.38 },
            { at: 1.8, expression: "stern", arms: "arms_crossed", gazeX: 0.38 },
            { at: 3.4, expression: "cold", arms: "hands_on_hips", gazeX: 0 },
          ]),
        }),
      },
      {
        id: "monk_young",
        pos: [-1.55, 0, -0.35],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "point_right", gazeX: 0.45 },
            { at: 1.5, expression: "scared", mouth: "wavy_nervous", arms: "relaxed", gazeX: -0.3, shiver: 0.25 },
          ]),
        }),
      },
      {
        id: "monk_elder",
        pos: [1.55, 0, -0.35],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: -0.45, shakeHead: true },
            { at: 2.0, expression: "scared", mouth: "grin_teeth", arms: "relaxed", gazeX: 0.2, blink: 0 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 4C: RETURN TO LATVERIA, CORONATION & DOOMSTADT ====================

  // S140 (86.75s - 90.08s): "At last, Doom returned home." — Cloaked Doom striding down Latverian snow road toward mountain castle!
  {
    id: "S140",
    start: F(2082),
    end: F(2162),
    set: "snow_mountain",
    lighting: "monastery_day",
    setOpts: { mode: "castle_road_day" },
    camera: { from: [1.85, 1.82, 5.25], to: [1.75, 1.72, 4.15], lookFrom: [1.45, 2.55, -8.5], fov: 41, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        animate: (tCam, tRig) => ({
          pos: [1.95, 0, 1.35 - tCam * 0.42],
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "fists_clenched", waddle: 0.40 },
          ]),
        }),
      },
    ],
  },

  // S141 (90.08s - 95.33s): "Latveria was still ruled by the same tyrants who had hunted his family." — Oppressed villagers
  {
    id: "S141",
    start: F(2162),
    end: F(2288),
    set: "latveria_town",
    lighting: "latveria_dusk_tyranny",
    camera: { from: [-1.4, 1.75, 5.8], to: [0.95, 1.70, 5.2], lookFrom: [0, 1.25, 0], fov: 37, ease: "easeInOutSine" },
    actors: [
      {
        id: "guard_latveria",
        instanceId: "guard_1",
        pos: [0.85, 0, 0.20],
        rotY: -0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", mouth: "shout", arms: "hold_left", prop: "sword", propHand: "left", gazeX: -0.45, talk: true },
          ]),
        }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_2",
        pos: [2.25, 0, -0.15],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", mouth: "gritted", arms: "point_left", gazeX: -0.5 },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [-1.65, 0, 0.25],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "shock_o", arms: "panic_up", gazeX: 0.5, shiver: 0.32 },
          ]),
        }),
      },
      {
        id: "villager_man",
        pos: [-0.55, 0, -0.30],
        rotY: 0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "face_cover", gazeX: 0.45, shiver: 0.26 },
          ]),
        }),
      },
    ],
  },

  // S142 (95.33s - 97.67s): "Doom removed them," — Emerald throne-room takeover blast sending Baron fleeing!
  {
    id: "S142",
    start: F(2288),
    end: F(2344),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "baron_wood" },
    camera: {
      from: [-0.4, 1.88, 6.2],
      to: [0.15, 1.75, 5.2],
      lookFrom: [0, 1.35, -0.5],
      fov: 38,
      ease: "easeOutCubic",
      shake: { at: 0.85, dur: 0.36, amp: 0.14 },
    },
    overlays: [{ type: "flash", at: 0.85, dur: 0.34, color: "#68ff9a", maxAlpha: 0.85 }],
    actors: [
      {
        id: "doctor_doom",
        pos: [-1.75, 0, 0.75],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "angry", arms: "cast_right", prop: "green_spark", propHand: "right", magicGlow: 1.9, gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "the_baron",
        pos: [0.15, 0.15, 0.25],
        animate: (tCam, tRig) => {
          const hit = tCam >= 0.85 ? (tCam - 0.85) : 0;
          return {
            pos: [0.15 + hit * 1.45, 0.15 + Math.sin(Math.min(1, hit * 2) * Math.PI) * 0.65, 0.25],
            pose: actBeats(tCam, tRig, [
              { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: -0.5 },
              { at: 0.85, expression: "scared", mouth: "shout", arms: "panic_up", shiver: 0.45 },
            ], { poseOverrides: { bodyLean: hit * 0.42 } }),
          };
        },
      },
      {
        id: "guard_latveria",
        pos: [2.15, 0, -0.35],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "scared", mouth: "shock_o", arms: "panic_up", gazeX: -0.5, shiver: 0.35 },
          ]),
        }),
      },
    ],
  },

  // S143 (97.67s - 100.33s): "and placed the crown on his own head." — Crown lift + seamless gold flash snap onto hood!
  {
    id: "S143",
    start: F(2344),
    end: F(2408),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [0, 1.62, 4.4], to: [0, 1.72, 3.45], lookFrom: [0, 1.56, -0.22], fov: 35, ease: "easeOutCubic" },
    overlays: [{ type: "flash", at: 1.25, dur: 0.32, color: "#ffe170", maxAlpha: 0.78 }],
    actors: [
      {
        id: "doctor_doom",
        animate: (tCam, tRig) => ({
          visible: tCam < 1.25,
          pos: [0, 0.46, -0.22],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", arms: "hold_right_high", prop: "crown_prop", propHand: "right", gazeX: 0 },
          ]),
        }),
      },
      {
        id: "doctor_doom_crowned",
        animate: (tCam, tRig) => ({
          visible: tCam >= 1.25,
          pos: [0, 0.46, -0.22],
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", arms: "hands_on_hips", gazeX: 0 },
          ]),
        }),
      },
    ],
  },

  // S144 (100.33s - 103.25s): "Surprisingly, he ruled well." — Regal crowned Doom seated unclipped on emerald cathedral throne
  {
    id: "S144",
    start: F(2408),
    end: F(2478),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [-0.75, 1.68, 5.15], to: [0.55, 1.64, 4.55], lookFrom: [0, 1.38, -0.22], fov: 36, ease: "easeInOutSine" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0.46, -0.22],
        scale: 1.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "happy_closed", arms: "throne_rest", nod: true },
            { at: 1.4, view: "seated", expression: "smug", arms: "present_right" },
          ]),
        }),
      },
    ],
  },

  // S145 (103.25s - 106.50s): "Under Doom, nobody in Latveria starved," — Cozy sunlit village bread feast!
  {
    id: "S145",
    start: F(2478),
    end: F(2556),
    set: "doomstadt_square",
    lighting: "doomstadt_festival",
    setOpts: { mode: "feast" },
    camera: { from: [-1.1, 1.78, 4.8], to: [0.9, 1.74, 4.6], lookFrom: [0, 1.28, -0.2], fov: 36, ease: "easeInOutSine" },
    actors: [
      {
        id: "villager_man",
        pos: [-1.25, 0, -0.65],
        rotY: 0.18,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "hold_right_high", prop: "bread_loaf", propHand: "right", bounce: 1 },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [0.25, 0, -0.65],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", mouth: "grin_teeth", arms: "wave_right", wave: true, talk: true },
          ]),
        }),
      },
      {
        id: "villager_girl",
        pos: [1.65, 0.38, -0.58],
        rotY: -0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "hold_left_high", prop: "bread_loaf", propHand: "left", bounce: 1 },
          ]),
        }),
      },
    ],
  },

  // S146 (106.50s - 109.00s): "and crime vanished overnight." — Peaceful sunlit plaza w/ polite guard saluting villagers
  {
    id: "S146",
    start: F(2556),
    end: F(2616),
    set: "latveria_town",
    lighting: "doomstadt_festival",
    camera: { from: [0.95, 1.85, 6.2], to: [-0.35, 1.78, 5.4], lookFrom: [0, 1.25, -0.3], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "guard_latveria",
        pos: [-1.55, 0, -0.35],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "wave_right", wave: true, gazeX: 0.4 },
          ]),
        }),
      },
      {
        id: "villager_elder",
        pos: [0.25, 0, 0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", mouth: "smile", arms: "hold_left", prop: "bread_loaf", propHand: "left", nod: true },
          ]),
        }),
      },
      {
        id: "villager_curly",
        pos: [1.85, 0, -0.25],
        rotY: -0.20,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "present_both", gazeX: -0.35 },
          ]),
        }),
      },
    ],
  },

  // S147 (109.00s - 113.50s): "His only price was absolute obedience forever." — Obedient nodding villagers & commanding Doom
  {
    id: "S147",
    start: F(2616),
    end: F(2724),
    set: "doomstadt_square",
    lighting: "doomstadt_festival",
    setOpts: { mode: "plaza", showStatue: true },
    camera: { from: [-1.25, 1.78, 6.4], to: [0.35, 1.70, 5.5], lookFrom: [0, 1.35, -0.5], fov: 38, ease: "easeInOutSine" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [-1.95, 0, 0.45],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "stern", arms: "point_right", gazeX: 0.45 },
            { at: 2.2, expression: "cold", arms: "hands_on_hips", gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "villager_man",
        pos: [-0.25, 0, 0.15],
        rotY: -0.15,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "grin_teeth", arms: "plead_forward", nod: true, gazeX: -0.4 },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [0.95, 0, 0.20],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "smile", arms: "plead_forward", nod: true, gazeX: -0.45 },
          ]),
        }),
      },
      {
        id: "villager_elder",
        pos: [2.15, 0, 0.10],
        rotY: -0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", mouth: "o_small", arms: "hands_on_hips", nod: true, gazeX: -0.5 },
          ]),
        }),
      },
    ],
  },

  // S148 (113.50s - 116.58s): "He renamed the capital Doomstadt," — Framed wooden-post arch banner swap HASSENSTADT -> DOOMSTADT!
  {
    id: "S148",
    start: F(2724),
    end: F(2798),
    set: "doomstadt_square",
    lighting: "doomstadt_festival",
    setOpts: (tCam) => ({ mode: "plaza", showStatue: false, bannerText: tCam < 1.15 ? "HASSENSTADT" : "DOOMSTADT" }),
    overlays: [{ type: "flash", at: 1.15, dur: 0.25, color: "#90ffb0", maxAlpha: 0.55 }],
    camera: { from: [0, 2.12, 6.95], to: [0, 2.32, 6.05], lookFrom: [0, 2.35, -2.0], fov: 40, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [2.15, 0, 0.25],
        rotY: -0.28,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", arms: "present_left", gazeX: -0.35 },
            { at: 1.2, expression: "happy_closed", arms: "wave_right", wave: true },
          ]),
        }),
      },
      {
        id: "villager_girl",
        pos: [-2.15, 0, 0.25],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: 1 },
          ]),
        }),
      },
    ],
  },

  // S149 (116.58s - 122.25s): "and invented a national holiday called Doomsday, celebrated whenever he felt like it."
  {
    id: "S149",
    start: F(2798),
    end: F(2934),
    set: "doomstadt_square",
    lighting: "doomstadt_festival",
    setOpts: { mode: "plaza", showStatue: false, bannerText: "HAPPY DOOM'S DAY!" },
    camera: { from: [0.65, 2.04, 6.75], to: [-0.45, 2.15, 5.75], lookFrom: [0, 2.25, -1.8], fov: 40, ease: "easeInOutSine" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0, -0.15],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", arms: "wave_right", wave: true },
            { at: 2.5, expression: "smug", arms: "present_both", bounce: 1 },
          ]),
        }),
      },
      {
        id: "villager_man",
        pos: [-1.85, 0, 0.25],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "hold_left_high", prop: "bread_loaf", propHand: "left", bounce: 1 },
          ]),
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [1.85, 0, 0.25],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, bounce: 1 },
          ]),
        }),
      },
      {
        id: "villager_girl",
        pos: [-3.15, 0, 0.45],
        rotY: 0.35,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: 1 },
          ]),
        }),
      },
    ],
  },

  // ==================== ACT 4D: THE DOOMBOT ARMY, DECOY GAG & AMERICA CLIFFHANGER ====================

  // S150 (122.25s - 125.08s): "Next, he built robots." — Doombot workshop tinkering w/ wrench beside open sparking gear workbench!
  {
    id: "S150",
    start: F(2934),
    end: F(3002),
    set: "doombot_factory",
    lighting: "doombot_factory_green",
    setOpts: { mode: "factory", showArmy: false, showOpenBench: true },
    camera: { from: [-0.85, 1.68, 5.05], to: [0.35, 1.62, 4.15], lookFrom: [0.35, 1.32, -0.6], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.85, 0, -0.15],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", arms: "hold_right_high", prop: "wrench", propHand: "right", gazeX: 0.45, talk: true },
          ]),
        }),
      },
      {
        id: "doombot",
        pos: [0.85, 0, -0.35],
        rotY: -0.12,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "neutral", arms: "relaxed", blink: 0, gazeX: 0 },
          ], { poseOverrides: { idleSway: 0.008 } }),
        }),
      },
    ],
  },

  // S151 (125.08s - 129.50s): "Hundreds of them, each an exact replica of himself." — Grand Doombot Army reveal!
  {
    id: "S151",
    start: F(3002),
    end: F(3108),
    set: "doombot_factory",
    lighting: "doombot_factory_green",
    setOpts: { mode: "factory", showArmy: true },
    camera: { from: [0, 1.85, 4.2], to: [0, 2.55, 7.6], lookFrom: [0, 1.55, -2.5], fov: 42, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0, 0.85],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "back", arms: "hands_on_hips" },
            { at: 2.0, view: "back", arms: "present_both" },
          ]),
        }),
      },
    ],
  },

  // S152 (129.50s - 133.17s): "They could appear in his place anywhere on Earth," — Cheerful Doombot on 5-Layer Harbor Pier!
  {
    id: "S152",
    start: F(3108),
    end: F(3196),
    set: "harbor_dean",
    lighting: "harbor_dusk_ch4",
    setOpts: { mode: "harbor" },
    camera: { from: [-0.35, 1.80, 5.85], to: [0.20, 1.72, 5.15], lookFrom: [0, 1.52, -1.2], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "doombot",
        pos: [0, 0, 0.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "happy_closed", arms: "wave_right", wave: true, gazeX: 0 },
          ]),
        }),
      },
      {
        id: "sailor_cap",
        pos: [-2.15, 0, -0.25],
        rotY: 0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "o_small", arms: "chin_think", gazeX: 0.45 },
          ]),
        }),
      },
      {
        id: "sailor_beard",
        pos: [2.15, 0, -0.25],
        rotY: -0.25,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: -0.45, shiver: 0.2 },
          ]),
        }),
      },
    ],
  },

  // S153 (133.17s - 136.17s): "and they served a clever second purpose." — Real Doom shrewdly rubbing chin beside twin bots
  {
    id: "S153",
    start: F(3196),
    end: F(3268),
    set: "doombot_factory",
    lighting: "doombot_factory_green",
    setOpts: { mode: "factory", showArmy: true },
    camera: { from: [0.95, 1.72, 5.3], to: [-0.20, 1.65, 4.65], lookFrom: [0, 1.32, -0.5], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0, 0.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "smug", arms: "chin_think", gazeX: -0.2 },
            { at: 1.4, expression: "smug", arms: "present_right", gazeX: 0.35 },
          ]),
        }),
      },
      {
        id: "doombot",
        instanceId: "bot_l",
        pos: [-1.45, 0, -0.35],
        rotY: 0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "neutral", arms: "arms_crossed", blink: 0 },
          ], { poseOverrides: { idleSway: 0.008 } }),
        }),
      },
      {
        id: "doombot",
        instanceId: "bot_r",
        pos: [1.45, 0, -0.35],
        rotY: -0.22,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "neutral", arms: "arms_crossed", blink: 0 },
          ], { poseOverrides: { idleSway: 0.008 } }),
        }),
      },
    ],
  },

  // S154 (136.17s - 139.17s): "Whenever Doom lost a battle," — Sparking beat-up Doombot stumbling sideways!
  {
    id: "S154",
    start: F(3268),
    end: F(3340),
    set: "doombot_factory",
    lighting: "battle_wreck_dusk",
    setOpts: { mode: "battle_wreck" },
    camera: { from: [-1.25, 1.65, 4.8], to: [-0.65, 1.55, 3.85], lookFrom: [-0.35, 1.25, -0.2], fov: 35, ease: "easeOutCubic" },
    actors: [
      {
        id: "doombot_damaged",
        pos: [-0.95, 0, 0.25],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "shock", arms: "panic_up", shiver: 0.45, gazeX: -0.35 },
            { at: 1.4, expression: "worried", arms: "plead_forward", shiver: 0.30, headTilt: -0.28 },
          ], { poseOverrides: { bodyLean: -0.18 } }),
        }),
      },
    ],
  },

  // S155 (139.17s - 142.75s): "he simply claimed it had never been him, only a decoy." — Unbothered Doom waving it off on throne
  {
    id: "S155",
    start: F(3340),
    end: F(3426),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [0.45, 1.66, 4.95], to: [0, 1.58, 4.05], lookFrom: [0, 1.38, -0.22], fov: 36, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0.46, -0.22],
        scale: 1.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "smug", arms: "present_right", gazeX: 0.25 },
            { at: 1.6, view: "seated", expression: "bored", arms: "point_left", gazeX: -0.25 },
          ]),
        }),
      },
    ],
  },

  // S156 (142.75s - 147.75s): "Over the years, those robots have lost a remarkable number of fights." — Giant pile of wrecked bots!
  {
    id: "S156",
    start: F(3426),
    end: F(3546),
    set: "doombot_factory",
    lighting: "battle_wreck_dusk",
    setOpts: { mode: "battle_wreck" },
    camera: { from: [-1.45, 1.88, 6.2], to: [0.45, 1.78, 5.4], lookFrom: [0, 1.35, -0.8], fov: 39, ease: "easeInOutSine" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-2.15, 0, 0.55],
        rotY: 0.30,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "annoyed", arms: "arms_crossed", gazeX: 0.45 },
            { at: 2.2, expression: "cold", arms: "hands_on_hips", gazeX: 0.45, headTilt: -0.06 },
          ]),
        }),
      },
      {
        id: "doombot_damaged",
        pos: [-0.85, 0, 0.15],
        rotY: 0.15,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "worried", arms: "wave_right", wave: true, shiver: 0.30, gazeX: -0.45, headTilt: 0.25 },
          ]),
        }),
      },
    ],
  },

  // S157 (147.75s - 152.42s): "Doom had a kingdom, an army, and no rivals left." — Grand emerald cathedral wide pull-back
  {
    id: "S157",
    start: F(3546),
    end: F(3658),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [0, 1.62, 4.35], to: [0, 2.20, 7.35], lookFrom: [0, 1.42, -0.35], fov: 39, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0.46, -0.22],
        scale: 1.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "smug", arms: "throne_rest" },
            { at: 2.2, view: "seated", expression: "bored", arms: "chin_think", gazeX: -0.15 },
          ]),
        }),
      },
    ],
  },

  // S158 (152.42s - 155.75s): "That should have been enough." — Intimate resting close-up before sudden realization!
  {
    id: "S158",
    start: F(3658),
    end: F(3738),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [0, 1.68, 3.85], to: [0, 1.74, 2.95], lookFrom: [0, 1.56, -0.22], fov: 33, ease: "easeOutCubic" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0.46, -0.22],
        scale: 1.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "bored", arms: "chin_think", headTilt: 0.08 },
            { at: 2.25, view: "seated", expression: "curious", arms: "throne_rest", headTilt: -0.05, gazeX: 0.35 },
          ]),
        }),
      },
    ],
  },

  // S159 (155.75s - 159.00s): "Until news arrived from America." — Doom clenching USA NEWS Fantastic 4 newspaper angrily!
  {
    id: "S159",
    start: F(3738),
    end: F(3816),
    set: "baron_castle",
    lighting: "doom_takeover_throne",
    setOpts: { variant: "doom_green" },
    camera: { from: [-0.25, 1.72, 3.75], to: [0, 1.76, 2.85], lookFrom: [0, 1.54, -0.22], fov: 33, ease: "easeInCubic" },
    actors: [
      {
        id: "doctor_doom_crowned",
        pos: [0, 0.46, -0.22],
        scale: 1.14,
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, view: "seated", expression: "curious", arms: "hold_left", prop: "newspaper", propHand: "left", gazeX: -0.15 },
            {
              at: 1.25,
              view: "seated",
              expression: "angry",
              prop: "newspaper",
              propHand: "left",
              leftArm: { shoulder: 1.05, elbow: -0.45, hand: "grip" },
              rightArm: { shoulder: -0.35, elbow: 0.55, hand: "fist" },
              gazeX: 0.05,
              shiver: 0.16,
            },
          ]),
        }),
      },
    ],
  },
];
