// Set 10: Night Ritual Pine Clearing & Mephisto Hell Rift (S34, S35, S36, S37, S38)
// Supports 3 modes:
//   - "summon" (S34): Glowing arcane white pentagram circle + 7 flickering 3D candles + pine clearing + fireflies
//   - "hell_eruption" (S35, S36, S37): Crimson crystal spikes + giant orange sun + roaring flames + giant horned Mephisto silhouette!
//   - "ash_aftermath" (S38): Empty pentagram, dying low candle stubs, pile of grey ash/stones, falling snow!

import * as THREE from "three";
import { flatMat, emissiveMat } from "./materials.js";
import { createPineTree, createStylizedFlame, createStarfield } from "./props_common.js";
import { createAmbientMotes } from "../vfx/particles.js";

function createPentagramTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  const cx = 512, cy = 512;

  ctx.strokeStyle = "#E8F0FF";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 460, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, 396, 0, Math.PI * 2);
  ctx.stroke();

  // 5-pointed star inside circle
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * 0.5 + (i * 2 * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * 392, cy + Math.sin(a) * 392]);
  }
  ctx.lineWidth = 13;
  ctx.beginPath();
  const order = [0, 2, 4, 1, 3, 0];
  ctx.moveTo(pts[order[0]][0], pts[order[0]][1]);
  for (let i = 1; i < order.length; i++) ctx.lineTo(pts[order[i]][0], pts[order[i]][1]);
  ctx.stroke();

  // Arcane rune tick marks between outer rings
  ctx.lineWidth = 6;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 408, cy + Math.sin(a) * 408);
    ctx.lineTo(cx + Math.cos(a) * 448, cy + Math.sin(a) * 448);
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a - 0.05) * 428, cy + Math.sin(a - 0.05) * 428);
      ctx.lineTo(cx + Math.cos(a + 0.05) * 428, cy + Math.sin(a + 0.05) * 428);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMephistoFigure() {
  // Giant horned silhouette demon with glowing yellow eyes, jagged smiling fangs, and articulated raising hand (S35-S37!)
  const g = new THREE.Group();
  const darkMat = emissiveMat(0x160708);
  const eyeMat = emissiveMat(0xffe768);
  const teethMat = emissiveMat(0xffbe38);

  // Massive broad torso & jagged shoulder mantle
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-4.8, 0);
  bodyShape.lineTo(-4.1, 4.2);
  bodyShape.lineTo(-5.2, 5.1);
  bodyShape.lineTo(-2.6, 5.8);
  bodyShape.lineTo(2.6, 5.8);
  bodyShape.lineTo(5.2, 5.1);
  bodyShape.lineTo(4.1, 4.2);
  bodyShape.lineTo(4.8, 0);
  bodyShape.closePath();
  const body = new THREE.Mesh(new THREE.ShapeGeometry(bodyShape), darkMat);
  g.add(body);

  // Glowing vertical volcanic magma cracks down Mephisto's dark chest (exact S35 REF!)
  const crackMat = emissiveMat(0xff6b22);
  for (const pts of [
    [[0.05, 4.9], [-0.22, 3.8], [0.18, 2.7], [-0.12, 1.4], [0.06, 0.5]],
    [[-1.65, 4.5], [-1.35, 3.4], [-1.58, 2.5]],
    [[1.75, 4.3], [1.42, 3.2], [1.65, 2.2]],
  ]) {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0] - 0.06, pts[0][1]);
    for (const [px, py] of pts) sh.lineTo(px + 0.06, py);
    for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(pts[i][0] - 0.06, pts[i][1]);
    sh.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), crackMat);
    m.position.z = 0.05;
    g.add(m);
  }

  // Head + sweeping devil horns
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 6.2, 0.08);
  g.add(headGroup);

  const headShape = new THREE.Shape();
  headShape.moveTo(-1.35, -0.6);
  headShape.lineTo(-1.75, 1.35);
  headShape.lineTo(-3.45, 3.65); // Left giant horn tip
  headShape.lineTo(-1.45, 2.35);
  headShape.lineTo(0, 1.95);
  headShape.lineTo(1.45, 2.35);
  headShape.lineTo(3.45, 3.65);  // Right giant horn tip
  headShape.lineTo(1.75, 1.35);
  headShape.lineTo(1.35, -0.6);
  headShape.lineTo(0, -1.35);
  headShape.closePath();
  headGroup.add(new THREE.Mesh(new THREE.ShapeGeometry(headShape), darkMat));

  // Slanted glowing yellow demonic eyes
  for (const side of [-1, 1]) {
    const eShape = new THREE.Shape();
    eShape.moveTo(side * 0.25, 0.42);
    eShape.lineTo(side * 1.15, 0.86);
    eShape.lineTo(side * 0.96, 0.34);
    eShape.closePath();
    const eye = new THREE.Mesh(new THREE.ShapeGeometry(eShape), eyeMat);
    eye.position.z = 0.05;
    headGroup.add(eye);
  }

  // Jagged glowing fiery grin (scales vertically during sinister laugh!)
  const grinGroup = new THREE.Group();
  grinGroup.position.set(0, -0.35, 0.06);
  const gShape = new THREE.Shape();
  gShape.moveTo(-1.05, 0.22);
  gShape.lineTo(-0.78, -0.32);
  gShape.lineTo(-0.52, 0.04);
  gShape.lineTo(-0.26, -0.44);
  gShape.lineTo(0, -0.02);
  gShape.lineTo(0.26, -0.44);
  gShape.lineTo(0.52, 0.04);
  gShape.lineTo(0.78, -0.32);
  gShape.lineTo(1.05, 0.22);
  gShape.lineTo(0.72, -0.68);
  gShape.lineTo(0, -0.92);
  gShape.lineTo(-0.72, -0.68);
  gShape.closePath();
  grinGroup.add(new THREE.Mesh(new THREE.ShapeGeometry(gShape), teethMat));
  headGroup.add(grinGroup);

  // Left & Right clawed arms (right arm raises up in devilish deal-making gesture!)
  const makeClawedArm = (side) => {
    const ag = new THREE.Group();
    ag.position.set(side * 3.6, 3.8, 0.06);
    const armShape = new THREE.Shape();
    armShape.moveTo(0, -0.5);
    armShape.lineTo(side * 2.1, 0.6);
    armShape.lineTo(side * 1.4, 3.4);
    armShape.lineTo(side * 2.4, 4.3); // Raised horned claw finger
    armShape.lineTo(side * 1.1, 4.0);
    armShape.lineTo(side * 0.6, 4.6);
    armShape.lineTo(side * 0.3, 3.6);
    armShape.lineTo(side * 0.8, 1.3);
    armShape.lineTo(0, 0.5);
    armShape.closePath();
    ag.add(new THREE.Mesh(new THREE.ShapeGeometry(armShape), darkMat));
    return ag;
  };
  const leftArm = makeClawedArm(-1);
  const rightArm = makeClawedArm(1);
  g.add(leftArm, rightArm);

  g.userData = { headGroup, grinGroup, leftArm, rightArm };
  return g;
}

