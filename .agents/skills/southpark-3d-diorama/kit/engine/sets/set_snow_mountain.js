// Set 12: Snowy Mountain Escape, Cliffs, Werner's Grave & Latveria Snow Road (S47..S54)
// Supports 5 clean modes:
//   - "chase_gate" (S47): Dark night castle town wall + arched portcullis + glowing torches + falling snow
//   - "cliff_climb" (S48): Dramatic stepped dark-slate snowy cliff ledges + full moon + distant marching torch-bearing soldiers!
//   - "mountain_pines" (S49, S50): Cold snowy pine pass at night with fence, rocks & snowfall
//   - "graveyard_day" (S51): Snowy winter pine clearing + carved stone tombstone ("WERNER VON DOOM / 1886 - 1931") + red memorial flower
//   - "castle_road_day" (S52, S53, S54): Snowy Latveria village road + wooden fence + stone milestone + towering cliff castle in fog!

import * as THREE from "three";
import { flatMat, emissiveMat, castleStoneMat, cobbleMat } from "./materials.js";
import { createPineTree, createStylizedFlame, createStarfield } from "./props_common.js";
import { createAmbientMotes } from "../vfx/particles.js";

function createTombstoneTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#9BA3AE";
  ctx.fillRect(0, 0, 512, 640);

  // Subtle carved bevel frame
  ctx.strokeStyle = "#7D8591";
  ctx.lineWidth = 10;
  ctx.strokeRect(32, 84, 448, 516);

  // Subtle weathered stone crack
  ctx.strokeStyle = "#6C7480";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(410, 120);
  ctx.lineTo(382, 165);
  ctx.lineTo(396, 198);
  ctx.stroke();

  // Engraved lettering (Cinzel / Georgia serif)
  ctx.fillStyle = "#3E4550";
  ctx.textAlign = "center";
  ctx.font = '700 54px "Cinzel", Georgia, serif';
  ctx.fillText("WERNER", 256, 252);
  ctx.font = '700 44px "Cinzel", Georgia, serif';
  ctx.fillText("VON DOOM", 256, 314);

  ctx.fillStyle = "#5A626E";
  ctx.fillRect(118, 352, 276, 5);

  ctx.fillStyle = "#48505C";
  ctx.font = '700 38px "Cinzel", Georgia, serif';
  ctx.fillText("1886 - 1931", 256, 412);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDistantGothicCastle(colorHex) {
  const g = new THREE.Group();
  const mat = flatMat(colorHex);
  const winMat = emissiveMat(0x3a465c);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 2.2), mat).translateY(2.2));
  for (const [tx, th, tw] of [[-2.5, 6.2, 1.35], [-0.9, 7.6, 1.45], [0.9, 8.4, 1.55], [2.6, 5.8, 1.3]]) {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), mat).translateX(tx).translateY(th * 0.5));
    g.add(new THREE.Mesh(new THREE.ConeGeometry(tw * 0.72, 1.9, 4), mat).rotateY(Math.PI * 0.25).translateX(tx).translateY(th + 0.95));
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.65), winMat).translateX(tx).translateY(th - 1.3).translateZ(tw * 0.52));
  }
  return g;
}

