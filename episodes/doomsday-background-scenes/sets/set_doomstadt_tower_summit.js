// Bob 3D Diorama Set 6: `doomstadt_tower_summit`
// Mode: `incursion_crimson_gold`
// Assets:
//   - `assets/models/doomstadt_tower_summit.glb` (deck y=0, braziers x=±2.60 z=-1.10)
//   - `assets/backdrops/bg_storm_sky.png` (1080x1920 Bob path-traced crimson-indigo storm sky)
// VFX: animated `drawFireTongues` in BOTH braziers + periodic 12fps `drawLightningBolt` + drifting embers
// Overlay card (`setOpts.overlayCard`): "tony_counter" | "none"

import * as THREE from "three";
import {
  drawCounterCard,
  drawFireTongues,
  drawLightningBolt,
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

export function createDoomstadtTowerSummitSet() {
  const root = new THREE.Group();

  const backdrop = loadBackdropPlane(root, "assets/backdrops/bg_storm_sky.png", {
    w: 28, h: 48, x: 0, y: 6.0, z: -11.5,
  });

  let summitGlows = [];
  const pSummit = loadBobModel("assets/models/doomstadt_tower_summit.glb", {
    x: 0, y: 0, z: 0, glowColor: 0xff7838,
  }).then((res) => {
    summitGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Flanking brazier warm fire lights + overhead lightning flash light
  const brazierLightL = new THREE.PointLight(0xff7a28, 3.6, 10.0, 1.4);
  brazierLightL.position.set(-2.60, 1.65, -0.95);
  root.add(brazierLightL);

  const brazierLightR = new THREE.PointLight(0xff7a28, 3.6, 10.0, 1.4);
  brazierLightR.position.set(2.60, 1.65, -0.95);
  root.add(brazierLightR);

  const stormFlash = new THREE.PointLight(0x88e8ff, 0.0, 22.0, 1.2);
  stormFlash.position.set(0.0, 7.2, -3.5);
  root.add(stormFlash);

  const fireL = createAnimatedVfxPlane(root, {
    w: 1.08, h: 1.38, texW: 512, texH: 512,
    x: -2.60, y: 1.66, z: -1.10,
    renderOrder: 10,
    drawFn: (ctx, w, h, t) => drawFireTongues(ctx, w, h, t, { count: 6, seed: 711 }),
    fps: 12,
  });

  const fireR = createAnimatedVfxPlane(root, {
    w: 1.08, h: 1.38, texW: 512, texH: 512,
    x: 2.60, y: 1.66, z: -1.10,
    renderOrder: 10,
    drawFn: (ctx, w, h, t) => drawFireTongues(ctx, w, h, t, { count: 6, seed: 719 }),
    fps: 12,
  });

  const boltL = createAnimatedVfxPlane(root, {
    w: 3.4, h: 9.0, texW: 384, texH: 1024,
    x: -2.1, y: 5.5, z: -5.4,
    renderOrder: 4,
    drawFn: (ctx, w, h, t) => drawLightningBolt(ctx, w, h, t, { x0: w * 0.42, y0: 0, x1: w * 0.58, y1: h, color: "#68E8FF", width: 12, amp: 88, seed: 801 }),
    fps: 12,
  });

  const boltR = createAnimatedVfxPlane(root, {
    w: 3.4, h: 9.0, texW: 384, texH: 1024,
    x: 2.2, y: 5.8, z: -5.6,
    renderOrder: 4,
    drawFn: (ctx, w, h, t) => drawLightningBolt(ctx, w, h, t, { x0: w * 0.58, y0: 0, x1: w * 0.40, y1: h, color: "#FFE066", width: 11, amp: 84, seed: 809 }),
    fps: 12,
  });

  const embers = createSoftMotes({
    count: 34, bounds: [9.0, 8.0, 4.0], origin: [0.0, 3.0, -1.6],
    color: 0xff9840, size: 0.062, speedY: 0.42, driftX: 0.34, opacity: 0.68, seed: 701,
  });
  root.add(embers);

  const cardTall = createOverlayCardSlot(root, { texW: 1024, texH: 640, renderOrder: 22 });

  const ready = Promise.all([backdrop.ready, pSummit]);

  function update(tCam, tRig, opts = {}) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const flicker = 0.86 + 0.16 * Math.sin(tc * 12.6) + 0.06 * Math.cos(tc * 21.0);

    brazierLightL.intensity = 3.5 * flicker;
    brazierLightR.intensity = 3.5 * (0.94 + 0.12 * Math.cos(tc * 11.2));

    // Periodic crisp lightning bursts on 12 fps rig clock
    const cycle = tr % 1.45;
    const showL = (cycle > 0.16 && cycle < 0.36) || (cycle > 0.42 && cycle < 0.50);
    const showR = (cycle > 0.88 && cycle < 1.06);
    boltL.mesh.visible = showL;
    boltR.mesh.visible = showR;
    stormFlash.intensity = (showL || showR) ? 5.2 : 0.0;
    if (showL) boltL.redraw(tr, { seed: 801 });
    if (showR) boltR.redraw(tr, { seed: 809 });

    for (const g of summitGlows) {
      if (g.name.includes("fire")) pulseGlow(g, 0.90 + 0.24 * flicker);
      else pulseGlow(g, 0.88 + 0.18 * Math.sin(tc * 4.2));
    }

    fireL.redraw(tr, { count: 6, seed: 711 });
    fireR.redraw(tr, { count: 6, seed: 719 });
    embers.userData.update(tc);

    const card = opts.overlayCard || "none";
    cardTall.hide();
    const cs = Math.min(1.5, Math.max(0.6, num(opts.cardScale, 1.0)));
    if (card === "tony_counter") {
      // Sized to clear Thor's head in S33 tight CU AND sit cleanly in S32 low-angle hero!
      cardTall.show({
        key: "tony_counter",
        drawFn: drawCounterCard,
        drawOpts: {
          topLabel: "TONY STARKS KILLED:",
          topValue: "1,000+",
          bottomLabel: "SHOWN ON SCREEN:",
          bottomValue: "0",
        },
        // `setOpts.cardScale` (e.g. 1.22 on S32) enlarges the counter so it lands instantly in wide shots
        t: tc, x: 0.0, y: 2.46 + (cs - 1) * 0.49, z: -0.22, w: 1.56 * cs, h: 0.98 * cs, popAt: 0.10,
      });
    }
  }

  return { root, ready, update };
}
