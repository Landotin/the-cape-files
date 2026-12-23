// Bob 3D Diorama Set 8: `infinity_war_ship`
// Mode: `statesman_fire_glow`
// Assets:
//   - `assets/models/infinity_war_ship.glb` (floor y=0, fiery breached wall z=-3.25, breach y=2.58..6.98)
//   - `assets/backdrops/bg_statesman_space.png` (1080x1920 Bob path-traced fiery amber debris space)
// VFX: animated `drawFireTongues` inside breach opening + rising orange ember motes + warm pulsing fire PointLight
//      + punchy periodic `drawImpactBurst`
// Overlay cards (`setOpts.overlayCard`): "runtime_compare" | "actually_filmed" | "none"

import * as THREE from "three";
import {
  drawComicStampOverlay,
  drawFireTongues,
  drawImpactBurst,
  drawRuntimeCompareCard,
} from "../src/vfx_2d.js";
import {
  createAnimatedVfxPlane,
  createOverlayCardSlot,
  createSoftMotes,
  loadBackdropPlane,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

export function createInfinityWarShipSet() {
  const root = new THREE.Group();

  const backdrop = loadBackdropPlane(root, "assets/backdrops/bg_statesman_space.png", {
    w: 24, h: 38, x: 0, y: 4.5, z: -8.5,
  });

  let shipGlows = [];
  const pShip = loadBobModel("assets/models/infinity_war_ship.glb", {
    x: 0, y: 0, z: 0, glowColor: 0xff6b24,
  }).then((res) => {
    shipGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Dramatic breach fire PointLight + cool cyan emergency strip rim
  const breachLight = new THREE.PointLight(0xff6020, 4.6, 15.0, 1.35);
  breachLight.position.set(0.25, 3.6, -2.5);
  root.add(breachLight);

  const deckGlowLight = new THREE.PointLight(0xff8a30, 1.8, 9.0, 1.5);
  deckGlowLight.position.set(0.0, 1.2, -1.6);
  root.add(deckGlowLight);

  const breachFire = createAnimatedVfxPlane(root, {
    w: 4.4, h: 3.4, texW: 768, texH: 512,
    x: 0.25, y: 4.10, z: -3.45,
    renderOrder: 6,
    drawFn: (ctx, w, h, t) => drawFireTongues(ctx, w, h, t, { count: 9, seed: 901 }),
    fps: 12,
  });

  const impactBurst = createAnimatedVfxPlane(root, {
    w: 2.2, h: 2.2, texW: 512, texH: 512,
    x: 0.12, y: 1.52, z: -0.62,
    renderOrder: 12,
    opacity: 0.88,
    drawFn: (ctx, w, h, t) => drawImpactBurst(ctx, w, h, t, { color: "#B850FF", core: "#FFFFFF" }),
    fps: 12,
  });
  impactBurst.mesh.visible = false;

  const embers = createSoftMotes({
    count: 34, bounds: [8.5, 7.5, 2.2], origin: [0.0, 2.8, -2.0],
    color: 0xff8c36, size: 0.068, speedY: 0.46, driftX: 0.30, opacity: 0.72, seed: 902,
  });
  root.add(embers);

  const cardWide = createOverlayCardSlot(root, { texW: 1024, texH: 512, renderOrder: 22 });

  const ready = Promise.all([backdrop.ready, pShip]);

  function update(tCam, tRig, opts = {}) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const flicker = 0.86 + 0.18 * Math.sin(tc * 13.0) + 0.07 * Math.cos(tc * 22.5);

    breachLight.intensity = 4.6 * flicker;
    deckGlowLight.intensity = 1.8 * flicker;

    for (const g of shipGlows) {
      if (g.name.includes("fire") || g.name.includes("em_glow")) pulseGlow(g, 0.90 + 0.24 * flicker);
      else pulseGlow(g, 0.86 + 0.16 * Math.sin(tc * 7.8));
    }

    breachFire.redraw(tr, { count: 9, seed: 901 });
    embers.userData.update(tc);

    const card = opts.overlayCard || "none";
    // Flash comic shockwave impact burst on punch beat (no overlayCard, i.e. S38 Thanos vs Hulk!)
    // `setOpts.impactBurst: true` (S38) fires the burst; legacy fallback keeps the window when unset.
    // Optional `setOpts.burstPos: [x,y,z]` / `burstAt: [t0,t1]` retarget it onto the actual hit point.
    const [b0, b1] = Array.isArray(opts.burstAt) ? opts.burstAt : [0.64, 1.12];
    const burstOn = opts.impactBurst === true || (opts.impactBurst === undefined && card === "none");
    const showBurst = burstOn && tc >= b0 && tc <= b1;
    impactBurst.mesh.visible = showBurst;
    if (showBurst) {
      const bp = Array.isArray(opts.burstPos) ? opts.burstPos : [0.12, 1.52, -0.62];
      impactBurst.mesh.position.set(bp[0], bp[1], bp[2]);
      const grow = 0.80 + Math.min(1, (tc - b0) / 0.18) * 0.34;
      impactBurst.mesh.scale.set(grow, grow, 1);
      impactBurst.redraw(tr, { color: "#B850FF", core: "#FFFFFF" });
    }

    cardWide.hide();
    if (card === "runtime_compare") {
      cardWide.show({
        key: "runtime_compare",
        drawFn: drawRuntimeCompareCard,
        drawOpts: {
          leftTitle: "INFINITY WAR",
          leftValue: "2H 29M",
          rightTitle: "GOONSDAY",
          rightValue: "2H 31M",
        },
        t: tc, x: 0.0, y: 3.32, z: -0.35, w: 2.68, h: 1.34, popAt: 0.12,
      });
    } else if (card === "actually_filmed") {
      cardWide.show({
        key: "actually_filmed",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "ACTUALLY FILMED", icon: "check", tilt: -0.05 },
        // Raised +0.42m so the badge floats >= 80px above Thanos's helmet in the S39 tight close-up
        t: tc, x: 0.0, y: 2.90, z: -0.22, w: 1.68, h: 0.84, popAt: 0.18,
      });
    }
  }

  return { root, ready, update };
}
