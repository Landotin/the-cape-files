// Reusable procedural low-poly 3D props matching Rover Explains' diorama craft:
// - 4/6-sided snow-capped or green tiered pine trees (faceted vertical light/dark ridge!)
// - Low-poly stylized flat cutout flames (flicker at 12fps!)
// - Marble palace columns with gold plinths/banners
// - Braziers, barrels, crates, sacks, rocks, clouds, starry sky dome

import * as THREE from "three";
import { flatMat, emissiveMat, woodPlankMat } from "./materials.js";
import { mulberry32 } from "../clock.js";

export function createPineTree({ height = 4.2, snow = false, color = 0x2d4843, trunkColor = 0x4b3526 } = {}) {
  const g = new THREE.Group();
  const trunkH = height * 0.22;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.04, height * 0.055, trunkH, 5),
    flatMat(trunkColor)
  );
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 0.38, r: 0.28, h: 0.38 },
    { y: 0.60, r: 0.23, h: 0.34 },
    { y: 0.80, r: 0.17, h: 0.30 },
  ];
  const coneMat = flatMat(color);
  const snowMat = flatMat(0xdce2ee);

  for (const t of tiers) {
    // 4-sided pyramid cone gives the signature left-dark / right-lit vertical crease!
    const cone = new THREE.Mesh(new THREE.ConeGeometry(height * t.r, height * t.h, 4), coneMat);
    cone.position.y = height * t.y;
    cone.rotation.y = Math.PI * 0.25;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);

    if (snow) {
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(height * t.r * 0.72, height * t.h * 0.52, 4),
        snowMat
      );
      cap.position.y = height * t.y + height * t.h * 0.25;
      cap.rotation.y = Math.PI * 0.25;
      g.add(cap);
    }
  }
  return g;
}

export function createStylizedFlame({ scale = 1.0, blue = false } = {}) {
  // Multi-layered flat cutout flame (12fps scale/sway animation)
  const g = new THREE.Group();
  const outerCol = blue ? 0x5ba8ff : 0xff6b22;
  const midCol = blue ? 0x99d1ff : 0xffaa2b;
  const coreCol = blue ? 0xfff3c4 : 0xfff1a8;

  const makeTongue = (w, h, col, z) => {
    const shape = new THREE.Shape();
    shape.moveTo(-w * 0.5, 0);
    shape.lineTo(-w * 0.38, h * 0.55);
    shape.lineTo(-w * 0.18, h * 0.38);
    shape.lineTo(0, h);
    shape.lineTo(w * 0.22, h * 0.45);
    shape.lineTo(w * 0.44, h * 0.66);
    shape.lineTo(w * 0.5, 0);
    shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), emissiveMat(col));
    mesh.position.z = z;
    return mesh;
  };

  const outer = makeTongue(0.75 * scale, 1.05 * scale, outerCol, 0);
  const mid = makeTongue(0.52 * scale, 0.76 * scale, midCol, 0.02);
  const core = makeTongue(0.28 * scale, 0.42 * scale, coreCol, 0.04);
  g.add(outer, mid, core);

  g.userData.updateFlame = (tRig, seed = 1) => {
    const s1 = 0.92 + Math.sin(tRig * 14 + seed * 3.1) * 0.10;
    const s2 = 0.94 + Math.cos(tRig * 17 + seed * 1.7) * 0.12;
    outer.scale.set(1.0 + (1 - s1) * 0.3, s1, 1);
    outer.rotation.z = Math.sin(tRig * 11 + seed) * 0.07;
    mid.scale.set(1, s2, 1);
    mid.rotation.z = -Math.sin(tRig * 13 + seed * 2) * 0.08;
    core.scale.set(1, 0.9 + Math.sin(tRig * 19 + seed) * 0.12, 1);
  };
  return g;
}

export function createMarbleColumn({ height = 7.2, width = 0.85, banner = true } = {}) {
  const g = new THREE.Group();
  const marble = flatMat(0xe7e3d6);
  const marbleGroove = flatMat(0xd4cfc0);
  const gold = flatMat(0xd4b046);

  // Base plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(width * 1.38, 0.35, width * 1.38), marble);
  base.position.y = 0.175;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const goldRing = new THREE.Mesh(new THREE.BoxGeometry(width * 1.24, 0.16, width * 1.24), gold);
  goldRing.position.y = 0.42;
  g.add(goldRing);

  // Shaft
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(width, height - 0.9, width), marble);
  shaft.position.y = 0.5 + (height - 0.9) * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  // Subtle vertical flutes on front
  for (const ox of [-0.26, 0, 0.26]) {
    const flute = new THREE.Mesh(new THREE.BoxGeometry(width * 0.12, height - 1.3, 0.04), marbleGroove);
    flute.position.set(ox * width, 0.5 + (height - 0.9) * 0.5, width * 0.51);
    g.add(flute);
  }

  // Capital
  const capGold = new THREE.Mesh(new THREE.BoxGeometry(width * 1.28, 0.18, width * 1.28), gold);
  capGold.position.y = height - 0.35;
  g.add(capGold);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(width * 1.42, 0.28, width * 1.42), marble);
  cap.position.y = height - 0.14;
  g.add(cap);

  // Hanging cream-and-gold pennant banner on upper shaft (frame_0002s.jpg)
  if (banner) {
    const shape = new THREE.Shape();
    const bw = width * 0.62;
    const bh = 2.1;
    shape.moveTo(-bw * 0.5, 0);
    shape.lineTo(bw * 0.5, 0);
    shape.lineTo(bw * 0.5, -bh * 0.84);
    shape.lineTo(0, -bh);
    shape.lineTo(-bw * 0.5, -bh * 0.84);
    shape.closePath();
    const bMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), flatMat(0xf2efe4));
    bMesh.position.set(0, height - 0.55, width * 0.53);
    g.add(bMesh);

    const trim = new THREE.Mesh(new THREE.CircleGeometry(bw * 0.22, 16), flatMat(0xd4b046));
    trim.position.set(0, height - 0.95, width * 0.55);
    g.add(trim);
  }
  return g;
}

