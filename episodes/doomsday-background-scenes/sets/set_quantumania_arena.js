// Bob 3D Diorama Set 2: `quantumania_arena`
// Mode: `neon_quantum_flash`
// Assets:
//   - `assets/models/quantumania_arena.glb` (floor y=0, stepped dais tier 2 top y=0.18 r=2.38)
//   - `assets/backdrops/bg_arena.png` (1080x1920 Bob path-traced quantum ringed nebula)
// Overlay cards (`setOpts.overlayCard`): "hype_shrink" | "next_thanos" | "none"

import * as THREE from "three";
import { drawComicStampOverlay, drawTimelineBanner } from "../src/vfx_2d.js";
import {
  createOverlayCardSlot,
  createSoftMotes,
  loadBackdropPlane,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

export function createQuantumaniaArenaSet() {
  const root = new THREE.Group();

  const backdrop = loadBackdropPlane(root, "assets/backdrops/bg_arena.png", {
    w: 28, h: 48, x: 0, y: 6.5, z: -12.0,
  });

  let arenaGlows = [];
  const pArena = loadBobModel("assets/models/quantumania_arena.glb", {
    x: 0, y: 0, z: 0, glowColor: 0x48e6ff,
  }).then((res) => {
    arenaGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Subtle violet/cyan Quantum rim lights
  const violetLight = new THREE.PointLight(0xb05cff, 3.2, 16.0, 1.4);
  violetLight.position.set(-2.6, 3.6, -2.0);
  root.add(violetLight);

  const cyanLight = new THREE.PointLight(0x40e8ff, 3.0, 16.0, 1.4);
  cyanLight.position.set(2.8, 3.0, -2.4);
  root.add(cyanLight);

  const violetMotes = createSoftMotes({
    count: 26, bounds: [10, 8, 5], origin: [0, 3.2, -2.2],
    color: 0xc270ff, size: 0.068, speedY: 0.24, driftX: 0.26, opacity: 0.62, seed: 301,
  });
  root.add(violetMotes);

  const cyanMotes = createSoftMotes({
    count: 22, bounds: [9, 7, 4], origin: [0, 2.6, -1.6],
    color: 0x54f0ff, size: 0.056, speedY: 0.16, driftX: 0.30, opacity: 0.56, seed: 302,
  });
  root.add(cyanMotes);

  const cardWide = createOverlayCardSlot(root, { texW: 1024, texH: 512, renderOrder: 22 });

  const ready = Promise.all([backdrop.ready, pArena]);

  function update(tCam, _tRig, opts = {}) {
    const tc = num(tCam, 0);
    const pulse = 0.90 + 0.18 * Math.sin(tc * 3.8);
    const pulseAlt = 0.90 + 0.18 * Math.cos(tc * 4.4);

    violetLight.intensity = 3.0 * pulse;
    cyanLight.intensity = 2.8 * pulseAlt;

    for (const g of arenaGlows) {
      if (g.name.includes("magenta") || g.name.includes("violet")) pulseGlow(g, pulse);
      else pulseGlow(g, pulseAlt);
    }

    violetMotes.userData.update(tc);
    cyanMotes.userData.update(tc);

    const card = opts.overlayCard || "none";
    cardWide.hide();
    if (card === "hype_shrink") {
      cardWide.show({
        key: "hype_shrink",
        drawFn: drawTimelineBanner,
        drawOpts: { leftYear: "2021", rightYear: "2026", title: "5 YEARS OF HYPE" },
        t: tc, x: 0.0, y: 3.55, z: -0.45, w: 2.95, h: 1.48, popAt: 0.12,
      });
    } else if (card === "next_thanos") {
      cardWide.show({
        key: "next_thanos",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "NEXT THANOS?", tilt: -0.04 },
        t: tc, x: 0.0, y: 3.30, z: -0.25, w: 2.55, h: 1.28, popAt: 0.18,
      });
    }
  }

  return { root, ready, update };
}
