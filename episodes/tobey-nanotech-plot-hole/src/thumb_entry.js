// Thumbnail harness for `tobey-nanotech-plot-hole` (single-scene multi-actor clickbait default)
// Uses REAL CapeDirector + EP_CAST + EP_LIGHTING + bespoke sets + Bob 3D GLBs (zero AI art!).
import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { createDoomsdayBattleSet } from "../sets/set_doomsday_battle.js";
import { createStarkTowerFlexSet } from "../sets/set_stark_tower_flex.js";
import { createTobeyApartmentSet } from "../sets/set_tobey_apartment.js";
import { createDoomsdayTheaterSet } from "../sets/set_doomsday_theater.js";

const SETS = {
  doomsday_battle: createDoomsdayBattleSet,
  stark_tower_flex: createStarkTowerFlexSet,
  tobey_apartment: createTobeyApartmentSet,
  doomsday_theater: createDoomsdayTheaterSet,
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
      set: cfg.set || "doomsday_battle",
      lighting: cfg.lighting || "battle_fire",
      setOpts: cfg.setOpts || { mode: "nanotech_reveal" },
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
