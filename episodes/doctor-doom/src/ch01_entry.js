// Browser entry point bundled cleanly into episodes/doctor-doom/assets/bundles/ch01_bundle.js
import { CapeDirector } from "../../../engine/director.js";
import { DOOM_CAST } from "../manifest/cast_doom.js";
import { PHASE1_SHOTS } from "../manifest/ch01_vertical_slice.js";

window.__CapeMountCh01 = function mountCh01({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  const director = new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE1_SHOTS,
    fps: 24,
  });
  return director;
};
