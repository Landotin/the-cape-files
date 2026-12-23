import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";

import { createDoomTrophyQuartersSet } from "../sets/set_doom_trophy_quarters.js";
import { createLatveriaBridgeTalkSet } from "../sets/set_latveria_bridge_talk.js";
import { createYggdrasilCorpseTreeSet } from "../sets/set_yggdrasil_corpse_tree.js";
import { createDoomstadtStasisVaultSet } from "../sets/set_doomstadt_stasis_vault.js";
import { createInfinityWarShipSet } from "../sets/set_infinity_war_ship.js";

const SETS = {
  doom_trophy_quarters: createDoomTrophyQuartersSet,
  latveria_bridge_talk: createLatveriaBridgeTalkSet,
  yggdrasil_corpse_tree: createYggdrasilCorpseTreeSet,
  doomstadt_stasis_vault: createDoomstadtStasisVaultSet,
  infinity_war_ship: createInfinityWarShipSet,
};

window.__ThumbMount = async function ({ canvas3d, canvas2d, cfg }) {
  const actors = (cfg.actors || []).map((a) => ({
    id: a.id,
    instanceId: a.instanceId,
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
          ...(a.pose?.view ? { view: a.pose.view } : {}),
        }
      ),
    }),
  }));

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

  // Match episode_entry.js subtle RoomEnvironment IBL so Bob 3D brass/gold/steel catches crisp rim highlights!
  await director.init();
  try {
    const r = director.stage && director.stage.renderer;
    const sc = director.stage && director.stage.scene;
    if (r && sc && !sc.environment) {
      const pmrem = new PMREMGenerator(r);
      sc.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      if ("environmentIntensity" in sc) sc.environmentIntensity = 0.18;
      pmrem.dispose();
    }
  } catch (_err) {
    // Safe fallback
  }

  return director;
};
