// Bob 3D Diorama Set 7: `comment_section_desk`
// Mode: `monitor_blue_glow`
// Assets:
//   - `assets/models/comment_section_desk.glb` (floor y=0, desk tableTopY=0.76 z=-1.25, chair x=-0.58 z=-0.58)
// VFX: softly pulsing cyan monitor bounce PointLight + screen-scan dust motes
// Overlay card (`setOpts.overlayCard`): "comment_card" | "none"

import * as THREE from "three";
import { drawCommentCard } from "../src/vfx_2d.js";
import {
  createOverlayCardSlot,
  createSoftMotes,
  loadBobModel,
  num,
  pulseGlow,
} from "./_set_utils.js";

export function createCommentSectionDeskSet() {
  const root = new THREE.Group();

  const backFill = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 38),
    new THREE.MeshBasicMaterial({ color: 0x111624, depthWrite: true })
  );
  backFill.position.set(0, 5.0, -6.8);
  backFill.renderOrder = -20;
  backFill.userData.noShadow = true;
  root.add(backFill);

  let deskGlows = [];
  const pDesk = loadBobModel("assets/models/comment_section_desk.glb", {
    x: 0, y: 0, z: 0, glowColor: 0x58beff,
  }).then((res) => {
    deskGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Cyan monitor bounce + warm desk lamp contrast
  const monitorLight = new THREE.PointLight(0x52b6ff, 2.8, 7.5, 1.4);
  monitorLight.position.set(0.12, 1.35, -0.95);
  root.add(monitorLight);

  const lampLight = new THREE.PointLight(0xffd286, 2.2, 5.5, 1.6);
  lampLight.position.set(-0.68, 1.28, -1.05);
  root.add(lampLight);

  const scanMotes = createSoftMotes({
    count: 20, bounds: [5.5, 4.2, 2.4], origin: [0.0, 1.8, -0.9],
    color: 0x7cd0ff, size: 0.042, speedY: 0.12, driftX: 0.16, opacity: 0.42, seed: 801,
  });
  root.add(scanMotes);

  const cardTall = createOverlayCardSlot(root, { texW: 1024, texH: 640, renderOrder: 22 });

  const ready = pDesk;

  function update(tCam, _tRig, opts = {}) {
    const tc = num(tCam, 0);
    const pulse = 0.88 + 0.16 * Math.sin(tc * 5.4);
    monitorLight.intensity = 2.6 * pulse;
    lampLight.intensity = 2.1 + 0.12 * Math.sin(tc * 2.1);

    for (const g of deskGlows) {
      if (g.name.includes("lamp")) pulseGlow(g, 1.0);
      else pulseGlow(g, pulse);
    }

    scanMotes.userData.update(tc);

    const card = opts.overlayCard || "none";
    cardTall.hide();
    if (card === "comment_card") {
      // Positioned cleanly above the behind-desk glazer (z=-1.68) inside S35 and S36 close-up!
      cardTall.show({
        key: "comment_card",
        drawFn: drawCommentCard,
        drawOpts: { handle: "@mcu_defender_616" },
        t: tc, x: -0.02, y: 2.20, z: -1.48, w: 1.42, h: 0.89, popAt: 0.10,
      });
    }
  }

  return { root, ready, update };
}
