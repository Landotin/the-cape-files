// Bespoke Chapter 4 Set: Himalayan Stone Blacksmith Forge & Molten Doom Mask Anvil
// Upgraded Visual Craft:
//   - Readable warm mid-tone dressed stone-block wall (`#867B70`) & wooden wainscoting rail
//   - Hand-drafted tall `drawHeroArmorBlueprint` scroll + hanging iron tongs & beveled hammers (`drawForgeToolWall`)
//   - Sculpted `drawMoltenDoomMask` (dark recessed eye cutouts, 3D nose bridge, clamps, wavy heat shimmer) on bright steel anvil
//   - Sculpted `createArmorMannequin` (rounded steel pauldrons, cuirass, emerald skirt)
//   - Soft radial steam wisps tucked far left so ZERO smoke crosses the blueprint or mask!

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, woodPlankMat, castleStoneMat } from "../../../engine/sets/materials.js";
import { createStylizedFlame } from "../../../engine/sets/props_common.js";
import { createCanvasTableau, createArmorMannequin } from "../../../engine/sets/prefabs.js";
import {
  drawHeroArmorBlueprint,
  drawMoltenDoomMask,
  drawForgeToolWall,
} from "../../../engine/sets/illustrations.js";
import { createAmbientMotes, createSmokeColumn } from "../../../engine/vfx/particles.js";

