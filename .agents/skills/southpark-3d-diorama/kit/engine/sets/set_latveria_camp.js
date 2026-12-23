// Set 7: Latveria Traveler Mountain Camp
// Exact 1:1 reusable 3D diorama supporting BOTH:
//   - "snow_night" (S18_mid.jpg, S19_mid.jpg): snow ground, starry sky, icicles on wagon, warm glowing campfire
//   - "day_grass" (S22, S23_mid.jpg, S25): green grass ground, daylight mountains + distant castle, clothesline, dirt road!

import * as THREE from "three";
import { flatMat, emissiveMat, woodPlankMat } from "./materials.js";
import { createPineTree, createStylizedFlame, createBarrel, createCrate, createSack, createLowPolyCloud, createStarfield } from "./props_common.js";
import { createAmbientMotes, createSmokeColumn } from "../vfx/particles.js";

function createCanvasTeepee({ scale = 1.0, snow = true } = {}) {
  const g = new THREE.Group();
  const h = 2.65 * scale;
  const r = 1.65 * scale;

  // Tan canvas cone
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), flatMat(0xb89668));
  cone.position.y = h * 0.5;
  cone.castShadow = true;
  cone.receiveShadow = true;
  g.add(cone);

  // Dark wooden top poles sticking out peak
  const poleMat = flatMat(0x523925);
  for (const ang of [-0.32, 0.32]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.65 * scale, 5), poleMat);
    p.position.y = h + 0.14 * scale;
    p.rotation.z = ang;
    g.add(p);
  }

  // Triangular open doorway with warm interior glow
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.42 * scale, 0);
  doorShape.lineTo(0, 1.48 * scale);
  doorShape.lineTo(0.42 * scale, 0);
  doorShape.closePath();
  const door = new THREE.Mesh(new THREE.ShapeGeometry(doorShape), flatMat(0x3a2518));
  door.position.set(0, 0.02, r * 0.80);
  door.rotation.x = -0.52;
  g.add(door);

  const glowShape = new THREE.Shape();
  glowShape.moveTo(-0.18 * scale, 0);
  glowShape.lineTo(0, 1.15 * scale);
  glowShape.lineTo(0.18 * scale, 0);
  glowShape.closePath();
  const doorGlow = new THREE.Mesh(new THREE.ShapeGeometry(glowShape), emissiveMat(0xf4c25e, 1, 0.85));
  doorGlow.position.set(0, 0.04, r * 0.82);
  doorGlow.rotation.x = -0.52;
  g.add(doorGlow);

  // Red & green stitched fabric repair patches on tent walls (S18_mid.jpg!)
  const patch1 = new THREE.Mesh(new THREE.PlaneGeometry(0.42 * scale, 0.34 * scale), flatMat(0x8e3332));
  patch1.position.set(-0.78 * scale, 0.65 * scale, r * 0.56);
  patch1.rotation.set(-0.48, -0.45, 0);
  g.add(patch1);

  const patch2 = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * scale, 0.30 * scale), flatMat(0x4b7c54));
  patch2.position.set(0.76 * scale, 0.52 * scale, r * 0.58);
  patch2.rotation.set(-0.48, 0.45, 0);
  g.add(patch2);

  // Optional snow cap on tent peak (toggled by mode!)
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.46, h * 0.44, 7), flatMat(0xdce2ef));
  snowCap.position.y = h * 0.80;
  g.add(snowCap);
  g.userData.snowCap = snowCap;
  g.userData.doorGlow = doorGlow;

  return g;
}

