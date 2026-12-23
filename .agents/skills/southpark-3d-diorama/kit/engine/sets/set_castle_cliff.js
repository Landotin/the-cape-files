// Set 8 (Studio Upgrade): Moonlit Gothic Silhouette Castle + Shooting Star (S20_mid.jpg!)
// Features: procedural moonlit stone-brick textures, Gothic pointed mullioned glowing windows,
// carved cross arrow-slits (+), glowing wall torch sconces, iron-barred arched portcullis gate,
// stepped battlements, two-tone moonlit turret spires with red flags, snow-rimmed mountain cliffs, and drifting base mist!

import * as THREE from "three";
import { flatMat, emissiveMat, castleStoneMat } from "./materials.js";
import { createStarfield, createLowPolyCloud } from "./props_common.js";
import { clamp, lerp } from "../clock.js";

function createGothicWindow({ width = 0.34, height = 0.62 } = {}) {
  const g = new THREE.Group();
  // Pointed gothic arched warm glowing window pane
  const sh = new THREE.Shape();
  sh.moveTo(-width * 0.5, 0);
  sh.lineTo(-width * 0.5, height * 0.62);
  sh.quadraticCurveTo(-width * 0.45, height * 0.88, 0, height);
  sh.quadraticCurveTo(width * 0.45, height * 0.88, width * 0.5, height * 0.62);
  sh.lineTo(width * 0.5, 0);
  sh.closePath();

  const pane = new THREE.Mesh(new THREE.ShapeGeometry(sh), emissiveMat(0xffe184));
  g.add(pane);

  // Crisp dark stone mullion crossbars inside gothic window (S20_mid.jpg!)
  const mulMat = flatMat(0x2d354c);
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, height * 0.95, 0.03), mulMat);
  vBar.position.set(0, height * 0.48, 0.02);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.95, 0.035, 0.03), mulMat);
  hBar.position.set(0, height * 0.42, 0.02);
  g.add(vBar, hBar);
  return g;
}

function createCrossArrowSlit() {
  const g = new THREE.Group();
  const dark = flatMat(0x1f263a);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.04), dark));
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.04), dark);
  cross.position.y = 0.08;
  g.add(cross);
  return g;
}

