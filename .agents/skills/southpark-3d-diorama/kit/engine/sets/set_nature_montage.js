// Set 6 (Studio Upgrade): Rich Multi-Layered Nature Montage
// Variant A: African Savanna (S08_mid.jpg) — sunbeams, birds, snow Kilimanjaro, weaver-bird nests on acacias,
//            vultures on dead tree, termite mound, shaded elephants + calf + riding egret, 6 striped gazelles,
//            rippled watering hole with wading egrets, multi-blade grass fans & faceted rocks!
// Variant B: Low-Poly Ocean + Dolphins (S09_mid.jpg) — gradient maritime sky, seagulls, misty rocky islands + surf,
//            detailed 3-masted sailing ship with pennants, 7 parallax sculpted wave layers with foam curls &
//            golden sun-reflection glints, 3 two-tone shaded leaping dolphins + dramatic jagged water splashes!

import * as THREE from "three";
import { flatMat, emissiveMat } from "./materials.js";
import { createLowPolyCloud } from "./props_common.js";

function makeCanvasCard(w, h, drawFn, worldW, worldH) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.18, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(worldW, worldH);
  geo.translate(0, worldH * 0.5, 0);
  return new THREE.Mesh(geo, mat);
}

function createElephantCard(scale = 1.0, { withEgret = false } = {}) {
  return makeCanvasCard(560, 420, (ctx) => {
    // Soft ground contact shadow beneath elephant
    ctx.fillStyle = "rgba(75, 58, 30, 0.28)";
    ctx.beginPath();
    ctx.ellipse(255, 396, 175, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back legs (darker slate shadow depth)
    ctx.fillStyle = "#5B5F65";
    ctx.fillRect(118, 240, 48, 152);
    ctx.fillRect(280, 240, 48, 152);
    // Tail with dark tuft
    ctx.strokeStyle = "#62666C";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(96, 175); ctx.quadraticCurveTo(68, 215, 76, 256); ctx.stroke();

    // Volumetric two-tone shaded body
    const bGrad = ctx.createLinearGradient(100, 95, 360, 270);
    bGrad.addColorStop(0, "#868A91");
    bGrad.addColorStop(0.7, "#767A81");
    bGrad.addColorStop(1, "#676B72");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(92, 182);
    ctx.quadraticCurveTo(112, 96, 232, 96);
    ctx.quadraticCurveTo(340, 96, 376, 138);
    ctx.lineTo(382, 255);
    ctx.lineTo(100, 255);
    ctx.closePath();
    ctx.fill();

    // Belly shadow strip
    ctx.fillStyle = "#63676E";
    ctx.fillRect(150, 242, 158, 16);

    // Front legs with subtle vertical bevel & pale toenails
    ctx.fillStyle = "#797D84";
    ctx.beginPath(); ctx.moveTo(96, 232); ctx.lineTo(148, 232); ctx.lineTo(144, 394); ctx.lineTo(90, 394); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(298, 232); ctx.lineTo(352, 232); ctx.lineTo(356, 394); ctx.lineTo(300, 394); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#DDD9CE";
    for (const tx of [94, 112, 306, 324, 342]) {
      ctx.beginPath(); ctx.arc(tx, 392, 7, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Head + curving wrinkled trunk
    ctx.fillStyle = "#7F838A";
    ctx.beginPath(); ctx.arc(386, 158, 66, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(418, 158);
    ctx.quadraticCurveTo(476, 232, 474, 326);
    ctx.lineTo(444, 328);
    ctx.quadraticCurveTo(434, 244, 390, 198);
    ctx.closePath();
    ctx.fill();
    // Subtle trunk wrinkle creases
    ctx.strokeStyle = "#63676E";
    ctx.lineWidth = 3;
    for (const [wx, wy] of [[430, 224], [442, 250], [450, 276], [454, 300]]) {
      ctx.beginPath(); ctx.moveTo(wx - 12, wy); ctx.lineTo(wx + 14, wy - 4); ctx.stroke();
    }

    // Large layered ear with soft inner shadow
    ctx.fillStyle = "#6A6E75";
    ctx.beginPath(); ctx.ellipse(336, 162, 46, 62, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#767A82";
    ctx.beginPath(); ctx.ellipse(332, 158, 38, 52, -0.18, 0, Math.PI * 2); ctx.fill();

    // Ivory tusk with underside bevel
    ctx.fillStyle = "#F4EFE0";
    ctx.beginPath();
    ctx.moveTo(404, 192);
    ctx.quadraticCurveTo(458, 212, 488, 240);
    ctx.quadraticCurveTo(446, 236, 398, 208);
    ctx.closePath();
    ctx.fill();

    // Crisp eye dot + brow crease
    ctx.fillStyle = "#1D1F22";
    ctx.beginPath(); ctx.arc(406, 148, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(404, 146, 2, 0, Math.PI * 2); ctx.fill();

    // Tiny white cattle-egret riding on the bull's back (S08_mid.jpg!)
    if (withEgret) {
      ctx.strokeStyle = "#2A2B2E"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(222, 82); ctx.lineTo(222, 98); ctx.moveTo(230, 82); ctx.lineTo(230, 98); ctx.stroke();
      ctx.fillStyle = "#F7F6F0";
      ctx.beginPath(); ctx.ellipse(224, 76, 18, 10, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#F7F6F0"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(236, 70); ctx.quadraticCurveTo(246, 56, 240, 44); ctx.stroke();
      ctx.beginPath(); ctx.arc(240, 43, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E59834";
      ctx.beginPath(); ctx.moveTo(244, 41); ctx.lineTo(260, 44); ctx.lineTo(244, 46); ctx.closePath(); ctx.fill();
    }
  }, 3.45 * scale, 2.55 * scale);
}

function createGiraffeCard(scale = 1.0) {
  return makeCanvasCard(400, 540, (ctx) => {
    ctx.fillStyle = "rgba(75, 58, 30, 0.24)";
    ctx.beginPath(); ctx.ellipse(238, 518, 92, 12, 0, 0, Math.PI * 2); ctx.fill();

    // Far legs (shaded warm ochre)
    ctx.fillStyle = "#BFA266";
    ctx.fillRect(184, 340, 16, 174);
    ctx.fillRect(284, 340, 16, 174);

    // Body + near legs + long angled neck
    ctx.fillStyle = "#DFC486";
    ctx.fillRect(160, 336, 18, 178);
    ctx.fillRect(306, 336, 18, 178);
    ctx.beginPath();
    ctx.moveTo(155, 265); ctx.lineTo(324, 282); ctx.lineTo(318, 355); ctx.lineTo(155, 352);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(155, 275); ctx.lineTo(94, 98); ctx.lineTo(136, 88); ctx.lineTo(208, 272);
    ctx.closePath(); ctx.fill();

    // Short brown mane tufts down back of neck
    ctx.fillStyle = "#7D5029";
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(130 + i * 9.5, 102 + i * 21, 10, 12);
    }

    // Head + snout + ossicones
    ctx.fillStyle = "#DFC486";
    ctx.beginPath(); ctx.ellipse(90, 94, 44, 24, -0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7D5029";
    ctx.fillRect(98, 52, 8, 26); ctx.fillRect(114, 56, 8, 24);
    ctx.beginPath(); ctx.arc(102, 50, 5, 0, Math.PI * 2); ctx.arc(118, 54, 5, 0, Math.PI * 2); ctx.fill();

    // Rich polygonal brown giraffe spots
    ctx.fillStyle = "#9D6534";
    for (const [sx, sy, r] of [
      [118, 134, 10], [138, 162, 12], [150, 194, 13], [166, 224, 14], [182, 256, 14],
      [196, 296, 16], [234, 292, 17], [272, 298, 16], [304, 312, 13], [218, 328, 14], [260, 330, 15],
    ]) {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + sx;
        const px = sx + Math.cos(a) * r;
        const py = sy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#1E1F22";
    ctx.beginPath(); ctx.arc(84, 88, 4.5, 0, Math.PI * 2); ctx.fill();
  }, 2.5 * scale, 3.35 * scale);
}

function createGazelleCard(scale = 1.0) {
  return makeCanvasCard(240, 200, (ctx) => {
    // Slender legs
    ctx.strokeStyle = "#5B4028"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(78, 126); ctx.lineTo(60, 186);
    ctx.moveTo(92, 126); ctx.lineTo(106, 186);
    ctx.moveTo(156, 126); ctx.lineTo(142, 186);
    ctx.moveTo(168, 126); ctx.lineTo(186, 186);
    ctx.stroke();
    // Tan body + white belly + dark flank stripe (Thomson's gazelle in S08_mid.jpg!)
    ctx.fillStyle = "#C68C52";
    ctx.beginPath(); ctx.ellipse(126, 108, 56, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F5F0E4";
    ctx.beginPath(); ctx.ellipse(126, 122, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2E2118";
    ctx.fillRect(84, 114, 82, 7);
    // Neck + head + curved horns
    ctx.fillStyle = "#C68C52";
    ctx.beginPath(); ctx.moveTo(86, 102); ctx.lineTo(56, 56); ctx.lineTo(74, 54); ctx.lineTo(106, 98); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(54, 58, 18, 11, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3B2B20"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(62, 48); ctx.quadraticCurveTo(72, 24, 62, 14); ctx.moveTo(68, 50); ctx.quadraticCurveTo(80, 26, 72, 16); ctx.stroke();
    ctx.fillStyle = "#1B1715";
    ctx.beginPath(); ctx.arc(48, 55, 3, 0, Math.PI * 2); ctx.fill();
  }, 1.35 * scale, 1.12 * scale);
}

function createDolphinCard(scale = 1.0, flip = false) {
  return makeCanvasCard(540, 340, (ctx, w) => {
    ctx.save();
    if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }

    // Two-tone shaded sleek dolphin body with subtle glossy sky dorsal highlight (S09_mid.jpg!)
    const grad = ctx.createLinearGradient(80, 70, 420, 220);
    grad.addColorStop(0, "#5E7F9B");
    grad.addColorStop(0.5, "#46637D");
    grad.addColorStop(1, "#395268");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(48, 178);
    ctx.quadraticCurveTo(212, 58, 435, 180);
    ctx.lineTo(492, 214);
    ctx.lineTo(436, 216);
    ctx.quadraticCurveTo(232, 136, 68, 210);
    ctx.closePath();
    ctx.fill();

    // Subtle light specular ridge along upper back
    ctx.strokeStyle = "rgba(210, 236, 252, 0.55)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(118, 152);
    ctx.quadraticCurveTo(236, 98, 404, 176);
    ctx.stroke();

    // Crisp pale belly stripe
    ctx.fillStyle = "#EEF6FB";
    ctx.beginPath();
    ctx.moveTo(98, 192);
    ctx.quadraticCurveTo(240, 132, 432, 208);
    ctx.quadraticCurveTo(246, 170, 108, 204);
    ctx.closePath();
    ctx.fill();

    // Swept dorsal fin, pectoral fin, and tail flukes
    ctx.fillStyle = "#3E5A72";
    ctx.beginPath(); ctx.moveTo(242, 114); ctx.quadraticCurveTo(260, 62, 272, 58); ctx.quadraticCurveTo(286, 96, 310, 126); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(328, 180); ctx.lineTo(282, 244); ctx.lineTo(358, 204); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(60, 190); ctx.lineTo(14, 156); ctx.lineTo(30, 202); ctx.lineTo(6, 236); ctx.lineTo(70, 212);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#16222E";
    ctx.beginPath(); ctx.arc(410, 184, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(408, 182, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }, 3.1 * scale, 1.95 * scale);
}

export function createNatureMontageSet() {
  const root = new THREE.Group();

  // =========================================================================
  // VARIANT A: AFRICAN SAVANNA (S08_mid.jpg — layered golden atmosphere!)
  // =========================================================================
  const savanna = new THREE.Group();
  root.add(savanna);

  // Layered warm sky gradient backdrop (pale ochre horizon -> misty blue-cream zenith)
  const savSky = makeCanvasCard(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#BCC6BE");
    g.addColorStop(0.45, "#DFDEC0");
    g.addColorStop(0.82, "#F2E9BF");
    g.addColorStop(1, "#E5CF8B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 38, 14);
  savSky.position.set(0, -0.5, -14.5);
  savanna.add(savSky);

  const groundSav = new THREE.Mesh(new THREE.PlaneGeometry(42, 24), flatMat(0xc7a35c));
  groundSav.rotation.x = -Math.PI * 0.5;
  savanna.add(groundSav);

  // Warm concentric golden sun + subtle diagonal sun rays + soaring birds
  const savSun = new THREE.Group();
  savSun.position.set(-4.1, 4.9, -12.2);
  savSun.add(new THREE.Mesh(new THREE.CircleGeometry(1.95, 28), emissiveMat(0xf5ecc0, 1, 0.40)));
  savSun.add(new THREE.Mesh(new THREE.CircleGeometry(1.28, 28), emissiveMat(0xfff4c2, 1, 0.80)));
  savSun.add(new THREE.Mesh(new THREE.CircleGeometry(0.80, 24), emissiveMat(0xfffbe6)));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.22, 4.8, 3), emissiveMat(0xfff7d2, 1, 0.16));
    r.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, -0.05);
    r.rotation.z = a - Math.PI * 0.5;
    savSun.add(r);
  }
  savanna.add(savSun);

  const savCloud1 = createLowPolyCloud(1.15, 0xf2e9d2, 0xe2d5b8);
  savCloud1.position.set(2.4, 4.8, -11.5);
  savanna.add(savCloud1);

  // Distant Mount Kilimanjaro with jagged snowy ice ridge + pale misty horizon trees
  const kili = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 5.2, 3.4, 7), flatMat(0xd5cbb8));
  kili.position.set(1.8, 1.7, -10.8);
  savanna.add(kili);
  const kiliSnow = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 2.5, 0.95, 7), flatMat(0xf6f4ed));
  kiliSnow.position.set(1.8, 2.95, -10.8);
  savanna.add(kiliSnow);

  // Sculpted multi-tiered Acacia trees with dangling weaver-bird nests!
  const makeAcacia = (x, z, sc = 1.0, nests = true) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const bark = flatMat(0x583e27);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * sc, 0.21 * sc, 2.75 * sc, 5), bark);
    trunk.position.y = 1.38 * sc;
    g.add(trunk);
    for (const [bx, ba, len] of [[-0.68, 0.56, 1.85], [0.65, -0.52, 1.75], [0.12, -0.15, 1.35]]) {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * sc, 0.10 * sc, len * sc, 5), bark);
      br.position.set(bx * sc, 2.38 * sc, 0);
      br.rotation.z = ba;
      g.add(br);
    }
    // Layered shaded canopy (dark underside + vivid mid-green + sun-dappled highlight crown!)
    const under = new THREE.Mesh(new THREE.CylinderGeometry(2.55 * sc, 2.25 * sc, 0.22 * sc, 9), flatMat(0x4c682b));
    under.position.y = 2.96 * sc;
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.45 * sc, 2.48 * sc, 0.26 * sc, 9), flatMat(0x6e8f3c));
    mid.position.y = 3.16 * sc;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.65 * sc, 1.98 * sc, 0.24 * sc, 9), flatMat(0x88a84b));
    top.position.y = 3.38 * sc;
    g.add(under, mid, top);

    // Hanging golden weaver-bird nests dangling on thin threads (exact detail from S08_mid.jpg!)
    if (nests) {
      const nestMat = flatMat(0xb59148);
      for (const [nx, drop] of [[-1.55, 0.45], [-1.18, 0.58], [0.25, 0.42], [1.45, 0.52]]) {
        const thread = new THREE.Mesh(new THREE.BoxGeometry(0.02, drop * sc, 0.02), nestMat);
        thread.position.set(nx * sc, 2.90 * sc - drop * sc * 0.5, 0.35 * sc);
        const nest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * sc, 0), nestMat);
        nest.position.set(nx * sc, 2.90 * sc - drop * sc, 0.35 * sc);
        g.add(thread, nest);
      }
    }
    return g;
  };
  savanna.add(makeAcacia(-3.4, -3.5, 1.18, true));
  savanna.add(makeAcacia(5.3, -4.1, 1.05, true));
  savanna.add(makeAcacia(-7.0, -5.8, 0.85, false));

  // Dead grey tree with 2 perched vultures + red-brown termite mound in midground (S08_mid.jpg!)
  const deadTree = new THREE.Group();
  deadTree.position.set(0.65, 0, -3.4);
  const deadMat = flatMat(0x7d6b58);
  const dTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.8, 5), deadMat);
  dTrunk.position.y = 1.4;
  const dBrL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 4), deadMat);
  dBrL.position.set(-0.55, 2.45, 0); dBrL.rotation.z = 0.72;
  const dBrR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 4), deadMat);
  dBrR.position.set(0.65, 2.55, 0); dBrR.rotation.z = -0.68;
  deadTree.add(dTrunk, dBrL, dBrR);
  // Two perched vulture silhouettes
  for (const [vx, vy] of [[-1.02, 2.92], [1.18, 3.12]]) {
    const vBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 4, 6), flatMat(0x2e2a2c));
    vBody.position.set(vx, vy, 0.05);
    const vNeck = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), flatMat(0xe5dcd4));
    vNeck.position.set(vx, vy + 0.22, 0.05);
    deadTree.add(vBody, vNeck);
  }
  savanna.add(deadTree);

  const termite = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 5), flatMat(0x9a5534));
  termite.position.set(1.6, 0.65, -2.5);
  savanna.add(termite);

  // Shimmering blue watering hole with mud bank + horizontal crisp white water ripples
  const mudRim = new THREE.Mesh(new THREE.CircleGeometry(2.8, 28), flatMat(0x8c7347));
  mudRim.rotation.x = -Math.PI * 0.5;
  mudRim.scale.set(1.48, 0.52, 1);
  mudRim.position.set(2.6, 0.02, 0.9);
  savanna.add(mudRim);

  const water = new THREE.Mesh(new THREE.CircleGeometry(2.35, 28), emissiveMat(0x7eb8d8));
  water.rotation.x = -Math.PI * 0.5;
  water.scale.set(1.44, 0.48, 1);
  water.position.set(2.6, 0.04, 0.9);
  savanna.add(water);
  for (const [rx, rz, rw] of [[1.8, 0.72, 1.2], [3.2, 1.05, 1.5], [2.4, 1.22, 0.9]]) {
    const rip = new THREE.Mesh(new THREE.PlaneGeometry(rw, 0.05), emissiveMat(0xe6f4fb, 1, 0.75));
    rip.rotation.x = -Math.PI * 0.5;
    rip.position.set(rx, 0.06, rz);
    savanna.add(rip);
  }

  // Hero Savanna Wildlife: Shaded Bull Elephant (+ riding egret!), Mother, Calf, 2 Giraffes, 5 Gazelles, 2 Wading Egrets!
  const bull = createElephantCard(1.18, { withEgret: true });
  bull.position.set(-0.95, 0, -0.45);
  const mother = createElephantCard(1.06);
  mother.position.set(-5.1, 0, -1.25);
  const calf = createElephantCard(0.68);
  calf.position.set(-4.1, 0, 0.15);
  const gir1 = createGiraffeCard(1.10);
  gir1.position.set(3.4, 0, -2.6);
  const gir2 = createGiraffeCard(0.92);
  gir2.position.set(5.8, 0, -3.6);
  savanna.add(bull, mother, calf, gir1, gir2);

  const gazelles = [];
  for (const [gx, gz, sc] of [[0.5, -1.7, 0.85], [2.0, -1.9, 0.88], [3.8, -1.7, 0.82], [5.2, -1.8, 0.86], [-2.8, -1.9, 0.82]]) {
    const gzCard = createGazelleCard(sc);
    gzCard.position.set(gx, 0, gz);
    savanna.add(gzCard);
    gazelles.push({ card: gzCard, baseX: gx });
  }

  const makeEgret = (flip = false) =>
    makeCanvasCard(160, 200, (ctx, w) => {
      ctx.save();
      if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      ctx.strokeStyle = "#2A2B2E"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(74, 130); ctx.lineTo(74, 195); ctx.moveTo(88, 130); ctx.lineTo(88, 195); ctx.stroke();
      ctx.fillStyle = "#F5F4EE";
      ctx.beginPath(); ctx.ellipse(76, 118, 34, 18, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E4E2DA";
      ctx.beginPath(); ctx.ellipse(72, 124, 24, 10, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#F5F4EE"; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(96, 108); ctx.quadraticCurveTo(118, 78, 108, 52); ctx.stroke();
      ctx.fillStyle = "#F5F4EE"; ctx.beginPath(); ctx.arc(108, 50, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E59834";
      ctx.beginPath(); ctx.moveTo(114, 46); ctx.lineTo(142, 52); ctx.lineTo(114, 55); ctx.closePath(); ctx.fill();
      ctx.restore();
    }, 0.95, 1.15);
  const egret1 = makeEgret(false); egret1.position.set(1.15, 0, 1.15);
  const egret2 = makeEgret(true); egret2.position.set(4.35, 0, 1.15);
  savanna.add(egret1, egret2);

  // Multi-blade foreground grass fans & faceted savanna rocks
  const makeGrassFan = (col) =>
    makeCanvasCard(140, 110, (ctx) => {
      ctx.fillStyle = col;
      for (const [bx, ang, h] of [[42, -0.35, 76], [56, -0.18, 92], [70, 0, 98], [84, 0.18, 88], [98, 0.36, 72]]) {
        ctx.save(); ctx.translate(bx, 106); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(0, -h); ctx.lineTo(7, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }, 0.95, 0.72);
  for (const [gx, gz, col] of [
    [-5.4, 1.6, "#9B8642"], [-3.5, 1.9, "#9C8440"], [-1.6, 1.4, "#A28C48"], [0.2, 1.8, "#7B8C3F"],
    [2.1, 1.6, "#7A8C3E"], [4.6, 1.7, "#9B8542"], [5.8, 1.4, "#7B8C3F"],
  ]) {
    const gf = makeGrassFan(col);
    gf.position.set(gx, 0, gz);
    savanna.add(gf);
  }
  const rockMat = flatMat(0x75644e);
  for (const [rx, rz, rs] of [[-5.9, 1.4, 0.45], [-4.6, 2.2, 0.28], [1.7, 1.8, 0.30]]) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rockMat);
    rk.scale.set(1.3, 0.75, 1);
    rk.position.set(rx, rs * 0.35, rz);
    savanna.add(rk);
  }

  // =========================================================================
  // VARIANT B: LOW-POLY OCEAN WAVES & JUMPING DOLPHINS (S09_mid.jpg!)
  // =========================================================================
  const ocean = new THREE.Group();
  ocean.visible = false;
  root.add(ocean);

  // Smooth maritime gradient sky + hazy horizon band
  const ocSky = makeCanvasCard(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#A9CCE0");
    g.addColorStop(0.55, "#C7E1EF");
    g.addColorStop(1, "#E2F1F8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 38, 14);
  ocSky.position.set(0, -0.5, -13.5);
  ocean.add(ocSky);

  // Giant glowing pale maritime sun + long crisp rays top-right
  const ocSun = new THREE.Group();
  ocSun.position.set(4.2, 4.4, -10.8);
  ocSun.add(new THREE.Mesh(new THREE.CircleGeometry(2.35, 32), emissiveMat(0xcde7f6, 1, 0.55)));
  ocSun.add(new THREE.Mesh(new THREE.CircleGeometry(1.42, 28), emissiveMat(0xe8f5fc, 1, 0.85)));
  ocSun.add(new THREE.Mesh(new THREE.CircleGeometry(0.84, 24), emissiveMat(0xfffff2)));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.18, 4.6, 3), emissiveMat(0xe8f5fc, 1, 0.28));
    r.position.set(Math.cos(a) * 3.1, Math.sin(a) * 3.1, -0.05);
    r.rotation.z = a - Math.PI * 0.5;
    ocSun.add(r);
  }
  ocean.add(ocSun);

  const ocCloud = createLowPolyCloud(1.45, 0xe8eff5, 0xd4dfe8);
  ocCloud.position.set(-4.8, 4.6, -9);
  const ocCloud2 = createLowPolyCloud(0.95, 0xe4edf4, 0xd2dde6);
  ocCloud2.position.set(-1.6, 1.85, -8.5);
  ocean.add(ocCloud, ocCloud2);

  // Jagged misty sea-stack rocky islands + crashing white surf on left horizon (S09_mid.jpg!)
  const rockIsland = new THREE.Group();
  rockIsland.position.set(-4.3, 1.15, -6.2);
  for (const [rx, rw, rh, col] of [[0, 0.95, 1.45, 0x627482], [-0.65, 0.72, 1.05, 0x738594], [0.72, 0.58, 0.88, 0x566875]]) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(rw, rh, 4), flatMat(col));
    peak.position.set(rx, rh * 0.45, 0);
    rockIsland.add(peak);
  }
  for (const sx of [-0.9, -0.3, 0.35, 0.9]) {
    const foam = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.55, 3), emissiveMat(0xf0f7fb));
    foam.position.set(sx, 0.22, 0.25);
    rockIsland.add(foam);
  }
  ocean.add(rockIsland);

  // Detailed 3-masted tall sailing ship with billowing cream sails & red pennants on right horizon!
  const ship = makeCanvasCard(260, 200, (ctx) => {
    // Hull
    ctx.fillStyle = "#7D6856";
    ctx.beginPath(); ctx.moveTo(48, 152); ctx.lineTo(198, 152); ctx.lineTo(222, 134); ctx.lineTo(186, 174); ctx.lineTo(56, 174); ctx.closePath(); ctx.fill();
    // Masts + red pennants + curved billowing sails
    ctx.fillStyle = "#5B4A3C";
    for (const mx of [88, 132, 172]) ctx.fillRect(mx, 44, 5, 110);
    ctx.fillStyle = "#C44848";
    for (const mx of [88, 132]) { ctx.beginPath(); ctx.moveTo(mx, 44); ctx.lineTo(mx + 22, 50); ctx.lineTo(mx, 56); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#F5F0E0";
    for (const [mx, w, y, h] of [[68, 42, 62, 40], [64, 48, 106, 40], [112, 44, 56, 44], [108, 52, 104, 42], [156, 36, 86, 56]]) {
      ctx.beginPath(); ctx.moveTo(mx, y); ctx.quadraticCurveTo(mx + w * 0.7, y + h * 0.5, mx, y + h);
      ctx.lineTo(mx + w, y + h); ctx.quadraticCurveTo(mx + w * 1.25, y + h * 0.5, mx + w, y); ctx.closePath(); ctx.fill();
    }
  }, 2.35, 1.8);
  ship.position.set(2.5, 0.88, -6.2);
  ocean.add(ship);

  // 7 Overlapping sculpted curved wave layers with crisp white foam curls & shimmering golden sun glints!
  const waveRows = [];
  const waveColors = [0x7aa9c2, 0x6798b3, 0x5788a5, 0x4b7c99, 0x40718f, 0x366684, 0x2c5a78];
  for (let r = 0; r < 7; r++) {
    const row = new THREE.Group();
    const z = -5.6 + r * 1.05;
    const y = 1.48 - r * 0.30;
    const step = 1.55 + r * 0.14;
    const xOff = (r % 2) * (step * 0.5);

    const sh = new THREE.Shape();
    sh.moveTo(-18, -5);
    for (let x = -18 + xOff; x <= 18; x += step) {
      sh.lineTo(x, 0.22);
      sh.quadraticCurveTo(x + step * 0.5, -0.26, x + step, 0.22);
    }
    sh.lineTo(18, -5);
    sh.closePath();
    row.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), emissiveMat(waveColors[r])));

    // Crisp curled white foam caps along every crest
    const crestMat = emissiveMat(0xf4f9fc);
    for (let x = -15 + xOff; x <= 15; x += step) {
      const cap = new THREE.Shape();
      cap.moveTo(x - step * 0.28, -0.02);
      cap.lineTo(x, 0.27);
      cap.lineTo(x + step * 0.28, -0.02);
      cap.lineTo(x, 0.08);
      cap.closePath();
      const cm = new THREE.Mesh(new THREE.ShapeGeometry(cap), crestMat);
      cm.position.z = 0.02;
      row.add(cm);
    }

    // Golden sun-reflection diamond glints dancing under the sun on right side (S09_mid.jpg!)
    for (let g = 0; g < 3; g++) {
      const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.42 + g * 0.12, 0.09), emissiveMat(0xfff1b8, 1, 0.85));
      glint.position.set(2.4 + g * 0.85 + (r % 2) * 0.4, -0.08, 0.03);
      row.add(glint);
    }

    row.position.set(0, y, z);
    ocean.add(row);
    waveRows.push({ row, speed: 0.45 + r * 0.15, dir: r % 2 === 0 ? 1 : -1 });
  }

  // 3 Two-tone shaded leaping dolphins (center hero, far-left, and bottom-left emerging from splash!)
  const dolphMain = createDolphinCard(1.36, false);
  dolphMain.position.set(-0.3, 0.72, -0.35);
  const dolphLeft = createDolphinCard(0.95, false);
  dolphLeft.position.set(-5.0, 1.02, -2.5);
  const dolphBurst = createDolphinCard(0.76, false);
  dolphBurst.position.set(-3.9, -0.15, 0.65);
  dolphBurst.rotation.z = 0.72;
  ocean.add(dolphMain, dolphLeft, dolphBurst);

  // Dramatic multi-tone jagged splash crowns + flying water droplets (bottom-left & bottom-right!)
  const makeSplashCrown = (x, y, z, sc) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    for (const [ox, h, ang, col] of [
      [-0.7, 1.05, 0.45, 0xd8ecf7], [-0.3, 1.45, 0.18, 0xf2f9fc],
      [0.15, 1.65, -0.06, 0xe4f2fa], [0.65, 1.15, -0.42, 0xf2f9fc],
    ]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32 * sc, h * sc, 3), emissiveMat(col));
      spike.position.set(ox * sc, h * sc * 0.45, 0);
      spike.rotation.z = ang;
      g.add(spike);
    }
    for (const [dx, dy, dr] of [[-0.95, 1.25, 0.09], [0.85, 1.38, 0.11], [-0.15, 1.75, 0.08], [1.15, 0.95, 0.07]]) {
      const drop = new THREE.Mesh(new THREE.CircleGeometry(dr * sc, 8), emissiveMat(0xf4fafe));
      drop.position.set(dx * sc, dy * sc, 0.05);
      g.add(drop);
    }
    return g;
  };
  ocean.add(makeSplashCrown(-3.8, -0.42, 0.92, 0.95));
  ocean.add(makeSplashCrown(4.5, -0.48, 1.15, 1.25));

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "savanna";
      savanna.visible = mode === "savanna";
      ocean.visible = mode === "ocean";

      if (mode === "savanna") {
        bull.position.x = -0.95 + tRig * 0.24;
        bull.position.y = Math.abs(Math.sin(tRig * 4.2)) * 0.045;
        calf.position.x = -4.1 + tRig * 0.30;
        calf.position.y = Math.abs(Math.sin(tRig * 5.6 + 1)) * 0.05;
        gir1.rotation.z = Math.sin(tRig * 2.2) * 0.025;
        for (let i = 0; i < gazelles.length; i++) {
          const g = gazelles[i];
          g.card.position.x = g.baseX - tRig * 0.55;
          g.card.position.y = Math.abs(Math.sin(tRig * 6.5 + i * 1.1)) * 0.14;
        }
      } else {
        for (const wr of waveRows) {
          wr.row.position.x = Math.sin(tCam * wr.speed) * 0.45 * wr.dir;
        }
        const arc = tCam * 1.3;
        dolphMain.position.set(-0.65 + arc * 0.95, 0.65 + Math.sin(arc * 2.2) * 0.48, -0.35);
        dolphMain.rotation.z = 0.28 - arc * 0.48;
        dolphLeft.position.set(-5.2 + arc * 0.72, 0.98 + Math.sin(arc * 2.4 + 0.8) * 0.36, -2.5);
        dolphLeft.rotation.z = 0.32 - arc * 0.38;
        dolphBurst.position.y = -0.22 + Math.sin(arc * 2.6) * 0.28;
      }
    },
  };
}
