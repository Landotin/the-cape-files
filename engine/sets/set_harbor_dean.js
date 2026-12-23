// Set 13: Dual-Mode America Spread Set — 5-Layer Twilight Harbor (S62, S115, S118, S152) & Dean's Office (S63, S138)
// Upgraded Harbor Mode A:
//   - Layer 1 (Sky/Horizon): Starfield, angular snow-capped twilight mountains, distant striped lighthouse w/ beam
//   - Layer 2 (Water): Deep twilight bay with shimmering moonlight ripples
//   - Layer 3 (Hero Vessel): Curved 3-masted tall sailing ship w/ stern cabin windows, bowsprit, jib & tiered sails
//   - Layer 4 (Quay): Light-gray stone-paved harbor pier w/ curb slabs, pilings, anchor, barrel & sculpted iron streetlamps
//   - Layer 5 (Foreground Dressing): Cargo crates, burlap sack, mooring bollards, coiled rope, puddles & 2 perched seagulls

import * as THREE from "three";
import { flatMat, emissiveMat, woodPlankMat, castleStoneMat } from "./materials.js";
import { createPineTree, createBarrel, createStarfield } from "./props_common.js";
import {
  createSailingShip,
  createStreetLamp,
  createHarborCargoCluster,
  createDistantLighthouse,
} from "./prefabs.js";
import { createAmbientMotes } from "../vfx/particles.js";

