// Native 9:16 (1080x1920) High-Retention Shot Manifest for `nightcrawler-plothole` (Loop 2 — Neon QA tuned)
// Exact 24 fps frame-locked to `faster-whisper` word timestamps from Cartman RVC `narration.wav` (74.750s = 1794f).
import { actBeats } from "../../../engine/rig/acting_presets.js";

const F = (frame) => +(frame / 24).toFixed(6);

const beats = {
  kurt_pop: [
    { at: 0.0, expression: "curious", mouth: "o_small", arms: "wave_right", gazeX: -0.25 },
    { at: 1.5, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: -0.4 },
  ],
  kurt_bamf_hero: [
    { at: 0.0, expression: "shock", mouth: "open_happy", arms: "hold_right_high", gazeX: 0.1 },
    { at: 1.0, expression: "smug", mouth: "smile", arms: "hold_right_high", gazeX: 0.0 },
  ],
  kurt_shrug_no: [
    { at: 0.0, expression: "worried", mouth: "wavy_nervous", arms: "present_both", gazeX: -0.2 },
    { at: 1.4, expression: "sad", mouth: "frown", arms: "panic_up", gazeX: -0.1 },
  ],
  kurt_wall_hit: [
    { at: 0.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.22 },
    { at: 1.1, expression: "scared", mouth: "gritted", arms: "panic_up", shiver: 0.16 },
  ],
  kurt_wall_deadpan: [
    { at: 0.0, expression: "bored", mouth: "frown", arms: "relaxed", gazeX: 0.0 },
    { at: 0.9, expression: "sad", mouth: "wavy_nervous", arms: "relaxed", gazeX: 0.15 },
  ],
  kurt_plan: [
    { at: 0.0, expression: "happy", mouth: "smile", arms: "hold_right", gazeX: 0.2 },
    { at: 1.6, expression: "smug", mouth: "grin_teeth", arms: "wave_right", gazeX: 0.0 },
  ],
  kurt_pray: [
    { at: 0.0, expression: "happy_closed", mouth: "smile", arms: "face_cover", gazeX: 0.0 },
    { at: 1.3, expression: "happy_closed", mouth: "smile", arms: "plead_forward", gazeX: 0.0 },
  ],
  kurt_tats_check: [
    { at: 0.0, expression: "worried", mouth: "neutral", arms: "hold_right_high", gazeX: 0.35 },
    { at: 1.7, expression: "sad", mouth: "frown", arms: "wave_right", gazeX: 0.25 },
  ],
  kurt_tats_panic: [
    { at: 0.0, expression: "worried", mouth: "o_small", arms: "relaxed", shiver: 0.08 },
    { at: 1.1, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.22 },
  ],
  kurt_uber_tired: [
    { at: 0.0, expression: "worried", mouth: "gritted", arms: "hold_left", shiver: 0.12 },
    { at: 1.6, expression: "sad", mouth: "sad_deep", arms: "plead_forward", gazeX: 0.0 },
  ],
  kurt_martyr: [
    { at: 0.0, expression: "sad", mouth: "sad_deep", arms: "relaxed", gazeX: 0.0 },
    { at: 1.5, expression: "happy_closed", mouth: "smile", arms: "relaxed", gazeX: 0.0 },
  ],
  kurt_out: [
    { at: 0.0, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0.0 },
    { at: 0.9, expression: "sleep", mouth: "neutral", arms: "relaxed", gazeX: 0.0 },
  ],
  scott_sigh: [
    { at: 0.0, expression: "annoyed", mouth: "frown", arms: "chin_think", gazeX: 0.0 },
    { at: 1.2, expression: "stern", mouth: "frown", arms: "arms_crossed", gazeX: 0.0 },
  ],
  scott_back: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "point_right", gazeX: 0.0 },
    { at: 0.8, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.0 },
  ],
  wade_pickme: [
    { at: 0.0, expression: "happy", mouth: "smug", arms: "wave_right", gazeX: 0.35 },
    { at: 1.8, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.45 },
  ],
  wade_hyped: [
    { at: 0.0, expression: "happy", mouth: "open_happy", arms: "present_both", gazeX: -0.2 },
    { at: 1.4, expression: "smug", mouth: "grin_teeth", arms: "wave_left", gazeX: 0.0 },
  ],
  wade_crash: [
    { at: 0.0, expression: "worried", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.14 },
    { at: 1.6, expression: "happy", mouth: "smile", arms: "hands_on_hips", gazeX: -0.35 },
  ],
  wade_cooked: [
    { at: 0.0, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.2 },
    { at: 0.9, expression: "sad", mouth: "frown", arms: "relaxed", gazeX: -0.3 },
  ],
  logan_grump: [
    { at: 0.0, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", gazeX: -0.25 },
    { at: 1.8, expression: "angry", mouth: "gritted", arms: "arms_crossed", gazeX: 0.25 },
  ],
  logan_accept: [
    { at: 0.0, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: 0.1 },
    { at: 1.5, expression: "bored", mouth: "frown", arms: "hands_on_hips", gazeX: 0.0 },
  ],
  logan_rage: [
    { at: 0.0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.18 },
    { at: 1.3, expression: "angry", mouth: "shout", arms: "fists_clenched", gazeX: 0.45 },
  ],
  logan_webbed: [
    { at: 0.0, expression: "shock", mouth: "gritted", arms: "arms_crossed", shiver: 0.16 },
    { at: 0.9, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.2 },
  ],
  logan_watch_back: [
    { at: 0.0, expression: "shock", mouth: "o_small", arms: "relaxed", gazeX: 0.0 },
    { at: 1.2, expression: "annoyed", mouth: "frown", arms: "relaxed", gazeX: 0.0 },
  ],
  spidey_hero: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "hands_on_hips", gazeX: 0.0 },
    { at: 1.2, expression: "smug", mouth: "neutral", arms: "fists_clenched", gazeX: 0.0 },
  ],
  spidey_cook: [
    { at: 0.0, expression: "stern", mouth: "neutral", arms: "present_both", gazeX: 0.0 },
    { at: 0.9, expression: "smug", mouth: "neutral", arms: "present_both", gazeX: 0.0 },
  ],
  mag_descend: [
    { at: 0.0, expression: "cold", mouth: "neutral", arms: "present_both", gazeX: 0.0 },
    { at: 1.3, expression: "stern", mouth: "frown", arms: "cast_right", gazeX: 0.0 },
  ],
  mag_detonate: [
    { at: 0.0, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.12 },
    { at: 1.0, expression: "angry", mouth: "shout", arms: "present_both", gazeX: 0.0 },
  ],
};

