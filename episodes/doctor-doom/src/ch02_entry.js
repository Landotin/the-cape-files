// Browser entry point bundled cleanly into episodes/doctor-doom/assets/bundles/ch02_bundle.js
import { CapeDirector } from "../../../engine/director.js";
import { DOOM_CAST } from "../manifest/cast_doom.js";
import { PHASE2_SHOTS } from "../manifest/ch02_origins.js";

window.__CapeMountCh02 = function mountCh02({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  const director = new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE2_SHOTS,
    fps: 24,
  });
  return director;
};
