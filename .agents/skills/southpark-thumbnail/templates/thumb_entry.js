// Generic Thumbnail Harness for `southpark-3d-diorama` episodes.
// Supports BOTH single-scene multi-actor storytelling (default — zero split!) AND optional split-face mode,
// using the REAL episode engine (CapeDirector + CutoutCharacter rigs + bespoke sets + lighting).
// Replace EP_CAST, EP_LIGHTING, and SETS imports with the target episode's modules.
import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
// import { createMySet } from "../sets/set_my_set.js";

const SETS = {
  // my_set: createMySet,
};

window.__ThumbMount = async function ({ canvas3d, canvas2d, cfg }) {
  let actors;
  if (Array.isArray(cfg.actors) && cfg.actors.length > 0) {
    // Default: single-scene multi-actor clickbait composition (no split screen!)
    actors = cfg.actors.map((a) => ({
      id: a.id,
      animate: (t, r) => ({
        visible: true,
        pos: a.pos || [0, 0, 0],
        scale: a.scale ?? 1.0,
        rotZ: a.rotZ ?? 0,
        pose: actBeats(
          t,
          r,
          [{ at: 0, ...(a.pose || { expression: "neutral", mouth: "neutral", arms: "relaxed" }) }],
          {
            poseOverrides: {
              blink: 0,
              headTilt: 0,
              ...(a.poseOverrides || {}),
              ...(a.cue ? { cue: a.cue } : {}),
            },
          }
        ),
      }),
    }));
  } else {
    // Optional split-face mode (only when explicitly requested)
    const actorA = cfg.actorA;
    const actorB = cfg.actorB;
    const hA = EP_CAST[actorA]?.height || 1.88;
    const hB = EP_CAST[actorB]?.height || 1.88;
    const actorSpec = (actorId, extraScale, poseObj, cue) => ({
      id: actorId,
      animate: (t, r) => ({
        visible: window.__SHOW === actorId,
        pos: cfg.pos || [0, 0, 0],
        scale: (cfg.scale || 1) * extraScale,
        pose: actBeats(
          t,
          r,
          [{ at: 0, ...(cfg.pose || { expression: "angry", mouth: "gritted", arms: "relaxed" }), ...(poseObj || {}) }],
          {
            poseOverrides: {
              blink: 0,
              headTilt: 0,
              ...(cfg.poseOverrides || {}),
              ...(cue ? { cue } : {}),
            },
          }
        ),
      }),
    });
    actors = [
      actorSpec(actorA, 1.0, cfg.poseA, cfg.cueA),
      actorSpec(actorB, hA / hB, cfg.poseB, cfg.cueB),
    ];
  }

  const shots = [
    {
      id: "T",
      start: 0,
      end: 2,
      set: cfg.set,
      lighting: cfg.lighting,
      setOpts: cfg.setOpts || {},
      camera: cfg.camera,
      dof: cfg.dof || { enabled: false },
      actors,
      overlays: [],
    },
  ];

  const director = new CapeDirector({
    canvas3d,
    canvas2d,
    width: cfg.width || 1920,
    height: cfg.height || 1080,
    cast: EP_CAST,
    shots,
    fps: 24,
    customSets: SETS,
    customLighting: EP_LIGHTING,
  });
  await director.init();
  return director;
};
