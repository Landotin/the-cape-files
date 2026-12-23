// Set 9: Cozy Warm Traveler Tent Interior (Phase 1 S21 + High-Detail Phase 2 Apothecary, Crib, Witch Chest & Steampunk Workshop)
// Modes (default keeps Phase 1 S21 100% identical!):
//   - "default"      (S21): Classic warm tent with crimson cloth chest, stool, tapestry, fiddle
//   - "apothecary"   (S28): Daytime blue sky slit + multi-shelf dark apothecary cabinet, labeled herb bottles, brass balance scale, mortar & pestle!
//   - "witch_closed" (S30, S31, S55): Recessed carved-panel iron-banded witch chest + glowing corked glass potion bottles & stacked tomes
//   - "crib"         (S39): Carved rocking wooden baby crib with sleeping baby Victor + hanging olive cloak
//   - "witch_open"   (S56, S57, S58, S61, S67): Open glowing witch chest, true shaped glass flasks w/ corks & labels, amethyst cluster, brass moon/star/eye charms, hanging lantern!
//   - "workshop"     (S59, S60): High-density steampunk bench w/ pegboard tools, dark iron engine frame, brass flywheel + gears, glowing amber vacuum tubes, jagged blue Tesla arc, animated pressure dial & voltmeter!

import * as THREE from "three";
import { flatMat, emissiveMat, tentRugMat, wallTapestryMat, woodPlankMat } from "./materials.js";
import { createAmbientMotes } from "../vfx/particles.js";

function createBlueprintMat(seed = 1) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#356BA0";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "rgba(235,245,255,0.22)";
  ctx.lineWidth = 1;
  for (let x = 16; x < 256; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke(); }
  for (let y = 16; y < 192; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  ctx.strokeStyle = "#F0F8FF";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 168);
  if (seed === 1) {
    ctx.beginPath(); ctx.arc(92, 96, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(176, 96, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(92, 52); ctx.lineTo(176, 66); ctx.moveTo(92, 140); ctx.lineTo(176, 126); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(128, 96, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(128, 96, 26, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(128, 96); ctx.lineTo(128 + Math.cos(a) * 62, 96 + Math.sin(a) * 62); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

function createChestFrontMat() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4A3122";
  ctx.fillRect(0, 0, 512, 256);
  // Carved recessed wood panels with warm diagonal diamond medallions (S57 REF!)
  ctx.strokeStyle = "#331F14";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);
  for (const px of [28, 178, 336]) {
    ctx.fillStyle = "#5B3D2B";
    ctx.fillRect(px, 34, 146, 188);
    ctx.strokeStyle = "#2E1C12";
    ctx.lineWidth = 5;
    ctx.strokeRect(px, 34, 146, 188);
    ctx.fillStyle = "#6B4A35";
    ctx.beginPath();
    ctx.moveTo(px + 73, 58); ctx.lineTo(px + 124, 128);
    ctx.lineTo(px + 73, 198); ctx.lineTo(px + 22, 128);
    ctx.closePath(); ctx.fill();
  }
  // Silver iron reinforcement bands & dark rivet studs
  ctx.fillStyle = "#C8D0DA";
  ctx.fillRect(0, 0, 26, 256);
  ctx.fillRect(486, 0, 26, 256);
  ctx.fillRect(0, 0, 512, 22);
  ctx.fillStyle = "#6A727E";
  for (const ry of [44, 128, 212]) {
    ctx.beginPath(); ctx.arc(13, ry, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(499, ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

function createPotionBottle({ shape = "round", color = 0x62f295, scale = 1.0 } = {}) {
  // True sculpted bottle (glass bulb/body + narrow neck + rim + cork stopper + paper label!)
  const g = new THREE.Group();
  const liquidMat = flatMat(color, { emissive: color, emissiveIntensity: 0.42 });
  const glassTop = flatMat(0xdcebf2, { transparent: true, opacity: 0.65 });
  const corkMat = flatMat(0x9a6d42);

  if (shape === "round") {
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 10), liquidMat).translateY(0.12));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 0.14, 8), glassTop).translateY(0.30));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 8), glassTop).translateY(0.37));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.07, 7), corkMat).translateY(0.41));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.02), flatMat(0xf4ecd8)).translateY(0.13).translateZ(0.14));
  } else if (shape === "square") {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.18), liquidMat).translateY(0.13));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.10, 8), glassTop).translateY(0.31));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.06, 7), corkMat).translateY(0.38));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.02), flatMat(0xf4ecd8)).translateY(0.14).translateZ(0.10));
  } else {
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.36, 9), liquidMat).translateY(0.18));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.14, 8), glassTop).translateY(0.42));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.06, 7), corkMat).translateY(0.51));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.02), flatMat(0xf4ecd8)).translateY(0.20).translateZ(0.095));
  }
  g.scale.setScalar(scale);
  return g;
}