function createRomaniWagon() {
  // Exact ornate red/green/gold painted wooden traveler wagon from S18_mid.jpg & S23_mid.jpg!
  const g = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.85, 1.75), flatMat(0xa53028));
  body.position.y = 1.65;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Gold horizontal trim bands + lower green stripe
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.10, 1.82), flatMat(0xdab244));
  trimTop.position.y = 2.48;
  g.add(trimTop);
  const greenBand = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.24, 1.82), flatMat(0x2e6f4a));
  greenBand.position.y = 0.84;
  g.add(greenBand);

  // Curved dark-green barrel roof + chimney pipe
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 3.72, 10, 1, false, 0, Math.PI), flatMat(0x2a6946));
  roof.rotation.z = Math.PI * 0.5;
  roof.rotation.x = -Math.PI * 0.5;
  roof.scale.set(1, 1, 0.55);
  roof.position.y = 2.52;
  roof.castShadow = true;
  g.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.22, 1.45), flatMat(0xdde4f0));
  roofSnow.position.y = 3.04;
  g.add(roofSnow);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 6), flatMat(0x3a2e2c));
  chimney.position.set(1.1, 3.25, 0);
  g.add(chimney);

  // Glowing warm window with green shutters
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.72), emissiveMat(0xffdf8c));
  winGlow.position.set(-0.2, 1.78, 0.90);
  g.add(winGlow);
  for (const sx of [-0.56, 0.56]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.08), flatMat(0x35744a));
    sh.position.set(-0.2 + sx, 1.78, 0.91);
    g.add(sh);
  }
  // Decorative gold sunburst panel on right half of wagon
  const sunCircle = new THREE.Mesh(new THREE.CircleGeometry(0.26, 14), flatMat(0xe2b844));
  sunCircle.position.set(1.05, 1.65, 0.90);
  g.add(sunCircle);

  // Spoked wooden wheels
  const makeWheel = (wx, wz) => {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.76, wz);
    wg.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 6, 16), flatMat(0x5a3c24)));
    wg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 8), flatMat(0x7c5432)).rotateX(Math.PI * 0.5));
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.06), flatMat(0x7a5230));
      spoke.rotation.z = (i / 6) * Math.PI;
      wg.add(spoke);
    }
    return wg;
  };
  g.add(makeWheel(-1.05, 0.96), makeWheel(1.05, 0.96), makeWheel(-1.05, -0.96), makeWheel(1.05, -0.96));

  // Hanging warm lantern on left front corner
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.22), emissiveMat(0xffe184));
  lantern.position.set(-1.72, 2.05, 0.85);
  g.add(lantern);

  g.userData.roofSnow = roofSnow;
  g.userData.winGlow = winGlow;
  return g;
}

