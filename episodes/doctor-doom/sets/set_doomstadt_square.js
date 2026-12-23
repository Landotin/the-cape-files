// Bespoke Chapter 4 Set: Sunny Doomstadt Town Square, Hero Doom Bronze Statue & Doomsday Festival
// Upgraded Visual Craft:
//   - Framed wooden-post street arch banner (`createFramedBanner`) w/ scalloped gold fringe & glowing lanterns!
//   - Bronze statue reusing exact `drawDoomMaskFace` geometry (`drawBronzeDoomStatue`)
//   - Lush alpine cottage dining feast mode w/ timber wall beams, flowerbox window & `drawFeastSpreadTableau`!

import * as THREE from "three";
import { flatMat, metalMat, cobbleMat, woodPlankMat } from "../../../engine/sets/materials.js";
import {
  createCanvasTableau,
  createLayeredTree,
  createMullionedWindow,
  createFramedBanner,
} from "../../../engine/sets/prefabs.js";
import { drawBronzeDoomStatue } from "../../../engine/sets/illustrations.js";

function drawPlaqueText(ctx, w, h, text) {
  ctx.fillStyle = "#2A3038";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#DFB848";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = "#F4D36A";
  ctx.font = '800 54px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w * 0.5, h * 0.53);
}

function buildTownHouse(w, h, wallCol, roofCol, shutterCol) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.5), flatMat(wallCol));
  wall.position.y = h * 0.5;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);
  const sh = new THREE.Shape();
  sh.moveTo(-w * 0.56, 0);
  sh.lineTo(0, 1.45);
  sh.lineTo(w * 0.56, 0);
  sh.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.8, bevelEnabled: false }), flatMat(roofCol));
  roof.position.set(0, h - 0.04, -1.4);
  g.add(roof);

  const bMat = flatMat(0x583c2a);
  const hBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, 0.08), bMat);
  hBeam.position.set(0, h * 0.52, 1.27);
  g.add(hBeam);
  for (const bx of [-w * 0.44, 0, w * 0.44]) {
    const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.11, h * 0.48, 0.08), bMat);
    vBeam.position.set(bx, h * 0.76, 1.27);
    g.add(vBeam);
  }
  const sMat = flatMat(shutterCol);
  for (const wy of [h * 0.74, h * 0.28]) {
    for (const wx of [-w * 0.25, w * 0.25]) {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.78, 0.08), flatMat(0x3a485a));
      glass.position.set(wx, wy, 1.26);
      g.add(glass);
      for (const s of [-0.44, 0.44]) {
        const shMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.78, 0.09), sMat);
        shMesh.position.set(wx + s, wy, 1.28);
        g.add(shMesh);
      }
    }
  }
  return g;
}

