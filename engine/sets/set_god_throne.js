// Set 3: God Emperor Doom's Marble Palace & Throne Room
// Supports 3 camera zones seamlessly inside ONE 3D architectural stage:
//   - Main Throne Terrace (S02, S05, S11, S12, S13, S14, S15, S16)
//   - Mask Glass Vitrine Display (S03, S17)
//   - Cloak Stand & Brazier Alcove (S04)

import * as THREE from "three";
import { flatMat, emissiveMat, marbleFloorMat } from "./materials.js";
import { createMarbleColumn, createBrazier, createStarfield, createLowPolyCloud } from "./props_common.js";
import { createAmbientMotes } from "../vfx/particles.js";

function createThroneUnit({ width = 3.1, height = 4.3, cols = 2, rows = 3 } = {}) {
  const g = new THREE.Group();
  const marble = flatMat(0xf1eee2);
  const marbleShade = flatMat(0xe2decb);
  const gold = flatMat(0xdcb84a);
  const green = flatMat(0x47bd5a);
  const diamondMat = emissiveMat(0xf4db7e);

  // Back wall slab
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.45), marble);
  back.position.set(0, height * 0.5, 0);
  back.castShadow = true;
  back.receiveShadow = true;
  g.add(back);

  // Gold border frame on throne back
  const frameW = width * 0.78;
  const frameH = height * 0.72;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.08), gold);
  frame.position.set(0, height * 0.52, 0.24);
  g.add(frame);

  // Bright green velvet/emerald recessed panel
  const panel = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.24, frameH - 0.24, 0.08), green);
  panel.position.set(0, height * 0.52, 0.27);
  panel.receiveShadow = true;
  g.add(panel);

  // Floating yellow relief diamonds (with crisp subtle drop shadow behind each — frame_0028s.jpg!)
  const dShape = new THREE.Shape();
  dShape.moveTo(0, 0.22);
  dShape.lineTo(0.14, 0);
  dShape.lineTo(0, -0.22);
  dShape.lineTo(-0.14, 0);
  dShape.closePath();
  const dGeo = new THREE.ShapeGeometry(dShape);
  const dShadowMat = new THREE.MeshBasicMaterial({ color: 0x267536, transparent: true, opacity: 0.45 });

  const xPositions = cols === 2 ? [-frameW * 0.31, -frameW * 0.12, frameW * 0.12, frameW * 0.31] : [-frameW * 0.22, frameW * 0.22];
  for (let r = 0; r < rows; r++) {
    const dy = height * 0.29 + r * (frameH * 0.26);
    for (const dx of xPositions) {
      const sh = new THREE.Mesh(dGeo, dShadowMat);
      sh.position.set(dx + 0.03, dy - 0.03, 0.315);
      g.add(sh);
      const dm = new THREE.Mesh(dGeo, diamondMat);
      dm.position.set(dx, dy, 0.325);
      g.add(dm);
    }
  }

  // Pediment roof + glowing orb
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-width * 0.52, 0);
  pedShape.lineTo(0, 0.78);
  pedShape.lineTo(width * 0.52, 0);
  pedShape.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 0.42, bevelEnabled: false }), marble);
  ped.position.set(0, height, -0.21);
  g.add(ped);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(width * 1.06, 0.14, 0.54), gold);
  goldTrim.position.set(0, height, 0.02);
  g.add(goldTrim);

  const orb = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), emissiveMat(0xfff5be));
  orb.position.set(0, height + 0.32, 0.24);
  g.add(orb);
  const orbRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 18), gold);
  orbRing.position.set(0, height + 0.32, 0.235);
  g.add(orbRing);

  // Side miniature corner spires
  for (const sx of [-width * 0.44, width * 0.44]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), marble);
    sp.position.set(sx, height + 0.42, 0.08);
    g.add(sp);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 4), gold);
    tip.rotation.y = Math.PI * 0.25;
    tip.position.set(sx, height + 1.18, 0.08);
    g.add(tip);
  }

  // Seat cushion & 3D stepped marble armrests + flanking pedestals with gold orbs
  const seat = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.52, 1.25), flatMat(0x28783a));
  seat.position.set(0, 0.26, 0.72);
  seat.receiveShadow = true;
  g.add(seat);

  for (const sx of [-width * 0.42, width * 0.42]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.92, 1.38), marble);
    arm.position.set(sx, 0.46, 0.78);
    arm.castShadow = true;
    arm.receiveShadow = true;
    g.add(arm);

    const armInset = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.04), marbleShade);
    armInset.position.set(sx, 0.44, 1.48);
    g.add(armInset);

    const armCap = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.10, 1.44), gold);
    armCap.position.set(sx, 0.95, 0.78);
    g.add(armCap);

    // Tall outer throne pillar with golden sphere finial
    const outerP = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 0.62), marble);
    outerP.position.set(sx * 1.48, 1.175, 0.75);
    outerP.castShadow = true;
    outerP.receiveShadow = true;
    g.add(outerP);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), gold);
    finial.position.set(sx * 1.48, 2.52, 0.75);
    g.add(finial);
  }

  return g;
}

