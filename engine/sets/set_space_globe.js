// Set 1: Space & Low-Poly Spinning Earth (S01: Earth + Popping Mini-Throne; S24: Europe + Latveria Castle)
import * as THREE from "three";
import { flatMat, emissiveMat } from "./materials.js";
import { createStarfield } from "./props_common.js";
import { createDustPuffBurst } from "../vfx/dust_puffs.js";
import { springPop, lerp, easeOutCubic, clamp } from "../clock.js";

export function makeLowPolyEarthTexture() {
  // Crisp stylized vector continents painted onto equirectangular canvas for clean low-poly faceted Earth!
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Rich bright Rover Explains ocean blue
  ctx.fillStyle = "#4895E0";
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle shallower coastal water bands
  ctx.fillStyle = "#5BA6EA";
  ctx.beginPath();
  ctx.ellipse(520, 210, 240, 150, 0.1, 0, Math.PI * 2);
  ctx.fill();

  const poly = (pts, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
  };

  // Polar ice caps
  ctx.fillStyle = "#E8EEF7";
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillRect(0, 476, 1024, 36);

  // Europe + Eurasia (centered around u ~ 0.52 -> x ~ 530)
  poly([
    [435, 190], [455, 145], [500, 118], [565, 100], [665, 88], [765, 102],
    [830, 148], [800, 220], [725, 255], [645, 238], [595, 222], [545, 228],
    [508, 205], [472, 210],
  ], "#6EB257");
  // Lighter green European highlands
  poly([
    [465, 175], [525, 142], [600, 152], [580, 198], [505, 195],
  ], "#82C265");

  // Africa (warm desert tan north + lush green south — matches strip_intro_camera & strip_globe_space!)
  poly([
    [438, 226], [515, 222], [578, 250], [598, 298], [560, 390], [522, 428],
    [486, 395], [474, 326], [428, 296], [420, 258],
  ], "#70B158");
  // Sahara desert facet
  poly([
    [438, 226], [515, 222], [578, 250], [585, 292], [505, 302], [430, 292], [420, 258],
  ], "#B59C68");
  poly([
    [465, 235], [545, 240], [562, 276], [490, 282],
  ], "#C9B07A");

  // Americas (left hemisphere)
  poly([
    [130, 96], [250, 92], [295, 145], [248, 215], [202, 242], [160, 198],
  ], "#73B45A");
  poly([
    [224, 260], [292, 295], [312, 355], [268, 435], [238, 420], [218, 330],
  ], "#6EB057");

  // Australia
  poly([
    [775, 325], [848, 322], [862, 372], [802, 385], [765, 355],
  ], "#BD9E68");

  // Stylized floating white cloud strips baked + 3D clouds added separately
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  for (const [cx, cy, rw, rh] of [
    [495, 145, 42, 10], [590, 190, 52, 12], [450, 275, 38, 10], [560, 345, 44, 11],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildMiniThrone() {
  const g = new THREE.Group();
  const marble = flatMat(0xf4f1e6);
  const gold = flatMat(0xe5c049);
  const green = flatMat(0x45b856);

  // Center gold-framed green throne slab
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.15, 0.22), marble);
  back.position.y = 0.58;
  g.add(back);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.06), green);
  panel.position.set(0, 0.56, 0.11);
  g.add(panel);

  // Tiny gold diamonds
  for (const dx of [-0.16, 0.16]) {
    for (const dy of [0.35, 0.58, 0.80]) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.15), emissiveMat(0xf4da7a));
      d.position.set(dx, dy, 0.15);
      d.rotation.z = Math.PI * 0.25;
      g.add(d);
    }
  }

  // Pediment & side spires
  const ped = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.34, 4), marble);
  ped.rotation.y = Math.PI * 0.25;
  ped.position.set(0, 1.32, 0);
  g.add(ped);

  for (const sx of [-0.46, 0.46]) {
    const spire = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 0.18), marble);
    spire.position.set(sx, 0.68, 0.04);
    g.add(spire);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), gold);
    tip.position.set(sx, 1.48, 0.04);
    g.add(tip);
  }

  // Sunburst gold halo ring behind mini-throne
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.88, 24, 1, -0.2, Math.PI + 0.4), emissiveMat(0xf5d669));
  ring.position.set(0, 0.85, -0.18);
  g.add(ring);

  for (let i = 0; i < 9; i++) {
    const a = -0.15 + (i / 8) * (Math.PI + 0.3);
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 3), emissiveMat(0xf5d669));
    ray.position.set(Math.cos(a) * 1.08, 0.85 + Math.sin(a) * 1.08, -0.18);
    ray.rotation.z = a - Math.PI * 0.5;
    g.add(ray);
  }
  return g;
}