export function createLatveriaCampSet() {
  const root = new THREE.Group();

  // Ground plane (toggled between Snow & Green Grass)
  const snowGroundMat = flatMat(0xc5cbd9);
  const grassGroundMat = flatMat(0x6e8553);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(65, 45), snowGroundMat);
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  root.add(ground);

  // Dirt clearing circle around central campfire
  const dirtPatch = new THREE.Mesh(new THREE.CircleGeometry(2.35, 16), flatMat(0x7b6a58));
  dirtPatch.rotation.x = -Math.PI * 0.5;
  dirtPatch.scale.set(1.25, 0.72, 1);
  dirtPatch.position.set(0, 0.02, 0.5);
  dirtPatch.receiveShadow = true;
  root.add(dirtPatch);

  // Starry night sky + daytime clouds
  const stars = createStarfield({ count: 220, width: 46, height: 18, z: -22, seed: 212 });
  root.add(stars);

  const dayClouds = new THREE.Group();
  for (const [cx, cy, cz, sc] of [[-6.5, 6.2, -16, 1.5], [1.8, 7.2, -18, 2.1], [9.5, 5.4, -15, 1.35]]) {
    const cl = createLowPolyCloud(sc, 0xe8eef4, 0xd1dce6);
    cl.position.set(cx, cy, cz);
    dayClouds.add(cl);
  }
  root.add(dayClouds);

  // Towering low-poly jagged mountain range with white snow ridges (exact match S18 & S23!)
  const mtnsNight = flatMat(0x3a4464);
  const mtnsDay = flatMat(0x889cb0);
  const mtnMeshes = [];
  for (const [mx, mr, mh, mz] of [
    [-16, 7.5, 9.5, -18], [-8.5, 6.8, 10.2, -19], [-1, 6.5, 9.8, -18.5],
    [6.5, 7.8, 11.4, -19.5], [15, 7.2, 9.2, -18],
  ]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 4), mtnsNight);
    m.rotation.y = Math.PI * 0.25;
    m.position.set(mx, mh * 0.5 - 0.5, mz);
    root.add(m);
    mtnMeshes.push(m);
    // Crisp snow ridge trim behind peak
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(mr * 1.03, mh * 1.04, 4), flatMat(0xd5deec));
    ridge.rotation.y = Math.PI * 0.25;
    ridge.position.set(mx, mh * 0.5 - 0.22, mz - 0.35);
    root.add(ridge);
  }

  // Daytime-only wooden clothesline on far left & winding dirt road on right (S23_mid.jpg!)
  const dayExtras = new THREE.Group();
  const roadShape = new THREE.Shape();
  roadShape.moveTo(6.2, -10);
  roadShape.quadraticCurveTo(5.6, -2, 8.6, 12);
  roadShape.lineTo(11.6, 12);
  roadShape.quadraticCurveTo(7.4, -2, 7.2, -10);
  roadShape.closePath();
  const road = new THREE.Mesh(new THREE.ShapeGeometry(roadShape), flatMat(0x9b9276));
  road.rotation.x = -Math.PI * 0.5;
  road.position.y = 0.015;
  dayExtras.add(road);

  for (const lx of [-8.8, -6.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.9, 5), flatMat(0x61442c));
    post.position.set(lx, 0.95, 0.2);
    dayExtras.add(post);
  }
  const lineCols = [0xefeae0, 0xa83834, 0x3b6594, 0xd8c8a2];
  for (let i = 0; i < 4; i++) {
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.04), flatMat(lineCols[i]));
    cloth.position.set(-8.3 + i * 0.55, 1.42, 0.2);
    dayExtras.add(cloth);
  }
  root.add(dayExtras);

  // Stacked firewood box right behind young Victor (S18_mid.jpg & S19_mid.jpg!)
  const woodBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.68, 0.62), woodPlankMat("#5D3E25", "#3E2614", 2, 1));
  woodBox.position.set(2.15, 0.34, -0.32);
  woodBox.castShadow = true;
  root.add(woodBox);
  for (const [lx, ly] of [[-0.42, 0.20], [0, 0.20], [0.42, 0.20], [-0.22, 0.48], [0.22, 0.48]]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.68, 8), flatMat(0xc8a472));
    log.rotation.x = Math.PI * 0.5;
    log.position.set(2.15 + lx, ly, -0.30);
    root.add(log);
  }

  // Distant Baron's castle silhouette perched on upper-left mountain peak (S18 & S23!)
  const distantCastle = new THREE.Group();
  distantCastle.position.set(-7.5, 5.4, -16.5);
  const castleMat = flatMat(0x222940);
  distantCastle.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 1.2), castleMat));
  for (const [tx, th] of [[-1.1, 3.0], [0, 3.8], [1.1, 2.8]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.62, th, 0.62), castleMat);
    t.position.set(tx, th * 0.5 - 0.5, 0);
    distantCastle.add(t);
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 4), castleMat);
    r.position.set(tx, th - 0.05, 0);
    distantCastle.add(r);
  }
  root.add(distantCastle);

  // Pine forest backdrop (dual snow / day pine arrays for crisp instant switching!)
  const pinesSnow = new THREE.Group();
  const pinesDay = new THREE.Group();
  const pineCoords = [
    [-12, -8, 5.2], [-9.2, -7.2, 4.4], [-6.5, -8.5, 5.0], [-3.8, -7.6, 4.2],
    [-1.2, -8.8, 4.9], [1.8, -7.8, 4.5], [4.5, -8.6, 5.1], [7.8, -7.4, 4.3],
    [10.8, -8.2, 5.3], [13.5, -7.0, 4.6],
  ];
  for (const [px, pz, ph] of pineCoords) {
    const ps = createPineTree({ height: ph, snow: true, color: 0x26393e });
    ps.position.set(px, 0, pz);
    pinesSnow.add(ps);

    const pd = createPineTree({ height: ph, snow: false, color: 0x3b6344 });
    pd.position.set(px, 0, pz);
    pinesDay.add(pd);
  }
  root.add(pinesSnow, pinesDay);

  // Two Canvas Teepee Tents
  const tentLeft = createCanvasTeepee({ scale: 1.12 });
  tentLeft.position.set(-4.7, 0, -2.2);
  const tentMid = createCanvasTeepee({ scale: 0.96 });
  tentMid.position.set(-1.3, 0, -3.1);
  root.add(tentLeft, tentMid);

  // Colorful triangular pennant bunting string slung across camp (S18 & S23!)
  const buntingGroup = new THREE.Group();
  const flagCols = [0xc93a32, 0xe8c45c, 0x3b6796, 0x3f7b4c, 0xede6d2];
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const fx = -4.6 + u * 8.4;
    const fy = 2.95 - Math.sin(u * Math.PI) * 0.55;
    const fz = -2.0 + u * 0.9;
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), flatMat(flagCols[i % flagCols.length]));
    flag.rotation.z = Math.PI;
    flag.position.set(fx, fy, fz);
    buntingGroup.add(flag);
  }
  root.add(buntingGroup);

  // Ornate Romani Wagon on right!
  const wagon = createRomaniWagon();
  wagon.position.set(4.5, 0, -1.3);
  root.add(wagon);

  // Camp Props: barrel, crates, burlap sacks, firewood stack
  const barrel = createBarrel(1.05);
  barrel.position.set(-5.2, 0, 0.5);
  const crate1 = createCrate(0.82);
  crate1.position.set(-3.4, 0, 0.35);
  const crate2 = createCrate(0.68);
  crate2.position.set(-3.3, 0.82, 0.30);
  const sack1 = createSack(0.95);
  sack1.position.set(-2.35, 0, 0.55);
  const sack2 = createSack(0.85);
  sack2.position.set(-1.65, 0, 0.45);
  root.add(barrel, crate1, crate2, sack1, sack2);

  // Central Campfire + Tripod + Hanging Iron Cauldron + Point Light + Smoke Column!
  const fireGroup = new THREE.Group();
  fireGroup.position.set(0, 0, 0.5);
  root.add(fireGroup);

  // Ring of grey campfire stones
  const stoneMat = flatMat(0x5b5d66);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.24), stoneMat);
    st.position.set(Math.cos(a) * 0.72, 0.12, Math.sin(a) * 0.58);
    st.rotation.y = a;
    fireGroup.add(st);
  }

  // Tripod iron legs + hanging cauldron
  const ironMat = flatMat(0x282628);
  for (const [lx, lz, rx, rz] of [[-0.95, 0.25, -0.1, -0.35], [0.95, 0.25, -0.1, 0.35], [0, -0.85, 0.34, 0]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.85, 6), ironMat);
    leg.position.set(lx * 0.5, 1.32, lz * 0.5);
    leg.rotation.set(rx, 0, rz);
    fireGroup.add(leg);
  }
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), ironMat);
  pot.scale.set(1.15, 0.82, 1.15);
  pot.position.y = 1.25;
  fireGroup.add(pot);

  const fireFlame = createStylizedFlame({ scale: 1.45, blue: false });
  fireFlame.position.y = 0.16;
  fireGroup.add(fireFlame);

  const fireLight = new THREE.PointLight(0xff842b, 5.2, 14, 1.4);
  fireLight.position.set(0, 1.2, 0.4);
  fireGroup.add(fireLight);

  const smoke = createSmokeColumn({ origin: [0.1, 1.6, 0.5], count: 14, color: 0xaab4c8, seed: 44 });
  root.add(smoke);

  // Falling snowflakes (visible only in snow_night mode!)
  const snowParticles = createAmbientMotes({
    count: 90, bounds: [18, 9, 10], origin: [0, 4.2, 0], color: 0xffffff, size: 0.055, speedY: -0.65, driftX: 0.35, opacity: 0.85, seed: 99,
  });
  root.add(snowParticles);

  // ================= PHASE 2 EXTRA: PHYSICS-ACCURATE PARALLAX DAWN CARAVAN & ARTICULATED HORSE (S69 REF!) =================
  const wagonRoadGroup = new THREE.Group();

  // Warm dawn horizon gradient strip + glowing dawn sun with soft outer halo ring
  const dawnSkyBand = new THREE.Mesh(new THREE.PlaneGeometry(75, 4.5), emissiveMat(0xf0d6b8, 1, 0.72));
  dawnSkyBand.position.set(0, 6.2, -20.5);
  wagonRoadGroup.add(dawnSkyBand);
  const dawnHalo = new THREE.Mesh(new THREE.CircleGeometry(2.55, 28), emissiveMat(0xfff4d6, 1, 0.35));
  dawnHalo.position.set(5.6, 8.2, -19.5);
  wagonRoadGroup.add(dawnHalo);
  const dawnSun = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28), emissiveMat(0xfff8e2));
  dawnSun.position.set(5.6, 8.2, -19.2);
  wagonRoadGroup.add(dawnSun);

  // Rolling green valley hillside behind road with tiny distant camp & campfire smoke (scrolls at 0.32x parallax!)
  const midHillParallax = new THREE.Group();
  const hillCurve = new THREE.Mesh(new THREE.SphereGeometry(14, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), flatMat(0x7c8f73));
  hillCurve.scale.set(1.5, 0.38, 0.45);
  hillCurve.position.set(-4.5, -0.6, -7.2);
  midHillParallax.add(hillCurve);
  const hillCurve2 = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), flatMat(0x6e8365));
  hillCurve2.scale.set(1.4, 0.30, 0.45);
  hillCurve2.position.set(8.5, -0.8, -8.0);
  midHillParallax.add(hillCurve2);

  // Miniature distant traveler camp perched on the green hillside behind Victor!
  const miniCamp = new THREE.Group();
  miniCamp.position.set(-5.2, 4.25, -7.0);
  miniCamp.scale.setScalar(0.36);
  for (const [tx, tz] of [[-4.8, 0], [0.2, 0.2]]) {
    const mt = createCanvasTeepee({ scale: 1.0, snow: false });
    mt.userData.snowCap.visible = false;
    mt.position.set(tx, 0, tz);
    miniCamp.add(mt);
  }
  const miniFire = createStylizedFlame({ scale: 1.1, blue: false });
  miniFire.position.set(-2.2, 0.1, 0.5);
  miniCamp.add(miniFire);
  const miniSmoke = createSmokeColumn({ origin: [-2.1, 1.1, 0.5], count: 10, color: 0xe6edf5, seed: 69 });
  miniCamp.add(miniSmoke);
  const miniWagon = createRomaniWagon();
  miniWagon.userData.roofSnow.visible = false;
  miniWagon.scale.setScalar(0.75);
  miniWagon.position.set(3.8, 0, 0.1);
  miniCamp.add(miniWagon);
  midHillParallax.add(miniCamp);
  wagonRoadGroup.add(midHillParallax);

  // Foreground scrolling road gravel, wooden fence posts, grass tufts & rocks (scrolls at exact wheel ground speed!)
  const fgRoadBase = new THREE.Mesh(new THREE.PlaneGeometry(60, 4.2), flatMat(0x8c8d87));
  fgRoadBase.rotation.x = -Math.PI * 0.5;
  fgRoadBase.position.set(0, 0.04, 3.9);
  fgRoadBase.receiveShadow = true;
  wagonRoadGroup.add(fgRoadBase);
  // Subtle darker wheel rut tracks along gravel road
  for (const rz of [3.2, 4.6]) {
    const rut = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.28), flatMat(0x787a74));
    rut.rotation.x = -Math.PI * 0.5;
    rut.position.set(0, 0.05, rz);
    wagonRoadGroup.add(rut);
  }

  const fgParallax = new THREE.Group();
  const fenceWood = flatMat(0x614b3c);
  const rockFgMat = flatMat(0x6c7582);
  const grassFgMat = flatMat(0x526b46);
  const flowerMat = flatMat(0xe2c458);
  for (let i = -8; i <= 14; i++) {
    const fx = i * 2.6;
    fgParallax.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.14), fenceWood).translateX(fx).translateY(0.68).translateZ(2.2));
    fgParallax.add(new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.10, 0.08), fenceWood).translateX(fx + 1.3).translateY(1.05).translateZ(2.2));
    fgParallax.add(new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.10, 0.08), fenceWood).translateX(fx + 1.3).translateY(0.55).translateZ(2.2));
    // Foreground boulders & grass/wildflower tufts scrolling in front of road!
    if (i % 2 === 0) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (Math.abs(i) % 3) * 0.12, 0), rockFgMat);
      b.scale.set(1.3, 0.72, 1.0);
      b.position.set(fx + 0.8, 0.18, 5.5 + (Math.abs(i) % 2) * 0.35);
      fgParallax.add(b);
    }
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), grassFgMat);
    tuft.position.set(fx - 0.5, 0.21, 5.35);
    fgParallax.add(tuft);
    if (i % 3 === 0) {
      fgParallax.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), flowerMat).translateX(fx - 0.45).translateY(0.42).translateZ(5.38));
    }
  }
  wagonRoadGroup.add(fgParallax);

  // --- PHYSICS-GROUNDED CARAVAN RIG (Wagon + Recessed Driver Seat Box + Spinning Wheels + Articulated Buckskin Horse!) ---
  const caravan = new THREE.Group();
  caravan.position.set(-0.55, 0, 3.85);
  wagonRoadGroup.add(caravan);

  // Helper to build truly rotatable spoked wheels of exact radius R
  const makeSpinWheel = (R) => {
    const wg = new THREE.Group();
    const rimMat = flatMat(0x523620);
    const ironTire = flatMat(0x2c282a);
    wg.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.07, 6, 20), ironTire));
    wg.add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.06, 6, 18), rimMat));
    wg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 10), flatMat(0x785030)).rotateX(Math.PI * 0.5));
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.055, (R - 0.06) * 2, 0.05), flatMat(0x7c5432));
      sp.rotation.z = (i / 8) * Math.PI;
      wg.add(sp);
    }
    return wg;
  };

  // Chassis beam + axles + underside storage crate (grounded at exact wheel-center heights!)
  const chassisWood = flatMat(0x4a2f1d);
  const caravanBodyGroup = new THREE.Group();
  caravan.add(caravanBodyGroup);

  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 1.55), chassisWood).translateX(0.35).translateY(0.86));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.95), flatMat(0x6a492e)).translateX(1.25).translateY(0.62));

  // Main Ornate Wagon Cabin (shifted slightly left so front seatbox sits cleanly between cabin & front wheel!)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.65, 1.56), flatMat(0x8e2426));
  cabin.position.set(-0.85, 1.78, 0);
  cabin.castShadow = true;
  caravanBodyGroup.add(cabin);
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.10, 1.62), flatMat(0xdfb848)).translateX(-0.85).translateY(2.54));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.22, 1.62), flatMat(0x2c6844)).translateX(-0.85).translateY(1.08));
  const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.25, 10, 1, false, 0, Math.PI), flatMat(0x286342));
  cabRoof.rotation.z = Math.PI * 0.5;
  cabRoof.rotation.x = -Math.PI * 0.5;
  cabRoof.scale.set(1, 1, 0.45);
  cabRoof.position.set(-0.85, 2.58, 0);
  caravanBodyGroup.add(cabRoof);
  caravanBodyGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.72, 6), flatMat(0x2b2526)).translateX(-1.45).translateY(3.18));
  // Glowing curtained wagon window + gold sunburst emblem
  caravanBodyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.68), emissiveMat(0xffe69c)).translateX(-1.25).translateY(1.88).translateZ(0.80));
  for (const sx of [-0.52, 0.52]) {
    caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.72, 0.07), flatMat(0x2c6844)).translateX(-1.25 + sx).translateY(1.88).translateZ(0.81));
  }
  caravanBodyGroup.add(new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), flatMat(0xe5bd48)).translateX(-0.15).translateY(1.85).translateZ(0.80));
  // Glowing brass carriage lantern on front corner of cabin
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.30, 0.20), emissiveMat(0xffe68a)).translateX(0.68).translateY(2.22).translateZ(0.75));

  // Rear luggage rack holding Cynthia's witch chest + colorful stacked spellbooks + swinging iron bucket!
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.38), chassisWood).translateX(-2.72).translateY(1.02));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.92), flatMat(0x4a3122)).translateX(-2.68).translateY(1.40));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.52), flatMat(0x2b6e4a)).translateX(-2.82).translateY(1.82));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.48), flatMat(0x9a222e)).translateX(-2.64).translateY(1.84));
  caravanBodyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.44), flatMat(0xdcb444)).translateX(-2.48).translateY(1.81));
  const swingBucket = new THREE.Group();
  swingBucket.position.set(-2.95, 0.96, 0.15);
  swingBucket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 8), flatMat(0x2b292e)).translateY(-0.28));
  caravanBodyGroup.add(swingBucket);

  // --- RECESSED OPEN FRONT DRIVER'S SEAT BOX (Victor sits PHYSICALLY INSIDE this!) ---
  const seatBox = new THREE.Group();
  seatBox.position.set(1.52, 0.96, 0);
  // Green cushioned bench seat + back panel + low inner floor
  seatBox.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 1.38), flatMat(0x2f6f4a)).translateX(-0.08).translateY(0.28));
  seatBox.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 1.38), flatMat(0x285c3d)).translateX(-0.62).translateY(0.58));
  // Front wooden angled dashboard + FOREGROUND SIDE RAIL in front of Victor's legs so he is 100% seated inside!
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 1.44), flatMat(0x7c2224));
  dash.position.set(0.62, 0.42, 0);
  dash.rotation.z = -0.18;
  seatBox.add(dash);
  const sidePanelFront = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 0.10), flatMat(0x6e2426));
  sidePanelFront.position.set(0.02, 0.28, 0.72); // z = +0.72 sits cleanly IN FRONT of Victor at local z = +0.25!
  seatBox.add(sidePanelFront);
  const sideRailGold = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.07, 0.12), flatMat(0xdab244));
  sideRailGold.position.set(0.02, 0.53, 0.72);
  seatBox.add(sideRailGold);
  caravanBodyGroup.add(seatBox);

  // Rotating Front & Rear Spoked Wheels (front smaller R=0.56, rear larger R=0.78 — exact S69 REF!)
  const rearWheelR = 0.78;
  const frontWheelR = 0.56;
  const rearWheelF = makeSpinWheel(rearWheelR);
  rearWheelF.position.set(-1.15, rearWheelR, 0.88);
  const rearWheelB = makeSpinWheel(rearWheelR);
  rearWheelB.position.set(-1.15, rearWheelR, -0.88);
  const frontWheelF = makeSpinWheel(frontWheelR);
  frontWheelF.position.set(1.92, frontWheelR, 0.82);
  const frontWheelB = makeSpinWheel(frontWheelR);
  frontWheelB.position.set(1.92, frontWheelR, -0.82);
  caravan.add(rearWheelF, rearWheelB, frontWheelF, frontWheelB);

  // Hitch shafts + leather reins connecting driver's hands cleanly to the horse bridle!
  const shaftMat = flatMat(0x4c3220);
  for (const sz of [-0.36, 0.36]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.08), shaftMat);
    sh.position.set(3.22, 1.12, sz);
    sh.rotation.z = 0.05;
    caravanBodyGroup.add(sh);
  }
  const reinMat = flatMat(0x2f2018);
  const reinLine = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.035, 0.035), reinMat);
  reinLine.position.set(3.45, 1.66, 0.34);
  reinLine.rotation.z = 0.08;
  caravanBodyGroup.add(reinLine);

  // --- ARTICULATED BUCKSKIN HORSE (2-Segment Knees, Dark Stockings/Hooves, Collar Harness, Nodding Head!) ---
  const horse = new THREE.Group();
  horse.position.set(4.55, 0, 0);
  const hCoat = flatMat(0xc7b293);
  const hCoatShade = flatMat(0xb09b7c);
  const hDark = flatMat(0x3a261a);
  const hStrap = flatMat(0x4c301e);

  const horseBody = new THREE.Group();
  horseBody.position.y = 1.24;
  horse.add(horseBody);

  // Tapered sculptural low-poly torso + hindquarters + leather harness collar & girth!
  horseBody.add(new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.68, 0.58), hCoat));
  horseBody.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.62), hStrap).translateX(0.18)); // Girth strap
  horseBody.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.64), hStrap).translateX(0.68).rotateZ(-0.22)); // Collar

  // Neck & Head Pivot (bobs gently in sync with trot!)
  const horseNeck = new THREE.Group();
  horseNeck.position.set(0.68, 0.18, 0);
  horseNeck.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.78, 0.36), hCoat).translateX(0.24).translateY(0.32).rotateZ(-0.46));
  horseNeck.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.70, 0.12), hDark).translateX(0.10).translateY(0.40).rotateZ(-0.46)); // Mane
  horseNeck.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.32), hCoat).translateX(0.64).translateY(0.56).rotateZ(-0.34)); // Snout
  horseNeck.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.34), hDark).translateX(0.84).translateY(0.46).rotateZ(-0.34)); // Dark muzzle + bridle
  horseNeck.add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), hDark).translateX(0.44).translateY(0.84).rotateZ(-0.15)); // Ear
  horseBody.add(horseNeck);

  // Swaying dark horse tail
  const horseTail = new THREE.Group();
  horseTail.position.set(-0.78, 0.16, 0);
  horseTail.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.14), hDark).translateX(-0.14).translateY(-0.34).rotateZ(0.24));
  horseBody.add(horseTail);

  // 4 Articulated 2-Segment Horse Legs (Upper Thigh + Bending Knee + Dark Lower Stocking & Hoof!)
  const horseLegs = [];
  const legSpecs = [
    { x: -0.58, z: 0.22, ph: 0.0, mat: hCoat, isFront: false },
    { x: -0.58, z: -0.22, ph: Math.PI, mat: hCoatShade, isFront: false },
    { x: 0.56, z: 0.22, ph: Math.PI, mat: hCoat, isFront: true },
    { x: 0.56, z: -0.22, ph: 0.0, mat: hCoatShade, isFront: true },
  ];
  for (const ls of legSpecs) {
    const hip = new THREE.Group();
    hip.position.set(ls.x, 1.08, ls.z);
    hip.add(new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.56, 0.17), ls.mat).translateY(-0.26));
    const knee = new THREE.Group();
    knee.position.set(0, -0.52, 0);
    knee.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), hDark).translateY(-0.22));
    knee.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.16), flatMat(0x1f1a18)).translateX(0.02).translateY(-0.46)); // Hoof
    hip.add(knee);
    horse.add(hip);
    horseLegs.push({ hip, knee, ph: ls.ph, isFront: ls.isFront });
  }
  caravan.add(horse);

  // Kicked-up road dust puffs trailing wheels & hooves!
  const roadDust = [];
  const dustMat = flatMat(0xd4d0c5, { transparent: true, opacity: 0.55 });
  for (let i = 0; i < 9; i++) {
    const dp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.07, 0), dustMat.clone());
    caravan.add(dp);
    roadDust.push({ mesh: dp, srcX: i < 3 ? -1.25 : i < 6 ? 1.85 : 4.25, phase: (i % 3) / 3 });
  }

  root.add(wagonRoadGroup);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "snow_night"; // snow_night | day_grass | twilight | wagon_road
      const isSnow = mode === "snow_night";
      const isTwilight = mode === "twilight";
      const isWagon = mode === "wagon_road";

      ground.material = isSnow ? snowGroundMat : grassGroundMat;
      stars.visible = isSnow || isTwilight;
      dayClouds.visible = !isSnow && !isTwilight;
      dayExtras.visible = mode === "day_grass";
      pinesSnow.visible = isSnow;
      pinesDay.visible = !isSnow;
      snowParticles.visible = isSnow;
      wagonRoadGroup.visible = isWagon;

      // In wagon_road mode, hide foreground camp props & bunting so the distant hill camp + parallax road shine cleanly!
      tentLeft.visible = !isWagon;
      tentMid.visible = !isWagon;
      buntingGroup.visible = !isWagon;
      fireGroup.visible = !isWagon;
      smoke.visible = !isWagon;
      barrel.visible = !isWagon;
      crate1.visible = !isWagon;
      crate2.visible = !isWagon;
      sack1.visible = !isWagon;
      sack2.visible = !isWagon;
      woodBox.visible = !isWagon;
      dirtPatch.visible = !isWagon;
      wagon.visible = !isWagon;

      tentLeft.userData.snowCap.visible = isSnow;
      tentMid.userData.snowCap.visible = isSnow;
      wagon.userData.roofSnow.visible = isSnow;
      castleMat.color.setHex(isSnow || isTwilight ? 0x222940 : 0x8d9aae);

      for (const m of mtnMeshes) {
        m.material = isSnow || isTwilight ? mtnsNight : mtnsDay;
      }

      if (isSnow || isTwilight) {
        stars.userData.updateStars(tCam);
      }
      if (isSnow) {
        snowParticles.userData.update(tCam);
      }
      if (isWagon) {
        const groundSpeed = opts.groundSpeed ?? 2.35; // m/s forward travel
        // Side-scrolling multi-layer parallax (fence/rocks fast, hillside medium!)
        fgParallax.position.x = -((tCam * groundSpeed) % 5.2);
        midHillParallax.position.x = -tCam * (groundSpeed * 0.24);
        miniFire.userData.updateFlame(tRig, 11);
        miniSmoke.userData.update(tCam);

        // True rolling wheel physics (ω = -v / R, zero wheel slip!)
        const rearAng = -(tCam * groundSpeed) / rearWheelR;
        const frontAng = -(tCam * groundSpeed) / frontWheelR;
        rearWheelF.rotation.z = rearAng;
        rearWheelB.rotation.z = rearAng;
        frontWheelF.rotation.z = frontAng;
        frontWheelB.rotation.z = frontAng;

        // Subtle suspension bounce on cabin & seat box (synced to Victor's seated Y!)
        const bounce = Math.abs(Math.sin(tRig * 9.5)) * 0.032;
        caravanBodyGroup.position.y = bounce;
        swingBucket.rotation.z = Math.sin(tRig * 6.5) * 0.18;

        // Articulated 2-segment trotting horse gait + head bob + tail swish!
        horseBody.position.y = 1.24 + Math.abs(Math.sin(tRig * 9.5 + 0.6)) * 0.045;
        horseNeck.rotation.z = Math.sin(tRig * 9.5) * 0.06;
        horseTail.rotation.z = Math.sin(tRig * 7.2) * 0.14;
        for (const hl of horseLegs) {
          const swing = Math.sin(tRig * 9.5 + hl.ph);
          hl.hip.rotation.z = swing * 0.36;
          // Natural knee bend during forward swing phase (front knees bend back, hind hocks bend forward!)
          const lift = Math.max(0, Math.cos(tRig * 9.5 + hl.ph));
          hl.knee.rotation.z = (hl.isFront ? -1 : 0.75) * lift * 0.55;
        }

        // Trailing dust puffs kicked up behind wheels & hooves
        for (const rd of roadDust) {
          const ph = (tCam * 1.15 + rd.phase) % 1;
          rd.mesh.position.set(rd.srcX - ph * 1.55, 0.16 + ph * 0.36, 0.72);
          rd.mesh.scale.setScalar(0.55 + ph * 1.15);
          rd.mesh.material.opacity = (1 - ph) * 0.52;
        }
      }

      if (!isWagon) {
        fireFlame.userData.updateFlame(tRig, 7);
        fireLight.intensity = isSnow || isTwilight ? 5.2 + Math.sin(tRig * 14) * 0.7 : 1.2;
        smoke.userData.update(tCam);
      } else {
        fireLight.intensity = 0;
      }
    },
  };
}