function createAstrolabe() {
  const g = new THREE.Group();
  const marble = flatMat(0xe8e4d8);
  const gold = flatMat(0xd4af42);

  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.95), marble);
  ped.position.y = 0.775;
  ped.castShadow = true;
  g.add(ped);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 1.12), gold);
  cap.position.y = 1.62;
  g.add(cap);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.35, 8), gold);
  stem.position.y = 2.32;
  g.add(stem);

  const orbGroup = new THREE.Group();
  orbGroup.position.y = 3.25;
  const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), flatMat(0x3f7fb5));
  orbGroup.add(globe);

  // Orbiting golden armillary rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.032, 6, 32), gold);
  ring1.rotation.set(0.45, 0.3, 0.2);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.026, 6, 32), gold);
  ring2.rotation.set(-0.6, 0.5, 0.6);
  orbGroup.add(ring1, ring2);
  g.add(orbGroup);

  g.userData.orbGroup = orbGroup;
  return g;
}

function createGlassVitrine() {
  // S03 / S17: Gold-framed museum vitrine box with crisp diagonal white glass reflection streaks!
  const g = new THREE.Group();
  const marble = flatMat(0xeae6d9);
  const gold = flatMat(0xd8b447);
  const velvet = flatMat(0x383e63);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 1.5), marble);
  plinth.position.y = 0.6;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const baseGold = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 1.75), gold);
  baseGold.position.y = 1.32;
  g.add(baseGold);

  // Dark indigo display back-plate inside vitrine
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.15, 0.12), velvet);
  backPlate.position.set(0, 2.55, -0.35);
  g.add(backPlate);

  // Gold mask stand neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 0.42, 8), gold);
  neck.position.set(0, 1.62, 0);
  g.add(neck);

  // 4 Gold corner posts + top crown cornice
  const topY = 3.92;
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.72, 0.72]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.5, 0.11), gold);
      post.position.set(sx, 2.65, sz);
      g.add(post);
    }
  }
  const topLid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 1.75), gold);
  topLid.position.y = topY;
  g.add(topLid);

  // Crown points + corner golden spheres atop vitrine (S03_mid.jpg!)
  for (const sx of [-0.95, 0.95]) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), emissiveMat(0xf4d875));
    ball.position.set(sx, topY + 0.22, 0.72);
    g.add(ball);
  }
  const crownShape = new THREE.Shape();
  crownShape.moveTo(-0.55, 0);
  crownShape.lineTo(-0.24, 0.36);
  crownShape.lineTo(0, 0.14);
  crownShape.lineTo(0.24, 0.36);
  crownShape.lineTo(0.55, 0);
  crownShape.closePath();
  const crown = new THREE.Mesh(new THREE.ExtrudeGeometry(crownShape, { depth: 0.12, bevelEnabled: false }), gold);
  crown.position.set(0, topY + 0.10, 0.68);
  g.add(crown);

  // Subtle translucent front glass pane + crisp diagonal white specular streak polygons!
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.02, 2.38),
    new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.12, depthWrite: false })
  );
  glass.position.set(0, 2.66, 0.76);
  g.add(glass);

  const makeStreak = (w, h, x, y) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(w, 0);
    sh.lineTo(w + h * 0.55, h);
    sh.lineTo(h * 0.55, h);
    sh.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), emissiveMat(0xffffff, 1, 0.65));
    m.position.set(x, y, 0.78);
    return m;
  };
  g.add(makeStreak(0.14, 1.05, -0.78, 2.65));
  g.add(makeStreak(0.06, 0.95, -0.52, 2.65));
  g.add(makeStreak(0.12, 0.52, 0.22, 2.95));
  g.add(makeStreak(0.05, 0.50, 0.42, 2.95));

  return g;
}