export function createBrazier({ blue = true, height = 1.45 } = {}) {
  const g = new THREE.Group();
  const stone = flatMat(0xd9d4c6);
  const gold = flatMat(0xdab648);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.18, 8), stone);
  foot.position.y = 0.09;
  g.add(foot);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, height * 0.72, 8), stone);
  stem.position.y = 0.18 + height * 0.36;
  g.add(stem);

  const ring = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), gold);
  ring.scale.set(1, 0.6, 1);
  ring.position.y = height * 0.45;
  g.add(ring);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.22, 0.32, 8), stone);
  bowl.position.y = height;
  bowl.castShadow = true;
  g.add(bowl);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.50, 0.08, 8), gold);
  rim.position.y = height + 0.16;
  g.add(rim);

  const coal = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.14, 7), flatMat(0x2d292a));
  coal.position.y = height + 0.22;
  g.add(coal);

  const flame = createStylizedFlame({ scale: 0.92, blue });
  flame.position.y = height + 0.24;
  g.add(flame);

  const light = new THREE.PointLight(blue ? 0x7cb8ff : 0xff8a30, 2.2, 8, 1.5);
  light.position.y = height + 0.85;
  g.add(light);

  g.userData.flame = flame;
  g.userData.light = light;
  return g;
}

export function createBarrel(scale = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.30 * scale, 0.86 * scale, 8), woodPlankMat("#7C5332", "#4B301B", 2, 1));
  body.position.y = 0.43 * scale;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const bandMat = flatMat(0x3a3638);
  for (const fy of [0.22, 0.72]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.33 * scale, 0.33 * scale, 0.06 * scale, 8), bandMat);
    band.position.y = fy * 0.86 * scale;
    g.add(band);
  }
  return g;
}

export function createCrate(size = 0.78) {
  const g = new THREE.Group();
  const mat = woodPlankMat("#9B7248", "#6C4C2D", 1, 1);
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
  box.position.y = size * 0.5;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);
  // Subtle frame trim
  const trim = flatMat(0x7c5835);
  const diag = new THREE.Mesh(new THREE.BoxGeometry(size * 1.04, size * 0.12, size * 0.08), trim);
  diag.position.set(0, size * 0.5, size * 0.48);
  diag.rotation.z = 0.78;
  g.add(diag);
  return g;
}

export function createSack(scale = 1.0) {
  const g = new THREE.Group();
  const mat = flatMat(0xcbb47d);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34 * scale, 0), mat);
  body.scale.set(0.95, 1.25, 0.85);
  body.position.y = 0.36 * scale;
  body.castShadow = true;
  g.add(body);
  const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.12 * scale, 0.08 * scale, 6), flatMat(0x84623c));
  tie.position.y = 0.72 * scale;
  g.add(tie);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 0.16 * scale, 6), mat);
  top.rotation.x = Math.PI;
  top.position.y = 0.80 * scale;
  g.add(top);
  return g;
}

export function createLowPolyCloud(scale = 1.0, color = 0xe9eef5, underColor = 0xcfd8e3) {
  const g = new THREE.Group();
  // Clean flat-bottom puffy cartoon cloud silhouette (S20 / S23 / S09 style!)
  const shape = new THREE.Shape();
  shape.moveTo(-1.4, 0);
  shape.lineTo(1.4, 0);
  shape.quadraticCurveTo(1.5, 0.55, 0.95, 0.65);
  shape.quadraticCurveTo(0.85, 1.25, 0.15, 1.25);
  shape.quadraticCurveTo(-0.55, 1.32, -0.82, 0.72);
  shape.quadraticCurveTo(-1.45, 0.65, -1.4, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, [flatMat(color), flatMat(underColor)]);
  mesh.scale.setScalar(scale);
  g.add(mesh);
  return g;
}

export function createStarfield({ count = 260, width = 46, height = 24, z = -14, seed = 77 } = {}) {
  // Crisp rotated diamond stars (signature Rover Explains starfield!)
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const geo = new THREE.PlaneGeometry(1, 1);
  const whiteMat = emissiveMat(0xffffff);
  const warmMat = emissiveMat(0xfff1c4);

  for (let i = 0; i < count; i++) {
    const s = 0.04 + rng() * 0.095;
    const m = new THREE.Mesh(geo, rng() > 0.25 ? whiteMat : warmMat);
    m.position.set((rng() - 0.5) * width, (rng() - 0.5) * height + 2.0, z + (rng() - 0.5) * 4);
    m.rotation.z = Math.PI * 0.25;
    m.scale.set(s, s, 1);
    m.userData.baseS = s;
    m.userData.phase = rng() * Math.PI * 2;
    g.add(m);
  }
  g.userData.updateStars = (tCam) => {
    for (const m of g.children) {
      const tw = 0.75 + 0.35 * Math.sin(tCam * 2.4 + m.userData.phase);
      const s = m.userData.baseS * tw;
      m.scale.set(s, s, 1);
    }
  };
  return g;
}
