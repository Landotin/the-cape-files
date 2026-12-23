// Thumbnail harness for `reed-richards-fraud` (single-scene multi-actor clickbait default)
// Uses REAL CapeDirector + EP_CAST + EP_LIGHTING + bespoke sets (zero AI art!).
import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { createDoomstadtExteriorSet } from "../sets/set_doomstadt_exterior.js";
import { createBattleworldThroneSet } from "../sets/set_battleworld_throne.js";
import { createDoomstadtVaultSet } from "../sets/set_doomstadt_vault.js";
import { createBaxterLabSet } from "../sets/set_baxter_lab.js";

const SETS = {
  doomstadt_exterior: createDoomstadtExteriorSet,
  battleworld_throne: createBattleworldThroneSet,
  doomstadt_vault: createDoomstadtVaultSet,
  baxter_lab: createBaxterLabSet,
};

window.__ThumbMount = async function ({ canvas3d, canvas2d, cfg }) {
  const actors = (cfg.actors || []).map((a) => ({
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

  const shots = [
    {
      id: "T",
      start: 0,
      end: 2,
      set: cfg.set || "doomstadt_exterior",
      lighting: cfg.lighting || "betrayal_storm",
      setOpts: cfg.setOpts || { mode: "betrayal_storm" },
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
  if (cfg.portraitFov) director.portraitFov = cfg.portraitFov;
  await director.init();
  return director;
};
