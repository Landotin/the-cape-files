import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CapeDirector } from "../../../engine/director.js";
import { CAST } from "../manifest/cast.js";
import { SHOTS } from "../manifest/ch01_shots.js";
import { CUSTOM_LIGHTING } from "../manifest/lighting.js";
import { drawCaptions } from "./captions.js";
import {
  createWarRoomSet,
  createIncursionOrbitSet,
  createBrickAlleySet,
  createChapelSet,
  createNycStreetSet,
  createXJetCabinSet,
  createCorkboardInsertSet,
} from "./bob_set_loader.js";

const CUSTOM_SETS = {
  war_room: createWarRoomSet,
  incursion_orbit: createIncursionOrbitSet,
  brick_alley: createBrickAlleySet,
  chapel: createChapelSet,
  nyc_street: createNycStreetSet,
  xjet_cabin: createXJetCabinSet,
  corkboard: createCorkboardInsertSet,
};

window.__CapeDrawCaptions = drawCaptions;

window.__CapeMountNightcrawler = function mountNightcrawler({ canvas3d, canvas2d, width = 1080, height = 1920 }) {
  const director = new CapeDirector({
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

  // NATIVE 9:16 AUTHORING: keep exact authored camera FOV (no 16:9->9:16 auto-widen distortion!)
  director.portraitFov = 1.0;

  // Guard renderAt until async Bob GLB sets finish loading so early hf-seek(0) never throws
  let isReady = false;
  let lastT = 0;
  const origRenderAt = director.renderAt.bind(director);
  director.renderAt = (t) => {
    lastT = t;
    if (!isReady) return;
    return origRenderAt(t);
  };

  // Subtle RoomEnvironment IBL so Bob 3D PBR metallic trims catch cinema rim highlights
  const origInit = director.init.bind(director);
  director.init = async () => {
    try {
      const pmrem = new THREE.PMREMGenerator(director.stage.renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      director.stage.scene.environment = env;
      director.stage.scene.environmentIntensity = 0.22;
      pmrem.dispose();
    } catch (_) {
      // Safe fallback if PMREM unavailable in software WebGL
    }
    const res = await origInit();
    isReady = true;
    origRenderAt(lastT);
    return res;
  };

  return director;
};