export function createGodThroneSet() {
  const root = new THREE.Group();

  // Starry cosmic sky behind terrace
  const stars = createStarfield({ count: 280, width: 46, height: 22, z: -18, seed: 108 });
  root.add(stars);

  // Distant ringed Saturn in upper-left sky (frame_0002s.jpg & S03_mid.jpg!)
  const saturn = new THREE.Group();
  saturn.position.set(-6.5, 6.2, -14);
  saturn.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), flatMat(0xc48b6e)));
  const sRing = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.65, 28), emissiveMat(0xe5cfa4, 1, 0.85));
  sRing.rotation.set(1.22, 0.25, 0.18);
  saturn.add(sRing);
  root.add(saturn);

  // Distant dreamy pale-blue castle towers + snowy peaks + low-poly clouds along horizon
  const spireMat = flatMat(0xaeb9d6);
  const roofMat = flatMat(0xa89b6e);
  for (const [tx, tw, th, tz] of [
    [-8.5, 1.3, 5.2, -11], [-6.2, 1.1, 6.4, -12], [-4.2, 0.9, 4.8, -11.5],
    [4.6, 1.0, 5.4, -11.5], [6.8, 1.2, 6.6, -12], [9.2, 1.1, 4.9, -11],
  ]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), spireMat);
    tower.position.set(tx, th * 0.5 - 0.5, tz);
    root.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(tw * 0.78, 1.65, 4), roofMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.set(tx, th + 0.32, tz);
    root.add(roof);
  }
  const mtnMat = flatMat(0x52827c);
  for (const [mx, mr, mh, mz] of [[-11, 5, 5.5, -13], [-5, 4.2, 4.8, -13.5], [5.5, 4.8, 5.4, -13.5], [11.5, 5.2, 5.8, -13]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 4), mtnMat);
    m.rotation.y = Math.PI * 0.25;
    m.position.set(mx, mh * 0.5 - 0.8, mz);
    root.add(m);
  }
  for (const [cx, cy, cz, sc] of [[-4.5, 4.8, -12.5, 1.1], [3.8, 4.9, -12.5, 1.25], [8.5, 2.2, -11, 0.95]]) {
    const cl = createLowPolyCloud(sc, 0xdce4f0, 0xc3cee0);
    cl.position.set(cx, cy, cz);
    root.add(cl);
  }

  // Marble terrace floor + stepped dais + gold carpet strip
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 26), marbleFloorMat(8, 6));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  // Back marble balustrade rail with subtle gold diamonds
  const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 0.35), flatMat(0xece8dc));
  rail.position.set(0, 0.6, -5.4);
  rail.receiveShadow = true;
  root.add(rail);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.12, 0.44), flatMat(0xdcb84a));
  railTop.position.set(0, 1.24, -5.4);
  root.add(railTop);

  // Foreground grand marble columns framing left & right (frame_0002s.jpg)
  for (const [cx, cz] of [[-5.6, 2.2], [5.6, 2.2], [-6.8, -4.5], [6.8, -4.5]]) {
    const col = createMarbleColumn({ height: 8.2, width: 0.92, banner: cz > 0 });
    col.position.set(cx, 0, cz);
    root.add(col);
  }

  // --- ZONE A: MAIN THRONE TERRACE (center) ---
  const throneZone = new THREE.Group();
  root.add(throneZone);

  // Stepped dais
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.24, 4.6), flatMat(0xece9dc));
  step1.position.set(0.6, 0.12, -1.6);
  step1.receiveShadow = true;
  throneZone.add(step1);
  const step1Gold = new THREE.Mesh(new THREE.BoxGeometry(10.85, 0.07, 4.66), flatMat(0xdcb84a));
  step1Gold.position.set(0.6, 0.25, -1.6);
  throneZone.add(step1Gold);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.24, 3.6), flatMat(0xf2efe3));
  step2.position.set(0.6, 0.38, -2.0);
  step2.receiveShadow = true;
  throneZone.add(step2);

  // Gold center carpet running up stairs
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 5.8), flatMat(0xd9b84e));
  carpet.position.set(-0.5, 0.51, -0.4);
  carpet.receiveShadow = true;
  throneZone.add(carpet);

  // Giant golden sunburst celestial ring behind Doom's throne (frame_0002s.jpg!)
  const sunArch = new THREE.Group();
  sunArch.position.set(-0.5, 2.75, -3.65);
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.95, 3.22, 40, 1, -0.25, Math.PI + 0.5), emissiveMat(0xf5d66b));
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.60, 36, 1, -0.2, Math.PI + 0.4), emissiveMat(0xf5d66b));
  sunArch.add(outerRing, innerRing);
  for (let i = 0; i < 11; i++) {
    const a = -0.22 + (i / 10) * (Math.PI + 0.44);
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 3), emissiveMat(0xf5d66b));
    tri.position.set(Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0);
    tri.rotation.z = a - Math.PI * 0.5;
    sunArch.add(tri);
  }
  throneZone.add(sunArch);

  // Main God Emperor Throne + Queen Sue's smaller right throne (S12_mid.jpg!)
  const mainThrone = createThroneUnit({ width: 3.1, height: 4.35, cols: 2, rows: 3 });
  mainThrone.position.set(-0.5, 0.50, -3.1);
  throneZone.add(mainThrone);

  const queenThrone = createThroneUnit({ width: 2.1, height: 3.35, cols: 1, rows: 3 });
  queenThrone.position.set(2.85, 0.50, -3.1);
  throneZone.add(queenThrone);

  // Rotating 3D Astrolabe on left pedestal
  const astrolabe = createAstrolabe();
  astrolabe.position.set(-3.45, 0.50, -2.55);
  throneZone.add(astrolabe);

  // --- ZONE B: VITRINE DISPLAY (S03 / S17) ---
  const vitrineZone = new THREE.Group();
  vitrineZone.visible = false;
  root.add(vitrineZone);

  const vitrine = createGlassVitrine();
  vitrine.position.set(0, 0, -1.0);
  vitrineZone.add(vitrine);

  const blueBrazierL = createBrazier({ blue: true, height: 1.55 });
  blueBrazierL.position.set(-3.1, 0, -0.5);
  const blueBrazierR = createBrazier({ blue: true, height: 1.55 });
  blueBrazierR.position.set(3.1, 0, -0.5);
  vitrineZone.add(blueBrazierL, blueBrazierR);

  // --- ZONE C: CLOAK STAND ALCOVE (S04_mid.jpg) ---
  const cloakZone = new THREE.Group();
  cloakZone.visible = false;
  root.add(cloakZone);

  // Cream marble alcove back wall with central dark blue gold-halo arch & green banners
  const alcoveWall = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 0.4), flatMat(0xebe8dc));
  alcoveWall.position.set(0, 4, -3.8);
  alcoveWall.receiveShadow = true;
  cloakZone.add(alcoveWall);

  // Deep navy-blue arched niche with gold sunburst behind empty cloak
  const niche = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.12), flatMat(0x272a57));
  niche.position.set(0, 3.2, -3.55);
  cloakZone.add(niche);
  const nicheGold = new THREE.Mesh(new THREE.BoxGeometry(3.46, 5.6, 0.08), flatMat(0xdab648));
  nicheGold.position.set(0, 3.2, -3.58);
  cloakZone.add(nicheGold);

  const cloakHalo = new THREE.Group();
  cloakHalo.position.set(0, 3.1, -3.42);
  cloakHalo.add(new THREE.Mesh(new THREE.RingGeometry(1.18, 1.38, 36), emissiveMat(0xf4d66c)));
  cloakHalo.add(new THREE.Mesh(new THREE.RingGeometry(0.95, 1.03, 32), emissiveMat(0xf4d66c)));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 3), emissiveMat(0xf4d66c));
    sp.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0);
    sp.rotation.z = a - Math.PI * 0.5;
    cloakHalo.add(sp);
  }
  cloakZone.add(cloakHalo);

  // Flanking tall green banners & dark starry windows (S04_mid.jpg)
  for (const sx of [-1, 1]) {
    const banShape = new THREE.Shape();
    banShape.moveTo(-0.55, 0);
    banShape.lineTo(0.55, 0);
    banShape.lineTo(0.55, -2.0);
    banShape.lineTo(0, -2.45);
    banShape.lineTo(-0.55, -2.0);
    banShape.closePath();
    const ban = new THREE.Mesh(new THREE.ShapeGeometry(banShape), flatMat(0x2b823c));
    ban.position.set(sx * 3.1, 6.2, -3.52);
    cloakZone.add(ban);

    const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.6, 0.08), flatMat(0x273269));
    win.position.set(sx * 5.2, 4.1, -3.54);
    cloakZone.add(win);
  }

  // Dais platform + red leather tome + flanking orange flame braziers
  const cloakDais = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 2.2), flatMat(0xece9dc));
  cloakDais.position.set(0, 0.16, -1.6);
  cloakDais.receiveShadow = true;
  cloakZone.add(cloakDais);
  const cloakDaisGold = new THREE.Mesh(new THREE.BoxGeometry(4.26, 0.07, 2.26), flatMat(0xdab648));
  cloakDaisGold.position.set(0, 0.34, -1.6);
  cloakZone.add(cloakDaisGold);

  const redBook = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.20, 0.65), flatMat(0x881d2c));
  redBook.position.set(1.35, 0.44, -0.85);
  cloakZone.add(redBook);

  const orangeBrazierL = createBrazier({ blue: false, height: 1.48 });
  orangeBrazierL.position.set(-2.95, 0, -1.5);
  const orangeBrazierR = createBrazier({ blue: false, height: 1.48 });
  orangeBrazierR.position.set(2.95, 0, -1.5);
  cloakZone.add(orangeBrazierL, orangeBrazierR);

  // Floating subtle marble dust sparkles
  const motes = createAmbientMotes({ count: 50, bounds: [12, 7, 6], origin: [0, 3.2, -1], color: 0xfff8df, size: 0.032, seed: 22 });
  root.add(motes);

  // Floating Holographic Earth prop for S13 (crisp bright blue & green globe matching S13_mid.jpg!)
  const holoEarth = new THREE.Group();
  holoEarth.visible = false;
  const hCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x3b8ef0, transparent: true, opacity: 0.90 })
  );
  const hLand1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), emissiveMat(0x63d45c));
  hLand1.position.set(-0.14, 0.14, 0.28);
  const hLand2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), emissiveMat(0xd4b65c));
  hLand2.position.set(0.16, -0.10, 0.30);
  const hHalo = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.58, 28), emissiveMat(0x88d0ff, 1, 0.65));
  holoEarth.add(hCore, hLand1, hLand2, hHalo);
  root.add(holoEarth);

  // Additive green hand-magic energy sphere for S11 / S12!
  const greenMagic = new THREE.Group();
  greenMagic.visible = false;
  greenMagic.add(new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), emissiveMat(0xe8ffe0, 1, 0.95)));
  greenMagic.add(new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), emissiveMat(0x64f078, 1, 0.55)));
  greenMagic.add(new THREE.Mesh(new THREE.CircleGeometry(0.65, 16), emissiveMat(0x3ad959, 1, 0.22)));
  const magicLight = new THREE.PointLight(0x55ff78, 2.8, 6);
  greenMagic.add(magicLight);
  root.add(greenMagic);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      stars.userData.updateStars(tCam);
      motes.userData.update(tCam);
      astrolabe.userData.orbGroup.rotation.y = tCam * 0.45;
      astrolabe.userData.orbGroup.rotation.z = Math.sin(tCam * 0.6) * 0.15;

      const zone = opts.zone || "throne"; // throne | vitrine | cloak
      throneZone.visible = zone === "throne";
      vitrineZone.visible = zone === "vitrine";
      cloakZone.visible = zone === "cloak";

      if (zone === "vitrine") {
        blueBrazierL.userData.flame.userData.updateFlame(tRig, 1);
        blueBrazierR.userData.flame.userData.updateFlame(tRig, 2);
      } else if (zone === "cloak") {
        orangeBrazierL.userData.flame.userData.updateFlame(tRig, 3);
        orangeBrazierR.userData.flame.userData.updateFlame(tRig, 4);
      }

      if (opts.holoEarthPos) {
        holoEarth.visible = true;
        holoEarth.position.set(
          opts.holoEarthPos[0],
          opts.holoEarthPos[1] + Math.sin(tCam * 2.6) * 0.04,
          opts.holoEarthPos[2]
        );
        hCore.rotation.y = tCam * 0.7;
        hLand1.rotation.y = tCam * 0.7;
      } else {
        holoEarth.visible = false;
      }

      if (opts.greenMagicPos) {
        greenMagic.visible = true;
        greenMagic.position.set(opts.greenMagicPos[0], opts.greenMagicPos[1], opts.greenMagicPos[2]);
        const pulse = 0.92 + Math.sin(tRig * 14) * 0.12;
        greenMagic.scale.setScalar(pulse);
      } else {
        greenMagic.visible = false;
      }
    },
  };
}
