// Bob 3D Diorama Set 4: `doomstadt_stasis_vault`
// Mode: `vault_ice_blue`
// Assets:
//   - `assets/models/doomstadt_stasis_vault.glb` (3 open-front pods at x=-2.15, 0.0, +2.15, z=-1.35, Y_POD_DECK=0.36)
// VFX: low drifting frost mist (offscreen destination-in fade, NEVER blocks hero faces!) + subtle cyan rim glints
// Overlay card (`setOpts.overlayCard`): "cheap_toy" | "none"

import * as THREE from "three";
import { drawBlisterHeader, drawFrostMist } from "../src/vfx_2d.js";
import {
  createOverlayCardSlot,
  createSoftMotes,
  loadBobModel,
  num,
  pulseGlow,
  createAnimatedVfxPlane,
} from "./_set_utils.js";

function drawPodGlassRim(ctx, w, h, t) {
  const pulse = 0.72 + 0.18 * Math.sin(t * 3.0);
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  // Left & right thin vertical glass sheen edge streaks (center stays 100% clear for hero face!)
  const lg = ctx.createLinearGradient(0, 0, w * 0.16, 0);
  lg.addColorStop(0.0, `rgba(120, 232, 255, ${0.42 * pulse})`);
  lg.addColorStop(1.0, "rgba(120, 232, 255, 0)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, h * 0.04, w * 0.16, h * 0.92);

  const rg = ctx.createLinearGradient(w * 0.84, 0, w, 0);
  rg.addColorStop(0.0, "rgba(120, 232, 255, 0)");
  rg.addColorStop(1.0, `rgba(120, 232, 255, ${0.38 * pulse})`);
  ctx.fillStyle = rg;
  ctx.fillRect(w * 0.84, h * 0.04, w * 0.16, h * 0.92);

  // Subtle diagonal specular glint streak in upper corner only
  ctx.strokeStyle = `rgba(210, 248, 255, ${0.26 * pulse})`;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.10);
  ctx.lineTo(w * 0.28, h * 0.04);
  ctx.stroke();
  ctx.restore();
}

export function createDoomstadtStasisVaultSet() {
  const root = new THREE.Group();

  const backFill = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 40),
    new THREE.MeshBasicMaterial({ color: 0x0c1622, depthWrite: true })
  );
  backFill.position.set(0, 5.5, -7.2);
  backFill.renderOrder = -20;
  backFill.userData.noShadow = true;
  root.add(backFill);

  let vaultGlows = [];
  const pVault = loadBobModel("assets/models/doomstadt_stasis_vault.glb", {
    x: 0, y: 0, z: 0, glowColor: 0x46d8ff,
  }).then((res) => {
    vaultGlows = res.glowMeshes;
    root.add(res.root);
    return res;
  });

  // Subtle icy cyan glow lights illuminating the 3 open-front pods
  for (const px of [-2.15, 0.0, 2.15]) {
    const pl = new THREE.PointLight(0x52dcff, 1.85, 6.2, 1.5);
    pl.position.set(px, 1.95, -0.82);
    root.add(pl);
  }

  // Low drifting frost mist strips strictly hugging pod decks / floor (y <= 0.72 -> never blocks faces!)
  const frostLow = createAnimatedVfxPlane(root, {
    w: 7.4, h: 1.05, texW: 1024, texH: 256,
    x: 0, y: 0.42, z: -0.45,
    renderOrder: 15,
    opacity: 0.78,
    drawFn: (ctx, w, h, t) => drawFrostMist(ctx, w, h, t, { color: "160, 232, 255", count: 14, seed: 912 }),
    fps: 12,
  });

  // Crisp faint cyan glass rim glint frames sitting slightly in front of each open pod
  const rimPlanes = [-2.15, 0.0, 2.15].map((px) =>
    createAnimatedVfxPlane(root, {
      w: 1.38, h: 2.22, texW: 256, texH: 512,
      x: px, y: 1.48, z: -0.74,
      renderOrder: 14,
      opacity: 0.72,
      drawFn: drawPodGlassRim,
      fps: 8,
    })
  );

  const iceMotes = createSoftMotes({
    count: 26, bounds: [7.5, 4.0, 2.4], origin: [0, 1.8, -0.9],
    color: 0xb6f2ff, size: 0.044, speedY: 0.12, driftX: 0.18, opacity: 0.46, seed: 501,
  });
  root.add(iceMotes);

  const cardWide = createOverlayCardSlot(root, { texW: 1024, texH: 512, renderOrder: 22 });

  const ready = pVault;

  function update(tCam, tRig, opts = {}) {
    const tc = num(tCam, 0);
    const tr = num(tRig, tc);
    const pulse = 0.90 + 0.14 * Math.sin(tc * 3.2);
    const blinkRed = 0.55 + 0.45 * Math.sin(tc * 8.0);

    for (const g of vaultGlows) {
      if (g.name.includes("status")) pulseGlow(g, blinkRed);
      else pulseGlow(g, pulse);
    }

    frostLow.redraw(tr, { count: 14, seed: 912 });
    for (const rp of rimPlanes) rp.redraw(tr);
    iceMotes.userData.update(tc);

    const card = opts.overlayCard || "none";
    cardWide.hide();
    if (card === "cheap_toy") {
      cardWide.show({
        key: "cheap_toy",
        drawFn: drawBlisterHeader,
        drawOpts: { title: "AVENGERS", price: "$19.99", sublabel: "DOOM TOYBOX" },
        t: tc, x: 0.0, y: 3.85, z: -1.30, w: 3.25, h: 1.62, popAt: 0.12,
      });
    }
  }

  return { root, ready, update };
}