export function createTibetanForgeSet() {
  const root = new THREE.Group();

  // Warm mid-tone stone-slab forge floor & readable stone-block rear wall (NO crushed dark brown!)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 18),
    castleStoneMat("#645B52", "#4E463F", 8, 6)
  );
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  const rearWall = new THREE.Mesh(
    new THREE.BoxGeometry(24, 10, 0.4),
    castleStoneMat("#867B70", "#6B6156", 10, 6)
  );
  rearWall.position.set(0, 4.8, -3.4);
  rearWall.receiveShadow = true;
  root.add(rearWall);

  // Subtle horizontal oak wainscoting molding rail beneath blueprint & tool rack
  const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 0.12), flatMat(0x5a3e29));
  rail.position.set(0, 1.56, -3.16);
  root.add(rail);

  // Framing dark timber corner pillars & ceiling beam (kept wide so blueprint & tools stay clean!)
  const beamMat = flatMat(0x463020);
  for (const bx of [-5.2, 5.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.4, 0.38), beamMat);
    col.position.set(bx, 3.2, -3.0);
    root.add(col);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(16, 0.34, 0.40), beamMat);
  topBeam.position.set(0, 5.55, -2.98);
  root.add(topBeam);

  // Rear-left blazing arched stone forge hearth + coal bed + roaring flames + wooden bellows
  const hearth = new THREE.Group();
  hearth.position.set(-4.35, 0, -2.05);
  root.add(hearth);
  const hStone = castleStoneMat("#756B62", "#585048", 3, 3);
  const hBase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.35, 1.85), hStone);
  hBase.position.y = 0.68;
  hearth.add(hBase);
  const archMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 1.85, 14, 1, false, 0, Math.PI), hStone);
  archMesh.rotation.x = Math.PI * 0.5;
  archMesh.position.set(0, 1.35, 0);
  hearth.add(archMesh);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.5, 1.25), hStone);
  chimney.position.y = 3.45;
  hearth.add(chimney);

  const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.18, 0.38), emissiveMat(0xff721f, 1.35));
  firebox.position.set(0, 1.48, 0.78);
  firebox.userData.noShadow = true;
  hearth.add(firebox);

  const fFlames = [];
  for (const fx of [-0.46, 0, 0.46]) {
    const fl = createStylizedFlame({ scale: 0.80, blue: false });
    fl.position.set(fx, 1.15, 0.94);
    hearth.add(fl);
    fFlames.push(fl);
  }

  // Dark coal heap beside hearth base (exact S128 ORIG detail)
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5), flatMat(0x28262a));
  coals.scale.set(1.4, 0.72, 0.9);
  coals.position.set(-2.35, 0, -2.35);
  root.add(coals);

  // Tall Hand-Drafted Armor & Iron Mask Blueprint Scroll on stone rear wall (zero boxy picture frame!)
  const chart = createCanvasTableau({
    width: 2.75,
    height: 2.85,
    texW: 1024,
    texH: 1060,
    drawFn: drawHeroArmorBlueprint,
    transparent: true,
  });
  chart.position.set(-1.58, 2.90, -3.12);
  root.add(chart);

  // Hanging Forged Iron Blacksmith Tongs & Beveled Hammers mounted on stone wall right of blueprint!
  const toolWall = createCanvasTableau({
    width: 3.15,
    height: 1.85,
    texW: 1024,
    texH: 600,
    drawFn: drawForgeToolWall,
    transparent: true,
  });
  toolWall.position.set(1.42, 2.84, -3.12);
  root.add(toolWall);

  // Sculpted Armorer's Display Mannequin w/ rounded steel pauldrons & emerald tunic (`opts.showArmorStand`)
  const armorStand = createArmorMannequin({ armorColor: 0xb2bac6, tunicColor: 0x3b9448 });
  armorStand.position.set(3.45, 0, -1.92);
  root.add(armorStand);

  // Center Oak Anvil Stump + Bright Machined Steel Anvil + Sculpted Molten Doom Mask!
  const anvilGroup = new THREE.Group();
  anvilGroup.position.set(0.35, 0, -0.85);
  root.add(anvilGroup);

  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.60, 0.70, 0.76, 12),
    woodPlankMat("#6B482E", "#4D331E", 2, 1)
  );
  stump.position.y = 0.38;
  stump.castShadow = true;
  stump.receiveShadow = true;
  anvilGroup.add(stump);

  const anvilBaseMat = metalMat(0x4b515c, { metalness: 0.65, roughness: 0.44 });
  const anvilTopMat = metalMat(0x9097a3, { metalness: 0.74, roughness: 0.32 });
  const aWaist = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.54), anvilBaseMat);
  aWaist.position.y = 0.88;
  anvilGroup.add(aWaist);
  const aTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.52), anvilTopMat);
  aTop.position.y = 1.10;
  anvilGroup.add(aTop);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.54, 8), anvilTopMat);
  horn.rotation.z = -Math.PI * 0.5;
  horn.position.set(0.92, 1.10, 0);
  anvilGroup.add(horn);

  // Sculpted Glowing Molten Doom Iron Mask held in dark clamps flush on steel anvil (`opts.maskOnAnvil`)
  const moltenMask = createCanvasTableau({
    width: 1.12,
    height: 1.22,
    texW: 512,
    texH: 560,
    drawFn: drawMoltenDoomMask,
    transparent: true,
  });
  moltenMask.position.set(0, 1.70, 0.08);
  anvilGroup.add(moltenMask);

  // Quenching wooden water tub tucked far left so soft steam NEVER crosses the blueprint or mask!
  const tub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.40, 0.60, 10),
    woodPlankMat("#5E3D26", "#422A19", 2, 1)
  );
  tub.position.set(-3.35, 0.30, -0.95);
  root.add(tub);

  const embers = createAmbientMotes({
    count: 42,
    bounds: [9, 4.4, 5],
    origin: [0, 1.85, -1.2],
    color: 0xffb648,
    size: 0.032,
    speedY: 0.44,
    driftX: 0.26,
    opacity: 0.82,
    seed: 333,
  });
  root.add(embers);

  const steam = createSmokeColumn({
    origin: [-3.35, 0.72, -0.95],
    count: 6,
    color: 0xe6edf4,
    maxOpacity: 0.14,
    seed: 91,
  });
  root.add(steam);

  // Warm balanced forge hearth glow light
  const forgeLight = new THREE.PointLight(0xff8c3a, 3.0, 13);
  forgeLight.position.set(-2.6, 2.2, -1.1);
  root.add(forgeLight);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      for (let i = 0; i < fFlames.length; i++) fFlames[i].userData.updateFlame(tRig, i + 2);
      embers.userData.update(tCam);
      steam.userData.update(tCam);
      armorStand.visible = opts.showArmorStand !== false;
      const showMask = opts.maskOnAnvil !== false;
      moltenMask.visible = showMask;
      if (showMask) {
        moltenMask.userData.redraw(tRig);
      }
      forgeLight.intensity = 2.8 + Math.sin(tRig * 14) * 0.35;
    },
  };
}