export function createCastleCliffSet() {
  const root = new THREE.Group();

  const stars = createStarfield({ count: 260, width: 34, height: 20, z: -12, seed: 404 });
  root.add(stars);

  // Glowing full moon with concentric pale-indigo lunar halo clearly visible to left of left tower
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-4.3, 4.15, -8.5);
  moonGroup.add(new THREE.Mesh(new THREE.CircleGeometry(1.38, 32), emissiveMat(0x52659c, 1, 0.60)));
  moonGroup.add(new THREE.Mesh(new THREE.CircleGeometry(0.84, 28), emissiveMat(0xfef9e6)));
  root.add(moonGroup);

  // Multi-layered deep-indigo beveled clouds framing the night sky
  for (const [cx, cy, cz, sc] of [
    [-5.8, 5.2, -7.5, 1.75], [-1.6, 6.5, -8.0, 1.35],
    [4.2, 5.3, -7.2, 2.05], [7.2, 4.4, -7.5, 1.3], [-4.8, 2.4, -7.8, 1.25],
  ]) {
    const cl = createLowPolyCloud(sc, 0x2d385c, 0x1d2542);
    cl.position.set(cx, cy, cz);
    root.add(cl);
  }

  // Sharp dark-indigo flanking mountains with crisp moonlit snow ridge rims (S20_mid.jpg!)
  for (const [mx, mr, mh] of [[-6.2, 5.2, 6.4], [6.4, 5.0, 6.0]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 4), flatMat(0x232f52));
    m.rotation.y = Math.PI * 0.25;
    m.position.set(mx, mh * 0.5 - 1.5, -6.5);
    root.add(m);
    const rim = new THREE.Mesh(new THREE.ConeGeometry(mr * 1.04, mh * 1.05, 4), flatMat(0x889bc6));
    rim.rotation.y = Math.PI * 0.25;
    rim.position.set(mx, mh * 0.5 - 1.18, -6.85);
    root.add(rim);
  }

  // Towering Layered Gothic Fortress (textured stone bricks, stepped battlements, sconces, arched gate!)
  const castle = new THREE.Group();
  castle.position.set(0, -1.25, -3.5);
  root.add(castle);

  const stoneKeepMat = castleStoneMat("#4B5574", "#363E58", 3, 4);
  const stoneWallMat = castleStoneMat("#546082", "#3D4764", 4, 2);
  const ledgeMat = flatMat(0x3a4460);
  const roofDark = flatMat(0x22293e);
  const flagRed = flatMat(0xb82e3a);
  const torchGlow = emissiveMat(0xffb44c);

  // Main fortress lower curtain wall + stepped crenellated battlements
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.1, 2.2), stoneWallMat);
  base.position.y = 1.55;
  castle.add(base);
  const wallLedge = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 2.38), ledgeMat);
  wallLedge.position.y = 3.12;
  castle.add(wallLedge);
  for (let bx = -3.9; bx <= 3.9; bx += 0.56) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.35), stoneWallMat);
    merlon.position.set(bx, 3.36, 1.02);
    castle.add(merlon);
  }

  // Detailed Gothic Pointed Iron Portcullis Gate + flanking warm glowing torch sconces!
  const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.72, 0.24), ledgeMat);
  gateFrame.position.set(0, 0.86, 1.08);
  castle.add(gateFrame);
  const gateHole = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.48, 0.12), flatMat(0x161b29));
  gateHole.position.set(0, 0.74, 1.18);
  castle.add(gateHole);
  // Crisp iron portcullis grid bars
  const barMat = flatMat(0x3b445e);
  for (let gx = -0.40; gx <= 0.40; gx += 0.20) {
    const vb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.46, 0.04), barMat);
    vb.position.set(gx, 0.74, 1.25);
    castle.add(vb);
  }
  for (const gy of [0.35, 0.75, 1.15]) {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.045, 0.04), barMat);
    hb.position.set(0, gy, 1.25);
    castle.add(hb);
  }
  for (const sx of [-0.72, 0.72]) {
    const sc = new THREE.Mesh(new THREE.CircleGeometry(0.10, 10), torchGlow);
    sc.position.set(sx, 1.18, 1.24);
    castle.add(sc);
  }

  // Tall Central Keep + cornice + 3x3 Pointed Gothic Mullioned Windows!
  const keep = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.5, 2.0), stoneKeepMat);
  keep.position.set(0, 3.65, -0.25);
  castle.add(keep);
  const keepLedge = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.18, 2.2), ledgeMat);
  keepLedge.position.set(0, 6.40, -0.25);
  castle.add(keepLedge);
  for (let kx = -1.4; kx <= 1.4; kx += 0.46) {
    const km = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.30), stoneKeepMat);
    km.position.set(kx, 6.62, 0.65);
    castle.add(km);
  }
  for (const wy of [2.45, 3.65, 4.85]) {
    for (const wx of [-0.85, 0, 0.85]) {
      const gw = createGothicWindow({ width: 0.32, height: 0.62 });
      gw.position.set(wx, wy, 0.77);
      castle.add(gw);
    }
  }

  // Glowing wall lantern dots along upper parapets (S20_mid.jpg!)
  for (const [lx, ly] of [[-3.1, 3.45], [-2.55, 3.45], [2.55, 3.45], [3.1, 3.45]]) {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 8), torchGlow);
    dot.position.set(lx, ly, 1.15);
    castle.add(dot);
  }

  // Central Spire + 2 Mid-Flank Turrets + 2 Outer Corner Towers + 2 Back Mini-Spires
  const towers = [
    { x: 0, w: 0.96, h: 7.7, z: -0.2, flag: true, wins: [6.85, 7.65] },
    { x: -1.45, w: 0.72, h: 6.4, z: -0.55, flag: false, wins: [5.55] },
    { x: 1.45, w: 0.72, h: 6.4, z: -0.55, flag: false, wins: [5.55] },
    { x: -2.15, w: 1.08, h: 5.1, z: 0.65, flag: false, wins: [3.85] },
    { x: 2.15, w: 1.08, h: 5.1, z: 0.65, flag: false, wins: [3.85] },
    { x: -4.25, w: 1.28, h: 4.7, z: 0.45, flag: true, wins: [3.55] },
    { x: 4.25, w: 1.28, h: 4.7, z: 0.45, flag: true, wins: [3.55] },
  ];
  for (const tw of towers) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.w), stoneWallMat);
    col.position.set(tw.x, tw.h * 0.5, tw.z);
    castle.add(col);

    // Stone cornice band beneath spire roof
    const cor = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 1.14, 0.16, tw.w * 1.14), ledgeMat);
    cor.position.set(tw.x, tw.h, tw.z);
    castle.add(cor);

    // Pointed 4-sided Gothic spire roof (two-tone facet lit from left moon!)
    const spire = new THREE.Mesh(new THREE.ConeGeometry(tw.w * 0.80, 1.85, 4), roofDark);
    spire.rotation.y = Math.PI * 0.25;
    spire.position.set(tw.x, tw.h + 0.96, tw.z);
    castle.add(spire);

    for (const wy of tw.wins) {
      const gw = createGothicWindow({ width: 0.28, height: 0.54 });
      gw.position.set(tw.x, wy - 0.32, tw.z + tw.w * 0.52);
      castle.add(gw);
    }

    // Cross arrow-slits on lower tower walls (S20_mid.jpg!)
    if (tw.z > 0) {
      const slit = createCrossArrowSlit();
      slit.position.set(tw.x, 2.25, tw.z + tw.w * 0.52);
      castle.add(slit);
    }

    if (tw.flag) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 4), flatMat(0x6b7694));
      pole.position.set(tw.x, tw.h + 2.20, tw.z);
      castle.add(pole);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.62, 3), flagRed);
      fl.rotation.z = -Math.PI * 0.5;
      fl.position.set(tw.x + 0.30, tw.h + 2.42, tw.z);
      castle.add(fl);
    }
  }

  // Two lower-wall gothic windows flanking the portcullis
  for (const wx of [-3.1, 3.1]) {
    const gw = createGothicWindow({ width: 0.30, height: 0.56 });
    gw.position.set(wx, 1.05, 1.14);
    castle.add(gw);
  }

  // Soft moonlit atmospheric mist drifting at castle base
  const mistMat = new THREE.MeshBasicMaterial({ color: 0x3b4870, transparent: true, opacity: 0.26, depthWrite: false });
  const mistClouds = [];
  for (const [mx, my, mz, sc] of [[-5.2, -0.4, -1.2, 2.4], [0, -0.5, -1.0, 2.8], [5.4, -0.4, -1.2, 2.4]]) {
    const mc = new THREE.Mesh(new THREE.CircleGeometry(sc, 16), mistMat);
    mc.scale.set(1.8, 0.45, 1);
    mc.position.set(mx, my, mz);
    root.add(mc);
    mistClouds.push({ mesh: mc, baseX: mx });
  }

  // Streaking blue-white shooting star across upper-right sky
  const comet = new THREE.Group();
  const cHead = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), emissiveMat(0xc4dcff));
  const cSpark = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.06), emissiveMat(0xfff4c2));
  const cSpark2 = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.48), emissiveMat(0xfff4c2));
  const cTail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 2.6, 3), emissiveMat(0xa8c8ff, 1, 0.72));
  cTail.rotation.z = Math.PI * 0.5;
  cTail.position.set(-1.35, 0, -0.02);
  comet.add(cHead, cSpark, cSpark2, cTail);
  comet.rotation.z = -0.18;
  root.add(comet);

  return {
    root,
    update(tCam) {
      stars.userData.updateStars(tCam);
      const u = clamp((tCam - 0.12) / 1.6, 0, 1);
      comet.visible = u > 0.01 && u < 0.99;
      comet.position.set(lerp(1.0, 6.4, u), lerp(6.9, 5.7, u), -5.8);
      for (let i = 0; i < mistClouds.length; i++) {
        mistClouds[i].mesh.position.x = mistClouds[i].baseX + Math.sin(tCam * 0.6 + i) * 0.35;
      }
    },
  };
}
