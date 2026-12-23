import { CapeDirector } from "../../../engine/director.js";
import { CAST } from "../manifest/cast.js";
import { SHOTS } from "../manifest/ch01_shots.js";
// Import bespoke episode-specific procedural 3D sets & lighting presets here so every story has its own world!
// import { createMyCustomSet } from "../sets/set_my_custom.js";

const CUSTOM_SETS = {
  // my_custom_set: createMyCustomSet,
};

const CUSTOM_LIGHTING = {
  // my_custom_lighting: { bg: 0x1b2238, fog: null, blackFloor: [0.038, 0.042, 0.062], ... },
};

window.__CapeMountEpisode = function mountEpisode({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: CAST,
    shots: SHOTS,
    customSets: CUSTOM_SETS,
    customLighting: CUSTOM_LIGHTING,
    fps: 24,
  });
};
