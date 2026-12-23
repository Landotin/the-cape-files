// Bob 3D Diorama Set 5: `latveria_bridge_talk`
// Mode: `overcast_slate`
// Assets:
//   - `assets/models/latveria_bridge_talk.glb` (upper balcony y=0, tea table x=-0.95 z=-0.55,
//     cellar floor y=-3.10, stasis pod decks y=-2.86 at x=-3.10, 0.0, +3.10, z=-1.25)
//   - `assets/backdrops/bg_latveria_sky.png` (1080x1920 Bob path-traced Alpine overcast sky)
// VFX: subtle cyan cellar alcove PointLights + rising faint frost mist

import * as THREE from "three";
import { drawFrostMist } from "../src/vfx_2d.js";
import {
  createAnimatedVfxPlane,
  createSoftMotes,
  loadBackdropPlane,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

export function createLatveriaBridgeTalkSet() {
  const root = new THREE.Group();

  const backdrop = loadBackdropPlane(root, "assets/backdrops/bg_latveria_sky.png", {
    w: 26, h: 42, x: 0, y: 4.5, z: -10.5,
  });

  let bridgeGlows = [];
  const pBridge = loadBobModel("assets/models/latveria_bridge_talk.glb", {
    x: 0, y: 0, z: 0, glowColor: 0x48e0ff,
  }).then((res) => {
    bridgeGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Warm balcony lantern accent lights + cool cyan cellar alcove lights
  const lanternL = new THREE.PointLight(0xffcb78, 1.4, 5.5, 1.5);
  lanternL.position.set(-1.95, 1.35, -1.65);
  root.add(lanternL);

  const lanternR = new THREE.PointLight(0xffcb78, 1.4, 5.5, 1.5);
  lanternR.position.set(1.95, 1.35, -1.65);
  root.add(lanternR);

  for (const px of [-3.10, 0.0, 3.10]) {
    const cellarLight = new THREE.PointLight(0x4ce2ff, 2.4, 6.4, 1.4);
    cellarLight.position.set(px, -1.75, -0.80);
    root.add(cellarLight);
  }

  // Rising faint frost mist along the cellar floor cutaway (never obscures upper balcony talk!)
  const cellarMist = createAnimatedVfxPlane(root, {
    w: 8.8, h: 1.15, texW: 1024, texH: 256,
    x: 0, y: -2.65, z: -0.35,
    renderOrder: 14,
    opacity: 0.72,
    drawFn: (ctx, w, h, t) => drawFrostMist(ctx, w, h, t, { color: "145, 224, 255", count: 14, seed: 612 }),
    fps: 12,
  });

  const mistMotes = createSoftMotes({
    count: 20, bounds: [8.5, 3.5, 2.0], origin: [0, 2.2, -1.8],
    color: 0xd8e6f6, size: 0.048, speedY: 0.10, driftX: 0.22, opacity: 0.30, seed: 601,
  });
  root.add(mistMotes);

  const ready = Promise.all([backdrop.ready, pBridge]);

  function update(tCam, tRig) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const pulseCyan = 0.88 + 0.18 * Math.sin(tc * 3.4);
    const pulseWarm = 0.90 + 0.12 * Math.sin(tc * 6.2);

    lanternL.intensity = 1.4 * pulseWarm;
    lanternR.intensity = 1.4 * pulseWarm;

    for (const g of bridgeGlows) {
      if (g.name.includes("lantern")) pulseGlow(g, pulseWarm);
      else pulseGlow(g, pulseCyan);
    }

    cellarMist.redraw(tr, { count: 14, seed: 612 });
    mistMotes.userData.update(tc);
  }

  return { root, ready, update };
}
