// Whisper-Locked 41-Shot Native 9:16 Master Manifest for `reed-richards-fraud` (Round 2 Overhaul)
// Exact 24 fps frame boundaries: F(0) -> F(1896) (79.000000 s exact, avg 1.93 s/shot, min 1.38 s).
// Every actor uses 12 fps multi-beat pantomime via actBeats() — ZERO static lambdas!
// Round 2 fixes: view:"back" on ALL OTS *_back actors, blink:0 on focus/panic/hypno beats,
// Doom seated flush at Y_THRONE_SEAT=0.58, Franklin raised flush on pod floor y=0.36,
// tighter vertical 9:16 framing eliminating empty floor/carpet voids, zero cannon/pillar clipping!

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
const Y_POD_DECK = 0.36;     // Clears stasis_pod.glb interior rim (y=0.326) so Franklin sits/stands flush!
const Y_THRONE_SEAT = 0.58;  // Seats doctor_doom_god torso/lap cleanly ON throne cushion (y~0.81)!

export const EP_SHOTS = [
  // ── ACT 1: HOOK ("Avengers: Goonsday tried to gaslight us...") ─────────
  // S01 F(0..42) 0.00-1.75s: "Avengers: Goonsday tried to gaslight"
  {
    id: "S01", start: F(0), end: F(42),
    set: "baxter_lab", setOpts: { mode: "lab_clean", headline: "200 IQ GENIUS" }, lighting: "lab_clean", portraitFov: 2.28,
    camera: {
      from: [0.0, 1.06, 4.05], to: [0.0, 1.24, 3.45],
      lookFrom: [0.0, 1.38, -0.25], lookTo: [0.0, 1.44, -0.25],
      fov: 37, ease: "easeOut",
      shake: { at: 0.72, dur: 0.24, amp: 0.09 },
    },
    actors: [
      { id: "reed_richards", pos: [-0.08, Y_FLOOR, -0.18], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed", headTilt: 0.05 },
        { at: 0.85, expression: "happy", mouth: "grin_teeth", arms: "hands_on_hips", bounce: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, maxAlpha: 0.28, color: "#FFE88A" },
      { type: "callout", text: "reed fraudchards", triggerTime: 0.18, targetActor: "reed_richards", headRatio: 0.82, side: "right", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S02 F(42..86) 1.75-3.58s: "us into thinking Reed Fraudchards" (Distinct angled hero shot w/ MIT pedestal!)
  {
    id: "S02", start: F(42), end: F(86),
    set: "baxter_lab", setOpts: { mode: "lab_clean", headline: "SMARTEST ALIVE" }, lighting: "lab_clean", portraitFov: 2.22,
    camera: {
      from: [0.68, 1.26, 3.55], to: [0.28, 1.32, 3.12],
      lookFrom: [0.26, 1.26, -0.26], lookTo: [0.30, 1.30, -0.26],
      fov: 36,
    },
    actors: [
      { id: "reed_richards", pos: [-0.26, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smile", arms: "point_right", talk: true, talkMouth: "open_happy" },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "present_right", bounce: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.10, maxAlpha: 0.18, color: "#8CE6FF" },
    ],
  },

  // S03 F(86..132) 3.58-5.50s: "is the smartest man alive." (Tight DOF smug portrait!)
  {
    id: "S03", start: F(86), end: F(132),
    set: "baxter_lab", setOpts: { mode: "lab_clean", headline: "200 IQ?!" }, lighting: "lab_clean", portraitFov: 1.98,
    dof: { enabled: true, focus: 2.45, aperture: 0.00024, maxblur: 0.0055 },
    camera: {
      from: [0.14, 1.42, 2.68], to: [0.0, 1.44, 2.30],
      lookFrom: [0.0, 1.38, -0.18], lookTo: [0.0, 1.42, -0.18],
      fov: 34, ease: "easeOut",
    },
    actors: [
      { id: "reed_richards", pos: [0.0, Y_FLOOR, -0.18], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "chin_think", nod: true },
        { at: 0.95, expression: "happy", mouth: "open_happy", arms: "present_both", headTilt: -0.06 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S04 F(132..178) 5.50-7.42s: "He's a fucking fraud!" [DEEP #1 — NO throne spoiler! Clean framed stamp above head!]
  {
    id: "S04", start: F(132), end: F(178),
    set: "battleworld_throne", setOpts: { mode: "fraud_stamp_outro", hideThrone: true, stampText: "CERTIFIED FRAUD", stampSub: "200 IQ MY ASS", stampDropAt: 0.25 }, lighting: "fraud_stamp_outro", portraitFov: 2.24,
    camera: {
      from: [0.0, 1.46, 3.85], to: [0.0, 1.48, 3.45],
      lookFrom: [0.0, 1.56, -0.15], lookTo: [0.0, 1.62, -0.15],
      fov: 37, ease: "easeOut",
      shake: { at: 0.34, dur: 0.45, amp: 0.18 },
    },
    actors: [
      { id: "reed_richards", pos: [-0.22, Y_FLOOR, -0.10], scale: 1.06, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.24 },
        { at: 0.55, expression: "scared", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.30, squashY: 0.92 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.32, dur: 0.16, maxAlpha: 0.40, color: "#FF3B3B" },
    ],
  },

  // ── ACT 2: MIT BUDDY IN LATVERIA (7.42-14.21s) ────────────────────────
  // S05 F(178..222) 7.42-9.25s: "First of all, the whole fucking multiverse" (NO cannon yet! Pure colliding Earths!)
  {
    id: "S05", start: F(178), end: F(222),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_charge", hideCannon: true, fireBeam: false, battleworld: false }, lighting: "cannon_charge", portraitFov: 2.42,
    camera: {
      from: [0.0, 1.85, 4.45], to: [0.16, 1.65, 3.85],
      lookFrom: [0.0, 1.82, -0.80], lookTo: [0.0, 1.72, -0.80],
      fov: 41, ease: "easeOut",
      shake: { at: 0.15, dur: 0.40, amp: 0.13 },
    },
    actors: [
      { id: "reed_richards", pos: [0.0, Y_FLOOR, 0.12], scale: 1.02, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.20 },
        { at: 0.85, expression: "worried", mouth: "wavy_nervous", arms: "point_right", gazeY: 0.38 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.15, dur: 0.14, maxAlpha: 0.26, color: "#FF9E52" },
    ],
  },

  // S06 F(222..264) 9.25-11.00s: "starts collapsing, and this dumbass" (Dedicated INCURSION ALERT screen — zero spoiler!)
  {
    id: "S06", start: F(222), end: F(264),
    set: "baxter_lab", setOpts: { mode: "incursion_alert", headline: "INCURSION!" }, lighting: "radar_blindspot", portraitFov: 2.26,
    camera: {
      from: [-0.22, 1.44, 3.85], to: [0.06, 1.48, 3.35],
      lookFrom: [0.0, 1.68, -0.35], lookTo: [0.0, 1.72, -0.35],
      fov: 38,
      shake: { at: 0.40, dur: 0.26, amp: 0.10 },
    },
    actors: [
      { id: "reed_richards", pos: [0.0, Y_FLOOR, -0.10], scale: 1.00, ...B([
        { at: 0.00, expression: "scared", mouth: "shout", arms: "panic_up", shiver: 0.24 },
        { at: 0.82, expression: "curious", mouth: "o_small", arms: "chin_think", headTilt: 0.10 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.40, dur: 0.12, maxAlpha: 0.24, color: "#FF5E5E" },
    ],
  },

  // S07 F(264..302) 11.00-12.58s: "flies straight to Latveria" (9.1/10 benchmark!)
  {
    id: "S07", start: F(264), end: F(302),
    set: "doomstadt_exterior", setOpts: { mode: "arrival_day" }, lighting: "arrival_day", portraitFov: 2.52,
    camera: {
      from: [0.0, 1.02, 5.45], to: [0.0, 1.62, 4.45],
      lookFrom: [0.0, 1.95, -1.20], lookTo: [0.0, 2.15, -1.20],
      fov: 42, ease: "easeOut",
    },
    actors: [
      { id: "reed_richards", pos: [-0.55, Y_FLOOR, 0.22], scale: 0.90, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "wave_right", wave: true, bounce: true },
        { at: 0.72, expression: "curious", mouth: "o_small", arms: "present_both", gazeY: 0.30 },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "doomstadt", triggerTime: 0.16, targetWorldPos: [0.0, 3.0, -1.6], side: "right", fontSize: 40, autoFlip: false, color: "#80FFAA", halo: true },
    ],
  },

  // S08 F(302..341) 12.58-14.21s: "to beg his old MIT buddy for help." ("doctor goon" lowered clear of sign!)
  {
    id: "S08", start: F(302), end: F(341),
    set: "doomstadt_exterior", setOpts: { mode: "arrival_day" }, lighting: "arrival_day", portraitFov: 2.34,
    camera: {
      from: [-0.24, 1.32, 4.10], to: [0.08, 1.34, 3.55],
      lookFrom: [0.0, 1.42, -0.25], lookTo: [0.0, 1.46, -0.25],
      fov: 38,
    },
    actors: [
      { id: "reed_richards", pos: [-0.60, Y_FLOOR, -0.10], scale: 0.98, ...B([
        { at: 0.00, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", bounce: true },
        { at: 0.78, expression: "happy", mouth: "smile", arms: "plead_forward", nod: true },
      ]) },
      { id: "doctor_doom", pos: [0.58, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.78, expression: "cold", mouth: "smug", arms: "arms_crossed", headTilt: -0.05 },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "doctor goon", triggerTime: 0.14, targetActor: "doctor_doom", headRatio: 0.62, side: "right", fontSize: 38, autoFlip: false, color: "#68FF9B", halo: true },
    ],
  },

  // ── ACT 3: SUE'S WARNING + SLOW-MO GAG (14.21-25.00s) ─────────────────
  // S09 F(341..386) 14.21-16.08s: "Meanwhile, Sue literally warns him" [OTS Reverse #1 — FIXED view:"back"!]
  {
    id: "S09", start: F(341), end: F(386),
    set: "baxter_lab", setOpts: { mode: "lab_clean", headline: "DON'T TRUST HIM" }, lighting: "lab_clean", portraitFov: 2.30,
    dof: { enabled: true, focus: 3.15, aperture: 0.00020, maxblur: 0.0045 },
    camera: {
      from: [-0.68, 1.44, 3.80], to: [-0.46, 1.42, 3.32],
      lookFrom: [0.06, 1.38, -0.30], lookTo: [0.10, 1.40, -0.30],
      fov: 37,
    },
    actors: [
      { id: "reed_richards_back", pos: [-0.66, Y_FLOOR, 0.85], scale: 1.04, ...B([
        { at: 0.00, expression: "neutral", mouth: "neutral", arms: "relaxed", view: "back" },
        { at: 0.88, expression: "bored", mouth: "neutral", arms: "hands_on_hips", view: "back" },
      ]) },
      { id: "sue_storm", pos: [0.08, Y_FLOOR, -0.22], scale: 1.02, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "point_left", talk: true, talkMouth: "gritted" },
        { at: 0.85, expression: "stern", mouth: "frown", arms: "hold_right_high", prop: "expulsion_paper", propHand: "right" },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "sue storm", triggerTime: 0.16, targetActor: "sue_storm", headRatio: 0.82, side: "right", fontSize: 40, autoFlip: false, color: "#9CD8FF", halo: true },
    ],
  },

  // S10 F(386..426) 16.08-17.75s: "to his fucking face" (Tight DOF + floating crimson RED FLAG dossier!)
  {
    id: "S10", start: F(386), end: F(426),
    set: "baxter_lab", setOpts: { mode: "lab_clean", redFlagCard: true, headline: "RED FLAG!!" }, lighting: "lab_clean", portraitFov: 2.06,
    dof: { enabled: true, focus: 2.75, aperture: 0.00022, maxblur: 0.0050 },
    camera: {
      from: [0.16, 1.44, 2.95], to: [0.0, 1.46, 2.60],
      lookFrom: [-0.04, 1.42, -0.18], lookTo: [-0.04, 1.45, -0.18],
      fov: 35,
      shake: { at: 0.30, dur: 0.28, amp: 0.10 },
    },
    actors: [
      { id: "sue_storm", pos: [-0.46, Y_FLOOR, -0.10], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "hold_left_high", prop: "expulsion_paper", propHand: "left", shiver: 0.14 },
        { at: 0.72, expression: "angry", mouth: "gritted", arms: "point_right" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_richards", pos: [0.46, Y_FLOOR, -0.18], scale: 1.04, ...B([
        { at: 0.00, expression: "bored", mouth: "smug", arms: "arms_crossed", gazeX: 0.35 },
        { at: 0.72, expression: "smug", mouth: "smile", arms: "wave_left", wave: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S11 F(426..480) 17.75-20.00s: "that Victor turned into a ruthless dictator." (9.3/10 benchmark!)
  {
    id: "S11", start: F(426), end: F(480),
    set: "doomstadt_exterior", setOpts: { mode: "betrayal_storm" }, lighting: "betrayal_storm", portraitFov: 2.34,
    camera: {
      from: [0.0, 0.96, 4.35], to: [0.0, 1.18, 3.45],
      lookFrom: [0.0, 1.62, -0.25], lookTo: [0.0, 1.72, -0.25],
      fov: 38, ease: "easeOut",
      shake: { at: 0.18, dur: 0.36, amp: 0.13 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.0, Y_FLOOR, -0.20], scale: 1.14, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "arms_crossed" },
        { at: 1.05, expression: "angry", mouth: "gritted", arms: "present_both", prop: "green_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.14, maxAlpha: 0.32, color: "#4EFF88" },
    ],
  },

  // S12 F(480..552) 20.00-23.00s: "[laugh] And this idiot really said, trust me bro," (Clean MIT flashback, no pedestal!)
  {
    id: "S12", start: F(480), end: F(552),
    set: "baxter_lab", setOpts: { mode: "mit_flashback", headline: "MIT '99" }, lighting: "mit_flashback", portraitFov: 2.38,
    camera: {
      from: [-0.22, 1.38, 4.28], to: [0.06, 1.38, 3.78],
      lookFrom: [0.0, 1.44, -0.18], lookTo: [0.0, 1.48, -0.18],
      fov: 39,
    },
    actors: [
      { id: "mit_reed_young", pos: [-0.52, Y_FLOOR, -0.12], scale: 1.00, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 1.40, expression: "happy", mouth: "grin_teeth", arms: "present_right", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "mit_victor_young", pos: [0.54, Y_FLOOR, -0.18], scale: 1.00, ...B([
        { at: 0.00, expression: "annoyed", mouth: "frown", arms: "hold_left", prop: "stack_books", propHand: "left" },
        { at: 1.40, expression: "cold", mouth: "gritted", arms: "arms_crossed", gazeX: -0.45 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.14, maxAlpha: 0.28, color: "#FFE2A0" },
    ],
  },

  // S13 F(552..600) 23.00-25.00s: "WE STUDIED TOGETHER!" [DEEP #2 SLOW-MO — Zero pedestal clip, STUDY BUDDIES header!]
  {
    id: "S13", start: F(552), end: F(600),
    set: "baxter_lab", setOpts: { mode: "mit_flashback", headline: "STUDY BUDDIES!" }, lighting: "mit_flashback", portraitFov: 2.16,
    dof: { enabled: true, focus: 3.15, aperture: 0.00022, maxblur: 0.0048 },
    camera: {
      from: [0.0, 1.42, 3.45], to: [0.0, 1.44, 2.95],
      lookFrom: [0.0, 1.48, -0.16], lookTo: [0.0, 1.52, -0.16],
      fov: 37, ease: "easeOut",
      shake: { at: 0.20, dur: 0.36, amp: 0.12 },
    },
    actors: [
      { id: "mit_reed_young", pos: [-0.52, Y_FLOOR, -0.12], scale: 1.02, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "hold_both", prop: "clipboard", propHand: "left", bounce: true },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "panic_up", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "mit_victor_young", pos: [0.54, Y_FLOOR, -0.18], scale: 1.02, ...B([
        { at: 0.00, expression: "cold", mouth: "frown", arms: "arms_crossed" },
        { at: 0.90, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.18 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.14, maxAlpha: 0.30, color: "#FFD966" },
    ],
  },

  // ── ACT 4: PLASMA CANNONS HIJACK (25.00-35.58s) ───────────────────────
  // S14 F(600..648) 25.00-27.00s: "So Reed helps Victor build giant" (Beam OFF! Spaced cleanly beside 35°-angled cannon!)
  {
    id: "S14", start: F(600), end: F(648),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_charge", fireBeam: false, battleworld: false }, lighting: "cannon_charge", portraitFov: 2.46,
    camera: {
      from: [-0.42, 1.30, 5.10], to: [0.16, 1.36, 4.45],
      lookFrom: [0.0, 1.42, -0.55], lookTo: [0.0, 1.48, -0.55],
      fov: 40,
    },
    actors: [
      { id: "reed_richards", pos: [-1.06, Y_FLOOR, 0.32], scale: 0.96, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "hold_right", prop: "wrench", propHand: "right", bounce: true },
        { at: 0.90, expression: "smug", mouth: "open_happy", arms: "present_right", nod: true },
      ]) },
      { id: "doctor_doom", pos: [1.06, Y_FLOOR, 0.25], scale: 1.00, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "chin_think" },
        { at: 0.90, expression: "cold", mouth: "grin_teeth", arms: "arms_crossed" },
      ]) },
    ],
  },

  // S15 F(648..692) 27.00-28.83s: "plasma cannons to push the colliding Earths apart."
  {
    id: "S15", start: F(648), end: F(692),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_charge", battleworld: false, fireBeam: true }, lighting: "cannon_charge", portraitFov: 2.48,
    camera: {
      from: [0.0, 1.08, 4.82], to: [0.0, 1.30, 4.18],
      lookFrom: [0.0, 1.88, -0.80], lookTo: [0.0, 2.02, -0.80],
      fov: 42,
      shake: { at: 0.15, dur: 0.55, amp: 0.15 },
    },
    actors: [
      { id: "reed_richards", pos: [-1.02, Y_FLOOR, 0.38], scale: 0.92, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "panic_up", bounce: true },
        { at: 0.85, expression: "happy", mouth: "grin_teeth", arms: "wave_right", wave: true },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.15, dur: 0.16, maxAlpha: 0.34, color: "#68E8FF" },
    ],
  },

  // S16 F(692..738) 28.83-30.75s: "Plot twist—the bastard running a dictatorship" (Doom forward-right clear of cannon!)
  {
    id: "S16", start: F(692), end: F(738),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_hijack", battleworld: false, fireBeam: true }, lighting: "cannon_hijack", portraitFov: 2.34,
    camera: {
      from: [0.55, 1.24, 4.25], to: [0.36, 1.34, 3.65],
      lookFrom: [0.32, 1.46, -0.25], lookTo: [0.38, 1.50, -0.25],
      fov: 38, ease: "easeOut",
      shake: { at: 0.14, dur: 0.36, amp: 0.14 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.86, Y_FLOOR, 0.58], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "cast_right", prop: "green_spark", propHand: "right" },
        { at: 0.85, expression: "angry", mouth: "shout", arms: "present_both", prop: "green_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.10, dur: 0.16, maxAlpha: 0.36, color: "#42FF7A" },
    ],
  },

  // S17 F(738..786) 30.75-32.75s: "was playing his dumbass the entire time" [OTS Reverse #2 — FIXED view:"back" & cannon clear!]
  {
    id: "S17", start: F(738), end: F(786),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_hijack", battleworld: false, fireBeam: true }, lighting: "cannon_hijack", portraitFov: 2.32,
    dof: { enabled: true, focus: 3.15, aperture: 0.00022, maxblur: 0.0046 },
    camera: {
      from: [0.68, 1.44, 4.10], to: [0.42, 1.42, 3.55],
      lookFrom: [-0.36, 1.38, -0.15], lookTo: [-0.40, 1.40, -0.15],
      fov: 38,
    },
    actors: [
      { id: "doctor_doom_back", pos: [0.62, Y_FLOOR, 0.92], scale: 1.04, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed", view: "back" },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, view: "back" },
      ]) },
      { id: "reed_richards", pos: [-0.82, Y_FLOOR, 0.22], scale: 1.02, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.24 },
        { at: 0.90, expression: "scared", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.30 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S18 F(786..854) 32.75-35.58s: "and fucked the whole crisis into Battleworld." (Curved stitched patchwork!)
  {
    id: "S18", start: F(786), end: F(854),
    set: "cannon_earth_edge", setOpts: { mode: "cannon_hijack", battleworld: true, fireBeam: true }, lighting: "cannon_hijack", portraitFov: 2.50,
    camera: {
      from: [0.0, 2.18, 5.20], to: [0.0, 1.82, 4.35],
      lookFrom: [0.0, 1.85, -0.90], lookTo: [0.0, 1.75, -0.90],
      fov: 43, ease: "easeOut",
      shake: { at: 0.16, dur: 0.55, amp: 0.18 },
    },
    actors: [
      { id: "doctor_doom", pos: [0.95, Y_FLOOR, 0.38], scale: 0.98, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "panic_up", prop: "green_spark", propHand: "right" },
        { at: 1.15, expression: "smug", mouth: "grin_teeth", arms: "hands_on_hips" },
      ]) },
      { id: "reed_richards", pos: [-0.95, Y_FLOOR, 0.42], scale: 0.92, ...B([
        { at: 0.00, expression: "shock", mouth: "shout", arms: "panic_up", shiver: 0.26 },
        { at: 1.15, expression: "sad", mouth: "sad_deep", arms: "face_cover", squashY: 0.93 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.14, dur: 0.18, maxAlpha: 0.42, color: "#9CFFBC" },
    ],
  },

  // ── ACT 5: UNIVERSE SCANNER BLINDSPOT (35.58-42.42s) ──────────────────
  // S19 F(854..902) 35.58-37.58s: "Even worse, Reed can scan entire fucking universes,"
  {
    id: "S19", start: F(854), end: F(902),
    set: "baxter_lab", setOpts: { mode: "radar_blindspot", headline: "100% CLEAR!" }, lighting: "radar_blindspot", portraitFov: 2.38,
    camera: {
      from: [0.22, 1.44, 4.45], to: [-0.08, 1.48, 3.92],
      lookFrom: [0.0, 1.72, -0.35], lookTo: [0.0, 1.78, -0.35],
      fov: 40,
    },
    actors: [
      { id: "reed_richards", pos: [0.34, Y_FLOOR, -0.08], scale: 0.98, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "point_left", nod: true },
        { at: 0.90, expression: "happy", mouth: "grin_teeth", arms: "arms_crossed" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S20 F(902..948) 37.58-39.50s: "yet he doesn't notice shit about" (Red frost grate & arrow CLEAR left of Reed!)
  {
    id: "S20", start: F(902), end: F(948),
    set: "baxter_lab", setOpts: { mode: "radar_blindspot", headline: "0 THREATS :)" }, lighting: "radar_blindspot", portraitFov: 2.28,
    camera: {
      from: [0.0, 1.24, 3.92], to: [-0.06, 1.18, 3.42],
      lookFrom: [-0.06, 1.46, -0.18], lookTo: [-0.08, 1.38, -0.18],
      fov: 39, ease: "easeOut",
    },
    actors: [
      { id: "reed_richards", pos: [0.36, Y_FLOOR, -0.08], scale: 1.00, ...B([
        { at: 0.00, expression: "bored", mouth: "smile", arms: "hands_on_hips", gazeY: 0.35 },
        { at: 0.85, expression: "happy", mouth: "smug", arms: "relaxed", headTilt: 0.08 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.35, dur: 0.12, maxAlpha: 0.22, color: "#FF4242" },
    ],
  },

  // S21 F(948..1018) 39.50-42.42s: "a giant frozen vault right underneath Doomstadt Tower." (Franklin raised flush!)
  {
    id: "S21", start: F(948), end: F(1018),
    set: "doomstadt_vault", setOpts: { mode: "vault_frozen" }, lighting: "vault_frozen", portraitFov: 2.48,
    camera: {
      from: [0.0, 2.22, 4.95], to: [0.0, 1.38, 4.15],
      lookFrom: [0.0, 1.72, -0.65], lookTo: [0.0, 1.46, -0.65],
      fov: 41, ease: "easeOut",
    },
    actors: [
      { id: "wanda", pos: [0.0, Y_POD_DECK * 0.72, -0.55], scale: 0.90, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed" },
        { at: 1.40, expression: "sad", mouth: "frown", arms: "relaxed", shiver: 0.06 },
      ]) },
      { id: "franklin", pos: [-1.25, Y_POD_DECK, -0.92], scale: 1.00, ...B([
        { at: 0.00, expression: "worried", mouth: "o_small", arms: "relaxed" },
        { at: 1.40, expression: "sad", mouth: "sad_deep", arms: "hold_both" },
      ]) },
      { id: "ben_thing", pos: [1.25, Y_POD_DECK * 0.72, -0.92], scale: 0.88, ...B([
        { at: 0.00, expression: "sleep", mouth: "frown", arms: "fists_clenched" },
        { at: 1.40, expression: "annoyed", mouth: "gritted", arms: "arms_crossed" },
      ]) },
    ],
  },

  // ── ACT 6: WANDA, HEROES & FRANKLIN IN A BOX (42.42-51.42s) ──────────
  // S22 F(1018..1051) 42.42-43.79s: "Wanda's locked down there," ("wanda" callout cleanly above pod dome!)
  {
    id: "S22", start: F(1018), end: F(1051),
    set: "doomstadt_vault", setOpts: { mode: "vault_frozen", hideSubSign: true }, lighting: "vault_frozen", portraitFov: 2.12,
    dof: { enabled: true, focus: 2.95, aperture: 0.00024, maxblur: 0.0052 },
    camera: {
      from: [0.06, 1.48, 2.95], to: [0.0, 1.50, 2.55],
      lookFrom: [0.0, 1.48, -0.55], lookTo: [0.0, 1.52, -0.55],
      fov: 36,
    },
    actors: [
      { id: "wanda", pos: [0.0, Y_POD_DECK * 0.72, -0.55], scale: 0.94, ...B([
        { at: 0.00, expression: "sad", mouth: "frown", arms: "relaxed", shiver: 0.08 },
        { at: 0.65, expression: "worried", mouth: "o_small", arms: "hold_both", shiver: 0.10 },
      ]) },
    ],
    overlays: [
      { type: "callout", text: "wanda", triggerTime: 0.12, targetWorldPos: [0.0, 2.66, -0.55], side: "right", fontSize: 40, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // S23 F(1051..1084) 43.79-45.17s: "captured heroes are down there,"
  {
    id: "S23", start: F(1051), end: F(1084),
    set: "doomstadt_vault", setOpts: { mode: "vault_frozen" }, lighting: "vault_frozen", portraitFov: 2.34,
    camera: {
      from: [0.55, 1.38, 3.85], to: [1.18, 1.38, 3.45],
      lookFrom: [0.78, 1.42, -0.78], lookTo: [1.18, 1.44, -0.92],
      fov: 37,
    },
    actors: [
      { id: "wanda", pos: [0.0, Y_POD_DECK * 0.72, -0.55], scale: 0.90, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed" },
        { at: 0.60, expression: "sad", mouth: "frown", arms: "relaxed" },
      ]) },
      { id: "ben_thing", pos: [1.25, Y_POD_DECK * 0.72, -0.92], scale: 0.90, ...B([
        { at: 0.00, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.10 },
        { at: 0.60, expression: "sad", mouth: "frown", arms: "arms_crossed" },
      ]) },
    ],
  },

  // S24 F(1084..1122) 45.17-46.75s: "his own fucking son Franklin" (Franklin raised + zoomed cleanly, zero SUB-LEVE sliver!)
  {
    id: "S24", start: F(1084), end: F(1122),
    set: "doomstadt_vault", setOpts: { mode: "vault_reveal", hideSubSign: true, boxLabel: "BOX #04" }, lighting: "vault_reveal", portraitFov: 2.10,
    dof: { enabled: true, focus: 2.65, aperture: 0.00024, maxblur: 0.0052 },
    camera: {
      from: [-1.22, 1.24, 2.48], to: [-1.25, 1.22, 2.08],
      lookFrom: [-1.25, 1.12, -0.92], lookTo: [-1.25, 1.08, -0.92],
      fov: 35, ease: "easeOut",
    },
    actors: [
      { id: "franklin", pos: [-1.25, Y_POD_DECK, -0.92], scale: 1.08, ...B([
        { at: 0.00, expression: "worried", mouth: "o_small", arms: "relaxed", shiver: 0.10 },
        { at: 0.70, expression: "sad", mouth: "sad_deep", arms: "plead_forward", shiver: 0.14 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "franklin", triggerTime: 0.14, targetActor: "franklin", headRatio: 0.56, side: "right", fontSize: 40, autoFlip: false, color: "#7CE8FF", halo: true },
    ],
  },

  // S25 F(1122..1158) 46.75-48.25s: "is sitting in a box down there." (Centered squarely on Franklin's BOX #04 pod!)
  {
    id: "S25", start: F(1122), end: F(1158),
    set: "doomstadt_vault", setOpts: { mode: "vault_reveal", hideSubSign: true, boxLabel: "BOX #04" }, lighting: "vault_reveal", portraitFov: 2.34,
    camera: {
      from: [-1.18, 1.48, 3.35], to: [-1.25, 1.44, 2.88],
      lookFrom: [-1.25, 1.38, -0.92], lookTo: [-1.25, 1.36, -0.92],
      fov: 39,
      shake: { at: 0.25, dur: 0.24, amp: 0.08 },
    },
    actors: [
      { id: "franklin", pos: [-1.25, Y_POD_DECK + 0.04, -0.92], scale: 1.12, ...B([
        { at: 0.00, expression: "sad", mouth: "sad_deep", arms: "hold_both", view: "seated", shiver: 0.12 },
        { at: 0.72, expression: "worried", mouth: "wavy_nervous", arms: "wave_right", wave: true, view: "seated" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S26 F(1158..1196) 48.25-49.83s: "Sue had to turn invisible" (Keeps Wanda/Ben/Franklin in pods!)
  {
    id: "S26", start: F(1158), end: F(1196),
    set: "doomstadt_vault", setOpts: { mode: "vault_reveal", hideSubSign: false }, lighting: "vault_reveal", portraitFov: 2.34,
    camera: {
      from: [-0.20, 1.36, 4.12], to: [0.16, 1.36, 3.58],
      lookFrom: [0.18, 1.34, -0.25], lookTo: [0.18, 1.36, -0.25],
      fov: 38,
    },
    actors: [
      { id: "wanda", pos: [0.0, Y_POD_DECK * 0.72, -0.55], scale: 0.90, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed" },
        { at: 0.76, expression: "sad", mouth: "frown", arms: "relaxed" },
      ]) },
      { id: "franklin", pos: [-1.25, Y_POD_DECK, -0.92], scale: 1.00, ...B([
        { at: 0.00, expression: "worried", mouth: "o_small", arms: "relaxed" },
        { at: 0.76, expression: "sad", mouth: "sad_deep", arms: "hold_both" },
      ]) },
      { id: "ben_thing", pos: [1.25, Y_POD_DECK * 0.72, -0.92], scale: 0.88, ...B([
        { at: 0.00, expression: "sleep", mouth: "frown", arms: "fists_clenched" },
        { at: 0.76, expression: "annoyed", mouth: "gritted", arms: "arms_crossed" },
      ]) },
      { id: "sue_invisible", pos: [0.22, Y_FLOOR, 0.35], scale: 1.00, ...B([
        { at: 0.00, expression: "curious", mouth: "neutral", arms: "hold_left", gazeX: -0.35, waddle: 0.08 },
        { at: 0.76, expression: "stern", mouth: "frown", arms: "point_left", gazeX: -0.55 },
      ]) },
    ],
    overlays: [
      { type: "flash", at: 0.10, dur: 0.14, maxAlpha: 0.24, color: "#9CEBFF" },
    ],
  },

  // S27 F(1196..1234) 49.83-51.42s: "and sneak into the basement to find that shit herself!" (Doom in foreground aisle, ZERO pillar clip!)
  {
    id: "S27", start: F(1196), end: F(1234),
    set: "doomstadt_vault", setOpts: { mode: "vault_reveal", hideSubSign: false }, lighting: "vault_reveal", portraitFov: 2.34,
    dof: { enabled: true, focus: 3.15, aperture: 0.00020, maxblur: 0.0044 },
    camera: {
      from: [0.35, 1.38, 4.15], to: [0.18, 1.38, 3.68],
      lookFrom: [0.05, 1.36, -0.25], lookTo: [0.05, 1.38, -0.25],
      fov: 38,
      shake: { at: 0.55, dur: 0.30, amp: 0.12 },
    },
    actors: [
      { id: "wanda", pos: [0.0, Y_POD_DECK * 0.72, -0.55], scale: 0.90, ...B([
        { at: 0.00, expression: "sleep", mouth: "neutral", arms: "relaxed" },
        { at: 0.60, expression: "sad", mouth: "frown", arms: "relaxed" },
      ]) },
      { id: "franklin", pos: [-1.25, Y_POD_DECK, -0.92], scale: 1.00, ...B([
        { at: 0.00, expression: "worried", mouth: "o_small", arms: "relaxed" },
        { at: 0.60, expression: "sad", mouth: "sad_deep", arms: "hold_both" },
      ]) },
      { id: "ben_thing", pos: [1.25, Y_POD_DECK * 0.72, -0.92], scale: 0.88, ...B([
        { at: 0.00, expression: "sleep", mouth: "frown", arms: "fists_clenched" },
        { at: 0.60, expression: "annoyed", mouth: "gritted", arms: "arms_crossed" },
      ]) },
      { id: "sue_invisible", pos: [-0.46, Y_FLOOR, 0.58], scale: 0.98, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "panic_up", gazeX: 0.35 },
        { at: 0.60, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.18 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_doom", pos: [0.68, Y_FLOOR, 0.62], scale: 1.06, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.55, expression: "smug", mouth: "smug", arms: "present_right", prop: "green_spark", propHand: "right" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.55, dur: 0.14, maxAlpha: 0.28, color: "#42FF7A" },
    ],
  },

  // ── ACT 7: "ANSWER ME! DID YOU DO THIS?" (51.42-56.58s) ───────────────
  // S28 F(1234..1288) 51.42-53.67s: "And after getting raw-dogged from start to finish,"
  {
    id: "S28", start: F(1234), end: F(1288),
    set: "doomstadt_exterior", setOpts: { mode: "betrayal_storm" }, lighting: "betrayal_storm", portraitFov: 2.34,
    camera: {
      from: [-0.24, 1.88, 4.30], to: [0.10, 1.56, 3.68],
      lookFrom: [0.0, 1.38, -0.22], lookTo: [0.0, 1.36, -0.22],
      fov: 40,
      shake: { at: 0.28, dur: 0.34, amp: 0.14 },
    },
    actors: [
      { id: "reed_richards", pos: [-0.48, Y_FLOOR, 0.12], scale: 0.98, ...B([
        { at: 0.00, expression: "scared", mouth: "shout", arms: "panic_up", shiver: 0.26, waddle: -0.18, headTilt: -0.10 },
        { at: 1.05, expression: "worried", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.22, headTilt: -0.14, squashY: 0.91 },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "doctor_doom", pos: [0.56, Y_FLOOR, -0.22], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "arms_crossed" },
        { at: 1.05, expression: "cold", mouth: "neutral", arms: "hands_on_hips" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S29 F(1288..1322) 53.67-55.08s: "Reed really stares at Victor like," [OTS Reverse #4 — FIXED view:"back"!]
  {
    id: "S29", start: F(1288), end: F(1322),
    set: "doomstadt_exterior", setOpts: { mode: "betrayal_storm" }, lighting: "betrayal_storm", portraitFov: 2.24,
    dof: { enabled: true, focus: 2.95, aperture: 0.00022, maxblur: 0.0050 },
    camera: {
      from: [0.58, 1.46, 3.65], to: [0.36, 1.44, 3.15],
      lookFrom: [-0.28, 1.38, -0.18], lookTo: [-0.30, 1.42, -0.18],
      fov: 35,
    },
    actors: [
      { id: "doctor_doom_back", pos: [0.56, Y_FLOOR, 0.82], scale: 1.06, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "arms_crossed", view: "back" },
        { at: 0.65, expression: "smug", mouth: "smug", arms: "arms_crossed", view: "back" },
      ]) },
      { id: "reed_richards", pos: [-0.30, Y_FLOOR, -0.18], scale: 1.02, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "plead_forward", shiver: 0.16 },
        { at: 0.65, expression: "angry", mouth: "shout", arms: "point_right", shiver: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S30 F(1322..1358) 55.08-56.58s: "'Answer me! Did you do this?'" (9.0/10 benchmark!)
  {
    id: "S30", start: F(1322), end: F(1358),
    set: "doomstadt_exterior", setOpts: { mode: "betrayal_storm" }, lighting: "betrayal_storm", portraitFov: 1.98,
    dof: { enabled: true, focus: 2.50, aperture: 0.00026, maxblur: 0.0058 },
    camera: {
      from: [-0.14, 1.42, 2.78], to: [-0.02, 1.42, 2.34],
      lookFrom: [0.0, 1.38, -0.15], lookTo: [0.0, 1.40, -0.15],
      fov: 34,
      shake: { at: 0.20, dur: 0.42, amp: 0.12 },
    },
    actors: [
      { id: "reed_richards", pos: [0.0, Y_FLOOR, -0.15], scale: 1.06, ...B([
        { at: 0.00, expression: "angry", mouth: "shout", arms: "point_right", shiver: 0.26 },
        { at: 0.68, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.30 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.12, maxAlpha: 0.24, color: "#FF6868" },
    ],
  },

  // ── ACT 8: COMMENT REBUTTAL (56.58-61.17s) ─────────────────────────────
  // S31 F(1358..1414) 56.58-58.92s: "Now watch the dickriders rush my comments crying," (Bubble OFF! Unobstructed typing!)
  {
    id: "S31", start: F(1358), end: F(1414),
    set: "comment_desk", setOpts: { mode: "monitor_blue_glow", showBubble: false }, lighting: "monitor_blue_glow", portraitFov: 2.30,
    camera: {
      from: [-0.18, 1.42, 3.85], to: [0.12, 1.42, 3.40],
      lookFrom: [0.0, 1.38, -0.18], lookTo: [0.0, 1.40, -0.18],
      fov: 38,
    },
    actors: [
      { id: "comment_glazer", pos: [0.14, Y_FLOOR, -0.16], scale: 1.04, ...B([
        { at: 0.00, expression: "angry", mouth: "gritted", arms: "hold_both", bounce: true, shiver: 0.18, waddle: 0.06 },
        { at: 0.90, expression: "angry", mouth: "shout", arms: "fists_clenched", bounce: true, shiver: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S32 F(1414..1468) 58.92-61.17s: "'Bro, he had no choice—Victor held half the tech!'" (Bubble ON, face unobstructed!)
  {
    id: "S32", start: F(1414), end: F(1468),
    set: "comment_desk", setOpts: { mode: "monitor_blue_glow", showBubble: true }, lighting: "monitor_blue_glow", portraitFov: 2.30,
    camera: {
      from: [0.0, 1.46, 3.90], to: [0.0, 1.50, 3.38],
      lookFrom: [0.0, 1.58, -0.18], lookTo: [0.0, 1.62, -0.18],
      fov: 38, ease: "easeOut",
      shake: { at: 0.22, dur: 0.24, amp: 0.08 },
    },
    actors: [
      { id: "comment_glazer", pos: [0.18, Y_FLOOR, -0.18], scale: 1.00, ...B([
        { at: 0.00, expression: "smug", mouth: "open_happy", arms: "present_both", bounce: true },
        { at: 1.05, expression: "annoyed", mouth: "gritted", arms: "point_right", nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.20, dur: 0.12, maxAlpha: 0.22, color: "#68D8FF" },
    ],
  },

  // ── ACT 9: "LITERALLY DOCTOR DOOM!" (61.17-68.96s) ────────────────────
  // S33 F(1468..1522) 61.17-63.42s: "My brother in Christ, the motherfucker lives in" (9.1/10!)
  {
    id: "S33", start: F(1468), end: F(1522),
    set: "doomstadt_exterior", setOpts: { mode: "reveal_mask" }, lighting: "reveal_mask", portraitFov: 2.48,
    camera: {
      from: [0.0, 1.24, 5.15], to: [0.0, 1.68, 4.18],
      lookFrom: [0.0, 1.98, -1.20], lookTo: [0.0, 2.25, -1.20],
      fov: 41, ease: "easeOut",
      shake: { at: 0.25, dur: 0.26, amp: 0.10 },
    },
    actors: [
      { id: "reed_richards", pos: [-0.52, Y_FLOOR, 0.20], scale: 0.90, ...B([
        { at: 0.00, expression: "happy", mouth: "smile", arms: "point_right", gazeY: 0.28 },
        { at: 1.05, expression: "worried", mouth: "o_small", arms: "chin_think", headTilt: 0.08 },
      ]) },
    ],
  },

  // S34 F(1522..1560) 63.42-65.00s: "a castle called Doomstadt," (9.4/10!)
  {
    id: "S34", start: F(1522), end: F(1560),
    set: "doomstadt_exterior", setOpts: { mode: "reveal_mask", zoomSign: true }, lighting: "reveal_mask", portraitFov: 2.40,
    camera: {
      from: [-0.26, 2.02, 4.45], to: [0.16, 2.18, 3.65],
      lookFrom: [0.0, 2.42, -1.35], lookTo: [0.0, 2.52, -1.35],
      fov: 38,
      shake: { at: 0.22, dur: 0.28, amp: 0.12 },
    },
    actors: [],
    overlays: [
      { type: "flash", at: 0.18, dur: 0.12, maxAlpha: 0.26, color: "#FF5252" },
    ],
  },

  // S35 F(1560..1598) 65.00-66.58s: "wears a riveted iron mask, and calls himself" (9.5/10 benchmark!)
  {
    id: "S35", start: F(1560), end: F(1598),
    set: "doomstadt_exterior", setOpts: { mode: "reveal_mask" }, lighting: "reveal_mask", portraitFov: 1.98,
    dof: { enabled: true, focus: 2.45, aperture: 0.00028, maxblur: 0.0060 },
    camera: {
      from: [0.0, 1.48, 2.75], to: [0.0, 1.50, 2.28],
      lookFrom: [0.0, 1.48, -0.20], lookTo: [0.0, 1.50, -0.20],
      fov: 33, ease: "easeOut",
    },
    actors: [
      { id: "doctor_doom", pos: [0.0, Y_FLOOR, -0.20], scale: 1.12, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "arms_crossed" },
        { at: 0.72, expression: "angry", mouth: "smug", arms: "arms_crossed", headTilt: -0.05 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.55, dur: 0.12, maxAlpha: 0.28, color: "#39FF7A" },
    ],
  },

  // S36 F(1598..1655) 66.58-68.96s: "LITERALLY DOCTOR DOOM!" [DEEP #3 — ZERO fraud stamp! Epic unobstructed God Emperor Doom!]
  {
    id: "S36", start: F(1598), end: F(1655),
    set: "battleworld_throne", setOpts: { mode: "battleworld_white_gold" }, lighting: "battleworld_white_gold", portraitFov: 2.18,
    camera: {
      from: [0.0, 1.48, 3.85], to: [0.0, 1.62, 3.05],
      lookFrom: [0.0, 1.68, -0.45], lookTo: [0.0, 1.76, -0.45],
      fov: 37, ease: "easeOut",
      shake: { at: 0.44, dur: 0.48, amp: 0.16 },
    },
    actors: [
      { id: "doctor_doom_god", pos: [0.0, Y_THRONE_SEAT, -0.46], scale: 1.10, ...B([
        { at: 0.00, expression: "cold", mouth: "neutral", arms: "throne_rest", view: "seated" },
        { at: 0.75, expression: "smug", mouth: "smug", arms: "cast_right", prop: "green_spark", propHand: "right", view: "seated" },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.42, dur: 0.18, maxAlpha: 0.36, color: "#5BFF98" },
      { type: "callout", text: "god emperor doom", triggerTime: 0.25, targetActor: "doctor_doom_god", headRatio: 0.74, side: "right", fontSize: 38, autoFlip: false, color: "#FFE066", halo: true },
    ],
  },

  // ── ACT 10: BATTLEWORLD HYPE-MAN FINALE (68.96-79.00s) ────────────────
  // S37 F(1655..1692) 68.96-70.50s: "By the end, Doom wipes their minds," (Spiral hits REED!)
  {
    id: "S37", start: F(1655), end: F(1692),
    set: "battleworld_throne", setOpts: { mode: "battleworld_white_gold", mindWipe: true }, lighting: "battleworld_white_gold", portraitFov: 2.30,
    camera: {
      from: [-0.08, 1.48, 3.92], to: [-0.14, 1.48, 3.42],
      lookFrom: [-0.10, 1.54, -0.25], lookTo: [-0.14, 1.58, -0.25],
      fov: 38,
      shake: { at: 0.20, dur: 0.30, amp: 0.10 },
    },
    actors: [
      { id: "doctor_doom_god", pos: [0.0, Y_THRONE_SEAT, -0.46], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "point_left", prop: "green_spark", propHand: "left", view: "seated" },
        { at: 0.72, expression: "happy", mouth: "grin_teeth", arms: "present_both", view: "seated" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_hypeman", pos: [-0.82, Y_FLOOR, 0.22], scale: 1.00, ...B([
        { at: 0.00, expression: "shock", mouth: "shock_o", arms: "face_cover", shiver: 0.22 },
        { at: 0.70, expression: "happy", mouth: "open_happy", arms: "relaxed", headTilt: 0.10 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.16, dur: 0.14, maxAlpha: 0.30, color: "#A8FFE0" },
    ],
  },

  // S38 F(1692..1726) 70.50-71.92s: "twists Reed's whole family," (Tighter staggered V-formation!)
  {
    id: "S38", start: F(1692), end: F(1726),
    set: "battleworld_throne", setOpts: { mode: "battleworld_white_gold" }, lighting: "battleworld_white_gold", portraitFov: 2.30,
    camera: {
      from: [-0.24, 1.40, 3.85], to: [0.14, 1.40, 3.45],
      lookFrom: [0.0, 1.40, -0.10], lookTo: [0.0, 1.42, -0.10],
      fov: 38,
    },
    actors: [
      { id: "sue_twisted", pos: [0.0, Y_FLOOR, 0.28], scale: 1.02, ...B([
        { at: 0.00, expression: "cold", mouth: "smug", arms: "arms_crossed" },
        { at: 0.65, expression: "angry", mouth: "grin_teeth", arms: "hands_on_hips" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "ben_thing", pos: [-0.82, Y_FLOOR, -0.18], scale: 1.02, ...B([
        { at: 0.00, expression: "cold", mouth: "frown", arms: "fists_clenched" },
        { at: 0.65, expression: "stern", mouth: "gritted", arms: "arms_crossed" },
      ]) },
      { id: "johnny_storm", pos: [0.82, Y_FLOOR, -0.14], scale: 0.98, ...B([
        { at: 0.00, expression: "smug", mouth: "grin_teeth", arms: "present_right", prop: "gold_spark", propHand: "right" },
        { at: 0.65, expression: "cold", mouth: "smug", arms: "hands_on_hips" },
      ]) },
    ],
  },

  // S39 F(1726..1782) 71.92-74.25s: "and keeps this sorry-ass bitch standing beside his throne like a hype man."
  {
    id: "S39", start: F(1726), end: F(1782),
    set: "battleworld_throne", setOpts: { mode: "battleworld_white_gold" }, lighting: "battleworld_white_gold", portraitFov: 2.28,
    camera: {
      from: [0.12, 1.44, 3.45], to: [0.0, 1.48, 3.98],
      lookFrom: [-0.08, 1.48, -0.25], lookTo: [-0.08, 1.54, -0.25],
      fov: 38,
    },
    actors: [
      { id: "doctor_doom_god", pos: [0.0, Y_THRONE_SEAT, -0.46], scale: 1.08, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "throne_rest", view: "seated" },
        { at: 1.10, expression: "happy", mouth: "smile", arms: "chin_think", view: "seated" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_hypeman", pos: [-0.74, Y_FLOOR, 0.22], scale: 1.02, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 1.10, expression: "happy", mouth: "grin_teeth", arms: "panic_up", bounce: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "callout", text: "hype man", triggerTime: 0.42, targetActor: "reed_hypeman", headRatio: 0.80, side: "left", fontSize: 40, autoFlip: false, color: "#7CE8FF", halo: true },
    ],
  },

  // S40 F(1782..1826) 74.25-76.08s: "[sigh] Smartest man" (WIDE-OPEN glassy hypnotized eyes!)
  {
    id: "S40", start: F(1782), end: F(1826),
    set: "battleworld_throne", setOpts: { mode: "battleworld_white_gold" }, lighting: "battleworld_white_gold", portraitFov: 1.98,
    dof: { enabled: true, focus: 2.52, aperture: 0.00024, maxblur: 0.0055 },
    camera: {
      from: [-0.62, 1.44, 2.82], to: [-0.74, 1.44, 2.40],
      lookFrom: [-0.74, 1.42, 0.20], lookTo: [-0.74, 1.44, 0.20],
      fov: 34,
    },
    actors: [
      { id: "reed_hypeman", pos: [-0.74, Y_FLOOR, 0.20], scale: 1.04, ...B([
        { at: 0.00, expression: "shock", mouth: "grin_teeth", arms: "hands_on_hips", nod: true },
        { at: 0.90, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, nod: true },
      ], { poseOverrides: { blink: 0 } }) },
    ],
  },

  // S41 F(1826..1896) 76.08-79.00s: "in Goonsday. Dumbest motherfucker alive." [Tighter FINAL STAMP cleanly above heads!]
  {
    id: "S41", start: F(1826), end: F(1896),
    set: "battleworld_throne", setOpts: { mode: "fraud_stamp_outro", stampText: "DUMBASS", stampSub: "CERTIFIED #1 FRAUD", stampDropAt: 0.55 }, lighting: "fraud_stamp_outro", portraitFov: 2.26,
    camera: {
      from: [0.0, 1.48, 3.85], to: [0.0, 1.54, 4.25],
      lookFrom: [-0.08, 1.58, -0.25], lookTo: [-0.08, 1.66, -0.25],
      fov: 38, ease: "easeOut",
      shake: { at: 0.58, dur: 0.48, amp: 0.18 },
    },
    actors: [
      { id: "doctor_doom_god", pos: [0.0, Y_THRONE_SEAT, -0.46], scale: 1.06, ...B([
        { at: 0.00, expression: "smug", mouth: "smug", arms: "throne_rest", view: "seated" },
        { at: 1.15, expression: "happy", mouth: "grin_teeth", arms: "wave_left", wave: true, view: "seated" },
      ], { poseOverrides: { blink: 0 } }) },
      { id: "reed_hypeman", pos: [-0.74, Y_FLOOR, 0.22], scale: 1.00, ...B([
        { at: 0.00, expression: "happy", mouth: "open_happy", arms: "wave_right", wave: true, bounce: true },
        { at: 0.65, expression: "shock", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
      ], { poseOverrides: { blink: 0 } }) },
    ],
    overlays: [
      { type: "flash", at: 0.56, dur: 0.18, maxAlpha: 0.40, color: "#FF3B3B" },
    ],
  },
];
