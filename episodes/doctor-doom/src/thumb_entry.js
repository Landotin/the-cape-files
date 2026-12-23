// Thumbnail harness: renders the REAL Doctor Doom episode engine (CapeDirector + CutoutCharacter rigs + sets/lighting)
import { CapeDirector } from "../../../engine/director.js";
import { DOOM_CAST } from "../manifest/cast_doom.js";
import { CH07_LIGHTING } from "../manifest/lighting_ch07.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { createMephistoHellSet } from "../sets/set_mephisto_hell.js";
import { createBattleworldSet } from "../sets/set_battleworld.js";

const SETS = {
  mephisto_hell: createMephistoHellSet,
  battleworld: createBattleworldSet,
};

window.__ThumbMount = async function ({ canvas3d, canvas2d, cfg }) {
  const camera = cfg.camera;
  const actorA = cfg.actorA || "doctor_doom";
  const actorB = cfg.actorB || "doctor_doom_crowned";
  const hA = DOOM_CAST[actorA]?.height || 1.8;
  const hB = DOOM_CAST[actorB]?.height || 1.8;

  const actorSpec = (actorId, extraScale) => ({
    id: actorId,
    animate: (t, r) => ({
      visible: window.__SHOW === actorId,
      pos: cfg.pos || [0, 0, 0],
      scale: (cfg.scale || 1) * extraScale,
      pose: actBeats(
        t,
        r,
        [{ at: 0, ...(cfg.pose || { expression: "angry", mouth: "gritted", arms: "relaxed" }) }],
        { poseOverrides: { blink: 0, headTilt: 0, ...(cfg.poseOverrides || {}) } }
      ),
    }),
  });

  const shots = [{
    id: "T",
    start: 0,
    end: 2,
    set: cfg.set || "mephisto_hell",
    lighting: cfg.lighting || "ember",
    setOpts: cfg.setOpts || {},
    camera,
    dof: cfg.dof || { enabled: false },
    actors: [actorSpec(actorA, 1), actorSpec(actorB, hA / hB)],
    overlays: [],
  }];

  const director = new CapeDirector({
    canvas3d,
    canvas2d,
    width: cfg.width || 1920,
    height: cfg.height || 1080,
    cast: DOOM_CAST,
    shots,
    fps: 24,
    customSets: SETS,
    customLighting: CH07_LIGHTING,
  });
  await director.init();
  return director;
};