export function createHarborDeanSet() {
  const root = new THREE.Group();

  // ================= MODE A: 5-LAYER TWILIGHT HARBOR & TALL SAILING SHIP =================
  const harborGroup = new THREE.Group();
  root.add(harborGroup);

  // Layer 1: Twilight Starfield, Stylized Snow-Ridged Mountains & Distant Striped Lighthouse
  const stars = createStarfield({ count: 165, width: 42, height: 17, z: -20.5, seed: 618 });
  stars.position.y = 3.2;
  harborGroup.add(stars);

  const mtnGroup = new THREE.Group();
  mtnGroup.position.set(0, -0.35, -18.5);
  const mtnDefs = [
    [-13.5, 4.6, 5.2],
    [-8.2, 5.4, 6.2],
    [7.2, 5.0, 5.6],
    [13.4, 4.8, 5.0],
  ];
  for (const [mx, mw, mh] of mtnDefs) {
    const body = new THREE.Shape();
    body.moveTo(-mw, 0);
    body.lineTo(0, mh);
    body.lineTo(mw, 0);
    body.closePath();
    const mMesh = new THREE.Mesh(new THREE.ShapeGeometry(body), flatMat(0x283a5c));
    mMesh.position.set(mx, 0, 0);
    mMesh.userData.noShadow = true;
    mtnGroup.add(mMesh);

    // Stylized angular pale snow ridge chevron along peak (matches S118 ORIG!)
    const cap = new THREE.Shape();
    cap.moveTo(-mw * 0.52, mh * 0.48);
    cap.lineTo(0, mh);
    cap.lineTo(mw * 0.52, mh * 0.48);
    cap.lineTo(mw * 0.34, mh * 0.38);
    cap.lineTo(0, mh * 0.72);
    cap.lineTo(-mw * 0.34, mh * 0.38);
    cap.closePath();
    const cMesh = new THREE.Mesh(new THREE.ShapeGeometry(cap), flatMat(0x7084a8));
    cMesh.position.set(mx, 0, 0.06);
    cMesh.userData.noShadow = true;
    mtnGroup.add(cMesh);
  }
  harborGroup.add(mtnGroup);

  // Distant breakwater rocks + striped red/white lighthouse w/ sweeping searchlight beam + red channel buoy
  const rockIslet = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 1.8), flatMat(0x2a3548));
  rockIslet.position.set(5.35, -0.18, -14.2);
  rockIslet.userData.noShadow = true;
  harborGroup.add(rockIslet);
  const lighthouse = createDistantLighthouse({ height: 4.5 });
  lighthouse.position.set(5.35, 0.05, -14.2);
  harborGroup.add(lighthouse);

  const buoyBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.65, 8), flatMat(0x9e2a34));
  buoyBody.position.set(3.85, 0.05, -12.4);
  buoyBody.userData.noShadow = true;
  harborGroup.add(buoyBody);
  const buoyLamp = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), emissiveMat(0xff6b52));
  buoyLamp.position.set(3.85, 0.44, -12.4);
  buoyLamp.userData.noShadow = true;
  harborGroup.add(buoyLamp);

  // Layer 2: Twilight Harbor Water + Animated Moonlight Reflection Bars
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 46), flatMat(0x233854));
  water.rotation.x = -Math.PI * 0.5;
  water.position.set(0, -0.36, -12);
  harborGroup.add(water);
  const ripples = [];
  for (let i = 0; i < 14; i++) {
    const rp = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1 + (i % 3) * 0.55, 0.075),
      emissiveMat(0xcbd4e0, 1, 0.36)
    );
    rp.rotation.x = -Math.PI * 0.5;
    rp.position.set(-5.2 + i * 0.85, -0.33, -2.6 - (i % 4) * 1.55);
    rp.userData.noShadow = true;
    harborGroup.add(rp);
    ripples.push(rp);
  }

  // Layer 3: Curved 3-Masted Tall Sailing Ship (pushed back cleanly for Ch2/Ch3/Ch4 cameras!)
  const ship = createSailingShip({ scale: 1.02 });
  ship.position.set(-0.35, -0.58, -6.85);
  harborGroup.add(ship);

  // Layer 4: Light-Gray Stone-Paved Harbor Quay Pier + Granite Curb Coping + Pilings + Maritime Props
  const pierStone = castleStoneMat("#7C828E", "#5E6470", 11, 4);
  const pier = new THREE.Mesh(new THREE.BoxGeometry(20, 0.54, 5.9), pierStone);
  pier.position.set(0, -0.27, 0.88);
  pier.receiveShadow = true;
  harborGroup.add(pier);

  // Granite coping curb lip along rear water edge
  const curb = new THREE.Mesh(new THREE.BoxGeometry(20, 0.12, 0.34), flatMat(0x949aa6));
  curb.position.set(0, 0.04, -1.94);
  curb.receiveShadow = true;
  harborGroup.add(curb);

  // Dark weathered wooden pier pilings along water drop-off
  const pilingMat = flatMat(0x3b2c22);
  for (const px of [-6.0, -3.6, -1.2, 1.2, 3.6, 6.0]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.85, 8), pilingMat);
    pil.position.set(px, -0.35, -2.14);
    harborGroup.add(pil);
  }

  // Classic barrel + leaning maritime iron anchor along rear quay edge (keeps Ch2 S62 charm!)
  const b1 = createBarrel(0.76);
  b1.position.set(-1.38, 0, -1.62);
  harborGroup.add(b1);
  const b2 = createBarrel(0.68);
  b2.position.set(-0.78, 0, -1.66);
  harborGroup.add(b2);

  const anchor = new THREE.Group();
  anchor.position.set(0.32, 0.02, -1.68);
  const ironMat = flatMat(0x3a3e48);
  const aShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.10, 6), ironMat);
  aShaft.position.set(0, 0.60, 0);
  anchor.add(aShaft);
  const aCross = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), ironMat);
  aCross.position.set(0, 0.98, 0);
  anchor.add(aCross);
  const aFluke = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 12, Math.PI), ironMat);
  aFluke.rotation.z = Math.PI;
  aFluke.position.set(0, 0.40, 0);
  anchor.add(aFluke);
  const aRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.028, 5, 10), ironMat);
  aRing.position.set(0, 1.20, 0);
  anchor.add(aRing);
  harborGroup.add(anchor);

  // Two Sculpted Cast-Iron Harbor Streetlamps w/ Soft Atmospheric Downward Light Cones!
  for (const lx of [-2.45, 2.35]) {
    const lamp = createStreetLamp({
      height: 3.25,
      postColor: 0x303640,
      glassColor: 0xffe494,
      coneColor: 0xffd27a,
      coneOpacity: 0.14,
      coneRadius: 1.38,
    });
    lamp.position.set(lx, 0, -1.78);
    harborGroup.add(lamp);
  }
  const dockLight = new THREE.PointLight(0xffcb74, 2.8, 15, 1.5);
  dockLight.position.set(0, 2.9, -0.4);
  harborGroup.add(dockLight);

  // Layer 5: Foreground & Midground Pier Cargo, Bollards, Coiled Rope, Puddles & 2 Seagulls!
  const cargoCluster = createHarborCargoCluster();
  harborGroup.add(cargoCluster);

  // ================= MODE B: UNIVERSITY DEAN'S OFFICE (S63, S138 — PRESERVED!) =================
  const officeGroup = new THREE.Group();
  root.add(officeGroup);

  const oFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), woodPlankMat("#543A26", "#3B2718", 4, 4));
  oFloor.rotation.x = -Math.PI * 0.5;
  officeGroup.add(oFloor);

  // Wide panoramic lakeside glass window framing the scenic mountain lake view
  const woodWallMat = woodPlankMat("#5E412C", "#422C1D", 4, 3);
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.5, 0.3), woodWallMat);
  wLeft.position.set(-5.6, 3.5, -2.6);
  const wRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.5, 0.3), woodWallMat);
  wRight.position.set(5.6, 3.5, -2.6);
  const wBot = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.05, 0.3), woodWallMat);
  wBot.position.set(0, 0.52, -2.6);
  const wTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.4, 0.3), woodWallMat);
  wTop.position.set(0, 5.95, -2.6);
  officeGroup.add(wLeft, wRight, wBot, wTop);

  // Crisp scenic view outside window (mountains -> slim pines -> calm blue lake -> green shore -> red cabin!)
  const winBackdrop = new THREE.Group();
  winBackdrop.position.set(0, 0, -6.4);
  const wSky = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), emissiveMat(0xa8c3de));
  wSky.position.set(0, 4.4, 0);
  winBackdrop.add(wSky);
  for (const [mx, mh] of [[-4.6, 3.6], [-1.8, 4.4], [1.2, 4.0], [4.2, 3.8]]) {
    const mp = new THREE.Mesh(new THREE.ConeGeometry(2.6, mh, 4), flatMat(0x6e84a4));
    mp.rotation.y = Math.PI * 0.25;
    mp.position.set(mx, 2.2 + mh * 0.42, 0.10);
    winBackdrop.add(mp);
  }
  const wLake = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.95), emissiveMat(0x7cb6dc));
  wLake.position.set(0, 1.92, 0.16);
  const wShore = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.15), flatMat(0x6e8c54));
  wShore.position.set(0, 1.05, 0.20);
  winBackdrop.add(wLake, wShore);
  for (let px = -5.0; px <= 5.0; px += 0.85) {
    const p = createPineTree({ height: 1.35 + (Math.abs(px * 3) % 0.60), snow: false, color: 0x32583a });
    p.position.set(px, 2.18, 0.35);
    winBackdrop.add(p);
  }
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.52, 0.5), flatMat(0x88482e));
  cabBody.position.set(1.58, 1.62, 0.85);
  const cabRoof = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.42, 4), flatMat(0x523120));
  cabRoof.rotation.y = Math.PI * 0.25;
  cabRoof.position.set(1.58, 2.08, 0.85);
  winBackdrop.add(cabBody, cabRoof);
  officeGroup.add(winBackdrop);

  // Crisp dark wood window muntin bars + rich burgundy velvet right curtain w/ gold tie
  const winFrameMat = flatMat(0x3a261a);
  for (const wx of [-2.4, -1.2, 0.0, 1.2, 2.4]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.85, 0.08), winFrameMat);
    bar.position.set(wx, 3.35, -2.45);
    officeGroup.add(bar);
  }
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.075, 0.08), winFrameMat);
  hBar.position.set(0, 3.35, -2.45);
  const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.5, 0.16), flatMat(0x7e1e2c));
  curtain.position.set(3.35, 3.55, -2.35);
  const cTie = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.10, 0.20), flatMat(0xe2bc4a));
  cTie.position.set(3.35, 2.55, -2.34);
  officeGroup.add(hBar, curtain, cTie);

  // Mahogany desk + green leather blotter + glass inkwell + glowing emerald banker's lamp
  const desk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.92, 1.45), flatMat(0x52311d));
  desk.position.set(0, 0.46, 0.72);
  desk.receiveShadow = true;
  officeGroup.add(desk);
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 0.88), flatMat(0x2e6444));
  blotter.position.set(-0.55, 0.94, 0.75);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.02, 0.62), flatMat(0xf5f1e6));
  paper.position.set(-0.65, 0.97, 0.76);
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 8), flatMat(0x22262e));
  inkwell.position.set(0.68, 1.00, 0.74);
  officeGroup.add(blotter, paper, inkwell);

  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.38, 0.92, 0.70);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 12), flatMat(0xdcb448));
  lBase.position.y = 0.04;
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.68, 8), flatMat(0xdcb448));
  lStem.position.y = 0.38;
  const lShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.48, 0.34, 8),
    flatMat(0x259254, { emissive: 0x35c972, emissiveIntensity: 0.48 })
  );
  lShade.position.y = 0.78;
  const lampLight = new THREE.PointLight(0x98ffba, 2.0, 6, 1.6);
  lampLight.position.set(0, 0.55, 0.25);
  lampGroup.add(lBase, lStem, lShade, lampLight);
  officeGroup.add(lampGroup);

  const motes = createAmbientMotes({ count: 16, bounds: [9, 5, 5], origin: [0, 2.4, -0.5], color: 0xfff0cc, size: 0.022, seed: 623 });
  root.add(motes);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "harbor";
      harborGroup.visible = mode === "harbor";
      officeGroup.visible = mode === "dean_office";
      if (mode === "harbor") {
        stars.userData.updateStars(tCam);
        ship.rotation.z = Math.sin(tCam * 1.05) * 0.018;
        ship.position.y = -0.58 + Math.sin(tCam * 1.35) * 0.045;
        for (let i = 0; i < ripples.length; i++) {
          ripples[i].position.x = -5.2 + i * 0.85 + Math.sin(tCam * 1.6 + i) * 0.14;
        }
      }
      motes.userData.update(tCam);
    },
  };
}
