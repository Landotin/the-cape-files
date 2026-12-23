// Bob 3D Diorama Set 1: `doom_trophy_quarters`
// Modes: `warm_fireplace` | `spotlight_table`
// Assets:
//   - `assets/models/doom_trophy_quarters.glb` (floor y=0, rug top y=0.025, fireplace x=-2.35 z=-2.74, bookshelf x=+2.45 z=-2.90)
//   - `assets/models/doom_coffee_props.glb` seated flush on rug at (0, 0.025, -0.78) (tableTopY = 0.645)
// Overlay cards (`setOpts.overlayCard`): "real_movie_here" | "offscreened" | "thrift_tag" | "watch_dial" | "skipped_folder" | "none"

import * as THREE from "three";
import {
  drawComicStampOverlay,
  drawFireTongues,
  drawShelfTag,
  drawWatchDial,
} from "../src/vfx_2d.js";
import {
  createAnimatedVfxPlane,
  createOverlayCardSlot,
  createSoftMotes,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

export function createDoomTrophyQuartersSet() {
  const root = new THREE.Group();

  // Overscanned deep backdrop wall color fill so camera shake never reveals void
  const backFill = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 40),
    new THREE.MeshBasicMaterial({ color: 0x181314, depthWrite: true })
  );
  backFill.position.set(0, 6.0, -7.2);
  backFill.renderOrder = -20;
  backFill.userData.noShadow = true;
  root.add(backFill);

  let roomGlows = [];
  let propsGlows = [];

  const pRoom = loadBobModel("assets/models/doom_trophy_quarters.glb", {
    x: 0, y: 0, z: 0, glowColor: 0xffaa44,
  }).then((res) => {
    roomGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Coffee table seated flush on rug top (y = 0.025 -> tableTopY = 0.645, z in [-1.26, -0.30])
  const pProps = loadBobModel("assets/models/doom_coffee_props.glb", {
    x: 0, y: 0.025, z: -0.78, glowColor: 0x48e8ff,
  }).then((res) => {
    propsGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Fireplace hearth flicker PointLight + animated paper-theater fire tongues inside recess
  const fireLight = new THREE.PointLight(0xff8432, 3.6, 11.0, 1.5);
  fireLight.position.set(-2.35, 0.78, -2.55);
  root.add(fireLight);

  // Subtle table spotlight overhead for `spotlight_table` beats (Kang helmet / mug / skipped folder)
  const tableSpot = new THREE.PointLight(0xffe6b0, 1.2, 6.5, 1.4);
  tableSpot.position.set(0.0, 2.35, -0.55);
  root.add(tableSpot);

  const fireVfx = createAnimatedVfxPlane(root, {
    w: 0.96, h: 1.05, texW: 512, texH: 512,
    x: -2.35, y: 0.62, z: -2.68,
    renderOrder: 6,
    drawFn: (ctx, w, h, t) => drawComicFire(ctx, w, h, t),
    fps: 12,
  });

  const embers = createSoftMotes({
    count: 24, bounds: [3.2, 4.2, 2.2], origin: [-2.1, 1.9, -2.2],
    color: 0xffb04a, size: 0.055, speedY: 0.34, driftX: 0.24, opacity: 0.62, seed: 101,
  });
  root.add(embers);

  const dust = createSoftMotes({
    count: 18, bounds: [6.0, 4.8, 3.0], origin: [0.0, 2.2, -1.0],
    color: 0xffe8c0, size: 0.042, speedY: 0.08, driftX: 0.14, opacity: 0.34, seed: 202,
  });
  root.add(dust);

  const cardWide = createOverlayCardSlot(root, { texW: 1024, texH: 512, renderOrder: 22 });
  const cardSquare = createOverlayCardSlot(root, { texW: 1024, texH: 1024, renderOrder: 22 });

  const ready = Promise.all([pRoom, pProps]);

  function update(tCam, tRig, opts = {}) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const mode = opts.mode || "warm_fireplace";
    const isSpot = mode === "spotlight_table";

    const flicker = 0.86 + 0.14 * Math.sin(tc * 11.4) + 0.06 * Math.sin(tc * 23.1);
    fireLight.intensity = (isSpot ? 2.1 : 4.2) * flicker;
    tableSpot.intensity = isSpot ? 4.4 : 1.0;

    for (const g of roomGlows) {
      if (g.name.includes("fire")) pulseGlow(g, 0.88 + 0.26 * flicker);
      else pulseGlow(g, isSpot ? 0.85 : 1.0 + 0.08 * Math.sin(tc * 7.2));
    }
    for (const g of propsGlows) {
      pulseGlow(g, 0.90 + 0.18 * Math.sin(tc * 5.0));
    }

    fireVfx.redraw(tr, { count: 5, seed: 417 });
    embers.userData.update(tc);
    dust.userData.update(tc);

    const card = opts.overlayCard || "none";
    cardWide.hide();
    cardSquare.hide();

    if (card === "real_movie_here") {
      cardWide.show({
        key: "real_movie_here",
        drawFn: drawComicStampOverlay,
        // Down-pointing arrow drops straight at the coffee-table props (NOT sideways at the bookshelf)
        drawOpts: { label: "REAL MOVIE: HERE", icon: "arrow_down", tilt: -0.04 },
        t: tc, x: 0.14, y: 2.86, z: -0.58, w: 1.98, h: 0.99, popAt: 0.12,
      });
    } else if (card === "offscreened") {
      cardWide.show({
        key: "offscreened",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "OFF-SCREENED!", tilt: -0.09 },
        t: tc, x: 0.0, y: 2.72, z: -0.44, w: 2.08, h: 1.04, popAt: 0.42,
      });
    } else if (card === "thrift_tag") {
      // S13 uses warm_fireplace (wide), S14 uses spotlight_table (tight tabletop insert)
      if (isSpot) {
        cardWide.show({
          key: "thrift_tag_spot",
          drawFn: drawShelfTag,
          drawOpts: { price: "$2.99", label: "AS-IS" },
          t: tc, x: -0.02, y: 1.78, z: -0.38, w: 0.96, h: 0.48, popAt: 0.08,
        });
      } else {
        cardWide.show({
          key: "thrift_tag_wide",
          drawFn: drawShelfTag,
          drawOpts: { price: "$2.99", label: "AS-IS" },
          t: tc, x: 0.0, y: 2.95, z: -0.40, w: 1.96, h: 0.98, popAt: 0.10,
        });
      }
    } else if (card === "watch_dial") {
      cardSquare.show({
        key: "watch_dial",
        drawFn: drawWatchDial,
        drawOpts: { readout: "2:31:00" },
        // Raised +0.25m & scaled 0.86x so the dial clears the arch-ledge trophies behind it
        t: tc, x: 0.04, y: 3.11, z: -0.34, w: 1.27, h: 1.27, popAt: 0.08,
      });
    } else if (card === "skipped_folder") {
      cardWide.show({
        key: "skipped_folder",
        drawFn: drawComicStampOverlay,
        drawOpts: { label: "SKIPPED", sublabel: "OFF-SCREEN!", tilt: -0.08 },
        t: tc, x: 0.04, y: 2.98, z: -0.30, w: 2.18, h: 1.09, popAt: 0.14,
      });
    }
  }

  return { root, ready, update };
}

function drawComicFire(ctx, w, h, t) {
  drawFireTongues(ctx, w, h, t, { count: 5, seed: 417 });
}