export function createRitualForestSet() {
  const root = new THREE.Group();

  // Dark forest earth floor
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), flatMat(0x2d2b24));
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  root.add(ground);

  // Glowing white arcane pentagram ring on ground
  const pentMat = new THREE.MeshBasicMaterial({
    map: createPentagramTexture(),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const pentagram = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), pentMat);
  pentagram.rotation.x = -Math.PI * 0.5;
  pentagram.position.set(0, 0.03, 0);
  root.add(pentagram);

  // Foreground dark pine trunks framing left/right edges for dramatic depth parallax (S35 REF!)
  const fgTrunkMat = flatMat(0x0d151a);
  for (const [tx, tz, r] of [[-5.9, 3.8, 0.46], [5.9, 3.8, 0.48], [-7.2, 1.2, 0.36], [7.2, 1.0, 0.38]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 11, 7), fgTrunkMat);
    tr.position.set(tx, 5.2, tz);
    root.add(tr);
  }

  // Soft warm radial glow pool on the forest floor beneath the candle circle (non-flat floor grounding!)
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const gctx = glowCanvas.getContext("2d");
  const rg = gctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  rg.addColorStop(0, "rgba(255, 188, 92, 0.38)");
  rg.addColorStop(0.55, "rgba(180, 118, 48, 0.16)");
  rg.addColorStop(1, "rgba(0, 0, 0, 0)");
  gctx.fillStyle = rg;
  gctx.fillRect(0, 0, 256, 256);
  const floorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 8.6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas), transparent: true, depthWrite: false })
  );
  floorGlow.rotation.x = -Math.PI * 0.5;
  floorGlow.position.set(0, 0.02, 0);
  root.add(floorGlow);

  // Small dark rocks & forest ferns around clearing rim
  const rimRockMat = flatMat(0x28323a);
  for (const [rx, rz, rs] of [[-3.8, 0.6, 0.42], [3.6, 0.8, 0.38], [-3.2, -3.0, 0.48], [3.5, -2.8, 0.44]]) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rimRockMat);
    rk.scale.set(1.2, 0.65, 1.0);
    rk.position.set(rx, rs * 0.3, rz);
    root.add(rk);
  }

  // 7 3D Wax Candles ringing the pentagram (some foreground so Cynthia stands INSIDE the 3D ring!)
  const candles = [];
  const candleLight = new THREE.PointLight(0xffa940, 2.4, 14, 1.5);
  candleLight.position.set(0, 1.25, 0.5);
  root.add(candleLight);

  const candleCoords = [
    [-2.5, 1.65, 0.68], [-0.75, 2.30, 0.44], [2.45, 1.55, 0.66],
    [-2.95, -0.55, 0.56], [2.95, -0.65, 0.58],
    [-1.75, -2.35, 0.54], [1.85, -2.25, 0.55],
  ];
  const waxMat = flatMat(0xe5decb);
  for (let i = 0; i < candleCoords.length; i++) {
    const [cx, cz, ch] = candleCoords[i];
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, ch, 8), waxMat);
    body.position.y = ch * 0.5;
    body.castShadow = true;
    cg.add(body);
    const flame = createStylizedFlame({ scale: 0.36, blue: false });
    flame.position.y = ch + 0.02;
    cg.add(flame);
    cg.userData = { body, flame, baseH: ch, seed: i * 3 + 1 };
    root.add(cg);
    candles.push(cg);
  }

  // Ring of dark pine trees framing the ritual clearing
  const pineGroup = new THREE.Group();
  const pineCoords = [
    [-9.5, -5.5, 7.2], [-6.8, -6.5, 6.4], [-4.2, -7.2, 5.8], [-1.5, -7.8, 6.2],
    [1.8, -7.6, 6.0], [4.4, -7.0, 6.6], [7.2, -6.2, 6.8], [9.8, -5.0, 7.4],
    [-7.5, -2.2, 6.2], [7.8, -2.4, 6.5], [-5.8, 2.2, 6.8], [6.0, 2.0, 6.6],
  ];
  for (const [px, pz, ph] of pineCoords) {
    const p = createPineTree({ height: ph, snow: false, color: 0x16272c, trunkColor: 0x221b18 });
    p.position.set(px, 0, pz);
    pineGroup.add(p);
  }
  root.add(pineGroup);

  const stars = createStarfield({ count: 160, width: 42, height: 18, z: -18, seed: 304 });
  root.add(stars);

  // --- HELL ERUPTION LAYER (S35, S36, S37) ---
  const hellGroup = new THREE.Group();
  root.add(hellGroup);

  // Giant fiery orange sun disk behind Mephisto
  const hellSun = new THREE.Mesh(new THREE.CircleGeometry(7.6, 28), emissiveMat(0xffa638));
  hellSun.position.set(0, 6.4, -14.5);
  hellGroup.add(hellSun);

  // Jagged crimson crystal rift mountains bursting up behind clearing
  const crystalMat1 = emissiveMat(0x7c141c);
  const crystalMat2 = emissiveMat(0xb22224);
  for (let i = -6; i <= 6; i++) {
    const h = 5.5 + Math.abs(Math.sin(i * 1.4)) * 6.5;
    const w = 1.6 + (Math.abs(i) % 2) * 0.9;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(w, h, 3), i % 2 === 0 ? crystalMat1 : crystalMat2);
    sp.position.set(i * 1.75, h * 0.42, -10.5 - (Math.abs(i) % 3) * 1.1);
    sp.rotation.z = -i * 0.08;
    hellGroup.add(sp);
  }

  // Blazing ring of stylized hellfire tongues
  const hellFlames = [];
  for (let i = -5; i <= 5; i++) {
    const f = createStylizedFlame({ scale: 1.65 + (Math.abs(i) % 2) * 0.55, blue: false });
    f.position.set(i * 1.45, 0.05, -6.2 + Math.abs(i) * 0.25);
    hellGroup.add(f);
    hellFlames.push(f);
  }

  const mephisto = createMephistoFigure();
  mephisto.position.set(0, 0.2, -8.5);
  hellGroup.add(mephisto);

  const hellLight = new THREE.PointLight(0xff4e1c, 7.0, 26, 1.3);
  hellLight.position.set(0, 4.2, -3.5);
  hellGroup.add(hellLight);

  // --- ASH AFTERMATH LAYER (S38) ---
  const ashGroup = new THREE.Group();
  const ashMat = flatMat(0x8c929c);
  const ashLight = flatMat(0xb4bac4);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = (i % 3) * 0.34;
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + (i % 4) * 0.04, 0), i % 2 === 0 ? ashMat : ashLight);
    chunk.scale.set(1.3, 0.45, 1.1);
    chunk.position.set(Math.cos(a) * r, 0.06, Math.sin(a) * r);
    ashGroup.add(chunk);
  }
  root.add(ashGroup);

  // Embers / Fireflies / Falling Snow particles
  const fireflies = createAmbientMotes({ count: 55, bounds: [14, 7, 10], origin: [0, 3.2, -2], color: 0xffc864, size: 0.055, speedY: 0.28, driftX: 0.25, seed: 707 });
  const snow = createAmbientMotes({ count: 95, bounds: [16, 9, 10], origin: [0, 4.5, 0], color: 0xe6eefc, size: 0.052, speedY: -0.62, driftX: 0.32, seed: 709 });
  root.add(fireflies, snow);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "summon"; // summon | hell_eruption | ash_aftermath
      const isHell = mode === "hell_eruption";
      const isAsh = mode === "ash_aftermath";

      hellGroup.visible = isHell;
      ashGroup.visible = isAsh;
      snow.visible = isAsh;
      fireflies.visible = !isAsh;
      stars.visible = !isHell;

      pentMat.opacity = isAsh ? 0.65 : isHell ? 0.98 : 0.85 + Math.sin(tCam * 4.5) * 0.12;
      pentMat.color.setHex(isHell ? 0xff9258 : 0xeef5ff);

      for (const cg of candles) {
        cg.userData.flame.userData.updateFlame(tRig, cg.userData.seed);
        cg.userData.flame.scale.setScalar(isAsh ? 0.55 : isHell ? 1.35 : 1.0);
        cg.userData.body.scale.y = isAsh ? 0.55 : 1.0;
        cg.userData.body.position.y = cg.userData.baseH * (isAsh ? 0.275 : 0.5);
        cg.userData.flame.position.y = cg.userData.baseH * (isAsh ? 0.55 : 1.0) + 0.02;
      }
      candleLight.intensity = isAsh ? 1.6 : isHell ? 5.5 : 3.8 + Math.sin(tRig * 14) * 0.5;

      if (isHell) {
        const md = mephisto.userData;
        const laugh = opts.laughing ? Math.abs(Math.sin(tRig * 16)) : 0.25;
        md.headGroup.rotation.z = Math.sin(tRig * 3.5) * 0.04;
        md.headGroup.position.y = 6.2 + Math.sin(tRig * 5) * 0.08 + laugh * 0.15;
        md.grinGroup.scale.set(1 + laugh * 0.15, 0.75 + laugh * 0.65, 1);
        md.rightArm.rotation.z = (opts.raiseDealHand ? 0.12 : -0.18) + Math.sin(tRig * 4) * 0.06;
        md.leftArm.rotation.z = 0.14 - Math.sin(tRig * 4) * 0.06;
        for (let i = 0; i < hellFlames.length; i++) {
          hellFlames[i].userData.updateFlame(tRig, i + 2);
        }
        hellLight.intensity = 6.8 + Math.sin(tRig * 18) * 1.1;
      }

      if (isAsh) snow.userData.update(tCam);
      else fireflies.userData.update(tCam);
      if (!isHell) stars.userData.updateStars(tCam);
    },
  };
}
