// Chapter 2: Origins — The Baron's Soldiers, Werner, Cynthia & Mephisto, Mountain Sacrifice, Witch Chest, Genius & Valeria
// Exact 43-shot manifest (S27..S69, 0.00s -> 121.00s, frames 0..2904 @ 24fps) locked to WhisperX narration_p2.json!

const F = (frame) => Number((frame / 24).toFixed(6));

export const PHASE2_SHOTS = [
  // ==================== ACT 2A: SOLDIERS, WERNER & CYNTHIA (S27..S33) ====================

  // S27 (0.00s - 4.38s): "He hated the travelers, and his soldiers chased them from place to place."
  {
    id: "S27",
    start: F(0),
    end: F(105),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [0.3, 1.38, 6.2], to: [-0.25, 1.35, 5.7], lookFrom: [0.0, 1.05, 0.8], fov: 38, ease: "linear" },
    actors: [
      {
        id: "villager_girl",
        animate: (tCam, tRig) => ({
          pos: [-2.1 - tCam * 0.25, 0, 1.2],
          pose: { expression: "scared", mouth: "shock_o", gazeX: 0.7, waddle: 0.9, leftArm: { shoulder: -2.2, elbow: -0.3, hand: "panic" }, rightArm: { shoulder: 1.9, elbow: 0.3, hand: "panic" }, shiver: 0.4 },
        }),
      },
      {
        id: "villager_woman_scarf",
        animate: (tCam, tRig) => ({
          pos: [-1.15 - tCam * 0.22, 0, 1.15],
          pose: { expression: "scared", mouth: "frown", gazeX: 0.65, waddle: 0.75, leftArm: { shoulder: 0.5, elbow: -0.9, hand: "hip" }, rightArm: { shoulder: -0.5, elbow: 0.9, hand: "hip" } },
        }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_chase_1",
        animate: (tCam, tRig) => ({
          pos: [0.55 - tCam * 0.16, 0, 1.35],
          pose: { expression: "angry", mouth: "gritted", gazeX: -0.6, waddle: 0.7, leftArm: { shoulder: 1.15, elbow: 0.2, hand: "point" }, rightArm: { shoulder: -0.3, elbow: -0.4, hand: "fist" }, prop: "sword" },
        }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_chase_2",
        animate: (tCam, tRig) => ({
          pos: [2.15 - tCam * 0.16, 0, 1.20],
          pose: { expression: "angry", mouth: "gritted", gazeX: -0.65, waddle: 0.75, leftArm: { shoulder: 1.25, elbow: 0.15, hand: "point" }, rightArm: { shoulder: -0.35, elbow: -0.5, hand: "fist" } },
        }),
      },
    ],
  },

  // S28 (4.38s - 7.00s): "Victor's father, Werner, was a healer." ("werner" callout at +0.88s!)
  {
    id: "S28",
    start: F(105),
    end: F(168),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "apothecary" },
    camera: { from: [0.08, 1.24, 1.88], to: [0.08, 1.24, 1.74], lookFrom: [0.08, 1.18, 0.0], fov: 35, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 1.82, aperture: 0.00018, maxblur: 0.0042 },
    actors: [
      {
        id: "werner",
        pos: [0.36, 0, 0.0],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "happy",
            mouth: tRig > 1.1 ? "open_happy" : "smile",
            gazeX: -0.1,
            headTilt: Math.sin(tRig * 2.2) * 0.04,
            leftArm: { shoulder: 0.75, elbow: 0.35, hand: "open" },
            rightArm: { shoulder: -0.95, elbow: -0.55, hand: "open" },
            idleSway: 0.025,
          },
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "werner",
        triggerTime: 0.85,
        x: 0.22,
        y: 0.28,
        color: "#F4F2EA",
        fontSize: 116,
        arrowStart: [0.31, 0.35],
        arrowCtrl: [0.32, 0.44],
        arrowEnd: [0.43, 0.44],
      },
    ],
  },

  // S29 (7.00s - 11.25s): "He was gentle and patient, and people came from miles around to see him."
  {
    id: "S29",
    start: F(168),
    end: F(270),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-0.2, 1.32, 6.1], to: [0.25, 1.32, 5.75], lookFrom: [0.0, 1.05, 1.2], fov: 38, ease: "linear" },
    actors: [
      {
        id: "villager_elder",
        pos: [-2.45, 0, 1.25],
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "frown", gazeX: 0.5, headTilt: -0.05, leftArm: { shoulder: -0.4, elbow: -1.1, hand: "open" }, rightArm: { shoulder: 0.4, elbow: 1.1, hand: "open" }, idleSway: 0.02 } }),
      },
      {
        id: "villager_bandaged",
        pos: [-1.25, 0, 1.22],
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "sad_deep", gazeX: 0.4, rightArm: { shoulder: -2.1, elbow: -0.9, hand: "open" }, leftArm: { shoulder: 0.3, elbow: -0.6, hand: "open" }, shiver: 0.3 } }),
      },
      {
        id: "villager_woman_scarf",
        pos: [-0.08, 0, 1.22],
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "frown", gazeX: 0.45, leftArm: { shoulder: -0.3, elbow: -0.9, hand: "open" }, rightArm: { shoulder: 0.3, elbow: 0.9, hand: "open" }, idleSway: 0.02 } }),
      },
      {
        id: "villager_girl",
        pos: [1.18, 0, 1.36],
        animate: (tCam, tRig) => ({ pose: { expression: "happy", mouth: "open_happy", waddle: tRig > 1.6 ? 0.55 : 0, rightArm: { shoulder: -2.1, elbow: -0.3, hand: "wave" }, idleSway: 0.035 } }),
      },
      {
        id: "werner",
        pos: [2.15, 0, 1.22],
        animate: (tCam, tRig) => ({ pose: { expression: "happy", mouth: "smile", gazeX: -0.45, leftArm: { shoulder: 0.95, elbow: 0.35, hand: "open" }, rightArm: { shoulder: -0.3, elbow: -0.4, hand: "open" }, idleSway: 0.025 } }),
      },
    ],
  },

  // S30 (11.25s - 15.13s): "Victor's mother, on the other hand, Cynthia, was a witch." ("cynthia" callout + purple spark!)
  {
    id: "S30",
    start: F(270),
    end: F(363),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_closed" },
    camera: { from: [0.1, 1.18, 2.25], to: [0.05, 1.18, 2.08], lookFrom: [0.08, 1.14, 0.0], fov: 35, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.15, aperture: 0.00018, maxblur: 0.0045 },
    actors: [
      {
        id: "cynthia_shawl",
        pos: [-0.32, 0, 0.0],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "angry",
            mouth: tRig > 1.8 ? "frown" : "neutral",
            gazeX: 0.35,
            headTilt: -0.04,
            rightArm: { shoulder: -0.95, elbow: -0.55, hand: "cup_palm" },
            prop: tRig > 1.8 ? "purple_spark" : null,
            propHand: "right",
            magicGlow: 0.8 + Math.sin(tCam * 8) * 0.25,
            idleSway: 0.02,
          },
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "cynthia",
        triggerTime: 1.72,
        x: 0.72,
        y: 0.36,
        color: "#F4F2EA",
        fontSize: 108,
        arrowStart: [0.64, 0.44],
        arrowCtrl: [0.62, 0.53],
        arrowEnd: [0.53, 0.53],
      },
    ],
  },

  // S31 (15.13s - 17.67s): "She wasn't gentle, and she wasn't patient."
  {
    id: "S31",
    start: F(363),
    end: F(424),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_closed" },
    camera: { from: [0, 1.25, 4.35], to: [0, 1.24, 4.05], lookFrom: [0, 1.05, 0], fov: 37, ease: "linear" },
    actors: [
      {
        id: "cynthia_shawl",
        pos: [0.0, 0, 0.15],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "angry",
            mouth: "gritted",
            gazeX: tRig < 1.1 ? -0.25 : 0.25,
            bodyLean: Math.sin(tRig * 5) * 0.03,
            leftArm: { shoulder: 0.48, elbow: -0.95, hand: "fist" },
            rightArm: { shoulder: -0.48, elbow: 0.95, hand: "fist" },
            idleSway: 0.025,
          },
        }),
      },
    ],
  },

  // S32 (17.67s - 20.63s): "She was tired of watching the Baron's soldiers hurt her people,"
  {
    id: "S32",
    start: F(424),
    end: F(495),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-0.8, 1.32, 5.25], to: [-0.8, 1.30, 4.88], lookFrom: [-0.8, 1.05, 1.1], fov: 38, ease: "linear" },
    actors: [
      {
        id: "villager_elder",
        pos: [-2.25, 0, 1.15],
        animate: (tCam, tRig) => ({ pose: { expression: "scared", mouth: "sad_deep", gazeX: 0.65, squashY: 0.92, shiver: 0.6 } }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_twi_1",
        pos: [-0.75, 0, 1.20],
        animate: (tCam, tRig) => ({ pose: { expression: "angry", mouth: "gritted", gazeX: -0.55, leftArm: { shoulder: 0.9, elbow: 0.3, hand: "fist" }, prop: "sword", idleSway: 0.02 } }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_twi_2",
        pos: [0.65, 0, 1.18],
        animate: (tCam, tRig) => ({ pose: { expression: "smug", mouth: "smug", gazeX: -0.6, leftArm: { shoulder: 0.45, elbow: -0.8, hand: "hip" }, rightArm: { shoulder: -0.45, elbow: 0.8, hand: "hip" }, idleSway: 0.025 } }),
      },
    ],
  },

  // S33 (20.63s - 22.92s): "so she did something very desperate."
  {
    id: "S33",
    start: F(495),
    end: F(550),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-1.1, 1.38, 6.2], to: [-1.1, 1.36, 5.65], lookFrom: [-1.1, 1.08, 1.0], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "cynthia_shawl",
        pos: [-1.25, 0, 1.15],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "angry",
            mouth: tRig > 1.0 ? "gritted" : "frown",
            gazeX: 0.4,
            headTilt: -0.04,
            leftArm: { shoulder: -0.35, elbow: -1.15, hand: "fist" },
            rightArm: { shoulder: 0.35, elbow: 1.15, hand: "fist" },
            idleSway: 0.02,
          },
        }),
      },
    ],
  },

  // ==================== ACT 2B: MEPHISTO RITUAL & AFTERMATH (S34..S41) ====================

  // S34 (22.92s - 25.63s): "She called upon a demon named Mephisto,"
  {
    id: "S34",
    start: F(550),
    end: F(615),
    set: "ritual_forest",
    lighting: "ritual_night",
    setOpts: { mode: "summon" },
    camera: { from: [0, 1.75, 5.55], to: [0, 1.68, 5.05], lookFrom: [0, 0.95, 0], fov: 39, ease: "linear" },
    actors: [
      {
        id: "cynthia_shawl",
        pos: [0, 0, -0.15],
        scale: 1.08,
        animate: (tCam, tRig) => ({
          pose: {
            expression: tRig < 1.3 ? "sad" : "shock",
            mouth: tRig < 1.3 ? "frown" : "shock_o",
            gazeY: -0.25,
            leftArm: { shoulder: 0.85, elbow: 0.25, hand: "open" },
            rightArm: { shoulder: -0.85, elbow: -0.25, hand: "open" },
            idleSway: 0.03,
          },
        }),
      },
    ],
  },

  // S35 (25.63s - 28.00s): "and she asked him for the power to fight back." (HELL ERUPTION + IMPACT SHAKE!)
  {
    id: "S35",
    start: F(615),
    end: F(672),
    set: "ritual_forest",
    lighting: "ritual_hell",
    setOpts: { mode: "hell_eruption", raiseDealHand: false, laughing: false },
    camera: { from: [0, 2.8, 11.4], to: [0, 3.0, 10.6], lookFrom: [0, 4.1, -6.5], fov: 46, ease: "easeOutCubic", shake: { at: 0.05, dur: 0.35, amp: 0.14 } },
    actors: [
      {
        id: "cynthia_shawl",
        pos: [0, 0, -0.2],
        animate: (tCam, tRig) => ({
          pose: { view: "back", leftArm: { shoulder: 1.6, elbow: 0.2, hand: "open" }, rightArm: { shoulder: -1.6, elbow: -0.2, hand: "open" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S36 (28.00s - 29.75s): "Mephisto said yes." (Medium close-up Mephisto raising horned hand!)
  {
    id: "S36",
    start: F(672),
    end: F(714),
    set: "ritual_forest",
    lighting: "ritual_hell",
    setOpts: { mode: "hell_eruption", raiseDealHand: true, laughing: false },
    camera: { from: [0, 5.8, 5.2], to: [0, 6.0, 4.2], lookFrom: [0, 6.4, -8.5], fov: 42, ease: "easeOutCubic" },
    actors: [],
  },

  // S37 (29.75s - 33.04s): "The power was real, but it came with a heavy price." (Tight menacing laughing Mephisto!)
  {
    id: "S37",
    start: F(714),
    end: F(793),
    set: "ritual_forest",
    lighting: "ritual_hell",
    setOpts: { mode: "hell_eruption", raiseDealHand: true, laughing: true },
    camera: { from: [0, 6.8, 2.2], to: [0, 6.9, 1.1], lookFrom: [0, 7.1, -8.5], fov: 40, ease: "linear" },
    actors: [],
  },

  // S38 (33.04s - 36.67s): "Cynthia did not survive, and Mephisto kept her soul." (Empty snowy ash circle!)
  {
    id: "S38",
    start: F(793),
    end: F(880),
    set: "ritual_forest",
    lighting: "ritual_night",
    setOpts: { mode: "ash_aftermath" },
    camera: { from: [0, 2.15, 6.5], to: [0, 2.35, 7.1], lookFrom: [0, 0.45, 0], fov: 38, ease: "linear" },
    actors: [],
  },

  // S39 (36.67s - 38.21s): "Victor was a baby." (Sad Werner standing by rocking crib!)
  {
    id: "S39",
    start: F(880),
    end: F(917),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "crib" },
    camera: { from: [0.1, 1.32, 4.4], to: [0.1, 1.30, 4.15], lookFrom: [0.1, 1.02, -0.6], fov: 36, ease: "linear" },
    actors: [
      {
        id: "werner",
        pos: [-1.15, 0, -0.55],
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "frown", gazeX: 0.45, gazeY: 0.25, headTilt: 0.05, idleSway: 0.018 } }),
      },
    ],
  },

  // S40 (38.21s - 39.21s): "He grew up knowing" (Young Victor smiling with Werner in daytime camp!)
  {
    id: "S40",
    start: F(917),
    end: F(941),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-0.8, 1.25, 5.4], to: [-0.8, 1.25, 5.1], lookFrom: [-0.8, 1.0, 1.2], fov: 36, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [-1.45, 0, 1.35],
        animate: (tCam, tRig) => ({ pose: { expression: "happy", mouth: "open_happy", waddle: 0.45, idleSway: 0.03 } }),
      },
      {
        id: "werner",
        pos: [-0.35, 0, 1.25],
        animate: (tCam, tRig) => ({ pose: { expression: "happy", mouth: "smile", gazeX: -0.35, leftArm: { shoulder: 0.55, elbow: 0.2, hand: "open" }, rightArm: { shoulder: -0.55, elbow: -0.2, hand: "open" }, idleSway: 0.02 } }),
      },
    ],
  },

  // S41 (39.21s - 41.17s): "only that his mother was gone." (Tight sad DOF close-up of Young Victor!)
  {
    id: "S41",
    start: F(941),
    end: F(988),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-1.2, 0.78, 2.95], to: [-1.2, 0.78, 2.76], lookFrom: [-1.2, 0.74, 1.35], fov: 33, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 1.55, aperture: 0.00022, maxblur: 0.0052 },
    actors: [
      {
        id: "young_victor",
        pos: [-1.2, 0, 1.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "sad_deep", gazeY: tRig > 0.8 ? 0.35 : 0.10, headTilt: -0.05, idleSway: 0.015 },
        }),
      },
    ],
  },

  // ==================== ACT 2C: BARON'S WIFE & MOUNTAIN ESCAPE (S42..S54) ====================

  // S42 (41.17s - 44.38s): "Many years later, the Baron's own wife fell ill."
  {
    id: "S42",
    start: F(988),
    end: F(1065),
    set: "baron_bedroom",
    lighting: "baron_bedroom",
    camera: { from: [0.95, 1.55, 4.45], to: [1.05, 1.52, 4.10], lookFrom: [1.15, 1.32, -1.5], fov: 38, ease: "linear" },
    actors: [
      {
        id: "the_baron",
        pos: [-0.85, 0, -0.55],
        scale: 1.12,
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "frown", gazeX: 0.55, headTilt: 0.04, rightArm: { shoulder: -0.65, elbow: -0.55, hand: "open" }, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S43 (44.38s - 46.96s): "The Baron sent for the best healer in the land," (Furious Baron barking at nervous guards IN FRONT of throne!)
  {
    id: "S43",
    start: F(1065),
    end: F(1127),
    set: "baron_castle",
    lighting: "baron_castle",
    camera: { from: [0.15, 1.42, 6.15], to: [0.15, 1.42, 5.82], lookFrom: [0.15, 1.25, 1.8], fov: 38, ease: "linear" },
    actors: [
      {
        id: "the_baron",
        pos: [-1.45, 0, 1.85],
        animate: (tCam, tRig) => ({
          pose: { expression: "angry", mouth: "gritted", gazeX: 0.65, rightArm: { shoulder: -1.45, elbow: -0.15, hand: "point" }, bodyLean: 0.04, idleSway: 0.025 },
        }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_ord_1",
        pos: [0.35, 0, 1.80],
        animate: (tCam, tRig) => ({ pose: { expression: "scared", mouth: "shock_o", gazeX: -0.5, shiver: 0.45, leftArm: { shoulder: 0.9, elbow: 0.5, hand: "panic" }, rightArm: { shoulder: -0.9, elbow: -0.5, hand: "panic" } } }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_ord_2",
        pos: [1.75, 0, 1.80],
        animate: (tCam, tRig) => ({ pose: { expression: "scared", mouth: "frown", gazeX: -0.6, shiver: 0.35 } }),
      },
    ],
  },

  // S44 (46.96s - 48.38s): "and that was Werner." (Guard aggressively grabbing shocked Werner while Victor panics!)
  {
    id: "S44",
    start: F(1127),
    end: F(1161),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-2.0, 1.25, 4.45], to: [-2.0, 1.25, 4.18], lookFrom: [-2.0, 1.08, 1.2], fov: 37, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [-3.25, 0, 1.32],
        animate: (tCam, tRig) => ({ pose: { expression: "scared", mouth: "shock_o", gazeX: 0.65, shiver: 0.65 } }),
      },
      {
        id: "werner",
        pos: [-2.05, 0, 1.22],
        animate: (tCam, tRig) => ({ pose: { expression: "shock", mouth: "shock_o", gazeX: 0.5, leftArm: { shoulder: 1.55, elbow: 0.4, hand: "panic" }, rightArm: { shoulder: -1.55, elbow: -0.4, hand: "panic" } } }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_grab",
        pos: [-0.82, 0, 1.24],
        animate: (tCam, tRig) => ({ pose: { expression: "angry", mouth: "gritted", gazeX: -0.65, leftArm: { shoulder: 1.35, elbow: 0.2, hand: "grip" }, bodyLean: -0.05 } }),
      },
    ],
  },

  // S45 (48.38s - 51.58s): "But she was far too sick. Nobody could have saved her," (Bedside close-up Werner + Baroness!)
  {
    id: "S45",
    start: F(1161),
    end: F(1238),
    set: "baron_bedroom",
    lighting: "baron_bedroom",
    camera: { from: [2.25, 2.38, 1.65], to: [2.45, 2.35, 1.35], lookFrom: [3.15, 1.82, -1.6], fov: 36, ease: "linear" },
    dof: { enabled: true, focus: 3.1, aperture: 0.00018, maxblur: 0.0042 },
    actors: [
      {
        id: "werner",
        pos: [2.55, 0.98, -2.55],
        scale: 1.05,
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "frown", gazeX: 0.35, gazeY: 0.35, headTilt: Math.sin(tRig * 2.2) * 0.06, idleSway: 0.015 },
        }),
      },
    ],
  },

  // S46 (51.58s - 55.21s): "and Werner knew exactly what the Baron would do to him when she died." (Baron storms in!)
  {
    id: "S46",
    start: F(1238),
    end: F(1325),
    set: "baron_bedroom",
    lighting: "baron_bedroom",
    camera: { from: [-0.15, 1.62, 5.15], to: [-0.15, 1.60, 4.78], lookFrom: [-0.05, 1.32, -1.2], fov: 40, ease: "easeOutCubic", shake: { at: 0.06, dur: 0.25, amp: 0.08 } },
    actors: [
      {
        id: "the_baron",
        pos: [-2.85, 0, -0.85],
        scale: 1.15,
        animate: (tCam, tRig) => ({
          pose: { expression: "angry", mouth: "gritted", gazeX: 0.7, leftArm: { shoulder: 0.55, elbow: -0.9, hand: "fist" }, rightArm: { shoulder: -0.55, elbow: 0.9, hand: "fist" }, bodyLean: 0.05 },
        }),
      },
      {
        id: "werner",
        pos: [-0.65, 0, -0.95],
        scale: 1.15,
        animate: (tCam, tRig) => ({
          pose: { expression: "scared", mouth: "shock_o", gazeX: -0.7, squashY: 0.94, shiver: 0.5 },
        }),
      },
    ],
  },

  // S47 (55.21s - 57.58s): "So he took his son and ran." (Night chase outside castle gate!)
  {
    id: "S47",
    start: F(1325),
    end: F(1382),
    set: "snow_mountain",
    lighting: "snow_chase_night",
    setOpts: { mode: "chase_gate" },
    camera: { from: [0, 1.48, 6.4], to: [0.55, 1.48, 6.1], lookFrom: [0.2, 1.15, 0], fov: 39, ease: "linear" },
    actors: [
      {
        id: "guard_latveria",
        instanceId: "guard_run_1",
        animate: (tCam, tRig) => ({ pos: [-2.4 + tCam * 0.42, 0, 0.6], pose: { expression: "angry", mouth: "gritted", gazeX: 0.7, waddle: 0.95, prop: "sword" } }),
      },
      {
        id: "guard_latveria",
        instanceId: "guard_run_2",
        animate: (tCam, tRig) => ({ pos: [-1.15 + tCam * 0.42, 0, 0.5], pose: { expression: "angry", mouth: "gritted", gazeX: 0.7, waddle: 0.95 } }),
      },
      {
        id: "werner_cloak",
        animate: (tCam, tRig) => ({ pos: [1.35 + tCam * 0.48, 0, 0.65], pose: { expression: "scared", mouth: "frown", gazeX: -0.6, waddle: 0.95 } }),
      },
      {
        id: "young_victor",
        animate: (tCam, tRig) => ({ pos: [2.25 + tCam * 0.48, 0, 0.72], pose: { expression: "scared", mouth: "shock_o", gazeX: -0.5, waddle: 1.0 } }),
      },
    ],
  },

  // S48 (57.58s - 60.54s): "They climbed into the mountains with the soldiers behind them." (Moonlit snowy cliffs + torch patrol below!)
  {
    id: "S48",
    start: F(1382),
    end: F(1453),
    set: "snow_mountain",
    lighting: "snow_chase_night",
    setOpts: { mode: "cliff_climb" },
    camera: { from: [-0.5, 3.4, 8.6], to: [0.1, 3.7, 7.8], lookFrom: [0.8, 2.9, -2.0], fov: 44, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [1.15, 1.92, -1.1],
        scale: 1.32,
        animate: (tCam, tRig) => ({ pose: { view: "back", waddle: 0.55, leftArm: { shoulder: 1.8, elbow: 0.3, hand: "open" }, rightArm: { shoulder: -1.8, elbow: -0.3, hand: "open" } } }),
      },
      {
        id: "werner_cloak",
        pos: [3.25, 4.30, -1.7],
        scale: 1.25,
        animate: (tCam, tRig) => ({ pose: { view: "back", waddle: 0.45, leftArm: { shoulder: 1.6, elbow: 0.3, hand: "open" }, rightArm: { shoulder: -2.0, elbow: -0.2, hand: "open" } } }),
      },
    ],
  },

  // S49 (60.54s - 64.54s): "Every night, Werner wrapped Victor in his own cloak to keep him warm."
  {
    id: "S49",
    start: F(1453),
    end: F(1549),
    set: "snow_mountain",
    lighting: "snow_chase_night",
    setOpts: { mode: "mountain_pines" },
    camera: { from: [0.15, 1.18, 4.15], to: [0.15, 1.18, 3.80], lookFrom: [0.15, 1.00, 0.2], fov: 36, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [-0.82, 0, 0.4],
        scale: 1.12,
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "shock_o", gazeX: 0.5, shiver: 0.85, leftArm: { shoulder: -0.4, elbow: -1.1, hand: "open" }, rightArm: { shoulder: 0.4, elbow: 1.1, hand: "open" } } }),
      },
      {
        id: "werner",
        pos: [0.95, 0, 0.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "smile", gazeX: -0.55, headTilt: -0.05, leftArm: { shoulder: 1.15, elbow: 0.3, hand: "grip" }, prop: "cloak_bundle", propHand: "left", idleSway: 0.02 },
        }),
      },
    ],
  },

  // S50 (64.54s - 67.58s): "Werner had nothing to keep himself warm, however." (Cloaked Victor watching pale freezing Werner!)
  {
    id: "S50",
    start: F(1549),
    end: F(1622),
    set: "snow_mountain",
    lighting: "snow_chase_night",
    setOpts: { mode: "mountain_pines" },
    camera: { from: [0.15, 1.18, 4.15], to: [0.22, 1.18, 3.82], lookFrom: [0.2, 1.00, 0.3], fov: 36, ease: "linear" },
    actors: [
      {
        id: "young_victor_cloak",
        pos: [-0.90, 0, 0.45],
        scale: 1.18,
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "frown", gazeX: 0.65, headTilt: 0.04, idleSway: 0.015 } }),
      },
      {
        id: "werner_frozen",
        pos: [1.05, 0, 0.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "scared", mouth: "gritted", gazeX: -0.25, shiver: 1.45, squashY: 0.94, leftArm: { shoulder: -0.45, elbow: -1.35, hand: "open" }, rightArm: { shoulder: 0.45, elbow: 1.35, hand: "open" } },
        }),
      },
    ],
  },

  // S51 (67.58s - 70.00s): "He never came down from that mountain." (Carved WERNER VON DOOM 1886-1931 tombstone!)
  {
    id: "S51",
    start: F(1622),
    end: F(1680),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "graveyard_day" },
    camera: { from: [-0.25, 1.22, 4.15], to: [-0.25, 1.22, 3.82], lookFrom: [-0.30, 1.05, 0.0], fov: 37, ease: "linear" },
    actors: [
      {
        id: "young_victor_cloak",
        pos: [0.82, 0, 0.45],
        scale: 1.30,
        animate: (tCam, tRig) => ({ pose: { expression: "sad", mouth: "sad_deep", gazeX: -0.65, gazeY: 0.25, headTilt: -0.07, idleSway: 0.012 } }),
      },
    ],
  },

  // S52 (70.00s - 73.71s): "Now Victor was alone. He made himself a promise." (Cloaked Victor on snowy road before Baron's castle!)
  {
    id: "S52",
    start: F(1680),
    end: F(1769),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "castle_road_day" },
    camera: { from: [-0.1, 1.02, 3.05], to: [-0.1, 1.00, 2.68], lookFrom: [-0.1, 0.88, 0.0], fov: 36, ease: "linear" },
    actors: [
      {
        id: "young_victor_cloak",
        pos: [-0.32, 0, 0.3],
        scale: 1.30,
        animate: (tCam, tRig) => ({
          pose: { expression: tRig < 2.2 ? "sad" : "neutral", mouth: tRig < 2.2 ? "sad_deep" : "frown", gazeY: tRig < 2.2 ? 0.25 : 0.0, idleSway: 0.015 },
        }),
      },
    ],
  },

  // S53 (73.71s - 76.75s): "Nobody would ever hold power over him again." (TIGHT FIERCE DOF CLOSE-UP!)
  {
    id: "S53",
    start: F(1769),
    end: F(1842),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "castle_road_day" },
    camera: { from: [-0.32, 0.96, 2.05], to: [-0.32, 0.96, 1.82], lookFrom: [-0.32, 0.92, 0.3], fov: 32, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 1.65, aperture: 0.00022, maxblur: 0.0052 },
    actors: [
      {
        id: "young_victor_cloak",
        pos: [-0.32, 0, 0.3],
        scale: 1.30,
        animate: (tCam, tRig) => ({
          pose: { expression: "angry", mouth: tRig > 1.4 ? "gritted" : "frown", gazeX: 0, headTilt: -0.02, rightArm: { shoulder: 0.35, elbow: 1.45, hand: "fist" }, idleSway: 0.012 },
        }),
      },
    ],
  },

  // S54 (76.75s - 80.08s): "From now on, he would be the one with the power." (Back view raising defiant fist at castle!)
  {
    id: "S54",
    start: F(1842),
    end: F(1922),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "castle_road_day" },
    camera: { from: [-0.15, 1.12, 2.95], to: [-0.15, 1.18, 2.62], lookFrom: [0.05, 1.08, -2.0], fov: 38, ease: "linear" },
    actors: [
      {
        id: "young_victor_cloak",
        pos: [-0.32, 0, 0.35],
        scale: 1.30,
        animate: (tCam, tRig) => ({
          pose: { view: "back", rightArm: { shoulder: tRig > 0.7 ? -2.35 : -0.45, elbow: -0.25, hand: "fist" }, idleSway: 0.018 },
        }),
      },
    ],
  },

  // ==================== ACT 2D: WITCH CHEST, GENIUS MACHINES & AMERICA (S55..S64) ====================

  // S55 (80.08s - 84.29s): "Back at the camp, hidden among his mother's things, he found a chest."
  {
    id: "S55",
    start: F(1922),
    end: F(2023),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_closed" },
    camera: { from: [0.1, 1.24, 4.35], to: [0.2, 1.22, 3.95], lookFrom: [0.25, 1.0, -0.8], fov: 37, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        pos: [-0.85, 0, 0.25],
        animate: (tCam, tRig) => ({
          pose: { expression: tRig > 1.6 ? "shock" : "neutral", mouth: tRig > 1.6 ? "shock_o" : "neutral", gazeX: 0.55, headTilt: 0.04, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S56 (84.29s - 86.04s): "Inside were books of magic," (POV over glowing open witch chest!)
  {
    id: "S56",
    start: F(2023),
    end: F(2065),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_open", povOpen: true },
    camera: { from: [0.15, 1.68, 2.35], to: [0.15, 1.65, 2.12], lookFrom: [0.15, 1.48, -1.5], fov: 38, ease: "easeOutCubic" },
    actors: [
      {
        id: "teen_victor",
        pos: [0.12, 0.78, -1.45],
        animate: (tCam, tRig) => ({
          pose: { expression: "shock", mouth: "shock_o", gazeY: 0.35, leftArm: { shoulder: 0.65, elbow: 0.35, hand: "open" }, rightArm: { shoulder: -0.65, elbow: -0.35, hand: "open" }, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S57 (86.04s - 88.17s): "her charms, and her potions." (Wide glowing open chest + charms + excited Victor!)
  {
    id: "S57",
    start: F(2065),
    end: F(2116),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_open", chestCenter: true },
    camera: { from: [-0.15, 1.35, 4.45], to: [0.05, 1.34, 4.10], lookFrom: [-0.1, 1.12, -1.0], fov: 38, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        pos: [-1.45, 0, -0.45],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "open_happy", gazeX: 0.55, rightArm: { shoulder: -1.15, elbow: -0.25, hand: "point" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S58 (88.17s - 90.58s): "Victor read every single page." (Close-up Victor eagerly reading open spellbook!)
  {
    id: "S58",
    start: F(2116),
    end: F(2174),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_open" },
    camera: { from: [-0.25, 1.08, 2.35], to: [-0.25, 1.08, 2.15], lookFrom: [-0.25, 1.04, 0.15], fov: 35, ease: "linear" },
    dof: { enabled: true, focus: 2.1, aperture: 0.00018, maxblur: 0.0044 },
    actors: [
      {
        id: "teen_victor",
        pos: [-0.35, 0, 0.15],
        animate: (tCam, tRig) => ({
          pose: { expression: "shock", mouth: "open_happy", gazeX: 0.35, gazeY: 0.35, prop: "open_book", rightArm: { shoulder: -0.55, elbow: -0.9, hand: "grip" }, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S59 (90.58s - 92.54s): "Then he started building machines as well," (Wide steampunk workshop + spinning gears!)
  {
    id: "S59",
    start: F(2174),
    end: F(2221),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "workshop" },
    camera: { from: [0.1, 1.55, 5.45], to: [0.25, 1.50, 4.95], lookFrom: [0.2, 1.32, -1.4], fov: 40, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        pos: [-1.45, 0, -0.85],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "smile", gazeX: 0.55, rightArm: { shoulder: -1.45 + Math.sin(tRig * 10) * 0.22, elbow: -0.35, hand: "grip" }, prop: "wrench", idleSway: 0.025 },
        }),
      },
    ],
  },

  // S60 (92.54s - 94.25s): "because he turned out to be a genius," (Smug Victor beside crackling Tesla gear machine!)
  {
    id: "S60",
    start: F(2221),
    end: F(2262),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "workshop" },
    camera: { from: [0.15, 1.48, 3.85], to: [0.28, 1.48, 3.55], lookFrom: [0.35, 1.38, -1.4], fov: 37, ease: "easeOutCubic" },
    actors: [
      {
        id: "teen_victor",
        pos: [-1.25, 0, -0.75],
        animate: (tCam, tRig) => ({
          pose: { expression: "smug", mouth: "smug", gazeX: 0.45, rightArm: { shoulder: -1.2, elbow: -0.25, hand: "open" }, headTilt: -0.05, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S61 (94.25s - 95.96s): "which definitely helped." (Close-up smug/confident Victor conjuring green magic spark!)
  {
    id: "S61",
    start: F(2262),
    end: F(2303),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_open" },
    camera: { from: [-0.05, 1.08, 2.22], to: [-0.05, 1.08, 2.02], lookFrom: [-0.05, 1.04, 0.1], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 2.02, aperture: 0.00018, maxblur: 0.0044 },
    actors: [
      {
        id: "teen_victor",
        pos: [-0.15, 0, 0.1],
        animate: (tCam, tRig) => ({
          pose: { expression: "smug", mouth: "smug", gazeX: 0.25, rightArm: { shoulder: -1.25, elbow: -0.65, hand: "cup_palm" }, prop: "green_spark", propHand: "right", magicGlow: 1.0 + Math.sin(tCam * 10) * 0.2, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S62 (95.96s - 99.42s): "Stories about him spread. They spread all the way to America," (Gossiping harbor sailors!)
  {
    id: "S62",
    start: F(2303),
    end: F(2386),
    set: "harbor_dean",
    lighting: "harbor_dusk",
    setOpts: { mode: "harbor" },
    camera: { from: [0, 1.24, 3.25], to: [0.12, 1.24, 2.98], lookFrom: [0, 1.16, 0], fov: 36, ease: "linear" },
    actors: [
      {
        id: "sailor_cap",
        pos: [-0.95, 0, 0.2],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: tRig > 1.2 ? "open_happy" : "smile", blink: tRig > 1.2 && tRig < 2.1 ? 1 : undefined, gazeX: 0.55, leftArm: { shoulder: 1.1, elbow: 0.4, hand: "open" }, rightArm: { shoulder: -1.2, elbow: -0.35, hand: "wave" }, idleSway: 0.035 },
        }),
      },
      {
        id: "sailor_beard",
        pos: [0.95, 0, 0.2],
        animate: (tCam, tRig) => ({
          pose: { expression: "shock", mouth: tRig > 1.5 ? "shock_o" : "smile", gazeX: -0.55, headTilt: Math.sin(tRig * 3.5) * 0.05, leftArm: { shoulder: 0.45, elbow: -0.95, hand: "open" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S63 (99.42s - 103.04s): "where a university heard about a boy genius living in a tent." (Dean in office on phone!)
  {
    id: "S63",
    start: F(2386),
    end: F(2473),
    set: "harbor_dean",
    lighting: "dean_office",
    setOpts: { mode: "dean_office" },
    camera: { from: [0.05, 1.62, 2.55], to: [0.05, 1.60, 2.32], lookFrom: [0.05, 1.48, -0.2], fov: 37, ease: "linear" },
    actors: [
      {
        id: "university_dean",
        pos: [-0.28, 0.50, -0.12],
        scale: 1.06,
        animate: (tCam, tRig) => ({
          pose: {
            expression: tRig < 1.5 ? "shock" : "happy",
            mouth: tRig < 1.5 ? "shock_o" : "open_happy",
            headTilt: Math.sin(tRig * 3) * 0.04,
            leftArm: { shoulder: 1.55, elbow: 1.2, hand: "grip" },
            rightArm: { shoulder: -1.1, elbow: -0.25, hand: "grip" },
            prop: "phone_and_letter",
            idleSway: 0.02,
          },
        }),
      },
    ],
  },

  // S64 (103.04s - 105.54s): "They offered him a place free of charge." (Dean visiting skeptical Victor at camp!)
  {
    id: "S64",
    start: F(2473),
    end: F(2533),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-2.15, 1.25, 4.3], to: [-2.15, 1.24, 3.98], lookFrom: [-2.15, 1.12, 1.25], fov: 36, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        pos: [-2.85, 0, 1.32],
        animate: (tCam, tRig) => ({
          pose: { expression: "bored", mouth: tRig > 1.2 ? "shock_o" : "neutral", gazeX: 0.6, headTilt: 0.04, idleSway: 0.02 },
        }),
      },
      {
        id: "university_dean",
        pos: [-1.45, 0, 1.25],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "smile", gazeX: -0.55, leftArm: { shoulder: 0.95, elbow: 0.35, hand: "open" }, rightArm: { shoulder: -1.35, elbow: -0.5, hand: "open" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // ==================== ACT 2E: VALERIA FAREWELL & WAGON DEPARTURE (S65..S69) ====================

  // S65 (105.54s - 108.58s): "There was a girl at the camp. Her name was Valeria." ("valeria" callout + DOF!)
  {
    id: "S65",
    start: F(2533),
    end: F(2606),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-2.42, 1.04, 2.92], to: [-2.42, 1.04, 2.75], lookFrom: [-2.42, 1.00, 1.25], fov: 34, ease: "easeOutCubic" },
    dof: { enabled: true, focus: 1.60, aperture: 0.00018, maxblur: 0.0042 },
    actors: [
      {
        id: "valeria",
        pos: [-2.68, 0, 1.25],
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "frown", gazeX: 0.35, headTilt: -0.05, leftArm: { shoulder: 1.85, elbow: 0.85, hand: "open" }, idleSway: 0.02 },
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "valeria",
        triggerTime: 1.92,
        x: 0.72,
        y: 0.44,
        color: "#F4F2EA",
        fontSize: 114,
        arrowStart: [0.64, 0.52],
        arrowCtrl: [0.62, 0.60],
        arrowEnd: [0.53, 0.58],
      },
    ],
  },

  // S66 (108.58s - 111.33s): "She loved him, and she asked him to stay." (Medium two-shot: Valeria pleading, Victor conflicted!)
  {
    id: "S66",
    start: F(2606),
    end: F(2672),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-2.35, 1.12, 4.15], to: [-2.35, 1.12, 3.88], lookFrom: [-2.35, 1.02, 1.25], fov: 36, ease: "linear" },
    actors: [
      {
        id: "valeria",
        pos: [-3.05, 0, 1.28],
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "sad_deep", gazeX: 0.65, rightArm: { shoulder: -1.15, elbow: -0.25, hand: "open" }, bodyLean: 0.04, idleSway: 0.02 },
        }),
      },
      {
        id: "teen_victor",
        pos: [-1.65, 0, 1.25],
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "frown", gazeX: tRig < 1.3 ? -0.55 : 0.15, gazeY: 0.20, headTilt: -0.04, idleSway: 0.015 },
        }),
      },
    ],
  },

  // S67 (111.33s - 113.08s): "Victor packed his mother's books" (Victor grabbing glowing spellbooks from witch chest!)
  {
    id: "S67",
    start: F(2672),
    end: F(2714),
    set: "tent_interior",
    lighting: "tent_interior",
    setOpts: { mode: "witch_open", chestCenter: true },
    camera: { from: [-0.2, 1.28, 4.15], to: [-0.2, 1.26, 3.85], lookFrom: [-0.2, 1.08, -0.8], fov: 37, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        pos: [-1.25, 0, -0.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "neutral", mouth: "neutral", gazeX: 0.35, prop: "stack_books", leftArm: { shoulder: -0.35, elbow: -0.95, hand: "grip" }, rightArm: { shoulder: -0.95, elbow: -0.55, hand: "grip" }, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S68 (113.08s - 114.54s): "and went anyway." (Wide twilight camp: Valeria pleading left, Victor striding away right!)
  {
    id: "S68",
    start: F(2714),
    end: F(2749),
    set: "latveria_camp",
    lighting: "camp_twilight",
    setOpts: { mode: "twilight" },
    camera: { from: [-0.5, 1.48, 6.4], to: [-0.35, 1.48, 6.15], lookFrom: [-0.5, 1.05, 1.0], fov: 39, ease: "linear" },
    actors: [
      {
        id: "valeria",
        pos: [-2.15, 0, 1.25],
        animate: (tCam, tRig) => ({
          pose: { expression: "sad", mouth: "sad_deep", gazeX: 0.75, rightArm: { shoulder: -1.35, elbow: -0.15, hand: "open" }, idleSway: 0.018 },
        }),
      },
      {
        id: "teen_victor",
        animate: (tCam, tRig) => ({
          pos: [0.55 + tCam * 0.45, 0, 1.25],
          pose: { expression: "neutral", mouth: "frown", gazeX: 0.5, waddle: 0.85, idleSway: 0.02 },
        }),
      },
    ],
  },

  // S69 (114.54s - 121.00s): "He was going to learn everything there was to know, and then he was going to get his mother back."
  // Physics-accurate camera-tracked parallax caravan: Victor seated INSIDE front driver's box (behind crimson side panel),
  // rolling spoked wheels (ω = -v/R), articulated 2-segment trotting buckskin horse, dust puffs, distant hillside camp!
  {
    id: "S69",
    start: F(2749),
    end: F(2904),
    set: "latveria_camp",
    lighting: "camp_dawn_road",
    setOpts: { mode: "wagon_road", groundSpeed: 2.35 },
    camera: { from: [1.15, 2.28, 13.5], to: [1.35, 2.25, 12.9], lookFrom: [1.15, 1.88, 3.6], fov: 39, ease: "linear" },
    actors: [
      {
        id: "teen_victor",
        scale: 0.94,
        animate: (tCam, tRig) => ({
          // Seated solidly ON the green driver's bench INSIDE the crimson front side-rail (z=4.08 behind panel z=4.57!)
          pos: [0.92, 1.06 + Math.abs(Math.sin(tRig * 9.5)) * 0.032, 4.08],
          pose: {
            view: "seated",
            expression: tRig < 3.0 ? "sad" : "neutral",
            mouth: tRig < 3.0 ? "frown" : "neutral",
            gazeX: tRig < 2.2 ? -0.35 : 0.65,
            headTilt: -0.02,
            leftArm: { shoulder: -0.35, elbow: -0.75, hand: "grip" },
            rightArm: { shoulder: -0.85, elbow: -0.4, hand: "grip" },
            idleSway: 0.015,
          },
        }),
      },
    ],
  },
];