export function createDoomstadtSquareSet() {
  const root = new THREE.Group();

  // ================= MODE A: SUNNY DOOMSTADT SQUARE =================
  const plazaGroup = new THREE.Group();
  root.add(plazaGroup);

  const cobbleFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 26), cobbleMat(10, 8));
  cobbleFloor.rotation.x = -Math.PI * 0.5;
  cobbleFloor.receiveShadow = true;
  plazaGroup.add(cobbleFloor);

  // Distant rolling Latverian hills backdrop
  for (const [hx, r, mz] of [[-12, 8.5, -14], [0, 9.5, -15.5], [13, 8.8, -14]]) {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      flatMat(0x528848)
    );
    hill.scale.set(1.6, 0.55, 0.7);
    hill.position.set(hx, -0.1, mz);
    hill.userData.noShadow = true;
    plazaGroup.add(hill);
  }

  const hL = buildTownHouse(3.8, 4.6, 0xf2e9d6, 0x6a3c32, 0x3b6396);
  hL.position.set(-4.6, 0, -4.6);
  const hM = buildTownHouse(4.0, 4.2, 0xe8ddc6, 0x7c4534, 0x2e6f46);
  hM.position.set(0, 0, -5.2);
  const hR = buildTownHouse(3.8, 4.6, 0xf0e4cf, 0x45587c, 0x8f3032);
  hR.position.set(4.6, 0, -4.6);
  plazaGroup.add(hL, hM, hR);

  for (const [tx, tz] of [[-7.2, -3.5], [7.2, -3.5]]) {
    const t = createLayeredTree({ scale: 1.05, seed: tx + 30 });
    t.position.set(tx, 0, tz);
    plazaGroup.add(t);
  }

  // Striped market bakery stall stocked with golden bread loaves
  const stall = new THREE.Group();
  stall.position.set(-4.5, 0, -1.65);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.95), woodPlankMat("#785032", "#52351F", 2, 1));
  counter.position.y = 0.46;
  stall.add(counter);
  for (const bx of [-0.7, -0.15, 0.45]) {
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), flatMat(0xdc983e));
    loaf.scale.set(1.5, 0.75, 0.9);
    loaf.position.set(bx, 1.02, 0.12);
    stall.add(loaf);
  }
  for (const sx of [-1.2, 1.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.35, 0.10), flatMat(0x5a3c26));
    post.position.set(sx, 1.18, 0.40);
    stall.add(post);
  }
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.22, 1.20),
      flatMat(i % 2 === 0 ? 0xf5f0e6 : 0xa5222c)
    );
    slat.rotation.x = 0.25;
    slat.position.set(-1.12 + i * 0.45, 2.38, 0.12);
    stall.add(slat);
  }
  plazaGroup.add(stall);

  // Hero Bronze Doctor Doom Statue on stepped stone plinth (`opts.showStatue`)
  const statueGroup = new THREE.Group();
  statueGroup.position.set(0, 0, -2.0);
  plazaGroup.add(statueGroup);

  const granMat = metalMat(0x88909a, { roughness: 0.65, metalness: 0.18 });
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.28, 1.55), granMat);
  step1.position.y = 0.14;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.08, 1.15), flatMat(0x98a0aa));
  plinth.position.y = 0.82;
  statueGroup.add(step1, plinth);

  const plaque = createCanvasTableau({
    width: 1.05,
    height: 0.34,
    texW: 360,
    texH: 116,
    drawFn: (c, w, h) => drawPlaqueText(c, w, h, "DOOM"),
    transparent: false,
  });
  plaque.position.set(0, 0.78, 0.59);
  statueGroup.add(plaque);

  const doomBronze = createCanvasTableau({
    width: 1.85,
    height: 2.35,
    texW: 560,
    texH: 720,
    drawFn: drawBronzeDoomStatue,
    transparent: true,
  });
  doomBronze.position.set(0, 2.52, 0.05);
  statueGroup.add(doomBronze);

  // Festive overhead pennant bunting
  const bannerCols = [0x1e8442, 0xe8be3c, 0xb82e38, 0xf2efe6];
  const flags = [];
  for (let i = 0; i < 12; i++) {
    const fx = -5.5 + i * 1.0;
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), flatMat(bannerCols[i % 4]));
    fl.rotation.x = Math.PI;
    fl.position.set(fx, 4.35 - Math.sin((i / 11) * Math.PI) * 0.38, -1.55);
    plazaGroup.add(fl);
    flags.push(fl);
  }

  // Framed Wooden-Post Arch Street Banner w/ Scalloped Gold Fringe & Glowing Lanterns (`opts.bannerText`)
  const framedBanner = createFramedBanner({
    text: "DOOMSTADT",
    width: 5.5,
    height: 1.12,
    postHeight: 4.35,
    withLanterns: true,
  });
  framedBanner.position.set(0, 0, -2.55);
  framedBanner.visible = false;
  plazaGroup.add(framedBanner);

  // ================= MODE B: LATVERIAN ALPINE COTTAGE FEAST TABLE =================
  const feastGroup = new THREE.Group();
  feastGroup.visible = false;
  root.add(feastGroup);

  const fFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), woodPlankMat("#6E4E34", "#4E3422", 6, 4));
  fFloor.rotation.x = -Math.PI * 0.5;
  fFloor.receiveShadow = true;
  feastGroup.add(fFloor);

  const fWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 10), flatMat(0xf0e3c8));
  fWall.position.set(0, 4.8, -3.4);
  feastGroup.add(fWall);

  // Cozy alpine timber wainscoting, vertical half-timber beams & hanging festive garland
  const tMat = flatMat(0x5c3c24);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(18, 1.18, 0.14), woodPlankMat("#6E4A2F", "#523520", 8, 2));
  wainscot.position.set(0, 0.59, -3.32);
  feastGroup.add(wainscot);
  for (const bx of [-4.2, -2.0, 2.0, 4.2]) {
    const vb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.14), tMat);
    vb.position.set(bx, 3.1, -3.30);
    feastGroup.add(vb);
  }
  const hBeam = new THREE.Mesh(new THREE.BoxGeometry(16, 0.20, 0.16), tMat);
  hBeam.position.set(0, 4.45, -3.28);
  feastGroup.add(hBeam);

  // Sunlit mullioned alpine window w/ red flowerbox & green shutters
  const fWin = createMullionedWindow({
    width: 2.6,
    height: 2.05,
    cols: 2,
    rows: 2,
    frameColor: 0x5c3c24,
    glassColor: 0xb2dff6,
    emissive: false,
  });
  fWin.position.set(0, 3.05, -3.26);
  feastGroup.add(fWin);
  for (const side of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.05, 0.10), flatMat(0x2f6e44));
    sh.position.set(side * 1.56, 3.05, -3.22);
    feastGroup.add(sh);
  }
  const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.28, 0.32), flatMat(0x6c4226));
  flowerBox.position.set(0, 1.92, -3.14);
  feastGroup.add(flowerBox);
  for (let i = -3; i <= 3; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), flatMat(0x3a7c42));
    leaf.scale.set(1.2, 0.75, 0.9);
    leaf.position.set(i * 0.34, 2.08, -3.12);
    feastGroup.add(leaf);
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 7, 6),
      flatMat(i % 2 === 0 ? 0xd9383a : 0xf4c842)
    );
    fl.position.set(i * 0.34 + (i % 2 === 0 ? 0.04 : -0.04), 2.18, -3.08);
    feastGroup.add(fl);
  }

  // Oak dining table draped with overhanging cream cloth, emerald/gold runner & TRUE 3D sculpted feast!
  const table = new THREE.Group();
  table.position.set(0, 0, 0.42);
  feastGroup.add(table);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.12, 1.48), woodPlankMat("#7A5234", "#543720", 3, 2));
  tTop.position.y = 0.56;
  tTop.receiveShadow = true;
  table.add(tTop);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.04, 1.40), flatMat(0xf4ecda));
  cloth.position.y = 0.64;
  cloth.receiveShadow = true;
  table.add(cloth);
  const clothDropF = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.22, 0.03), flatMat(0xe8dec8));
  clothDropF.position.set(0, 0.53, 0.71);
  table.add(clothDropF);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.012, 0.36), flatMat(0x2d7442));
  runner.position.y = 0.665;
  table.add(runner);
  for (const [lx, lz] of [[-1.95, -0.55], [1.95, -0.55], [-1.95, 0.55], [1.95, 0.55]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), flatMat(0x4d321e));
    leg.position.set(lx, 0.28, lz);
    table.add(leg);
  }

  const ty = 0.67; // Exact top of table runner — ZERO clipping!

  // 1. Left: 3D Oak Cutting Board + Scored Artisan Bread Loaf + Leaning Slices
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.52), woodPlankMat("#8C5D36", "#6B4322", 2, 1));
  board.position.set(-1.38, ty + 0.022, 0.08);
  table.add(board);
  const loafMat = flatMat(0xdc933a);
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), loafMat);
  loaf.scale.set(1.52, 0.92, 0.96);
  loaf.position.set(-1.46, ty + 0.04, 0.08);
  table.add(loaf);
  for (const sx of [-0.14, 0.0, 0.14]) {
    const score = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.015, 0.24), flatMat(0xfbe2a2));
    score.rotation.y = 0.32;
    score.position.set(-1.46 + sx, ty + 0.255, 0.08);
    table.add(score);
  }
  for (let i = 0; i < 2; i++) {
    const slice = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.19, 0.28), flatMat(0xf5e3b8));
    slice.rotation.z = -0.26;
    slice.position.set(-1.05 + i * 0.075, ty + 0.125, 0.10);
    table.add(slice);
  }

  // 2. Center-Left: 3D Ceramic Plate + Sculpted Swiss Cheese Wedge w/ Recessed Holes
  const cheesePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.03, 14), flatMat(0xebe7dc));
  cheesePlate.position.set(-0.62, ty + 0.015, 0.05);
  table.add(cheesePlate);
  const chShape = new THREE.Shape();
  chShape.moveTo(-0.22, 0);
  chShape.lineTo(0.24, 0);
  chShape.lineTo(0.24, 0.24);
  chShape.lineTo(-0.22, 0.13);
  chShape.closePath();
  const cheese = new THREE.Mesh(new THREE.ExtrudeGeometry(chShape, { depth: 0.26, bevelEnabled: false }), flatMat(0xf4cf48));
  cheese.position.set(-0.62, ty + 0.03, -0.08);
  table.add(cheese);
  for (const [hx, hy, hr] of [[-0.70, 0.10, 0.032], [-0.56, 0.15, 0.040], [-0.48, 0.08, 0.026]]) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(hr, 8), flatMat(0xc9921c));
    hole.position.set(hx, ty + hy, 0.185);
    table.add(hole);
  }

  // 3. Center: Two Turned 3D Brass Wine Goblets + Ceramic Wine Pitcher
  const brassMat = metalMat(0xe2b844, { metalness: 0.68, roughness: 0.30 });
  for (const [gx, gz] of [[-0.14, 0.16], [0.10, 0.12]]) {
    const gob = new THREE.Group();
    gob.position.set(gx, ty, gz);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.03, 10), brassMat);
    foot.position.y = 0.015;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), brassMat);
    stem.position.y = 0.09;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.045, 0.12, 10), brassMat);
    cup.position.y = 0.21;
    const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.015, 10), flatMat(0x881c2b));
    wine.position.y = 0.262;
    gob.add(foot, stem, cup, wine);
    table.add(gob);
  }
  const pitcher = new THREE.Group();
  pitcher.position.set(-0.02, ty, -0.18);
  const pBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), flatMat(0xb66038));
  pBody.scale.set(1.0, 1.25, 1.0);
  pBody.position.y = 0.16;
  const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.14, 10), flatMat(0xb66038));
  pNeck.position.y = 0.34;
  pitcher.add(pBody, pNeck);
  table.add(pitcher);

  // 4. Right-Center: Hero 3D Golden Roast Turkey on Rim-Lipped Silver Platter w/ Garnish, Drumsticks & Wings!
  const turkeyGroup = new THREE.Group();
  turkeyGroup.position.set(0.84, ty, 0.06);
  table.add(turkeyGroup);

  const silverMat = metalMat(0xcfd8e2, { metalness: 0.72, roughness: 0.28 });
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.045, 16), silverMat);
  platter.scale.set(1.25, 1.0, 0.85);
  platter.position.y = 0.022;
  turkeyGroup.add(platter);

  // Fresh green herb/lettuce garnish ring around platter edge
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const herb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 6), flatMat(i % 2 === 0 ? 0x4b9442 : 0x62aa50));
    herb.scale.set(1.2, 0.6, 1.0);
    herb.position.set(Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.28);
    turkeyGroup.add(herb);
  }

  // Sculpted caramelized golden-brown roast turkey torso + breast crest
  const roastMat = flatMat(0xc26522);
  const roastDark = flatMat(0xa65018);
  const tBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), roastMat);
  tBody.scale.set(1.38, 0.86, 0.96);
  tBody.position.set(0.04, 0.22, 0);
  turkeyGroup.add(tBody);

  // Two 3D angled drumsticks w/ white bone ends + white paper chef frills!
  for (const dz of [-0.14, 0.14]) {
    const drum = new THREE.Group();
    drum.position.set(-0.24, 0.24, dz);
    drum.rotation.z = 0.52;
    const meat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), roastDark);
    meat.scale.set(1.45, 0.88, 0.88);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.18, 8), flatMat(0xf6f1e4));
    bone.rotation.z = Math.PI * 0.5;
    bone.position.x = -0.18;
    const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.032, 0.07, 8), flatMat(0xffffff));
    frill.rotation.z = Math.PI * 0.5;
    frill.position.x = -0.26;
    drum.add(meat, bone, frill);
    turkeyGroup.add(drum);
  }
  // Tucked roasted wings on front/back flanks
  for (const wz of [-0.24, 0.24]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), roastDark);
    wing.scale.set(1.5, 0.65, 0.55);
    wing.position.set(0.12, 0.16, wz);
    turkeyGroup.add(wing);
  }

  // 5. Far-Right: 3D Turned Wooden Fruit Bowl Overflowing w/ Purple Grape Cluster & Red Apples
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(1.68, ty, 0.08);
  table.add(bowlGroup);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.14, 12), flatMat(0x7c4c2a));
  bowl.position.y = 0.07;
  bowlGroup.add(bowl);
  const grapeMat = flatMat(0x6e3694);
  const grapeOffsets = [
    [-0.08, 0.15, 0.08], [0.0, 0.15, 0.10], [0.08, 0.15, 0.07],
    [-0.05, 0.21, 0.06], [0.04, 0.21, 0.06], [0.0, 0.26, 0.04],
    [-0.14, 0.13, 0.16], [-0.18, 0.08, 0.22],
  ];
  for (const [gx, gy, gz] of grapeOffsets) {
    const gr = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), grapeMat);
    gr.position.set(gx, gy, gz);
    bowlGroup.add(gr);
  }
  for (const [ax, ay, az, col] of [[0.10, 0.18, -0.04, 0xc82b32], [-0.08, 0.18, -0.06, 0xd9a82e]]) {
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), flatMat(col));
    ap.position.set(ax, ay, az);
    bowlGroup.add(ap);
  }

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "plaza";
      plazaGroup.visible = mode === "plaza";
      feastGroup.visible = mode === "feast";
      if (plazaGroup.visible) {
        statueGroup.visible = opts.showStatue !== false;
        const txt = opts.bannerText || "";
        framedBanner.visible = Boolean(txt);
        if (txt) {
          framedBanner.userData.setBanner({ text: txt });
        }
        flags.forEach((f, idx) => {
          f.rotation.z = Math.sin(tRig * 4.2 + idx * 0.5) * 0.12;
        });
      }
    },
  };
}