export function createSnowMountainSet() {
  const root = new THREE.Group();

  // Base snow terrain
  const snowFloor = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), flatMat(0xd4dce8));
  snowFloor.rotation.x = -Math.PI * 0.5;
  snowFloor.receiveShadow = true;
  root.add(snowFloor);

  // Night sky stars + glowing full moon
  const nightSky = new THREE.Group();
  const stars = createStarfield({ count: 220, width: 48, height: 22, z: -22, seed: 480 });
  nightSky.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), emissiveMat(0xf4f8ff));
  moon.position.set(-4.2, 6.6, -18);
  nightSky.add(moon);
  root.add(nightSky);

  // Distant winter mountain peaks
  const mtnNightMat = flatMat(0x39476b);
  const mtnDayMat = flatMat(0x9aa8bc);
  const mtns = [];
  for (const [mx, mr, mh, mz] of [[-16, 8, 10, -20], [-7, 7.5, 11.5, -21], [3, 8.2, 12.0, -20.5], [14, 7.8, 10.5, -20]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 4), mtnNightMat);
    m.rotation.y = Math.PI * 0.25;
    m.position.set(mx, mh * 0.45, mz);
    root.add(m);
    mtns.push(m);
  }

  // --- MODE 1: CHASE GATE (S47) ---
  const gateGroup = new THREE.Group();
  const roadCobble = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), cobbleMat(8, 3));
  roadCobble.rotation.x = -Math.PI * 0.5;
  roadCobble.position.set(0, 0.03, 0.5);
  gateGroup.add(roadCobble);

  const castleWall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 1.4), castleStoneMat("#3B425C", "#2B3147", 6, 3));
  castleWall.position.set(0, 3.1, -4.5);
  gateGroup.add(castleWall);

  // Dark arched castle gatehouse doorway
  const archDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), flatMat(0x161a2a));
  archDoor.position.set(-1.5, 1.7, -3.76);
  gateGroup.add(archDoor);

  const gateFlames = [];
  for (const tx of [-3.6, 0.6, 4.4]) {
    const fl = createStylizedFlame({ scale: 0.42, blue: false });
    fl.position.set(tx, 2.8, -3.65);
    gateGroup.add(fl);
    gateFlames.push(fl);
  }
  root.add(gateGroup);

  // --- MODE 2: CLIFF CLIMB (S48 — Chiseled Dark Rock Strata + Overhanging Snow Drifts + Bare Dead Trees!) ---
  const cliffGroup = new THREE.Group();
  // Procedural chiseled slate rock wall texture (zero flat untextured cubes!)
  const rkCanvas = document.createElement("canvas");
  rkCanvas.width = 512;
  rkCanvas.height = 512;
  const rkCtx = rkCanvas.getContext("2d");
  rkCtx.fillStyle = "#28334E";
  rkCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    const x = (i * 73) % 480;
    const y = (i * 119) % 480;
    rkCtx.fillStyle = i % 2 === 0 ? "#1D263C" : "#344263";
    rkCtx.beginPath();
    rkCtx.moveTo(x, y);
    rkCtx.lineTo(x + 95, y + 24);
    rkCtx.lineTo(x + 65, y + 115);
    rkCtx.lineTo(x - 18, y + 88);
    rkCtx.closePath();
    rkCtx.fill();
  }
  rkCtx.strokeStyle = "#161D2F";
  rkCtx.lineWidth = 6;
  for (const [x0, y0, x1, y1] of [[60, 0, 95, 512], [210, 0, 175, 512], [355, 0, 390, 512], [0, 180, 512, 225], [0, 360, 512, 330]]) {
    rkCtx.beginPath(); rkCtx.moveTo(x0, y0); rkCtx.lineTo(x1, y1); rkCtx.stroke();
  }
  const rockTex = new THREE.CanvasTexture(rkCanvas);
  rockTex.colorSpace = THREE.SRGBColorSpace;
  rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping;
  const rockMat = new THREE.MeshLambertMaterial({ map: rockTex });
  const snowCapMat = flatMat(0xdce5f4);
  const snowShadeMat = flatMat(0xa5b4ce);

  const ledges = [
    [1.3, 0.95, -1.2, 3.6, 1.9, 2.3],
    [3.8, 2.15, -1.8, 3.9, 4.3, 2.7],
    [6.6, 3.65, -2.6, 4.4, 7.3, 3.3],
    [-1.1, 0.52, -2.4, 3.1, 1.04, 2.2],
    [0.6, 1.72, -3.8, 3.5, 3.44, 2.5],
  ];
  for (const [lx, ly, lz, w, h, d] of ledges) {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rockMat);
    blk.position.set(lx, ly, lz);
    blk.castShadow = true;
    blk.receiveShadow = true;
    cliffGroup.add(blk);
    // Thick beveled snow overhang cap + under-lip shadow
    const lip = new THREE.Mesh(new THREE.BoxGeometry(w * 1.05, 0.16, d * 1.05), snowShadeMat);
    lip.position.set(lx, ly + h * 0.5 - 0.04, lz);
    cliffGroup.add(lip);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, 0.24, d * 1.07), snowCapMat);
    cap.position.set(lx, ly + h * 0.5 + 0.12, lz);
    cliffGroup.add(cap);
    // Sculpted overhanging snow drips along front cliff rim
    for (let dx = -w * 0.42; dx <= w * 0.42; dx += 0.65) {
      const drip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36 + (Math.abs(dx * 3) % 0.25), 4), snowCapMat);
      drip.rotation.z = Math.PI;
      drip.position.set(lx + dx, ly + h * 0.5 - 0.06, lz + d * 0.52);
      cliffGroup.add(drip);
    }
  }
  // Crooked gnarled dead winter tree on left rock ledge (S48 REF!)
  const deadTree = new THREE.Group();
  deadTree.position.set(-0.7, 1.05, -2.0);
  const deadMat = flatMat(0x1e2536);
  deadTree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 1.45, 5), deadMat).translateY(0.7));
  for (const [bx, by, rz] of [[-0.28, 1.15, 0.72], [0.26, 1.28, -0.68], [-0.18, 1.52, 0.45]]) {
    deadTree.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.78, 5), deadMat).translateX(bx).translateY(by).rotateZ(rz));
  }
  cliffGroup.add(deadTree);
  // Small snow pines dotting the distant soldier valley
  for (const [px, pz, ph] of [[-6.5, -8.5, 2.4], [-4.8, -7.2, 2.1], [-3.2, -9.2, 2.6], [-8.5, -10.5, 2.8]]) {
    const sp = createPineTree({ height: ph, snow: true, color: 0x223344 });
    sp.position.set(px, 0, pz);
    cliffGroup.add(sp);
  }

  // Winding valley path below with 8 miniature torch-bearing pursuing soldiers!
  const torchSoldiers = [];
  for (let i = 0; i < 8; i++) {
    const sg = new THREE.Group();
    const u = i / 7;
    const sx = -7.8 + u * 5.2;
    const sy = 0.2 + u * 1.35;
    const sz = -10.5 + u * 4.5;
    sg.position.set(sx, sy, sz);
    sg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.48, 5), flatMat(0x20263a)).translateY(0.24));
    const tf = createStylizedFlame({ scale: 0.26, blue: false });
    tf.position.set(0.14, 0.55, 0.05);
    sg.add(tf);
    cliffGroup.add(sg);
    torchSoldiers.push({ sg, tf, baseX: sx, baseY: sy, baseZ: sz, idx: i });
  }
  const distantCliffCastle = createDistantGothicCastle(0x2d3856);
  distantCliffCastle.scale.setScalar(0.55);
  distantCliffCastle.position.set(-7.5, 1.2, -13.5);
  cliffGroup.add(distantCliffCastle);
  root.add(cliffGroup);

  // --- MODE 3: MOUNTAIN PINES (S49, S50) ---
  const pinesPassGroup = new THREE.Group();
  for (const [px, pz, ph] of [[-5.6, -4.2, 5.2], [-3.2, -5.0, 5.8], [-0.4, -5.6, 5.4], [2.4, -4.8, 6.0], [5.2, -4.4, 5.5], [-6.8, -1.5, 4.6], [6.5, -1.8, 4.8]]) {
    const p = createPineTree({ height: ph, snow: true, color: 0x20323e });
    p.position.set(px, 0, pz);
    pinesPassGroup.add(p);
  }
  // Low-poly snow boulders & dark rustic fence posts
  const boulderMat = flatMat(0x49556c);
  for (const [bx, bz, bs] of [[-3.6, -1.2, 0.65], [3.1, -0.8, 0.78], [0.4, -2.5, 0.52]]) {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 0), boulderMat);
    b.scale.set(1.2, 0.75, 1.0);
    b.position.set(bx, bs * 0.4, bz);
    pinesPassGroup.add(b);
  }
  const fenceMat = flatMat(0x3a2d28);
  for (let fx = -6; fx <= 6; fx += 1.6) {
    pinesPassGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.05, 0.10), fenceMat).translateX(fx).translateY(0.52).translateZ(-2.6));
  }
  pinesPassGroup.add(new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.08, 0.08), fenceMat).translateY(0.82).translateZ(-2.6));
  root.add(pinesPassGroup);

  // --- MODE 4: GRAVEYARD DAY (S51 — Curved-Arch Carved WERNER VON DOOM Tombstone + Snow Mound + Traveler Signpost!) ---
  const graveGroup = new THREE.Group();
  const stoneTexMat = new THREE.MeshLambertMaterial({ map: createTombstoneTexture() });
  const sideStoneMat = flatMat(0x88919d);
  const tomb = new THREE.Group();
  tomb.position.set(-1.35, 0, -0.2);

  // True arched tombstone silhouette (lower rectangular stone + flush dome + curved snow drift on top!)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 0.36), [sideStoneMat, sideStoneMat, sideStoneMat, sideStoneMat, stoneTexMat, sideStoneMat]);
  slab.position.y = 0.95;
  slab.castShadow = true;
  tomb.add(slab);
  const archGeo = new THREE.CylinderGeometry(0.875, 0.875, 0.36, 20, 1, false, 0, Math.PI);
  archGeo.rotateZ(Math.PI * 0.5);
  archGeo.rotateY(Math.PI * 0.5);
  const tombArch = new THREE.Mesh(archGeo, flatMat(0x9ba3ae));
  tombArch.position.y = 1.76;
  tombArch.castShadow = true;
  tomb.add(tombArch);
  // Crisp curved snow cap resting cleanly over rounded stone arch!
  const archSnowGeo = new THREE.TorusGeometry(0.88, 0.14, 8, 18, Math.PI * 0.84);
  const archSnow = new THREE.Mesh(archSnowGeo, flatMat(0xeef3fa));
  archSnow.rotation.z = Math.PI * 0.08;
  archSnow.position.set(0, 1.78, 0.02);
  tomb.add(archSnow);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.28, 0.62), flatMat(0x7c8591));
  plinth.position.y = 0.14;
  tomb.add(plinth);
  // Fresh snow grave mound + small boulders + memorial red flower
  const graveMound = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), flatMat(0xe7eef8));
  graveMound.scale.set(1.05, 0.28, 0.72);
  graveMound.position.set(0, 0.0, 0.85);
  tomb.add(graveMound);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 5), flatMat(0x3a6e44));
  stem.position.set(0.36, 0.40, 0.36);
  stem.rotation.z = -0.18;
  tomb.add(stem);
  const bud = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), flatMat(0xc9323a));
  bud.position.set(0.40, 0.62, 0.36);
  tomb.add(bud);
  graveGroup.add(tomb);

  // Wooden traveler trail signpost with tattered red/gold ribbon left of grave (S51 REF!)
  const signPost = new THREE.Group();
  signPost.position.set(-3.15, 0, -0.95);
  signPost.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), flatMat(0x5c402a)).translateY(1.1));
  signPost.add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.06), flatMat(0x6e4e34)).translateY(1.75));
  signPost.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.04), flatMat(0xa83232)).translateX(-0.32).translateY(1.56).rotateZ(-0.14));
  graveGroup.add(signPost);

  // Scattered snow-dusted grave rocks
  for (const [rx, rz, rs] of [[-0.25, 0.9, 0.22], [1.9, -0.5, 0.32], [-2.5, 0.5, 0.26]]) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), flatMat(0x697486));
    rk.scale.set(1.2, 0.7, 1.0);
    rk.position.set(rx, rs * 0.35, rz);
    graveGroup.add(rk);
  }

  for (const [px, pz, ph] of [[-5.4, -3.5, 4.8], [-3.1, -4.5, 5.2], [0.5, -5.2, 5.0], [3.2, -3.8, 5.4], [5.8, -3.0, 4.8]]) {
    const p = createPineTree({ height: ph, snow: true, color: 0x35534b });
    p.position.set(px, 0, pz);
    graveGroup.add(p);
  }
  root.add(graveGroup);

  // --- MODE 5: CASTLE ROAD DAY (S52, S53, S54) ---
  const roadDayGroup = new THREE.Group();
  const dirtSnowRoad = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 28), flatMat(0x9ea2aa));
  dirtSnowRoad.rotation.x = -Math.PI * 0.5;
  dirtSnowRoad.position.set(2.1, 0.025, -4.0);
  roadDayGroup.add(dirtSnowRoad);

  // Wooden fence on left & stone road marker on right (exact match S52-S54!)
  const fDayMat = flatMat(0x634b3c);
  for (let fx = -6.2; fx <= -0.8; fx += 1.35) {
    roadDayGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.05, 0.11), fDayMat).translateX(fx).translateY(0.52).translateZ(-2.2));
  }
  roadDayGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.08), fDayMat).translateX(-3.5).translateY(0.84).translateZ(-2.2));
  roadDayGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.08), fDayMat).translateX(-3.5).translateY(0.46).translateZ(-2.2));

  const milestone = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.95, 0.38), flatMat(0x88909c));
  milestone.position.set(1.65, 0.48, -2.5);
  milestone.castShadow = true;
  roadDayGroup.add(milestone);

  for (const [px, pz, ph] of [[-5.6, -5.2, 4.8], [-3.2, -6.0, 5.4], [-0.4, -6.5, 4.6], [4.6, -5.5, 5.2], [7.2, -4.6, 4.8]]) {
    const p = createPineTree({ height: ph, snow: true, color: 0x35534b });
    p.position.set(px, 0, pz);
    roadDayGroup.add(p);
  }
  // Towering Baron Gothic castle looming on cliff behind Victor (S52, S54!)
  const dayCastle = createDistantGothicCastle(0x7c869a);
  dayCastle.scale.setScalar(0.95);
  dayCastle.position.set(1.2, 1.8, -14.5);
  roadDayGroup.add(dayCastle);
  root.add(roadDayGroup);

  // Crisp falling snowfall
  const snowParticles = createAmbientMotes({
    count: 110, bounds: [20, 10, 12], origin: [0, 4.6, -1], color: 0xffffff, size: 0.055, speedY: -0.78, driftX: 0.42, opacity: 0.88, seed: 510,
  });
  root.add(snowParticles);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "mountain_pines";
      const isNight = mode === "chase_gate" || mode === "cliff_climb" || mode === "mountain_pines";

      gateGroup.visible = mode === "chase_gate";
      cliffGroup.visible = mode === "cliff_climb";
      pinesPassGroup.visible = mode === "mountain_pines";
      graveGroup.visible = mode === "graveyard_day";
      roadDayGroup.visible = mode === "castle_road_day";
      nightSky.visible = isNight;

      snowFloor.material.color.setHex(isNight ? 0xb4c1d8 : 0xdbe2ec);
      for (const m of mtns) m.material = isNight ? mtnNightMat : mtnDayMat;

      if (isNight) stars.userData.updateStars(tCam);
      if (mode === "chase_gate") {
        for (let i = 0; i < gateFlames.length; i++) gateFlames[i].userData.updateFlame(tRig, i + 1);
      }
      if (mode === "cliff_climb") {
        for (const ts of torchSoldiers) {
          ts.tf.userData.updateFlame(tRig, ts.idx + 3);
          const march = tCam * 0.25;
          ts.sg.position.x = ts.baseX + march;
          ts.sg.position.y = ts.baseY + march * 0.22 + Math.abs(Math.sin(tRig * 9 + ts.idx)) * 0.04;
        }
      }
      snowParticles.userData.update(tCam);
    },
  };
}