export function createSpaceGlobeSet() {
  const root = new THREE.Group();

  // Deep starry backdrop
  const stars = createStarfield({ count: 320, width: 42, height: 24, z: -12, seed: 55 });
  root.add(stars);

  // Soft purple cosmic nebula clouds (strip_intro_camera.jpg)
  const nebMat = new THREE.MeshBasicMaterial({ color: 0x262152, transparent: true, opacity: 0.55 });
  for (const [nx, ny, nz, rx, ry] of [
    [-5.5, 2.2, -9, 3.2, 1.3], [5.8, -1.8, -9, 3.5, 1.5], [-4.5, -3.1, -8, 2.8, 1.1],
    [1.8, 3.4, -10, 3.4, 1.2], [5.5, 1.6, -9, 2.4, 1.0],
  ]) {
    const neb = new THREE.Mesh(new THREE.CircleGeometry(1, 14), nebMat);
    neb.scale.set(rx, ry, 1);
    neb.position.set(nx, ny, nz);
    root.add(neb);
  }

  // Glowing golden corner sun top-right (S01 & S24!)
  const cornerSun = new THREE.Group();
  cornerSun.position.set(5.4, 3.3, -6);
  cornerSun.add(new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), emissiveMat(0xfff1a8)));
  cornerSun.add(new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), emissiveMat(0xffa93a, 1, 0.38)));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 3), emissiveMat(0xffd266));
    sp.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.02);
    sp.rotation.z = a - Math.PI * 0.5;
    cornerSun.add(sp);
  }
  root.add(cornerSun);

  // Tiny ringed Saturn bottom-left + crescent moon upper-left
  const saturn = new THREE.Group();
  saturn.position.set(-4.6, -1.8, -5.5);
  saturn.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), flatMat(0xd4a472)));
  const sRing = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.56, 20), emissiveMat(0xe8cfa0, 1, 0.82));
  sRing.rotation.set(1.2, 0.35, 0.25);
  saturn.add(sRing);
  root.add(saturn);

  const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), flatMat(0xdce2ef));
  moon.position.set(-4.2, 2.2, -5.2);
  root.add(moon);

  // Hero Low-Poly Earth Group
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0, -0.45, 0);
  root.add(earthGroup);

  const earthTex = makeLowPolyEarthTexture();
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 22, 16),
    new THREE.MeshLambertMaterial({
      map: earthTex,
      flatShading: true,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: earthTex,
      emissiveIntensity: 0.25,
    })
  );
  earthGroup.add(earthMesh);

  // Translucent blue atmosphere shell halo
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(2.54, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0x73b8ff, transparent: true, opacity: 0.26, side: THREE.BackSide })
  );
  earthGroup.add(atmo);
  const atmoRim = new THREE.Mesh(
    new THREE.RingGeometry(2.36, 2.58, 42),
    emissiveMat(0x89c4ff, 1, 0.42)
  );
  earthGroup.add(atmoRim);

  // S01: Popping mini-throne + dust burst at north pole
  const miniThrone = buildMiniThrone();
  miniThrone.position.set(0, 2.24, 0.15);
  earthGroup.add(miniThrone);

  const dustBurst = createDustPuffBurst({ count: 14, color: 0xf6eedb, spread: 1.75, seed: 31 });
  dustBurst.position.set(0, 2.38, 0.25);
  earthGroup.add(dustBurst);

  // S24: Latveria mini castle + banner pin stuck onto Europe on globe surface!
  const latveriaPin = new THREE.Group();
  const pinPos = new THREE.Vector3(-0.35, 0.65, 2.34);
  latveriaPin.position.copy(pinPos);
  latveriaPin.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), flatMat(0x4b5162)));
  const pinRoof = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 4), flatMat(0x2e803d));
  pinRoof.position.y = 0.22;
  latveriaPin.add(pinRoof);
  // Green/black Latveria mini flag ribbon
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.04), emissiveMat(0x3ba84b));
  flag.position.set(0.32, 0.14, 0.08);
  latveriaPin.add(flag);
  earthMesh.add(latveriaPin);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      stars.userData.updateStars(tCam);
      cornerSun.rotation.z = tCam * 0.22;

      const mode = opts.mode || "intro_throne"; // intro_throne | latveria_zoom

      if (mode === "intro_throne") {
        latveriaPin.visible = false;
        const sc = springPop(tCam, 0.08, 0.50, 1.65);
        earthGroup.position.set(0, -0.58, 0);
        earthGroup.scale.setScalar(Math.max(0.001, sc));
        earthMesh.rotation.y = -Math.PI * 0.55 + tCam * 0.18;
        earthMesh.rotation.x = 0.18;

        const throneSc = springPop(tCam, 0.62, 0.42, 2.1);
        miniThrone.visible = throneSc > 0.01;
        miniThrone.scale.setScalar(Math.max(0.001, throneSc));
        dustBurst.userData.updateBurst(tCam, 0.72, 0.78);
      } else {
        // S24: Spinning into Europe + Latveria pin pop
        miniThrone.visible = false;
        dustBurst.userData.updateBurst(-1, 0);
        earthGroup.position.set(-0.35, -0.12, 0);
        earthGroup.scale.setScalar(1.16);
        const u = easeOutCubic(clamp(tCam / 1.1, 0, 1));
        earthMesh.rotation.y = lerp(-Math.PI * 0.92, -Math.PI * 0.50, u);
        earthMesh.rotation.x = lerp(0.45, 0.26, u);
        const pinSc = springPop(tCam, 0.52, 0.32, 2.0);
        latveriaPin.visible = pinSc > 0.01;
        latveriaPin.scale.setScalar(Math.max(0.001, pinSc));
      }
    },
  };
}
