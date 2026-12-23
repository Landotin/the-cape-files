// Phase 1 Vertical Slice Shot Manifest (S01 - S26, 0.000s -> 64.000s @ 24fps = 1,536 frames)
// Pass 3: Final precision calibration — unclipped throne seating, exact chin/beard arm kinematics,
// big chunky lowercase callout labels, and close-up framing matched 1:1 to reference frames.

import { clamp } from "../../../engine/clock.js";

const F = (frame) => Number((frame / 24).toFixed(6));

export const PHASE1_DURATION = 64.0;

export const PHASE1_SHOTS = [
  // S01 (0.00s - 3.42s): "There is a throne at the center of the world."
  {
    id: "S01",
    start: F(0),
    end: F(82),
    set: "space_globe",
    lighting: "deep_space",
    setOpts: { mode: "intro_throne" },
    camera: { from: [0, 0.25, 10.4], to: [0, 0.25, 9.6], lookFrom: [0, 0.15, 0], fov: 38, ease: "easeOutCubic" },
    actors: [],
    overlays: [],
  },

  // S02 (3.42s - 4.92s): "On it sits a man..." (Over-the-shoulder back of Doom's green hood facing throne)
  {
    id: "S02",
    start: F(82),
    end: F(118),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne" },
    camera: { from: [0.22, 2.38, 5.8], to: [0.15, 2.38, 5.2], lookFrom: [-0.25, 2.35, -3.0], fov: 38, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0.45, -0.05, 3.05],
        scale: 1.52,
        pose: { view: "back", idleSway: 0.014 },
      },
    ],
  },

  // S03 (4.92s - 6.08s): "...in a metal mask..." (Doom's empty metal mask inside gold glass vitrine + blue braziers + DOF!)
  {
    id: "S03",
    start: F(118),
    end: F(146),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "vitrine" },
    dof: { enabled: true, focus: 5.0, aperture: 0.00018, maxblur: 0.005 },
    camera: { from: [0, 2.58, 4.15], to: [0, 2.58, 3.82], lookFrom: [0, 2.58, -1.0], fov: 36, ease: "linear" },
    actors: [
      {
        id: "doom_vitrine",
        pos: [0, 1.54, -0.92],
        scale: 1.12,
        pose: { view: "vitrine_mask", idleSway: 0 },
      },
    ],
  },

  // S04 (6.08s - 7.42s): "...and a green cloak." (Empty green cloak on gold stand flanked by orange braziers)
  {
    id: "S04",
    start: F(146),
    end: F(178),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "cloak" },
    camera: { from: [0, 2.25, 4.55], to: [0, 2.25, 4.18], lookFrom: [0, 2.15, -1.6], fov: 38, ease: "linear" },
    actors: [
      {
        id: "doom_cloak_stand",
        pos: [0, 0.34, -1.6],
        scale: 1.32,
        pose: { view: "cloak_stand", idleSway: 0 },
      },
    ],
  },

  // S05 (7.42s - 9.67s): "His name is Doctor Doom." (Close-up Doom mask + bold "doctor doom" label & curved arrow!)
  {
    id: "S05",
    start: F(178),
    end: F(232),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne" },
    dof: { enabled: true, focus: 2.35, aperture: 0.00020, maxblur: 0.005 },
    camera: { from: [-0.90, 2.26, 0.92], to: [-0.86, 2.26, 0.76], lookFrom: [-0.84, 2.22, -1.48], fov: 34, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.46, 0.78, -1.48],
        scale: 1.44,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "angry",
            maskAlpha: 1,
            headTilt: -0.04 + Math.sin(tRig * 1.4) * 0.015,
            gazeX: -0.22,
            idleSway: 0.008,
          },
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "doctor doom",
        triggerTime: 0.85,
        x: 0.205,
        y: 0.485,
        color: "#16181B",
        fontSize: 108,
        arrowStart: [0.310, 0.545],
        arrowCtrl: [0.308, 0.630],
        arrowEnd: [0.405, 0.632],
      },
    ],
  },

  // S06 (9.67s - 12.75s): "He is not the king of a country, not today." (King chuckling smugly & stroking beard!)
  {
    id: "S06",
    start: F(232),
    end: F(306),
    set: "baron_castle",
    lighting: "baron_castle",
    setOpts: { variant: "king_gold" },
    camera: { from: [0, 1.45, 3.05], to: [0, 1.45, 2.80], lookFrom: [0, 1.38, -0.95], fov: 36, ease: "linear" },
    actors: [
      {
        id: "king_generic",
        pos: [0, 0.42, -0.92],
        scale: 1.42,
        animate: (tCam, tRig) => {
          const chuckling = tRig > 1.35 && tRig < 2.35;
          return {
            pose: {
              view: "seated",
              expression: chuckling ? "happy" : "smug",
              mouth: chuckling ? "open_happy" : "smug",
              gazeX: tRig < 1.1 ? 0.35 : -0.25,
              headTilt: (chuckling ? Math.sin(tRig * 11) * 0.05 : Math.sin(tRig * 1.4) * 0.03),
              leftArm: { shoulder: 0.68, elbow: -0.10, hand: "open" },
              rightArm: { shoulder: 0.46, elbow: 1.95 + Math.sin(tRig * (chuckling ? 10 : 3)) * 0.12, hand: "beard_pinch" },
              idleSway: 0.018,
            },
          };
        },
      },
    ],
  },

  // S07 (12.75s - 16.17s): "Today, he rules everything that exists." (Doom levitating; townspeople reacting in terrified waves!)
  {
    id: "S07",
    start: F(306),
    end: F(388),
    set: "latveria_town",
    lighting: "latveria_town",
    camera: { from: [0, 1.72, 5.55], to: [0, 1.72, 5.05], lookFrom: [0, 1.62, -2.5], fov: 40, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [0, 0.24, -0.75],
        scale: 1.24,
        animate: (tCam, tRig) => ({
          pose: {
            view: "back",
            hover: 0.34,
            leftArm: { shoulder: 1.05 + Math.sin(tRig * 2.5) * 0.08, elbow: 0.15, hand: "open" },
            rightArm: { shoulder: -1.05 - Math.sin(tRig * 2.5) * 0.08, elbow: -0.15, hand: "open" },
            idleSway: 0.012,
          },
        }),
      },
      {
        id: "villager_man",
        pos: [-3.25, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "scared",
            mouth: tRig > 0.8 ? "gritted" : "shock_o",
            gazeX: 0.55,
            gazeY: -0.35,
            shiver: tRig > 0.7 ? 0.9 : 0.2,
            squashY: tRig > 0.9 ? 0.93 : 1.0,
            leftArm: { shoulder: -0.45, elbow: -1.55 + Math.sin(tRig * 9) * 0.1, hand: "open" },
            rightArm: { shoulder: -0.12, elbow: 0.1, hand: "open" },
            idleSway: 0.03,
          },
        }),
      },
      {
        id: "villager_woman_scarf",
        pos: [-2.22, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: {
            expression: tRig > 0.4 ? "scared" : "sad",
            mouth: tRig > 0.4 && tRig < 1.5 ? "shock_o" : "frown",
            gazeX: 0.48,
            gazeY: -0.32,
            headTilt: tRig > 0.4 ? -0.06 : 0,
            leftArm: { shoulder: -0.45, elbow: -1.65, hand: "panic" },
            rightArm: { shoulder: 0.45, elbow: 1.55, hand: "panic" },
            idleSway: 0.035,
          },
        }),
      },
      {
        id: "guard_latveria",
        pos: [-1.38, 0, -0.60],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "scared",
            mouth: tRig > 0.9 ? "gritted" : "shock_o",
            gazeX: 0.35,
            gazeY: -0.42,
            squashY: tRig > 0.9 ? 0.87 : 1.0, // classic South Park fear crouch!
            shiver: tRig > 0.9 ? 0.8 : 0,
            leftArm: { shoulder: 0.95, elbow: 0.4, hand: "panic" },
            rightArm: { shoulder: -0.95, elbow: -0.4, hand: "panic" },
            idleSway: 0.025,
          },
        }),
      },
      {
        id: "villager_girl",
        pos: [1.38, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "scared",
            mouth: "shock_o",
            gazeX: -0.48,
            gazeY: -0.45,
            leftArm: { shoulder: -0.45, elbow: -1.6, hand: "open" },
            idleSway: 0.04,
          },
        }),
      },
      {
        id: "villager_elder",
        pos: [2.22, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "sad",
            mouth: tRig > 1.0 ? "shock_o" : "frown",
            gazeX: -0.52,
            gazeY: -0.30,
            headTilt: Math.sin(tRig * 5) * 0.04,
            rightArm: { shoulder: -2.15, elbow: -0.65 + Math.sin(tRig * 10) * 0.16, hand: "open" },
            idleSway: 0.025,
          },
        }),
      },
      {
        id: "villager_curly",
        pos: [3.18, 0, -0.55],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "scared",
            mouth: "gritted",
            gazeX: -0.58,
            gazeY: -0.35,
            shiver: tRig > 0.8 ? 1.0 : 0.2,
            squashY: tRig > 1.0 ? 0.92 : 1.0,
            idleSway: 0.03,
          },
        }),
      },
    ],
  },

  // S08 (16.17s - 17.33s): "Every land," (African Savanna)
  {
    id: "S08",
    start: F(388),
    end: F(416),
    set: "nature_montage",
    lighting: "savanna_day",
    setOpts: { mode: "savanna" },
    camera: { from: [0, 2.25, 8.2], to: [0.45, 2.25, 7.6], lookFrom: [0, 1.9, -2.5], fov: 40, ease: "linear" },
    actors: [],
  },

  // S09 (17.33s - 18.25s): "every sea," (Low-poly ocean & jumping dolphins)
  {
    id: "S09",
    start: F(416),
    end: F(438),
    set: "nature_montage",
    lighting: "ocean_day",
    setOpts: { mode: "ocean" },
    camera: { from: [0, 2.0, 7.2], to: [0.35, 2.0, 6.7], lookFrom: [0, 1.65, -2.0], fov: 40, ease: "linear" },
    actors: [],
  },

  // S10 (18.25s - 19.92s): "every star in the sky." (Voronoi low-poly glowing Sun + plasma loops — NaN-free!)
  {
    id: "S10",
    start: F(438),
    end: F(478),
    set: "voronoi_sun",
    lighting: "voronoi_sun",
    camera: { from: [0, 0, 10.0], to: [0, 0, 8.8], lookFrom: [0, 0, 0], fov: 38, ease: "easeOutCubic" },
    actors: [],
  },

  // S11 (19.92s - 21.75s): "He made them himself." (Medium shot of Doom summoning glowing green energy in palm)
  {
    id: "S11",
    start: F(478),
    end: F(522),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne", greenMagicPos: [0.42, 1.95, -1.25] },
    camera: { from: [-0.42, 2.10, 2.15], to: [-0.42, 2.10, 1.88], lookFrom: [-0.42, 2.04, -1.48], fov: 36, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.50, 0.78, -1.48],
        scale: 1.46,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "stern",
            maskAlpha: 1,
            leftArm: { shoulder: 0.24, elbow: 0.15, hand: "open" },
            rightArm: { shoulder: -1.05, elbow: -0.75 + Math.sin(tRig * 3.0) * 0.08, hand: "panic" },
            idleSway: 0.012,
          },
        }),
      },
    ],
  },

  // S12 (21.75s - 24.42s): "He is quite literally a god." (Wide throne shot: Doom + sad Queen Sue!)
  {
    id: "S12",
    start: F(522),
    end: F(586),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne", greenMagicPos: [-1.42, 2.02, -1.25] },
    camera: { from: [0.92, 2.18, 5.25], to: [0.92, 2.18, 4.78], lookFrom: [0.92, 2.05, -1.55], fov: 38, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.50, 0.78, -1.48],
        scale: 1.44,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "stern",
            maskAlpha: 1,
            leftArm: { shoulder: 1.05, elbow: 0.78 + Math.sin(tRig * 2.5) * 0.08, hand: "panic" },
            rightArm: { shoulder: -0.45, elbow: -0.15, hand: "open" },
            idleSway: 0.012,
          },
        }),
      },
      {
        id: "sue_queen",
        pos: [2.85, 0.76, -1.52],
        scale: 1.32,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "sad",
            mouth: "frown",
            gazeX: -0.22,
            headTilt: -0.02 + Math.sin(tRig * 1.2) * 0.018,
            leftArm: { shoulder: -0.35, elbow: -0.65, hand: "open" },
            rightArm: { shoulder: 0.35, elbow: 0.65, hand: "open" },
            idleSway: 0.014,
          },
        }),
      },
    ],
  },

  // S13 (24.42s - 29.08s): "Doom can do anything he wants, and he is still wearing the mask." (Holding Holographic Earth!)
  {
    id: "S13",
    start: F(586),
    end: F(698),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne", holoEarthPos: [0.58, 2.10, -1.18] },
    camera: { from: [-0.20, 2.10, 2.35], to: [-0.20, 2.10, 2.05], lookFrom: [-0.20, 2.04, -1.48], fov: 36, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.50, 0.78, -1.48],
        scale: 1.46,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "neutral",
            maskAlpha: 1,
            gazeX: 0.35,
            leftArm: { shoulder: 0.2, elbow: 0.15, hand: "open" },
            rightArm: { shoulder: -1.15, elbow: -0.45 + Math.sin(tRig * 2.0) * 0.05, hand: "open" },
            idleSway: 0.012,
          },
        }),
      },
    ],
  },

  // S14 (29.08s - 33.42s): "Under it, his face is scarred. He could fix that with a single thought,"
  {
    id: "S14",
    start: F(698),
    end: F(802),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne" },
    dof: { enabled: true, focus: 2.15, aperture: 0.00022, maxblur: 0.0055 },
    camera: { from: [-0.62, 2.26, 0.78], to: [-0.58, 2.26, 0.64], lookFrom: [-0.56, 2.24, -1.48], fov: 34, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.46, 0.78, -1.48],
        scale: 1.44,
        animate: (tCam, tRig) => {
          const sighBeat = tRig > 1.65 && tRig < 2.6;
          return {
            pose: {
              view: "seated",
              expression: "sad",
              mouth: sighBeat ? "frown" : "sad_deep",
              maskAlpha: 0.0,
              headTilt: (sighBeat ? 0.065 : 0.025) + Math.sin(tRig * 1.1) * 0.014,
              gazeX: tRig < 1.5 ? -0.18 : 0.12,
              gazeY: sighBeat ? 0.32 : 0.05,
              blink: tRig > 1.85 && tRig < 2.08 ? 1 : undefined,
              idleSway: 0.008,
            },
          };
        },
      },
    ],
  },

  // S15 (33.42s - 34.75s): "...but he hasn't." (Metal mask fades cleanly back over scarred face: 0.0 -> 1.0!)
  {
    id: "S15",
    start: F(802),
    end: F(834),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne" },
    dof: { enabled: true, focus: 2.15, aperture: 0.00022, maxblur: 0.0055 },
    camera: { from: [-0.58, 2.26, 0.64], to: [-0.56, 2.26, 0.56], lookFrom: [-0.56, 2.24, -1.48], fov: 34, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.46, 0.78, -1.48],
        scale: 1.44,
        animate: (tCam, tRig, u) => ({
          pose: {
            view: "seated",
            expression: "sad",
            mouth: "sad_deep",
            maskAlpha: clamp(u * 1.35, 0, 1),
            headTilt: 0.03,
            gazeX: -0.12,
            idleSway: 0.005,
          },
        }),
      },
    ],
  },

  // S16 (34.75s - 37.75s): "So why would a man with the power to do anything..." (Pensive Doom touching mask beside Sue)
  {
    id: "S16",
    start: F(834),
    end: F(906),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "throne" },
    camera: { from: [0.95, 2.18, 4.95], to: [0.95, 2.18, 4.55], lookFrom: [0.95, 2.05, -1.55], fov: 38, ease: "linear" },
    actors: [
      {
        id: "doctor_doom",
        pos: [-0.50, 0.78, -1.48],
        scale: 1.44,
        animate: (tCam, tRig) => ({
          pose: {
            view: "seated",
            expression: "sad",
            maskAlpha: 1,
            headTilt: -0.04,
            leftArm: { shoulder: 0.42, elbow: 0.2, hand: "open" },
            rightArm: { shoulder: 0.52, elbow: 1.85 + Math.sin(tRig * 1.8) * 0.06, hand: "fist" },
            idleSway: 0.012,
          },
        }),
      },
      {
        id: "sue_queen",
        pos: [2.85, 0.76, -1.52],
        scale: 1.32,
        pose: {
          view: "seated",
          expression: "sad",
          mouth: "frown",
          gazeX: -0.4,
          leftArm: { shoulder: -0.35, elbow: -0.65, hand: "open" },
          rightArm: { shoulder: 0.35, elbow: 0.65, hand: "open" },
          idleSway: 0.014,
        },
      },
    ],
  },

  // S17 (37.75s - 40.50s): "...keep the one thing he hates the most?" (Return to mask inside glass vitrine)
  {
    id: "S17",
    start: F(906),
    end: F(972),
    set: "god_throne",
    lighting: "god_throne",
    setOpts: { zone: "vitrine" },
    dof: { enabled: true, focus: 4.8, aperture: 0.00020, maxblur: 0.0055 },
    camera: { from: [0, 2.58, 4.05], to: [0, 2.58, 3.45], lookFrom: [0, 2.58, -1.0], fov: 36, ease: "easeInOutCubic" },
    actors: [
      {
        id: "doom_vitrine",
        pos: [0, 1.54, -0.92],
        scale: 1.12,
        pose: { view: "vitrine_mask", idleSway: 0 },
      },
    ],
  },

  // S18 (40.50s - 47.00s): "To answer that, we have to leave the throne. We have to go back a long way, to a camp in the mountains..."
  {
    id: "S18",
    start: F(972),
    end: F(1128),
    set: "latveria_camp",
    lighting: "camp_snow_night",
    setOpts: { mode: "snow_night" },
    camera: { from: [0, 2.15, 10.2], to: [0.35, 2.05, 8.6], lookFrom: [0, 1.75, -1.2], fov: 40, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [1.85, 0, 0.72],
        scale: 1.18,
        animate: (tCam, tRig) => ({
          pose: {
            expression: "happy",
            mouth: "smile",
            gazeX: -0.25,
            leftArm: { shoulder: 0.55 + Math.sin(tRig * 2.2) * 0.1, elbow: 0.12, hand: "open" },
            rightArm: { shoulder: -0.55 - Math.sin(tRig * 2.2) * 0.1, elbow: -0.12, hand: "open" },
            idleSway: 0.030,
          },
        }),
      },
    ],
  },

  // S19 (47.00s - 49.00s): "...and a boy named Victor." (Shifts from curious glance into brooding scowl on "victor"!)
  {
    id: "S19",
    start: F(1128),
    end: F(1176),
    set: "latveria_camp",
    lighting: "camp_snow_night",
    setOpts: { mode: "snow_night" },
    dof: { enabled: true, focus: 1.12, aperture: 0.00032, maxblur: 0.0065 },
    camera: { from: [1.56, 0.80, 1.84], to: [1.59, 0.80, 1.74], lookFrom: [1.58, 0.78, 0.72], fov: 32, ease: "linear" },
    actors: [
      {
        id: "young_victor",
        pos: [1.85, 0, 0.72],
        scale: 1.18,
        animate: (tCam, tRig) => ({
          pose: {
            expression: tRig < 0.55 ? "neutral" : tRig < 1.15 ? "bored" : "angry",
            mouth: tRig < 0.55 ? "neutral" : "frown",
            gazeX: tRig < 0.55 ? -0.45 : -0.05,
            headTilt: tRig < 0.55 ? 0.03 : -0.04,
            idleSway: 0.010,
          },
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "victor",
        triggerTime: 0.45,
        x: 0.215,
        y: 0.425,
        color: "#F4F2EA",
        fontSize: 126,
        arrowStart: [0.270, 0.505],
        arrowCtrl: [0.270, 0.585],
        arrowEnd: [0.388, 0.582],
      },
    ],
  },

  // S20 (49.00s - 51.25s): "Kings are usually born in castles." (Moonlit gothic castle + shooting star!)
  {
    id: "S20",
    start: F(1176),
    end: F(1230),
    set: "castle_cliff",
    lighting: "castle_cliff_night",
    camera: { from: [0, 2.95, 10.0], to: [0, 3.10, 9.1], lookFrom: [0, 2.85, -3.5], fov: 40, ease: "linear" },
    actors: [],
  },

  // S21 (51.25s - 54.00s): "Victor von Doom was born in a tent." (Warm joyful laughing Werner + rocking giggling Cynthia!)
  {
    id: "S21",
    start: F(1230),
    end: F(1296),
    set: "tent_interior",
    lighting: "tent_interior",
    camera: { from: [0, 1.18, 2.15], to: [0, 1.18, 1.98], lookFrom: [0, 1.16, -0.35], fov: 36, ease: "linear" },
    actors: [
      {
        id: "werner",
        pos: [-0.76, 0, -0.35],
        scale: 1.08,
        animate: (tCam, tRig) => {
          const laughing = tRig > 0.72 && tRig < 1.95;
          return {
            pose: {
              expression: "happy",
              mouth: laughing ? "open_happy" : "smile",
              gazeX: 0.42,
              headTilt: -0.04 + Math.sin(tRig * (laughing ? 11 : 2.5)) * (laughing ? 0.065 : 0.035),
              leftArm: { shoulder: -0.45, elbow: -1.65 + Math.sin(tRig * (laughing ? 9 : 3)) * 0.16, hand: "open" },
              rightArm: { shoulder: -0.38 - Math.sin(tRig * 2.6) * 0.25, elbow: -0.25, hand: "open" },
              idleSway: 0.032,
            },
          };
        },
      },
      {
        id: "cynthia",
        pos: [0.76, 0, -0.35],
        scale: 1.06,
        animate: (tCam, tRig) => {
          const giggling = tRig > 1.50 && tRig < 2.25;
          return {
            pose: {
              expression: "happy",
              mouth: giggling ? "open_happy" : "smile",
              blink: giggling ? 1 : undefined, // joyful happy closed-eye ^ ^ giggle (exact strip_tent_acting.jpg!)
              gazeX: -0.35,
              gazeY: tRig < 1.2 ? 0.30 : 0.0,
              headTilt: 0.04 + Math.sin(tRig * 2.4) * 0.045,
              bodyLean: Math.sin(tRig * 3.0) * 0.035,
              leftArm: { shoulder: -0.42, elbow: -1.05, hand: "open" },
              rightArm: { shoulder: 0.45, elbow: 0.95, hand: "open" },
              prop: "baby_victor",
              idleSway: 0.025,
            },
          };
        },
      },
    ],
  },

  // S22 (54.00s - 55.75s): "His people were travelers." (Joyful waving child giggle + proud smiling parents!)
  {
    id: "S22",
    start: F(1296),
    end: F(1338),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-1.65, 1.15, 4.45], to: [-1.65, 1.15, 4.15], lookFrom: [-1.65, 1.08, 1.35], fov: 36, ease: "linear" },
    actors: [
      {
        id: "villager_woman_scarf",
        pos: [-2.65, 0, 1.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: tRig > 0.5 ? "open_happy" : "smile", headTilt: Math.sin(tRig * 3) * 0.04, leftArm: { shoulder: 0.55, elbow: -0.8, hand: "hip" }, rightArm: { shoulder: -0.55, elbow: 0.8, hand: "hip" }, idleSway: 0.03 },
        }),
      },
      {
        id: "villager_girl",
        pos: [-1.65, 0, 1.48],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "happy",
            mouth: "open_happy",
            waddle: 0.65,
            rightArm: { shoulder: -2.25 + Math.sin(tRig * 11) * 0.25, elbow: -0.35, hand: "wave" },
            leftArm: { shoulder: 0.45, elbow: -0.65, hand: "hip" },
            idleSway: 0.045,
          },
        }),
      },
      {
        id: "villager_man",
        pos: [-0.68, 0, 1.35],
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "smile", headTilt: Math.sin(tRig * 2.5) * 0.035, leftArm: { shoulder: -0.25, elbow: -1.1, hand: "open" }, rightArm: { shoulder: 0.25, elbow: 1.1, hand: "open" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S23 (55.75s - 57.50s): "They lived in a camp in the mountains..." (Wide establishing daytime mountain camp + distant castle!)
  {
    id: "S23",
    start: F(1338),
    end: F(1380),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [0, 3.05, 14.8], to: [0, 2.95, 13.5], lookFrom: [0, 2.15, -2.5], fov: 42, ease: "linear" },
    actors: [
      { id: "villager_man", pos: [-4.0, 0, 1.1], scale: 0.96, pose: { expression: "neutral", mouth: "neutral", idleSway: 0.02 } },
      { id: "villager_girl", pos: [-3.0, 0, 1.25], scale: 0.96, pose: { expression: "happy", mouth: "open_happy", idleSway: 0.03 } },
      { id: "villager_elder", pos: [-2.1, 0, 1.15], scale: 0.96, pose: { expression: "neutral", mouth: "neutral", idleSway: 0.02 } },
      {
        id: "villager_woman_scarf",
        pos: [1.3, 0, 1.15],
        scale: 0.96,
        animate: (tCam, tRig) => ({
          pose: { expression: "happy", mouth: "smile", rightArm: { shoulder: -2.0 + Math.sin(tRig * 5) * 0.2, elbow: -0.3, hand: "wave" }, idleSway: 0.025 },
        }),
      },
    ],
  },

  // S24 (57.50s - 59.17s): "...of a small country called Latveria," (Spinning 3D Earth -> Europe + "Latveria" pop-in!)
  {
    id: "S24",
    start: F(1380),
    end: F(1420),
    set: "space_globe",
    lighting: "deep_space",
    setOpts: { mode: "latveria_zoom" },
    camera: { from: [-0.2, 0.1, 9.2], to: [-0.2, 0.1, 8.5], lookFrom: [-0.2, 0.0, 0], fov: 38, ease: "easeOutCubic" },
    actors: [],
    overlays: [
      {
        type: "map_label",
        text: "Latveria",
        triggerTime: 0.55,
        x: 0.505,
        y: 0.505,
        fontSize: 82,
      },
    ],
  },

  // S25 (59.17s - 60.83s): "...and they were very poor." (Weary sigh, slumping shoulders looking down into empty bowl!)
  {
    id: "S25",
    start: F(1420),
    end: F(1460),
    set: "latveria_camp",
    lighting: "camp_day_grass",
    setOpts: { mode: "day_grass" },
    camera: { from: [-1.55, 1.15, 4.15], to: [-1.55, 1.15, 3.88], lookFrom: [-1.55, 1.08, 1.35], fov: 36, ease: "linear" },
    actors: [
      {
        id: "villager_woman_scarf",
        pos: [-2.18, 0, 1.35],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "sad",
            mouth: "sad_deep",
            gazeY: tRig > 0.35 ? 0.42 : 0.15,
            squashY: tRig > 0.4 ? 0.94 : 1.0,
            headTilt: -0.05,
            leftArm: { shoulder: -0.25, elbow: -0.75, hand: "open" },
            rightArm: { shoulder: 0.25, elbow: 0.75, hand: "open" },
            prop: "empty_bowl",
            idleSway: 0.018,
          },
        }),
      },
      {
        id: "villager_elder",
        pos: [-0.92, 0, 1.35],
        animate: (tCam, tRig) => ({
          pose: {
            expression: "sad",
            mouth: "frown",
            gazeY: 0.25,
            headTilt: Math.sin(tRig * 3.8) * 0.06,
            leftArm: { shoulder: 0.22, elbow: 0.1, hand: "grip" },
            prop: "walking_stick",
            idleSway: 0.015,
          },
        }),
      },
    ],
  },

  // S26 (60.83s - 64.00s): "Latveria was ruled by a man called the Baron." (Sly villainous chuckling Baron!)
  {
    id: "S26",
    start: F(1460),
    end: F(1536),
    set: "baron_castle",
    lighting: "baron_castle",
    setOpts: { variant: "baron_wood" },
    dof: { enabled: true, focus: 2.30, aperture: 0.00020, maxblur: 0.005 },
    camera: { from: [-0.18, 1.54, 1.35], to: [-0.15, 1.54, 1.18], lookFrom: [-0.15, 1.50, -0.95], fov: 34, ease: "linear" },
    actors: [
      {
        id: "the_baron",
        pos: [0.22, 0.30, -0.95],
        scale: 1.40,
        animate: (tCam, tRig) => {
          const chuckling = tRig > 0.90 && tRig < 2.05;
          return {
            pose: {
              view: "seated",
              expression: chuckling ? "happy" : "smug",
              mouth: chuckling ? "open_happy" : "smug",
              gazeX: tRig < 0.7 ? -0.45 : -0.08,
              headTilt: -0.02 + Math.sin(tRig * (chuckling ? 10 : 1.5)) * (chuckling ? 0.045 : 0.02),
              leftArm: { shoulder: 0.42, elbow: 0.15, hand: "open" },
              rightArm: { shoulder: 0.48, elbow: 1.92 + Math.sin(tRig * (chuckling ? 9 : 2.6)) * 0.12, hand: "beard_pinch" },
              idleSway: 0.015,
            },
          };
        },
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "the baron",
        triggerTime: 1.75,
        x: 0.230,
        y: 0.415,
        color: "#F5F3EB",
        fontSize: 120,
        arrowStart: [0.320, 0.485],
        arrowCtrl: [0.318, 0.595],
        arrowEnd: [0.460, 0.602],
      },
    ],
  },
];