function createGearMesh(radius, teeth, colorHex) {
  const g = new THREE.Group();
  const mat = flatMat(colorHex);
  const darkHub = flatMat(0x523b1e);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.18, 6, 18), mat));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, 0.14, 10), darkHub).rotateX(Math.PI * 0.5));
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.85, radius * 0.14, 0.07), mat);
    sp.rotation.z = (i / 4) * Math.PI;
    g.add(sp);
  }
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.22, radius * 0.26, 0.10), mat);
    t.position.set(Math.cos(a) * (radius * 1.15), Math.sin(a) * (radius * 1.15), 0);
    t.rotation.z = a;
    g.add(t);
  }
  return g;
}

export function createTentInteriorSet() {
  const root = new THREE.Group();

  // Warm wood floor + perspective crimson-and-gold fringed rug
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), woodPlankMat("#7C5A3B", "#563B24", 4, 4));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 3.6), tentRugMat());
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0, 0.02, 1.35);
  rug.receiveShadow = true;
  root.add(rug);

  // Back sky panel visible through central triangular tent slit (toggles Night vs Day for S28 Werner!)
  const nightSkyGroup = new THREE.Group();
  nightSkyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 6), emissiveMat(0x1b2342)).translateY(2.8).translateZ(-3.4));
  nightSkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 3), emissiveMat(0x28365c)).translateY(1.3).translateZ(-3.32));
  nightSkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), emissiveMat(0x463a42)).translateY(0.72).translateZ(-3.28));
  nightSkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 3), emissiveMat(0xffc966)).translateY(0.65).translateZ(-3.26));
  for (const [sx, sy] of [[-0.12, 3.2], [0.08, 3.6], [-0.04, 2.8], [0.14, 2.6], [-0.09, 2.3], [0.05, 4.1]]) {
    nightSkyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.045), emissiveMat(0xffffff)).rotateZ(Math.PI * 0.25).translateX(sx).translateY(sy).translateZ(-3.25));
  }
  root.add(nightSkyGroup);

  const daySkyGroup = new THREE.Group();
  daySkyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 6), emissiveMat(0x9ec6e4)).translateY(2.8).translateZ(-3.4));
  daySkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 3), flatMat(0x6e85a0)).translateY(1.25).translateZ(-3.32));
  daySkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 4), flatMat(0x366042)).translateX(-0.22).translateY(0.75).translateZ(-3.25));
  daySkyGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 4), flatMat(0x3f6b4a)).translateX(0.24).translateY(0.70).translateZ(-3.25));
  root.add(daySkyGroup);

  // Left & Right warm tan canvas back walls framing the central triangular tent slit!
  const canvasMat = flatMat(0xb69c77);
  const trimMat = flatMat(0xd6c09c);
  const makeWallHalf = (side) => {
    const sh = new THREE.Shape();
    sh.moveTo(side * 0.55, 0);
    sh.lineTo(side * 0.06, 4.8);
    sh.lineTo(side * 7.5, 4.8);
    sh.lineTo(side * 7.5, 0);
    sh.closePath();
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(sh), canvasMat);
    mesh.position.set(0, 0, -2.85);
    mesh.receiveShadow = true;
    return mesh;
  };
  root.add(makeWallHalf(-1), makeWallHalf(1));

  for (const side of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.9, 0.08), trimMat);
    flap.position.set(side * 0.34, 2.4, -2.80);
    flap.rotation.z = side * 0.10;
    root.add(flap);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.2, 0.22), flatMat(0x523722));
    pole.position.set(side * 3.45, 2.5, -2.65);
    root.add(pole);
  }

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.55), flatMat(0x7c8ca8));
  cushion.position.set(0, 0.21, -2.45);
  root.add(cushion);
  root.add(new THREE.Mesh(new THREE.BoxGeometry(1.47, 0.08, 0.57), flatMat(0xeae6d8)).translateY(0.26).translateZ(-2.45));

  const tapestry = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.55), wallTapestryMat());
  tapestry.position.set(-2.25, 3.25, -2.72);
  root.add(tapestry);

  const fiddle = new THREE.Group();
  fiddle.position.set(3.85, 3.25, -2.70);
  fiddle.add(new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), flatMat(0x8c4223)));
  fiddle.add(new THREE.Mesh(new THREE.CircleGeometry(0.19, 12), flatMat(0x8c4223)).translateY(0.28));
  fiddle.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.04), flatMat(0x4b2818)).translateY(0.62));
  root.add(fiddle);

  // Default right storage chest + clay pot + left stool (Phase 1 S21)
  const defaultProps = new THREE.Group();
  const chest = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.0), flatMat(0x3c2b21));
  chest.position.set(2.45, 0.575, -1.95);
  chest.castShadow = true;
  defaultProps.add(chest);
  defaultProps.add(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.85, 1.05), flatMat(0x9a2030)).translateX(2.85).translateY(0.78).translateZ(-1.94));
  defaultProps.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.68, 10), flatMat(0xcac2ae)).translateX(3.95).translateY(0.34).translateZ(-1.55));
  defaultProps.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 0.14, 12), flatMat(0x7c563a)).translateX(-3.55).translateY(0.85).translateZ(0.65));
  defaultProps.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.85, 8), flatMat(0x5e3e28)).translateX(-3.55).translateY(0.42).translateZ(0.65));
  root.add(defaultProps);

  // ================= PHASE 2 PROP LAYER A: MULTI-SHELF APOTHECARY CABINET (S28 Werner REF!) =================
  const apothecaryGroup = new THREE.Group();
  apothecaryGroup.position.set(-1.15, 0, -1.55);
  const darkWood = flatMat(0x472d1c);
  const shelfWood = flatMat(0x5c3c26);
  apothecaryGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.92), darkWood).translateY(0.44));
  // Upper dark wood herb shelf unit behind counter
  apothecaryGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 0.25), darkWood).translateX(-0.15).translateY(1.58).translateZ(-0.42));
  for (const sy of [1.32, 1.82]) {
    apothecaryGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.38), shelfWood).translateX(-0.15).translateY(sy).translateZ(-0.34));
  }
  // White stone mortar & pestle + brass hanging balance scale on counter
  apothecaryGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.13, 0.22, 10), flatMat(0xdcd6ca)).translateX(0.35).translateY(0.99).translateZ(0.20));
  apothecaryGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.36, 6), flatMat(0xc4bdb0)).translateX(0.45).translateY(1.12).translateZ(0.20).rotateZ(-0.48));
  const goldMat = flatMat(0xe2bc4a);
  apothecaryGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.66, 6), goldMat).translateX(0.65).translateY(1.22).translateZ(-0.08));
  apothecaryGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.035, 0.035), goldMat).translateX(0.65).translateY(1.52).translateZ(-0.08));
  for (const sx of [0.36, 0.94]) {
    apothecaryGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.045, 8), goldMat).translateX(sx).translateY(1.22).translateZ(-0.08));
  }
  // Rich sculpted herb bottles on counter & shelves
  for (const [bx, by, bz, sh, col] of [
    [-0.78, 0.88, 0.14, "square", 0x6f4398], [-0.36, 0.88, 0.12, "round", 0x3b8c62],
    [-0.90, 1.36, -0.32, "tall", 0x3a8498], [-0.48, 1.36, -0.32, "round", 0x4ca662],
    [-0.08, 1.36, -0.32, "square", 0xd47d34], [-0.72, 1.86, -0.32, "round", 0xb83a44],
    [-0.28, 1.86, -0.32, "tall", 0x489668],
  ]) {
    const bt = createPotionBottle({ shape: sh, color: col, scale: 0.92 });
    bt.position.set(bx, by, bz);
    apothecaryGroup.add(bt);
  }
  root.add(apothecaryGroup);

  // ================= PHASE 2 PROP LAYER B: ROCKING BABY CRIB (S39) =================
  const cribGroup = new THREE.Group();
  cribGroup.position.set(1.15, 0, -1.25);
  const cribWood = flatMat(0x633e25);
  cribGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.92), cribWood).translateY(0.62));
  for (const rx of [-0.72, 0.72]) {
    const rocker = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 6, 12, Math.PI * 0.65), cribWood);
    rocker.rotation.z = Math.PI * 1.175;
    rocker.position.set(rx, 0.56, 0);
    cribGroup.add(rocker);
  }
  cribGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 0.72), flatMat(0xf4f0e8)).translateY(0.95));
  cribGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), flatMat(0xe6a880)).translateX(0.32).translateY(1.14).translateZ(0.1));
  cribGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), flatMat(0x281c18)).translateX(0.34).translateY(1.18).translateZ(0.08));
  root.add(cribGroup);

  // ================= PHASE 2 PROP LAYER C: CARVED WITCH CHEST & SCULPTED POTIONS (S30-S31, S55-S58, S61, S67) =================
  const witchChestGroup = new THREE.Group();
  witchChestGroup.position.set(1.85, 0, -1.65);
  const chestSide = flatMat(0x3e2719);
  const chestFront = createChestFrontMat();
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.16, 1.16), [chestSide, chestSide, chestSide, chestSide, chestFront, chestSide]);
  chestBox.position.y = 0.58;
  chestBox.castShadow = true;
  witchChestGroup.add(chestBox);
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.08), flatMat(0xe4be48));
  lockPlate.position.set(0, 0.72, 0.58);
  witchChestGroup.add(lockPlate);
  witchChestGroup.add(new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), flatMat(0x241812)).translateY(0.75).translateZ(0.63));

  const openLidGroup = new THREE.Group();
  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(2.56, 1.48, 0.18), flatMat(0x521822));
  lidBack.position.set(0, 1.88, -0.52);
  openLidGroup.add(lidBack);

  // Ornate hanging crescent moon, 8-point star, and golden all-seeing eye amulet (S57 REF!)
  for (const [cx, cy] of [[-0.82, 2.38], [0, 2.42], [0.78, 2.35]]) {
    openLidGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 4), goldMat).translateX(cx).translateY(cy));
    openLidGroup.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), emissiveMat(0xffe178)).translateX(cx).translateY(cy - 0.24));
  }
  // Stacked ancient leather spellbooks with gold clasps
  openLidGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.52), flatMat(0x285f44)).translateX(-0.78).translateY(1.24));
  openLidGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.48), flatMat(0x8e242c)).translateX(-0.74).translateY(1.40));
  openLidGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.46), flatMat(0x36528c)).translateX(-0.78).translateY(1.55));

  // Multi-shard faceted amethyst crystal cluster
  for (const [cx, ch, rz] of [[-0.24, 0.46, 0.16], [-0.14, 0.34, -0.22], [-0.30, 0.28, 0.32]]) {
    openLidGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.085, ch, 5), emissiveMat(0xa57cff)).translateX(cx).translateY(1.16 + ch * 0.45).translateZ(0.14).rotateZ(rz));
  }
  // True sculpted glass potion bottles w/ corks & parchment labels (no bare cones!)
  for (const [fx, sh, col, sc] of [
    [0.14, "round", 0x6ef79a, 1.18],
    [0.54, "square", 0x72c8ff, 1.05],
    [0.92, "tall", 0xf27ab8, 1.12],
  ]) {
    const bt = createPotionBottle({ shape: sh, color: col, scale: sc });
    bt.position.set(fx, 1.16, 0.10);
    openLidGroup.add(bt);
  }
  // Warm glowing hanging brass tent lantern on right of chest (S57 REF!)
  const hangLantern = new THREE.Group();
  hangLantern.position.set(1.62, 2.38, -0.15);
  hangLantern.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 4), flatMat(0x282220)).translateY(0.35));
  hangLantern.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), emissiveMat(0xffe07d)));
  openLidGroup.add(hangLantern);

  const magicGlowPlane = new THREE.Mesh(new THREE.CircleGeometry(0.95, 16), emissiveMat(0x74ff8b, 1, 0.22));
  magicGlowPlane.position.set(0.25, 1.48, -0.22);
  openLidGroup.add(magicGlowPlane);

  const chestLight = new THREE.PointLight(0x74ff8b, 2.8, 9, 1.6);
  chestLight.position.set(0.2, 1.8, 0.4);
  openLidGroup.add(chestLight);

  witchChestGroup.add(openLidGroup);
  root.add(witchChestGroup);

  // ================= PHASE 2 PROP LAYER D: HIGH-DENSITY STEAMPUNK WORKSHOP (S59, S60 REF!) =================
  const workshopGroup = new THREE.Group();
  // Dark wood workbench with legs, under-shelf & clutter boxes (NOT a solid brown slab!)
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 1.32), woodPlankMat("#563822", "#3A2414", 3, 2));
  benchTop.position.set(1.15, 0.96, -1.55);
  benchTop.castShadow = true;
  workshopGroup.add(benchTop);
  const benchShelf = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.10, 1.12), flatMat(0x422a19));
  benchShelf.position.set(1.15, 0.28, -1.55);
  workshopGroup.add(benchShelf);
  for (const [lx, lz] of [[-1.15, -2.1], [3.45, -2.1], [-1.15, -1.0], [3.45, -1.0]]) {
    workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.96, 0.16), flatMat(0x3a2415)).translateX(lx).translateY(0.48).translateZ(lz));
  }
  // Blue voltmeter / oscilloscope monitor box tucked on front left of bench (S60 REF!)
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.42), flatMat(0x3a5472)).translateX(-0.55).translateY(0.62).translateZ(-1.02));
  workshopGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), emissiveMat(0x88c8ff)).translateX(-0.55).translateY(0.70).translateZ(-0.80));
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.52), flatMat(0x5d422c)).translateX(2.45).translateY(0.54).translateZ(-1.45));

  // Wooden pegboard + pinned blue technical blueprints + hanging iron tools (hammer, saw, pliers) + glowing work lantern!
  const pegboard = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.35, 0.10), woodPlankMat("#6B4B32", "#4C3320", 3, 2));
  pegboard.position.set(1.15, 2.58, -2.62);
  workshopGroup.add(pegboard);
  const toolIron = flatMat(0x8a929c);
  const toolHandle = flatMat(0x52341e);
  // Hammer & saw silhouette mounted on left pegboard
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.05), toolHandle).translateX(-0.62).translateY(2.68).translateZ(-2.54));
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.06), toolIron).translateX(-0.62).translateY(2.90).translateZ(-2.54));
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.04), toolIron).translateX(-0.18).translateY(2.68).translateZ(-2.54));
  // Overhead glowing workshop lantern
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), emissiveMat(0xffe184)).translateX(-0.08).translateY(3.38).translateZ(-2.35));

  const bp1 = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.88), createBlueprintMat(1));
  bp1.position.set(0.95, 3.22, -2.54);
  const bp2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.88), createBlueprintMat(2));
  bp2.position.set(2.58, 2.68, -2.54);
  workshopGroup.add(bp1, bp2);

  // Dark riveted iron machine housing behind gears (adds crisp contrast behind bright brass!)
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.72), flatMat(0x28323c)).translateX(0.95).translateY(1.10).translateZ(-1.55));
  workshopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.56), flatMat(0x2f3b46)).translateX(0.95).translateY(1.64).translateZ(-1.62));

  // Interlocking rotating brass flywheel & gears + green reciprocating piston arm
  const gearBig = createGearMesh(0.46, 12, 0xd8a83e);
  gearBig.position.set(0.18, 1.56, -1.42);
  const gearMed = createGearMesh(0.32, 9, 0xe8bd52);
  gearMed.position.set(0.98, 1.48, -1.32);
  const gearSmall = createGearMesh(0.22, 8, 0xc78936);
  gearSmall.position.set(0.98, 1.98, -1.30);
  workshopGroup.add(gearBig, gearMed, gearSmall);

  // Brass boiler gauge box with animated ticking red needle + 3 glowing amber vacuum tubes + jagged cyan Tesla arc!
  const boiler = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.78, 0.68), flatMat(0x6e3d22));
  boiler.position.set(2.15, 1.45, -1.52);
  workshopGroup.add(boiler);
  const dialRing = new THREE.Mesh(new THREE.CircleGeometry(0.25, 18), flatMat(0x3a2414));
  dialRing.position.set(2.15, 1.48, -1.17);
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.21, 18), flatMat(0xf5eedb));
  dialFace.position.set(2.15, 1.48, -1.16);
  const dialNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.17, 0.02), flatMat(0xb82424));
  dialNeedle.position.set(2.15, 1.52, -1.14);
  workshopGroup.add(dialRing, dialFace, dialNeedle);

  for (const vx of [1.88, 2.15, 2.42]) {
    workshopGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8), emissiveMat(0xffd274)).translateX(vx).translateY(1.98).translateZ(-1.52));
  }

  const pistonArm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.10), flatMat(0x357648));
  pistonArm.position.set(1.05, 2.22, -1.38);
  workshopGroup.add(pistonArm);

  // Jagged lightning zig-zag arc crackling above vacuum tubes (12fps!)
  const sparkGroup = new THREE.Group();
  sparkGroup.position.set(2.15, 2.30, -1.48);
  const sparkMat = emissiveMat(0x9beeff);
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.045), sparkMat);
    seg.position.set(-0.27 + i * 0.18, (i % 2 === 0 ? 0.06 : -0.06), 0);
    seg.rotation.z = i % 2 === 0 ? -0.45 : 0.45;
    sparkGroup.add(seg);
  }
  workshopGroup.add(sparkGroup);

  const steamPuffs = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.14 + i * 0.03, 8, 6), flatMat(0xeef4fa, { transparent: true, opacity: 0.78 }));
    sp.position.set(1.35, 2.35 + i * 0.25, -1.5);
    workshopGroup.add(sp);
    steamPuffs.push(sp);
  }
  root.add(workshopGroup);

  const motes = createAmbientMotes({ count: 28, bounds: [8, 4.5, 4], origin: [0, 2.2, -0.5], color: 0xfff3d4, size: 0.025, seed: 515 });
  root.add(motes);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "default";
      const isApoth = mode === "apothecary";

      nightSkyGroup.visible = !isApoth;
      daySkyGroup.visible = isApoth;
      defaultProps.visible = mode === "default";
      apothecaryGroup.visible = isApoth;
      cribGroup.visible = mode === "crib";
      witchChestGroup.visible = mode === "witch_closed" || mode === "witch_open" || mode === "workshop";
      openLidGroup.visible = mode === "witch_open" || mode === "workshop";
      workshopGroup.visible = mode === "workshop";

      lidBack.visible = !opts.povOpen;
      if (mode === "workshop") {
        witchChestGroup.position.set(-2.95, 0, -1.75);
        witchChestGroup.scale.setScalar(0.75);
      } else if (opts.povOpen) {
        witchChestGroup.position.set(0.15, -0.25, -0.35);
        witchChestGroup.scale.setScalar(1.05);
      } else if (mode === "witch_open" && opts.chestCenter) {
        witchChestGroup.position.set(0.35, 0, -1.55);
        witchChestGroup.scale.setScalar(1.08);
      } else {
        witchChestGroup.position.set(1.85, 0, -1.65);
        witchChestGroup.scale.setScalar(1.0);
      }

      if (mode === "crib") {
        cribGroup.rotation.z = Math.sin(tCam * 2.0) * 0.045;
      }
      if (openLidGroup.visible) {
        const pulse = 0.88 + Math.sin(tCam * 5.2) * 0.14;
        magicGlowPlane.scale.setScalar(pulse);
        chestLight.intensity = 2.6 + Math.sin(tCam * 5.2) * 0.6;
      }
      if (mode === "workshop") {
        gearBig.rotation.z = -tCam * 2.2;
        gearMed.rotation.z = tCam * 3.1;
        gearSmall.rotation.z = -tCam * 4.4;
        pistonArm.position.y = 2.18 + Math.sin(tCam * 4.4) * 0.10;
        pistonArm.rotation.z = Math.sin(tCam * 4.4) * 0.08;
        dialNeedle.rotation.z = -0.6 + Math.sin(tCam * 7.5) * 0.85;
        sparkGroup.scale.y = 0.75 + Math.abs(Math.sin(tRig * 28)) * 1.25;
        sparkGroup.position.y = 2.28 + Math.sin(tRig * 24) * 0.05;
        for (let i = 0; i < steamPuffs.length; i++) {
          const ph = (tCam * 0.85 + i * 0.25) % 1;
          steamPuffs[i].position.y = 2.35 + ph * 1.10;
          steamPuffs[i].position.x = 1.35 + Math.sin(ph * 6 + i) * 0.12;
          steamPuffs[i].scale.setScalar(0.55 + ph * 0.85);
          steamPuffs[i].material.opacity = (1 - ph) * 0.72;
        }
      }
      motes.userData.update(tCam);
    },
  };
}