function actorSpec(id, pos, beatKey, { scale = 1.0, cue = null, view = "front", rotY = 0, rotZ = 0, flipX = false, blink = undefined, prop = null, propHand = null } = {}) {
  return {
    id,
    pos,
    scale,
    animate: (tCam, tRig) => {
      const base = actBeats(tCam, tRig, beats[beatKey]);
      const pose = {
        ...base,
        view,
        ...(cue ? { cue } : {}),
        ...(blink !== undefined ? { blink } : {}),
        ...(prop ? { prop } : {}),
        ...(propHand ? { propHand } : {}),
      };
      return { pos, scale, rotY, rotZ, flipX, pose };
    },
  };
}

export const SHOTS = [
  // S01: 0.00 -> 3.96s (95f) "Why the fuck didn't they send Nightcrawler instead of Wade and Logan?"
  {
    id: "S01",
    start: F(0),
    end: F(95),
    set: "war_room",
    lighting: "war_room_amber",
    camera: { from: [0.0, 1.55, 6.0], to: [0.08, 1.48, 5.25], lookFrom: [0.0, 1.15, -0.35], lookTo: [0.08, 1.18, -0.35], fov: 50, ease: "outCubic" },
    setOpts: { showBamf: true, bamfPos: [0.76, 1.05, -0.45], showBomb: true, bombPos: [0, 0.84, -1.85], bombScale: 0.72 },
    actors: [
      actorSpec("deadpool", [-0.76, 0, -0.15], "wade_pickme", { scale: 0.90 }),
      actorSpec("wolverine", [-0.02, 0, 0.14], "logan_grump", { scale: 0.90, cue: "claws" }),
      actorSpec("nightcrawler", [0.76, 0, -0.12], "kurt_pop", { scale: 0.90, cue: "bamf" }),
    ],
    overlays: [
      { type: "callout", text: "nightcrawler", targetActor: "nightcrawler", color: "#F6F5F0", halo: true, fontSize: 56, appearAt: 1.45 },
    ],
  },
  // S02: 3.96 -> 6.17s (53f) "Like, he literally teleports!"
  {
    id: "S02",
    start: F(95),
    end: F(148),
    set: "incursion_orbit",
    lighting: "incursion_collision",
    camera: { from: [0.0, 1.15, 4.75], to: [0.0, 1.38, 3.65], lookFrom: [0.0, 1.45, -0.2], lookTo: [0.0, 1.50, -0.2], fov: 48, ease: "outExpo", shake: { at: 0.12, dur: 0.30, amp: 0.10 } },
    setOpts: { showBamf: true, showBomb: true, bombPos: [0.34, 1.24, 0.22], bombScale: 0.62, planetsScale: 0.94, planetsY: 2.25 },
    actors: [
      actorSpec("nightcrawler", [-0.14, 0.52, 0.0], "kurt_bamf_hero", { scale: 0.98, cue: "bamf", blink: 0 }),
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, color: "#c4b5fd" },
    ],
  },
  // S03: 6.17 -> 8.75s (62f) "Before you call Cyclops a complete dumbass,"
  {
    id: "S03",
    start: F(148),
    end: F(210),
    set: "war_room",
    lighting: "war_room_amber",
    camera: { from: [0.0, 1.36, 3.45], to: [0.0, 1.38, 3.05], lookFrom: [0.0, 1.24, 0.0], fov: 44, ease: "outCubic" },
    dof: { enabled: true, focus: 3.2, aperture: 0.00020, maxblur: 0.005 },
    setOpts: { showBomb: true, bombPos: [0, 0.84, -1.85], bombScale: 0.72 },
    actors: [
      actorSpec("cyclops", [0.0, 0, 0.0], "scott_sigh", { scale: 0.98, blink: 0 }),
    ],
    overlays: [
      { type: "callout", text: "cyclops", targetActor: "cyclops", color: "#F6F5F0", halo: true, fontSize: 58, appearAt: 0.65 },
    ],
  },
  // S04: 8.75 -> 10.33s (38f) "just hear me out."
  {
    id: "S04",
    start: F(210),
    end: F(248),
    set: "war_room",
    lighting: "war_room_amber",
    camera: { from: [-0.88, 1.48, 4.15], to: [-0.65, 1.46, 3.72], lookFrom: [0.32, 1.22, -0.5], fov: 48, ease: "outCubic" },
    dof: { enabled: true, focus: 3.8, aperture: 0.00018, maxblur: 0.0045 },
    setOpts: { showBomb: true, bombPos: [0.22, 0.84, -1.85], bombScale: 0.72 },
    actors: [
      actorSpec("cyclops", [-0.74, 0, 0.85], "scott_back", { view: "back", scale: 1.04 }),
      actorSpec("nightcrawler", [0.76, 0, -0.25], "kurt_shrug_no", { scale: 0.92 }),
    ],
  },
  // S05: 10.33 -> 13.67s (80f) "First of all, my goat Kurt can't even jump across universes."
  {
    id: "S05",
    start: F(248),
    end: F(328),
    set: "incursion_orbit",
    lighting: "incursion_collision",
    camera: { from: [0.0, 1.72, 7.1], to: [0.0, 1.62, 6.25], lookFrom: [0.0, 1.62, -1.5], fov: 54, ease: "linear" },
    setOpts: { showBamf: false, showBomb: false, planetsScale: 0.76, planetsY: 2.85, planetsZ: -4.2 },
    actors: [
      actorSpec("nightcrawler", [0.0, -0.05, 0.55], "kurt_shrug_no", { scale: 0.90 }),
    ],
  },
  // S06: 13.67 -> 16.33s (64f) "X2 rules: line of sight and 2 miles max,"
  {
    id: "S06",
    start: F(328),
    end: F(392),
    set: "corkboard",
    lighting: "corkboard_lamp",
    camera: { from: [0.0, 2.08, 7.4], to: [0.0, 2.08, 6.7], lookFrom: [0.0, 2.02, -0.1], fov: 48, ease: "outCubic" },
    setOpts: { card: "x2" },
    actors: [],
  },
  // S07: 16.33 -> 19.33s (72f) "or he spawns straight inside a brick wall."
  {
    id: "S07",
    start: F(392),
    end: F(464),
    set: "brick_alley",
    lighting: "rainy_blue_night",
    camera: { from: [0.25, 1.52, 5.2], to: [0.05, 1.40, 4.25], lookFrom: [0.0, 1.24, -1.1], fov: 50, ease: "outCubic", shake: { at: 0.35, dur: 0.35, amp: 0.14 } },
    setOpts: { showBamf: true },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -1.18], "kurt_wall_hit", { scale: 0.98, cue: "bamf" }),
    ],
  },
  // S08: 19.33 -> 21.08s (42f) "Rough way to lose a teleporter."
  {
    id: "S08",
    start: F(464),
    end: F(506),
    set: "brick_alley",
    lighting: "rainy_blue_night",
    camera: { from: [0.0, 1.32, 1.95], to: [0.0, 1.30, 2.45], lookFrom: [0.0, 1.24, -1.18], fov: 42, ease: "outCubic" },
    dof: { enabled: true, focus: 3.3, aperture: 0.00022, maxblur: 0.005 },
    setOpts: { showBamf: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -1.18], "kurt_wall_deadpan", { scale: 0.98 }),
    ],
  },
  // S09: 21.08 -> 24.83s (90f) "Okay, fine. Drop him off first, bamf the bomb in, and bamf right out."
  {
    id: "S09",
    start: F(506),
    end: F(596),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [-0.75, 1.55, 5.2], to: [0.55, 1.52, 4.75], lookFrom: [0.0, 1.15, -0.35], fov: 50, ease: "linear" },
    setOpts: { showBomb: true, bombPos: [0.46, 0.0, -0.30], showBamf: true, bamfPos: [-0.15, 1.05, -0.38], showShuttle: false, showGlider: false },
    actors: [
      actorSpec("nightcrawler", [-0.18, 0.0, 0.0], "kurt_plan", { scale: 0.96, cue: "bamf" }),
    ],
  },
  // S10: 24.83 -> 26.42s (38f) "One tiny problem."
  {
    id: "S10",
    start: F(596),
    end: F(634),
    set: "chapel",
    lighting: "sunlit_gold",
    camera: { from: [0.0, 1.45, 6.2], to: [0.0, 1.85, 5.5], lookFrom: [0.0, 1.55, -1.2], fov: 52, ease: "outCubic" },
    setOpts: { showSkinMeter: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.35], "kurt_pray", { scale: 0.94, cue: "angel" }),
    ],
  },
  // S11: 26.42 -> 28.92s (60f) "This sweet angel is a devout Catholic"
  {
    id: "S11",
    start: F(634),
    end: F(694),
    set: "chapel",
    lighting: "sunlit_gold",
    camera: { from: [0.0, 1.25, 4.25], to: [0.0, 1.48, 3.65], lookFrom: [0.0, 1.18, -0.35], fov: 46, ease: "outCubic" },
    setOpts: { showSkinMeter: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.35], "kurt_pray", { scale: 0.96, cue: "angel" }),
    ],
  },
  // S12: 28.92 -> 32.75s (92f) "who literally tattoos his body every time he sins."
  {
    id: "S12",
    start: F(694),
    end: F(786),
    set: "chapel",
    lighting: "sunlit_gold",
    camera: { from: [-0.22, 1.38, 3.15], to: [-0.08, 1.34, 2.75], lookFrom: [0.0, 1.18, -0.35], fov: 42, ease: "outCubic" },
    dof: { enabled: true, focus: 3.1, aperture: 0.00020, maxblur: 0.0045 },
    setOpts: { showSkinMeter: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.35], "kurt_tats_check", { scale: 0.98, cue: "sin_arm", blink: 0 }),
    ],
  },
  // S13: 32.75 -> 36.92s (100f) "Bro, one planet is a billion new tattoos. He'd run out of skin."
  {
    id: "S13",
    start: F(786),
    end: F(886),
    set: "chapel",
    lighting: "sunlit_gold",
    camera: { from: [-0.06, 1.45, 3.25], to: [0.0, 1.52, 3.55], lookFrom: [0.0, 1.45, -0.35], fov: 46, ease: "outExpo", shake: { at: 1.5, dur: 0.30, amp: 0.08 } },
    dof: { enabled: true, focus: 3.4, aperture: 0.00018, maxblur: 0.0045 },
    setOpts: { showSkinMeter: true },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.35], "kurt_tats_panic", { scale: 0.96, cue: "tattoos_max", blink: 0 }),
    ],
  },
  // S14: 36.92 -> 39.42s (60f) "So X-Men HR runs a checklist."
  {
    id: "S14",
    start: F(886),
    end: F(946),
    set: "corkboard",
    lighting: "corkboard_lamp",
    camera: { from: [0.0, 2.08, 7.4], to: [0.0, 2.10, 6.75], lookFrom: [0.0, 2.02, -0.1], fov: 48, ease: "outCubic" },
    setOpts: { card: "hr" },
    actors: [],
  },
  // S15: 39.42 -> 43.75s (104f) "Who survives a suicide bomb, and won't cry about wiping out a planet?"
  {
    id: "S15",
    start: F(946),
    end: F(1050),
    set: "corkboard",
    lighting: "corkboard_lamp",
    camera: { from: [-0.12, 2.10, 6.85], to: [0.10, 2.04, 6.55], lookFrom: [0.0, 2.00, -0.1], fov: 48, ease: "linear", shake: { at: 2.1, dur: 0.25, amp: 0.06 } },
    setOpts: { card: "hr_stamps" },
    actors: [],
  },
  // S16: 43.75 -> 47.00s (78f) "Green checkmarks go straight to Wolverine and Deadpool."
  {
    id: "S16",
    start: F(1050),
    end: F(1128),
    set: "war_room",
    lighting: "war_room_amber",
    camera: { from: [0.0, 1.48, 5.25], to: [0.0, 1.44, 5.75], lookFrom: [0.0, 1.25, 0.0], fov: 48, ease: "outCubic" },
    setOpts: { showChecks: true, showBomb: true, bombPos: [0, 0.84, -1.85], bombScale: 0.78 },
    actors: [
      actorSpec("wolverine", [-0.56, 0, 0.05], "logan_accept", { scale: 0.94, cue: "claws" }),
      actorSpec("deadpool", [0.56, 0, -0.05], "wade_hyped", { scale: 0.94 }),
    ],
    overlays: [
      { type: "callout", text: "wolverine", targetActor: "wolverine", color: "#F6F5F0", halo: true, fontSize: 52, appearAt: 1.45 },
    ],
  },
  // S17: 47.00 -> 50.83s (92f) "Five minutes later, Deadpool botches the landing and crashes them straight into the dirt."
  {
    id: "S17",
    start: F(1128),
    end: F(1220),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [0.22, 1.72, 6.4], to: [0.0, 1.48, 5.5], lookFrom: [0.0, 1.18, -0.9], fov: 54, ease: "outCubic", shake: { at: 0.20, dur: 0.38, amp: 0.16 } },
    setOpts: { showShuttle: true, showBomb: false, showGlider: false },
    actors: [
      actorSpec("wolverine", [-0.74, 0.0, 0.35], "logan_rage", { scale: 0.92, cue: "claws" }),
      actorSpec("deadpool", [0.74, 0.0, 0.25], "wade_crash", { scale: 0.92 }),
    ],
    overlays: [
      { type: "flash", at: 0.0, dur: 0.12, color: "#ffd8a8" },
    ],
  },
  // S18: 50.83 -> 53.33s (60f) "Then Tobey's 50-year-old Spider-Man"
  {
    id: "S18",
    start: F(1220),
    end: F(1280),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [0.0, 0.85, 4.45], to: [0.0, 1.05, 3.85], lookFrom: [0.0, 1.18, -0.2], fov: 48, ease: "outCubic" },
    setOpts: { showShuttle: true, showBomb: true, bombPos: [0.56, 0.0, 0.08], bombScale: 0.72 },
    actors: [
      actorSpec("spiderman_tobey", [-0.22, 0.0, -0.35], "spidey_hero", { scale: 0.96, blink: 0 }),
    ],
    overlays: [
      { type: "callout", text: "tobey's spidey", targetActor: "spiderman_tobey", color: "#F6F5F0", halo: true, fontSize: 54, appearAt: 0.65 },
    ],
  },
  // S19: 53.33 -> 55.17s (44f) "cooks both bums 2v1"
  {
    id: "S19",
    start: F(1280),
    end: F(1324),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [0.0, 1.48, 5.85], to: [0.0, 1.38, 5.15], lookFrom: [0.0, 1.15, -0.1], fov: 52, ease: "outCubic", shake: { at: 0.35, dur: 0.25, amp: 0.12 } },
    setOpts: { showWebs: true, showShuttle: true },
    actors: [
      actorSpec("wolverine", [-0.82, 0.0, 0.10], "logan_webbed", { scale: 0.90, rotZ: 0.14 }),
      actorSpec("spiderman_tobey", [0.0, 0.08, -0.15], "spidey_cook", { scale: 0.94 }),
      actorSpec("deadpool", [0.82, 0.0, 0.12], "wade_cooked", { scale: 0.90, rotZ: -0.14 }),
    ],
  },
  // S20: 55.17 -> 57.08s (46f) "and wrecks the bomb with a Goblin glider."
  {
    id: "S20",
    start: F(1324),
    end: F(1370),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [0.0, 1.25, 4.15], to: [0.0, 1.12, 3.6], lookFrom: [0.0, 0.85, -0.35], fov: 46, ease: "outExpo", shake: { at: 0.65, dur: 0.34, amp: 0.14 } },
    setOpts: { showBomb: true, bombPos: [0.0, 0.0, -0.35], bombScale: 1.12, bombTilt: -0.28, showGlider: true, showSparkBurst: true, showShuttle: false },
    actors: [],
    overlays: [
      { type: "flash", at: 0.65, dur: 0.10, color: "#86efac" },
    ],
  },
  // S21: 57.08 -> 59.83s (66f) "So a 90-year-old grandpa had to float in and"
  {
    id: "S21",
    start: F(1370),
    end: F(1436),
    set: "nyc_street",
    lighting: "amber_dusk_ruin",
    camera: { from: [-0.68, 1.18, 4.65], to: [-0.45, 1.38, 4.15], lookFrom: [0.18, 1.85, -0.35], fov: 50, ease: "outCubic" },
    dof: { enabled: true, focus: 4.2, aperture: 0.00016, maxblur: 0.0045 },
    setOpts: { showBomb: true, bombPos: [0.18, 1.25, -0.25], bombScale: 0.72, showShuttle: true },
    actors: [
      actorSpec("wolverine", [-0.88, -0.28, 1.30], "logan_watch_back", { view: "back", scale: 0.94 }),
      actorSpec("magneto", [0.16, 0.92, -0.35], "mag_descend", { scale: 0.98, cue: "mag_power", blink: 0 }),
    ],
    overlays: [
      { type: "callout", text: "magneto", targetActor: "magneto", color: "#F6F5F0", halo: true, fontSize: 56, appearAt: 1.1 },
    ],
  },
  // S22: 59.83 -> 62.00s (52f) "FINISH THEIR FUCKING JOB!"
  {
    id: "S22",
    start: F(1436),
    end: F(1488),
    set: "incursion_orbit",
    lighting: "incursion_collision",
    camera: { from: [0.0, 1.28, 6.2], to: [0.0, 1.50, 5.35], lookFrom: [0.18, 1.55, -1.6], fov: 54, ease: "outExpo", shake: { at: 0.55, dur: 0.45, amp: 0.16 } },
    setOpts: { showBlast: true, showBomb: false, showBamf: false, planetsScale: 0.96, planetsZ: -3.8 },
    actors: [
      actorSpec("magneto", [-0.36, 0.45, 0.25], "mag_detonate", { scale: 0.96, cue: "mag_power", blink: 0 }),
    ],
    overlays: [
      { type: "flash", at: 0.55, dur: 0.14, color: "#ffedd5" },
    ],
  },
  // S23: 62.00 -> 65.42s (82f) "Meanwhile, my goat Nightcrawler still didn't make it out alive."
  {
    id: "S23",
    start: F(1488),
    end: F(1570),
    set: "xjet_cabin",
    lighting: "evac_red_alert",
    camera: { from: [0.0, 1.55, 4.9], to: [0.0, 1.42, 4.05], lookFrom: [0.0, 1.15, -0.8], fov: 52, ease: "outCubic" },
    setOpts: { showBamf: true, capMode: "off" },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.25], "kurt_uber_tired", { scale: 0.96, cue: "shrapnel" }),
    ],
  },
  // S24: 65.42 -> 67.33s (46f) "They killed him running X-Jet Uber shifts"
  {
    id: "S24",
    start: F(1570),
    end: F(1616),
    set: "corkboard",
    lighting: "corkboard_lamp",
    camera: { from: [0.0, 2.08, 7.3], to: [0.0, 2.08, 6.55], lookFrom: [0.0, 2.02, -0.1], fov: 48, ease: "outExpo" },
    setOpts: { card: "uber" },
    actors: [],
  },
  // S25: 67.33 -> 69.83s (60f) "for Avengers he met 20 minutes ago."
  {
    id: "S25",
    start: F(1616),
    end: F(1676),
    set: "xjet_cabin",
    lighting: "evac_red_alert",
    camera: { from: [-0.42, 1.52, 4.5], to: [0.40, 1.48, 4.25], lookFrom: [0.0, 1.18, -0.4], fov: 50, ease: "linear" },
    setOpts: { capMode: "head", capPos: [0.0, 1.55, -0.10], showBamf: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.15], "kurt_uber_tired", { scale: 0.96, cue: "shrapnel" }),
    ],
  },
  // S26: 69.83 -> 72.83s (72f) "Survived a whole incursion just to die driving carpool"
  {
    id: "S26",
    start: F(1676),
    end: F(1748),
    set: "xjet_cabin",
    lighting: "evac_red_alert",
    camera: { from: [0.0, 1.40, 3.05], to: [0.0, 1.35, 2.65], lookFrom: [0.0, 1.24, -0.2], fov: 42, ease: "outCubic" },
    dof: { enabled: true, focus: 3.0, aperture: 0.00020, maxblur: 0.005 },
    setOpts: { capMode: "head", capPos: [0.0, 1.57, -0.15], showBamf: false },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.2], "kurt_martyr", { scale: 0.98, cue: "shrapnel", blink: 0 }),
    ],
  },
  // S27: 72.83 -> 74.75s (46f) "with shrapnel in his chest."
  {
    id: "S27",
    start: F(1748),
    end: F(1794),
    set: "xjet_cabin",
    lighting: "evac_red_alert",
    camera: { from: [0.0, 2.55, 3.75], to: [0.0, 3.15, 4.85], lookFrom: [0.0, 0.95, -0.35], fov: 50, ease: "outCubic" },
    setOpts: { capMode: "floor", showBamf: true },
    actors: [
      actorSpec("nightcrawler", [0.0, 0.0, -0.2], "kurt_out", { scale: 0.96, cue: "shrapnel" }),
    ],
  },
];
