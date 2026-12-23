// Superhero 3D Diorama High-Craft Procedural Prefab Kit
// Story-agnostic architectural, atmospheric, and comic-FX building blocks (zero AI images).

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, woodPlankMat } from "./materials.js";
import { mulberry32 } from "../clock.js";

/** Multi-pane Georgian / Gothic / Lab window with sills, mullions, and optional glow */
export function createMullionedWindow({
  width = 1.4,
  height = 2.0,
  cols = 2,
  rows = 3,
  frameColor = 0xf2eee4,
  glassColor = 0x8bb6d8,
  arched = false,
  emissive = true,
} = {}) {
  const g = new THREE.Group();
  const fMat = flatMat(frameColor);
  const gMat = emissive ? emissiveMat(glassColor) : flatMat(glassColor);

  // Outer frame + protruding stone sill & header lintel
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, height + 0.16, 0.10), fMat);
  g.add(backFrame);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.34, 0.14, 0.24), fMat);
  sill.position.set(0, -height * 0.5 - 0.06, 0.06);
  g.add(sill);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.16, 0.18), fMat);
  lintel.position.set(0, height * 0.5 + 0.08, 0.04);
  g.add(lintel);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), gMat);
  pane.position.z = 0.06;
  pane.userData.noShadow = true;
  g.add(pane);
  g.userData.glassMat = gMat;

  // Crisp muntin grid bars
  const barT = 0.055;
  for (let c = 1; c < cols; c++) {
    const x = -width * 0.5 + (width * c) / cols;
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(barT, height, 0.06), fMat);
    vBar.position.set(x, 0, 0.08);
    g.add(vBar);
  }
  for (let r = 1; r < rows; r++) {
    const y = -height * 0.5 + (height * r) / rows;
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(width, barT, 0.06), fMat);
    hBar.position.set(0, y, 0.08);
    g.add(hBar);
  }

  if (arched) {
    const archGlass = new THREE.Mesh(new THREE.CircleGeometry(width * 0.5, 16, 0, Math.PI), gMat);
    archGlass.position.set(0, height * 0.5, 0.06);
    archGlass.userData.noShadow = true;
    g.add(archGlass);
    const archRim = new THREE.Mesh(new THREE.RingGeometry(width * 0.48, width * 0.58, 16, 1, 0, Math.PI), fMat);
    archRim.position.set(0, height * 0.5, 0.08);
    g.add(archRim);
  }
  return g;
}

/** Multi-cluster layered leafy tree (replaces flat single-blob spheres/cones) */
export function createLayeredTree({
  scale = 1.0,
  trunkHeight = 2.0,
  leafColors = [0x2f6338, 0x3f7d46, 0x579a56, 0x6db062],
  seed = 11,
} = {}) {
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, trunkHeight * scale, 8),
    flatMat(0x523724)
  );
  trunk.position.y = trunkHeight * 0.5 * scale;
  g.add(trunk);

  // Overlapping multi-tone shaded canopy clusters
  const clusters = [
    [0, 2.35, 0, 1.05, 0],
    [-0.72, 2.10, 0.25, 0.78, 1],
    [0.74, 2.15, 0.18, 0.80, 1],
    [0.05, 2.85, 0.22, 0.82, 2],
    [-0.42, 2.65, -0.20, 0.68, 2],
    [0.48, 2.72, 0.35, 0.62, 3],
  ];
  for (const [cx, cy, cz, r, ci] of clusters) {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r * scale * (0.94 + rng() * 0.12), 1),
      flatMat(leafColors[ci % leafColors.length])
    );
    m.position.set(cx * scale, (trunkHeight - 2.0 + cy) * scale, cz * scale);
    g.add(m);
  }
  return g;
}

/** Crisp Canvas2D painted vista plane for outside windows (sky, sunlit foliage, brick quad, skyline) */
export function createPaintedVistaPlane({ width = 8, height = 4.5, mode = "campus_sunny" } = {}) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext("2d");

  if (mode === "campus_sunny") {
    const sky = ctx.createLinearGradient(0, 0, 0, 576);
    sky.addColorStop(0, "#86BEE8");
    sky.addColorStop(0.55, "#CDE6F6");
    sky.addColorStop(1, "#EDF6F8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 576);

    // Soft distant fluffy clouds
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (const [x, y, rx, ry] of [[180, 110, 95, 36], [560, 82, 125, 42], [860, 130, 88, 32]]) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - rx * 0.45, y + 12, rx * 0.55, ry * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + rx * 0.45, y + 10, rx * 0.52, ry * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Distant misty brick campus silhouette
    ctx.fillStyle = "#B87E70";
    ctx.fillRect(60, 290, 280, 180);
    ctx.fillRect(720, 275, 250, 195);
    // Sunlit rolling courtyard lawn + lush rounded multi-tone treetops (zero pointy cones!)
    ctx.fillStyle = "#7EB265";
    ctx.fillRect(0, 440, 1024, 136);
    for (const [x, y, r, col] of [
      [110, 395, 115, "#4E8B4F"], [265, 420, 95, "#65A55B"],
      [485, 415, 120, "#559454"], [675, 430, 105, "#6EAE62"],
      [880, 390, 125, "#4A854B"], [540, 385, 85, "#78BA68"],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (mode === "campus_quad_brick") {
    // Rich sunlit view of Empire State University red-brick hall + clocktower (Dean's Office S104!)
    const sky = ctx.createLinearGradient(0, 0, 0, 576);
    sky.addColorStop(0, "#6EA8DC");
    sky.addColorStop(0.65, "#B7D9F2");
    sky.addColorStop(1, "#DCECF6");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 576);

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.ellipse(220, 95, 110, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(790, 115, 95, 32, 0, 0, Math.PI * 2); ctx.fill();

    // Distant lawn
    ctx.fillStyle = "#62944B";
    ctx.fillRect(0, 415, 1024, 161);
    // Red-brick Georgian hall with white pediment + clock tower
    ctx.fillStyle = "#984435";
    ctx.fillRect(210, 210, 600, 230);
    // Clocktower
    ctx.fillStyle = "#8C3C2E";
    ctx.fillRect(660, 86, 110, 140);
    ctx.fillStyle = "#2E6A60";
    ctx.beginPath(); ctx.moveTo(648, 88); ctx.lineTo(715, 22); ctx.lineTo(782, 88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#FAF5E8";
    ctx.beginPath(); ctx.arc(715, 146, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3A2C24"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(715, 146); ctx.lineTo(715, 126); ctx.moveTo(715, 146); ctx.lineTo(732, 146); ctx.stroke();
    // White pediment + columns + mullioned windows
    ctx.fillStyle = "#F2ECE0";
    ctx.beginPath(); ctx.moveTo(410, 210); ctx.lineTo(510, 142); ctx.lineTo(610, 210); ctx.closePath(); ctx.fill();
    for (const cx of [432, 472, 548, 588]) ctx.fillRect(cx, 212, 16, 222);
    for (const wx of [255, 330, 645, 720]) {
      for (const wy of [250, 340]) {
        ctx.fillStyle = "#F2ECE0"; ctx.fillRect(wx - 4, wy - 4, 52, 68);
        ctx.fillStyle = "#5D87AD"; ctx.fillRect(wx, wy, 44, 60);
        ctx.fillStyle = "#F2ECE0"; ctx.fillRect(wx + 20, wy, 4, 60); ctx.fillRect(wx, wy + 28, 44, 4);
      }
    }
    // Flanking lush quad trees
    for (const [tx, ty, tr, col] of [[120, 345, 92, "#3F7A44"], [905, 355, 98, "#3F7A44"], [190, 385, 68, "#589856"], [845, 392, 72, "#589856"]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  mesh.userData.noShadow = true;
  return mesh;
}

/** Soft translucent radial-gradient smoke plumes + sparks (bans solid dark rock smoke!) */
export function createBillowingSmoke({
  count = 14,
  colorInner = "rgba(88, 94, 106, 0.86)",
  colorMid = "rgba(58, 64, 74, 0.56)",
  radius = 2.2,
  seed = 77,
} = {}) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, colorInner);
  g.addColorStop(0.55, colorMid);
  g.addColorStop(1, "rgba(40, 44, 52, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  const rng = mulberry32(seed);
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rng() * 0.4;
    const sz = 1.15 + rng() * 1.15;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72 + rng() * 0.2,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat);
    m.userData.noShadow = true;
    const r = radius * (0.45 + rng() * 0.75);
    m.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.72, (rng() - 0.5) * 0.8);
    group.add(m);
    puffs.push({ m, a, r, speed: 0.25 + rng() * 0.35, baseScale: sz });
  }
  group.userData.updateSmoke = (tCam) => {
    for (const p of puffs) {
      p.m.position.x = Math.cos(p.a + tCam * 0.18) * (p.r + tCam * 0.22);
      p.m.position.y = Math.sin(p.a + tCam * 0.18) * (p.r * 0.75) + tCam * p.speed;
      const sc = 1 + tCam * 0.12;
      p.m.scale.setScalar(sc);
    }
  };
  return group;
}

/** Diagonal volumetric god-ray / sunbeam shaft */
export function createSunbeamShaft({ width = 1.6, height = 5.4, color = 0xfff5d4, opacity = 0.085, tilt = 0.22 } = {}) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.65, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      color,
      map: tex,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  m.rotation.z = tilt;
  m.userData.noShadow = true;
  return m;
}

/** Detailed mahogany / oak bookcase stocked with varied colored book spines */
export function createBookshelf({ width = 2.0, height = 2.8, depth = 0.58, rows = 4, woodColor = 0x523420, seed = 41 } = {}) {
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const wMat = flatMat(woodColor);
  const dMat = flatMat(0x3a2314);
  // Frame: back, sides, top/bottom + cornice
  g.add(new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.08), dMat).translateY(height * 0.5).translateZ(-depth * 0.5 + 0.04));
  for (const sx of [-width * 0.5 + 0.06, width * 0.5 - 0.06]) {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, height, depth), wMat).translateX(sx).translateY(height * 0.5));
  }
  g.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.14, depth + 0.08), wMat).translateY(height + 0.04));
  const palette = [0x9e2a2b, 0x38618c, 0x2f7548, 0xd4a438, 0x6f4378, 0xb85d38, 0x3b4d5e];
  for (let r = 0; r < rows; r++) {
    const sy = 0.28 + (r * (height - 0.42)) / rows;
    g.add(new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.08, depth - 0.06), wMat).translateY(sy));
    let bx = -width * 0.5 + 0.22;
    while (bx < width * 0.5 - 0.24) {
      const bw = 0.09 + rng() * 0.09;
      const bh = 0.34 + rng() * 0.16;
      const col = palette[Math.floor(rng() * palette.length)];
      const bk = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, depth * 0.68), flatMat(col));
      bk.position.set(bx + bw * 0.5, sy + 0.04 + bh * 0.5, 0.04);
      g.add(bk);
      bx += bw + 0.025;
    }
  }
  return g;
}

/** High-detail illustrated Canvas2D diorama tableau plane (portals, visions, posters, screens) */
export function createCanvasTableau({ width = 3.5, height = 3.5, texW = 1024, texH = 1024, drawFn, transparent = true, depthWrite = !transparent } = {}) {
  const c = document.createElement("canvas");
  c.width = texW;
  c.height = texH;
  const ctx = c.getContext("2d");
  drawFn(ctx, texW, texH, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent, depthWrite, side: THREE.DoubleSide })
  );
  mesh.userData.noShadow = true;
  mesh.userData.redraw = (tRig) => {
    ctx.clearRect(0, 0, texW, texH);
    drawFn(ctx, texW, texH, tRig);
    tex.needsUpdate = true;
  };
  return mesh;
}

/** Radiant pastel sunburst rays behind ethereal dream/fantasy visions (S85, S111) */
export function createRadialSunburst({ width = 22, height = 14, rays = 14, colorA = "rgba(255, 245, 210, 0.52)", colorB = "rgba(220, 200, 248, 0.0)" } = {}) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");
  const cx = 512, cy = 360;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + (Math.PI / rays) * 0.95;
    const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 620);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 640, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.userData.noShadow = true;
  return mesh;
}

/**
 * Sculpted Victorian / Harbor cast-iron streetlamp w/ hexagonal glowing glass cage & soft warm
 * downward volumetric light cone (replaces flat yellow cubes on brown sticks!).
 */
export function createStreetLamp({
  height = 3.2,
  postColor = 0x2f343d,
  glassColor = 0xffe494,
  coneColor = 0xffd27a,
  coneOpacity = 0.14,
  coneRadius = 1.35,
} = {}) {
  const g = new THREE.Group();
  const iron = metalMat(postColor, { metalness: 0.65, roughness: 0.42 });

  // Stepped molded base plinth + tapered post + decorative crossbar
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.42, 8), iron);
  plinth.position.y = 0.21;
  g.add(plinth);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, height - 0.55, 8), iron);
  pole.position.y = 0.42 + (height - 0.55) * 0.5;
  g.add(pole);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.055), iron);
  bar.position.y = height - 0.44;
  g.add(bar);

  // Hexagonal glass lantern cage + iron corner struts + peaked finial cap
  const lY = height - 0.05;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.10, 6), iron);
  collar.position.y = lY - 0.24;
  g.add(collar);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.42, 6), emissiveMat(glassColor));
  glass.position.y = lY;
  glass.userData.noShadow = true;
  g.add(glass);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.44, 0.025), iron);
    strut.position.set(Math.cos(a) * 0.185, lY, Math.sin(a) * 0.185);
    g.add(strut);
  }
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.26, 6), iron);
  cap.position.y = lY + 0.34;
  g.add(cap);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), iron);
  finial.position.y = lY + 0.48;
  g.add(finial);

  // Soft downward volumetric light cone with smooth vertical fade gradient (never a hard solid triangle!)
  if (coneOpacity > 0) {
    const gc = document.createElement("canvas");
    gc.width = 64;
    gc.height = 256;
    const gctx = gc.getContext("2d");
    const grad = gctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "rgba(255, 232, 165, 0.92)");
    grad.addColorStop(0.45, "rgba(255, 215, 130, 0.42)");
    grad.addColorStop(1.0, "rgba(255, 200, 110, 0.0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 64, 256);
    const coneTex = new THREE.CanvasTexture(gc);
    coneTex.colorSpace = THREE.SRGBColorSpace;

    const coneH = height - 0.28;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(coneRadius, coneH, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: coneColor,
        map: coneTex,
        transparent: true,
        opacity: coneOpacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    cone.position.y = coneH * 0.5 + 0.04;
    cone.userData.noShadow = true;
    g.add(cone);
  }
  return g;
}

/**
 * Framed street-arch banner mounted on wooden support posts with scalloped gold fringe & lanterns
 * (replaces floating untethered rectangle banners!).
 */
export function createFramedBanner({
  text = "DOOMSTADT",
  width = 5.4,
  height = 1.15,
  postHeight = 4.2,
  bgColor = "#1E6B38",
  trimColor = "#E8BE42",
  textColor = "#FCE694",
  fringeColor = "#E8BE42",
  withLanterns = true,
} = {}) {
  const g = new THREE.Group();
  const wood = flatMat(0x5a3c24);
  const gold = metalMat(0xe6be42, { metalness: 0.62, roughness: 0.34 });

  // Left & Right sturdy vertical timber support posts + top crossbeam
  for (const side of [-1, 1]) {
    const px = side * (width * 0.5 + 0.14);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, postHeight, 8), wood);
    post.position.set(px, postHeight * 0.5, 0);
    g.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.38), flatMat(0x7c828c));
    foot.position.set(px, 0.14, 0);
    g.add(foot);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), gold);
    cap.position.set(px, postHeight + 0.06, 0);
    g.add(cap);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.16, 0.18), wood);
  beam.position.set(0, postHeight - 0.16, 0);
  g.add(beam);

  // Banner canvas w/ crisp scalloped triangular bottom fringe!
  const drawBanner = (ctx, cw, ch, txt, bg, tr, tc, fc) => {
    const bodyH = ch * 0.80;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, bodyH);
    ctx.strokeStyle = tr;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, cw - 20, bodyH - 20);
    ctx.fillStyle = tc;
    ctx.font = '800 84px "Cinzel", "Poppins", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, cw * 0.5, bodyH * 0.52);

    // Scalloped golden triangular fringe along bottom edge
    ctx.fillStyle = fc;
    const count = 18;
    const step = cw / count;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, bodyH);
      ctx.lineTo((i + 0.5) * step, ch - 4);
      ctx.lineTo((i + 1) * step, bodyH);
      ctx.closePath();
      ctx.fill();
    }
  };

  let curText = text;
  let curBg = bgColor;
  let curTrim = trimColor;
  let curTextCol = textColor;
  let curFringe = fringeColor;
  const cloth = createCanvasTableau({
    width,
    height: height * 1.24,
    texW: 1200,
    texH: 270,
    drawFn: (c, cw, ch) => drawBanner(c, cw, ch, curText, curBg, curTrim, curTextCol, curFringe),
    transparent: true,
  });
  cloth.position.set(0, postHeight - 0.24 - height * 0.62, 0.08);
  g.add(cloth);

  if (withLanterns) {
    for (const side of [-1, 1]) {
      const lx = side * (width * 0.5 + 0.14);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 10), emissiveMat(0xff9c38));
      l.position.set(lx, postHeight - 1.35, 0.24);
      l.userData.noShadow = true;
      g.add(l);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 10), gold);
      top.position.set(lx, postHeight - 1.14, 0.24);
      g.add(top);
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 10), gold);
      bot.position.set(lx, postHeight - 1.56, 0.24);
      g.add(bot);
    }
  }

  g.userData.setBanner = (opts = {}) => {
    const nextText = opts.text ?? curText;
    const isOld = nextText.includes("HASSEN");
    const nextBg = opts.bgColor ?? (isOld ? "#6B5238" : "#1E6B38");
    const nextTrim = opts.trimColor ?? (isOld ? "#3E2D1C" : "#E8BE42");
    const nextTc = opts.textColor ?? (isOld ? "#EFE6D4" : "#FCE694");
    const nextFr = opts.fringeColor ?? (isOld ? "#8A6D48" : "#E8BE42");
    if (nextText !== curText || nextBg !== curBg) {
      curText = nextText;
      curBg = nextBg;
      curTrim = nextTrim;
      curTextCol = nextTc;
      curFringe = nextFr;
      cloth.userData.redraw(0);
    }
  };
  return g;
}

/**
 * Curved multi-deck 3-masted Tall Sailing Ship w/ stern captain's cabin, glowing paned windows,
 * bowsprit, triangular jib + tiered billowing square sails & rigging (replaces flat brown box!).
 */
export function createSailingShip({ scale = 1.0 } = {}) {
  const ship = new THREE.Group();
  const hullWood = woodPlankMat("#563622", "#3B2415", 5, 2);
  const darkWood = flatMat(0x3a2315);
  const trimGold = metalMat(0xdcb448, { metalness: 0.55, roughness: 0.36 });
  const ropeMat = flatMat(0x524538);

  const makeSail = (w, h, col = 0xeee5d0) => {
    const geo = new THREE.PlaneGeometry(w, h, 8, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (w * 0.5);
      const ny = pos.getY(i) / (h * 0.5);
      pos.setZ(i, Math.cos(ny * Math.PI * 0.46) * (0.42 - Math.abs(nx) * 0.16));
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, flatMat(col, { side: THREE.DoubleSide }));
  };

  // Sweeping contoured wooden hull profile (tapered keel, curved prow, raised stern quarterdeck)
  const hShape = new THREE.Shape();
  hShape.moveTo(-5.6, 2.35);
  hShape.lineTo(-4.8, 0.25);
  hShape.lineTo(4.2, 0.25);
  hShape.quadraticCurveTo(5.6, 0.85, 6.2, 2.25);
  hShape.lineTo(3.2, 1.85);
  hShape.lineTo(-2.6, 1.85);
  hShape.lineTo(-3.2, 2.55);
  hShape.closePath();
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hShape, { depth: 2.2, bevelEnabled: false }), hullWood);
  hull.position.set(0, 0, -1.1);
  ship.add(hull);

  // Gold gunwale strakes + raised captain's stern cabin w/ glowing mullioned windows!
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.12, 2.30), trimGold);
  stripe.position.set(-0.2, 1.62, 0);
  ship.add(stripe);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.25, 2.05), darkWood);
  cabin.position.set(-4.1, 2.45, 0);
  ship.add(cabin);
  for (const wx of [-4.75, -4.1, -3.45]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.08), emissiveMat(0xffe184));
    win.position.set(wx, 2.48, 1.05);
    win.userData.noShadow = true;
    ship.add(win);
  }
  for (const px of [-2.0, -0.8, 0.4, 1.6, 2.8]) {
    const ph = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), emissiveMat(0xffdf7a));
    ph.position.set(px, 1.18, 1.12);
    ph.userData.noShadow = true;
    ship.add(ph);
  }

  // Forward angled bowsprit spar + golden figurehead + triangular jib sails
  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 3.8, 7), darkWood);
  bowsprit.rotation.z = -1.16;
  bowsprit.position.set(6.8, 2.55, 0);
  ship.add(bowsprit);

  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(3.4, -2.9);
  jibShape.lineTo(-0.3, -2.5);
  jibShape.closePath();
  const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), flatMat(0xe8dfc8, { side: THREE.DoubleSide }));
  jib.position.set(3.4, 6.2, 0.12);
  ship.add(jib);

  // 3 Tall Masts with lower + upper tiered square sails & diagonal rope shrouds
  const masts = [
    { x: -3.2, h: 5.8, w1: 2.5, h1: 2.0, w2: 1.9, h2: 1.45 },
    { x: -0.2, h: 7.2, w1: 3.1, h1: 2.3, w2: 2.4, h2: 1.65 },
    { x: 2.9, h: 6.4, w1: 2.7, h1: 2.1, w2: 2.0, h2: 1.50 },
  ];
  for (const m of masts) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, m.h, 7), darkWood);
    pole.position.set(m.x, 1.85 + m.h * 0.5, 0);
    ship.add(pole);

    // Lower & upper yardarms + tiered sails
    const y1 = 1.85 + m.h * 0.42;
    const y2 = 1.85 + m.h * 0.78;
    const yard1 = new THREE.Mesh(new THREE.BoxGeometry(m.w1 + 0.45, 0.09, 0.09), darkWood);
    yard1.position.set(m.x, y1 + m.h1 * 0.45, 0.08);
    ship.add(yard1);
    const sail1 = makeSail(m.w1, m.h1, 0xeee5d0);
    sail1.position.set(m.x, y1, 0.18);
    ship.add(sail1);

    const yard2 = new THREE.Mesh(new THREE.BoxGeometry(m.w2 + 0.4, 0.08, 0.08), darkWood);
    yard2.position.set(m.x, y2 + m.h2 * 0.45, 0.08);
    ship.add(yard2);
    const sail2 = makeSail(m.w2, m.h2, 0xe5dcc6);
    sail2.position.set(m.x, y2, 0.18);
    ship.add(sail2);

    // Diagonal rigging lines
    for (const side of [-1, 1]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, m.h * 0.78, 4), ropeMat);
      rope.position.set(m.x + side * 0.78, 1.85 + m.h * 0.36, -0.05);
      rope.rotation.z = side * 0.26;
      ship.add(rope);
    }
  }

  // Red triangular pennant streaming from main masthead
  const pen = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 3), flatMat(0xb82e36));
  pen.rotation.z = -Math.PI * 0.5;
  pen.position.set(0.28, 9.0, 0);
  ship.add(pen);

  ship.scale.setScalar(scale);
  return ship;
}

/**
 * Foreground Pier Dressing Cluster: slatted cargo crates, coiled hemp ropes, cast-iron mooring
 * bollards, banded barrels, reflective moonlight puddles & 2 perched cutout seagulls!
 */
export function createHarborCargoCluster() {
  const g = new THREE.Group();
  const crateWood = woodPlankMat("#7C5634", "#583B22", 2, 2);
  const iron = metalMat(0x3a404c, { metalness: 0.55, roughness: 0.48 });
  const ropeCol = flatMat(0xb6965c);

  const makeCrate = (w, h, d) => {
    const cg = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateWood);
    box.position.y = h * 0.5;
    cg.add(box);
    const trim = flatMat(0x52361f);
    for (const sy of [0.08, h - 0.08]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.10, d + 0.04), trim);
      b.position.y = sy;
      cg.add(b);
    }
    return cg;
  };

  // Left pier stack of crates + coiled rope + bollard
  const c1 = makeCrate(1.05, 0.96, 0.95);
  c1.position.set(-4.4, 0, 0.55);
  c1.rotation.y = 0.12;
  g.add(c1);
  const c2 = makeCrate(0.86, 0.78, 0.84);
  c2.position.set(-4.45, 0.96, 0.52);
  c2.rotation.y = -0.08;
  g.add(c2);

  // Right pier cargo crates + burlap grain sack + coiled mooring rope + bollard
  const c3 = makeCrate(1.18, 0.98, 1.02);
  c3.position.set(3.85, 0, -0.35);
  c3.rotation.y = -0.10;
  g.add(c3);

  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), flatMat(0xc4ab76));
  sack.scale.set(0.95, 1.15, 0.85);
  sack.position.set(2.82, 0.42, -0.58);
  g.add(sack);

  for (const bx of [-2.95, 1.75]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.44, 10), iron);
    bol.position.set(bx, 0.22, -1.65);
    g.add(bol);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.08, 10), iron);
    cap.position.set(bx, 0.46, -1.65);
    g.add(cap);
  }
  for (let r = 0; r < 3; r++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 7, 14), ropeCol);
    coil.rotation.x = Math.PI * 0.5;
    coil.position.set(1.22, 0.06 + r * 0.09, -1.35);
    g.add(coil);
  }

  // Two cute lineless perched harbor seagulls (one on bollard, one on right crate — exact S118 ORIG charm!)
  const drawGull = (ctx, cw, ch, flip = false) => {
    ctx.save();
    if (flip) { ctx.translate(cw, 0); ctx.scale(-1, 1); }
    ctx.strokeStyle = "#D68A2E";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(116, 175); ctx.lineTo(114, 224); ctx.moveTo(138, 175); ctx.lineTo(142, 224); ctx.stroke();
    ctx.fillStyle = "#F5F5F0";
    ctx.beginPath(); ctx.ellipse(128, 145, 58, 36, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#A2ABB8";
    ctx.beginPath(); ctx.ellipse(138, 142, 46, 22, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F5F5F0";
    ctx.beginPath(); ctx.arc(82, 106, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#E89B34";
    ctx.beginPath(); ctx.moveTo(62, 104); ctx.lineTo(32, 114); ctx.lineTo(62, 118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1E2228";
    ctx.beginPath(); ctx.arc(76, 102, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  const g1 = createCanvasTableau({ width: 0.58, height: 0.58, texW: 256, texH: 256, drawFn: (c, cw, ch) => drawGull(c, cw, ch, false) });
  g1.position.set(1.75, 0.74, -1.62);
  g.add(g1);
  const g2 = createCanvasTableau({ width: 0.62, height: 0.62, texW: 256, texH: 256, drawFn: (c, cw, ch) => drawGull(c, cw, ch, true) });
  g2.position.set(3.85, 1.24, -0.25);
  g.add(g2);

  // Subtle moonlight stone puddles reflecting sky across pier
  for (const [px, pz, rx, rz] of [[-1.65, -1.05, 0.65, 0.22], [0.45, -1.25, 0.55, 0.18]]) {
    const pud = new THREE.Mesh(
      new THREE.CircleGeometry(1, 14),
      new THREE.MeshBasicMaterial({ color: 0x8ea8cf, transparent: true, opacity: 0.32, depthWrite: false })
    );
    pud.rotation.x = -Math.PI * 0.5;
    pud.scale.set(rx, rz, 1);
    pud.position.set(px, 0.015, pz);
    pud.userData.noShadow = true;
    g.add(pud);
  }
  return g;
}

/** Distant red-and-white striped harbor lighthouse with sweeping volumetric searchlight beam */
export function createDistantLighthouse({ height = 4.6 } = {}) {
  const g = new THREE.Group();
  const segs = 5;
  const segH = height / segs;
  for (let i = 0; i < segs; i++) {
    const r0 = 0.44 - (i / segs) * 0.16;
    const r1 = 0.44 - ((i + 1) / segs) * 0.16;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r1, r0, segH, 10),
      flatMat(i % 2 === 0 ? 0xdde2ea : 0xb52b34)
    );
    seg.position.y = i * segH + segH * 0.5;
    seg.userData.noShadow = true;
    g.add(seg);
  }
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.48, 10), emissiveMat(0xfff0a4));
  lantern.position.y = height + 0.24;
  lantern.userData.noShadow = true;
  g.add(lantern);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 10), flatMat(0xb52b34));
  roof.position.y = height + 0.68;
  roof.userData.noShadow = true;
  g.add(roof);

  // Sweeping searchlight beam
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 7.2, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff0b2,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  beam.rotation.z = Math.PI * 0.5;
  beam.position.set(-3.6, height + 0.24, 0);
  beam.userData.noShadow = true;
  g.add(beam);
  return g;
}

/** Sculpted Armorer's Display Mannequin w/ rounded steel pauldrons, cuirass, emerald tunic & oak trunk */
export function createArmorMannequin({ armorColor = 0xa8b2be, tunicColor = 0x3b9448 } = {}) {
  const g = new THREE.Group();
  const steel = metalMat(armorColor, { metalness: 0.72, roughness: 0.34 });
  const wood = flatMat(0x5c3e26);

  // Stand pedestal & pole
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.12, 10), wood);
  base.position.y = 0.06;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.85, 8), wood);
  pole.position.y = 0.94;
  g.add(pole);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10), steel);
  neck.position.y = 1.86;
  g.add(neck);

  // Contoured steel breastplate & rounded shoulder pauldrons
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.30, 0.76, 10), steel);
  chest.scale.set(1.12, 1.0, 0.62);
  chest.position.y = 1.44;
  g.add(chest);
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), steel);
    pauldron.scale.set(1.0, 1.15, 0.85);
    pauldron.position.set(side * 0.46, 1.66, 0);
    g.add(pauldron);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.09, 0.46, 8), steel);
    arm.position.set(side * 0.48, 1.32, 0);
    g.add(arm);
  }
  // Emerald belt + scalloped tunic plates
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.44), flatMat(0x7c4b28));
  belt.position.y = 1.04;
  g.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.47), metalMat(0xe6be44));
  buckle.position.y = 1.04;
  g.add(buckle);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.36, 10), flatMat(tunicColor));
  skirt.scale.set(1.05, 1.0, 0.64);
  skirt.position.y = 0.82;
  g.add(skirt);
  return g;
}

/**
 * Option A Multiplane 2.5D Illustrated Wall Plate w/ Baked Corner Ambient Occlusion,
 * Soft Light Pools & Storytelling Micro-Clutter (replaces flat single-color wall planes!).
 * Styles: "stone_ashlar" | "plaster_timber" | "industrial_steel" | "brick_warm" | "marble_hall"
 * Details array options: "wainscot", "ivy", "pipes", "rivets", "cables", "cracks", "arches"
 */
export function createMultiplaneWall({
  width = 18,
  height = 8,
  style = "stone_ashlar",
  baseColor = null,
  trimColor = null,
  aoStrength = 0.28,
  lightPool = null,
  details = [],
  seed = 101,
} = {}) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");
  const rng = mulberry32(seed);
  const cw = c.width;
  const ch = c.height;

  // 1. Muted desaturated architectural base fill + surface craft seams
  const defaults = {
    stone_ashlar:     { base: "#847B71", seam: "#6A6258", trim: "#594A3D" },
    plaster_timber:   { base: "#E6DAC4", seam: "#CFC2AA", trim: "#5C402B" },
    industrial_steel: { base: "#3E4856", seam: "#2E3642", trim: "#252C36" },
    brick_warm:       { base: "#9C6450", seam: "#7B4C3B", trim: "#5A382C" },
    marble_hall:      { base: "#D8D4CA", seam: "#B8B3A7", trim: "#9A9386" },
  };
  const pal = defaults[style] || defaults.stone_ashlar;
  const base = baseColor || pal.base;
  const trim = trimColor || pal.trim;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, cw, ch);

  if (style === "stone_ashlar" || style === "brick_warm") {
    const rows = style === "brick_warm" ? 14 : 9;
    const cols = style === "brick_warm" ? 16 : 10;
    const bh = ch / rows;
    const bw = cw / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const shade = (rng() - 0.5) * 0.14;
        ctx.fillStyle = shade > 0 ? `rgba(255,248,236,${shade})` : `rgba(24,20,18,${-shade})`;
        ctx.fillRect(col * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
      }
      ctx.strokeStyle = pal.seam;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, r * bh);
      ctx.lineTo(cw, r * bh);
      ctx.stroke();
    }
  } else if (style === "industrial_steel") {
    const panelW = cw / 8;
    for (let i = 0; i < 8; i++) {
      const px = i * panelW;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)";
      ctx.fillRect(px, 0, panelW, ch);
      ctx.strokeStyle = pal.seam;
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 2, 2, panelW - 4, ch - 4);
    }
  } else if (style === "plaster_timber") {
    // Subtle plaster mottling + warm timber vertical posts
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = rng() > 0.5 ? "rgba(255,250,240,0.07)" : "rgba(120,96,68,0.05)";
      ctx.beginPath();
      ctx.arc(rng() * cw, rng() * ch, 30 + rng() * 75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = trim;
    for (const bx of [0, cw * 0.25, cw * 0.5, cw * 0.75, cw - 18]) {
      ctx.fillRect(bx, 0, 18, ch);
    }
    ctx.fillRect(0, ch * 0.42, cw, 16);
  } else if (style === "marble_hall") {
    ctx.strokeStyle = "rgba(120, 114, 104, 0.24)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      const sx = rng() * cw;
      ctx.moveTo(sx, 0);
      ctx.bezierCurveTo(sx + (rng() - 0.5) * 160, ch * 0.35, sx + (rng() - 0.5) * 160, ch * 0.7, sx + (rng() - 0.5) * 90, ch);
      ctx.stroke();
    }
  }

  // 2. Optional storytelling micro-clutter details baked cleanly into wall plate
  const det = new Set(details);
  if (det.has("wainscot")) {
    const wy = ch * 0.74;
    ctx.fillStyle = trim;
    ctx.fillRect(0, wy, cw, ch - wy);
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillRect(0, wy - 8, cw, 10);
    ctx.strokeStyle = "rgba(255,240,210,0.12)";
    ctx.lineWidth = 3;
    for (let x = 24; x < cw; x += 64) {
      ctx.strokeRect(x, wy + 18, 44, ch - wy - 32);
    }
  }
  if (det.has("rivets")) {
    ctx.fillStyle = "rgba(195, 208, 224, 0.38)";
    for (let x = 16; x < cw; x += 128) {
      for (let y = 26; y < ch; y += 52) {
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 96, y, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (det.has("pipes")) {
    ctx.strokeStyle = "#5B6574";
    ctx.lineWidth = 14;
    for (const py of [ch * 0.14, ch * 0.22]) {
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cw, py); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, py - 4); ctx.lineTo(cw, py - 4); ctx.stroke();
      ctx.strokeStyle = "#5B6574";
      ctx.lineWidth = 14;
    }
  }
  if (det.has("cracks")) {
    ctx.strokeStyle = "rgba(38, 32, 28, 0.35)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      let cx0 = rng() * cw;
      let cy0 = rng() * ch;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      for (let s = 0; s < 4; s++) {
        cx0 += (rng() - 0.5) * 34;
        cy0 += 14 + rng() * 24;
        ctx.lineTo(cx0, cy0);
      }
      ctx.stroke();
    }
  }
  if (det.has("ivy")) {
    for (const startX of [cw * 0.08, cw * 0.88]) {
      ctx.strokeStyle = "#355E34";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.bezierCurveTo(startX + 35, ch * 0.25, startX - 28, ch * 0.45, startX + 18, ch * 0.68);
      ctx.stroke();
      for (let k = 0; k < 18; k++) {
        const u = k / 18;
        const lx = startX + Math.sin(u * 9) * 24 + (rng() - 0.5) * 28;
        const ly = u * ch * 0.68 + rng() * 14;
        ctx.fillStyle = k % 2 === 0 ? "#487B42" : "#356334";
        ctx.beginPath();
        ctx.ellipse(lx, ly, 12, 7, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Baked Vertical Floor/Ceiling Ambient Occlusion + Subtle Corner Vignette (the Illustrator/AE secret!)
  const topAO = ctx.createLinearGradient(0, 0, 0, ch * 0.26);
  topAO.addColorStop(0, `rgba(18, 16, 22, ${aoStrength})`);
  topAO.addColorStop(1, "rgba(18, 16, 22, 0)");
  ctx.fillStyle = topAO;
  ctx.fillRect(0, 0, cw, ch * 0.26);

  const botAO = ctx.createLinearGradient(0, ch * 0.72, 0, ch);
  botAO.addColorStop(0, "rgba(18, 16, 22, 0)");
  botAO.addColorStop(1, `rgba(18, 16, 22, ${aoStrength * 1.15})`);
  ctx.fillStyle = botAO;
  ctx.fillRect(0, ch * 0.72, cw, ch * 0.28);

  const sideAO = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.25, cw * 0.5, ch * 0.5, cw * 0.62);
  sideAO.addColorStop(0, "rgba(0,0,0,0)");
  sideAO.addColorStop(1, `rgba(16, 14, 22, ${aoStrength * 0.75})`);
  ctx.fillStyle = sideAO;
  ctx.fillRect(0, 0, cw, ch);

  // 4. Optional baked warm/cool radial light pool (firebox bounce, window spill, console glow)
  if (lightPool) {
    const lx = (lightPool.x ?? 0.5) * cw;
    const ly = (lightPool.y ?? 0.5) * ch;
    const lr = (lightPool.radius ?? 0.42) * cw;
    const lg = ctx.createRadialGradient(lx, ly, 12, lx, ly, lr);
    lg.addColorStop(0, lightPool.color || "rgba(255, 178, 86, 0.30)");
    lg.addColorStop(1, "rgba(255, 178, 86, 0)");
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, cw, ch);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.90, metalness: 0.05 })
  );
  mesh.receiveShadow = true;
  mesh.userData.noShadow = true;
  return mesh;
}

/**
 * Organic Curved Illustrator-Style Sky & Horizon Vista Layer (soft cumulus clouds,
 * layered atmospheric mist ridges & sculpted snow/city silhouettes — zero jagged cone peaks!).
 * Themes: "alpine_day" | "twilight_peaks" | "city_skyline" | "storm_clouds"
 */
export function createSkyVistaLayer({
  width = 36,
  height = 14,
  theme = "alpine_day",
  seed = 202,
} = {}) {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 512;
  const ctx = c.getContext("2d");
  const rng = mulberry32(seed);
  const cw = c.width;
  const ch = c.height;

  const palettes = {
    alpine_day:     { skyA: "#84B2DF", skyB: "#D6E8F6", far: "#9BB2C8", near: "#748DA6", snow: "#EFF5FA", cloud: "rgba(255,255,255,0.82)" },
    twilight_peaks: { skyA: "#1B2948", skyB: "#3A4E78", far: "#2D3F64", near: "#223252", snow: "#7D92B6", cloud: "rgba(180,202,238,0.16)" },
    city_skyline:   { skyA: "#6B96C8", skyB: "#DFCFC2", far: "#7D8CA2", near: "#5A677C", snow: "#DCE6F2", cloud: "rgba(255,248,238,0.68)" },
    storm_clouds:   { skyA: "#2E3746", skyB: "#5C687A", far: "#3C4656", near: "#2D3544", snow: "#95A2B4", cloud: "rgba(185,196,214,0.28)" },
  };
  const pal = palettes[theme] || palettes.alpine_day;

  const sky = ctx.createLinearGradient(0, 0, 0, ch);
  sky.addColorStop(0, pal.skyA);
  sky.addColorStop(1, pal.skyB);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, cw, ch);

  // Soft curved cumulus clouds across upper sky
  ctx.fillStyle = pal.cloud;
  for (let i = 0; i < 6; i++) {
    const cx0 = 110 + i * 210 + (rng() - 0.5) * 60;
    const cy0 = 75 + rng() * 95;
    for (const [dx, dy, r] of [[-46, 8, 30], [-14, -8, 40], [22, -4, 34], [52, 10, 26]]) {
      ctx.beginPath(); ctx.arc(cx0 + dx, cy0 + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (theme === "city_skyline") {
    // Layered muted geometric Manhattan/Metropolis skyline silhouette with warm window dots
    for (const [layerCol, yBase, minH, maxH] of [[pal.far, ch * 0.88, 120, 240], [pal.near, ch, 90, 210]]) {
      ctx.fillStyle = layerCol;
      let bx = 0;
      while (bx < cw) {
        const bw = 44 + rng() * 68;
        const bh = minH + rng() * (maxH - minH);
        ctx.fillRect(bx, yBase - bh, bw - 4, bh + 40);
        if (layerCol === pal.near) {
          ctx.fillStyle = "rgba(255, 232, 168, 0.36)";
          for (let wy = yBase - bh + 18; wy < yBase - 24; wy += 22) {
            for (let wx = bx + 10; wx < bx + bw - 16; wx += 16) {
              if (rng() > 0.45) ctx.fillRect(wx, wy, 7, 10);
            }
          }
          ctx.fillStyle = layerCol;
        }
        bx += bw;
      }
    }
  } else {
    // Organic rolling distant mountain ridgeline + crisp snow caps
    const drawRidge = (yBase, amp, col, withSnow = false) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, ch);
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const px = (i / 8) * cw;
        const py = yBase - (i % 2 === 1 ? amp * (0.7 + rng() * 0.5) : amp * (0.15 + rng() * 0.25));
        pts.push([px, py]);
      }
      ctx.lineTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) * 0.5;
        const my = (pts[i - 1][1] + pts[i][1]) * 0.5;
        ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
      }
      ctx.lineTo(cw, pts[pts.length - 1][1]);
      ctx.lineTo(cw, ch);
      ctx.closePath();
      ctx.fill();

      if (withSnow) {
        ctx.fillStyle = pal.snow;
        for (let i = 1; i < pts.length - 1; i += 2) {
          const [px, py] = pts[i];
          ctx.beginPath();
          ctx.moveTo(px, py + 4);
          ctx.lineTo(px + 54, py + 62);
          ctx.lineTo(px + 18, py + 48);
          ctx.lineTo(px, py + 66);
          ctx.lineTo(px - 22, py + 48);
          ctx.lineTo(px - 54, py + 62);
          ctx.closePath();
          ctx.fill();
        }
      }
    };
    drawRidge(ch * 0.72, 165, pal.far, true);
    drawRidge(ch * 0.86, 130, pal.near, false);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  mesh.userData.noShadow = true;
  return mesh;
}

/**
 * Reusable Transparent 2.5D Micro-Clutter Strip for Building Eaves, Ceilings & Floors:
 * Kinds: "hanging_ivy" | "roof_icicles" | "overhead_cables" | "string_lights"
 */
export function createMicroClutterStrip({
  kind = "hanging_ivy",
  width = 8.0,
  height = 1.25,
  seed = 303,
} = {}) {
  const rng = mulberry32(seed);
  const drawFn = (ctx, cw, ch) => {
    if (kind === "hanging_ivy") {
      for (let i = 0; i < 16; i++) {
        const x0 = (i + 0.4) * (cw / 16);
        const len = ch * (0.35 + rng() * 0.55);
        ctx.strokeStyle = "#2E5830";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.quadraticCurveTo(x0 + (rng() - 0.5) * 32, len * 0.5, x0 + (rng() - 0.5) * 18, len);
        ctx.stroke();
        for (let l = 1; l <= 6; l++) {
          const ly = (l / 6) * len;
          ctx.fillStyle = l % 2 === 0 ? "#4C8446" : "#376B38";
          ctx.beginPath();
          ctx.ellipse(x0 + (l % 2 === 0 ? 10 : -10), ly, 12, 7, l % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (kind === "roof_icicles") {
      ctx.fillStyle = "rgba(222, 238, 252, 0.90)";
      ctx.fillRect(0, 0, cw, 16);
      for (let x = 14; x < cw - 14; x += 22 + rng() * 24) {
        const ih = 32 + rng() * (ch - 48);
        const iw = 10 + rng() * 10;
        ctx.beginPath();
        ctx.moveTo(x - iw * 0.5, 14);
        ctx.lineTo(x, ih);
        ctx.lineTo(x + iw * 0.5, 14);
        ctx.closePath();
        ctx.fill();
      }
    } else if (kind === "overhead_cables") {
      for (let k = 0; k < 3; k++) {
        const sag = ch * (0.38 + k * 0.22);
        ctx.strokeStyle = k === 0 ? "#242A34" : "#3A4452";
        ctx.lineWidth = 6 - k;
        ctx.beginPath();
        ctx.moveTo(0, 12 + k * 10);
        ctx.quadraticCurveTo(cw * 0.5, sag, cw, 12 + k * 10);
        ctx.stroke();
      }
    } else if (kind === "string_lights") {
      ctx.strokeStyle = "#322A24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(cw * 0.5, ch * 0.52, cw, 18);
      ctx.stroke();
      for (let i = 1; i <= 11; i++) {
        const u = i / 12;
        const bx = u * cw;
        const by = 18 + 2 * u * (1 - u) * (ch * 0.52 - 18) * 2 + 12;
        const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 28);
        glow.addColorStop(0, "rgba(255, 224, 122, 0.85)");
        glow.addColorStop(1, "rgba(255, 184, 72, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(bx, by, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFF4B8";
        ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
  };
  return createCanvasTableau({ width, height, texW: 1024, texH: 180, drawFn, transparent: true });
}

/**
 * Dedicated 2D Hero Insert Card for Iconic Prop / Joke Beats ("diploma", "newspaper", "scroll_decree")
 * Matches Rover Explains' bespoke 2D close-up inserts (e.g., Doctor of Science diploma, headline paper).
 */
export function createHeroInsertCard({
  width = 4.6,
  height = 3.1,
  kind = "diploma",
  title = "DOCTOR OF SCIENCE",
  subtitle = "IS AWARDED TO",
  recipient = "Victor von Doom",
  accentColor = "#A8282C",
  drawCustom = null,
} = {}) {
  const drawFn = (ctx, cw, ch) => {
    if (drawCustom) {
      drawCustom(ctx, cw, ch);
      return;
    }
    if (kind === "diploma") {
      // Framed wood backing + warm ivory parchment + wax seal & gold ribbon
      ctx.fillStyle = "#5C3D26";
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = "#F3E8D0";
      ctx.fillRect(28, 28, cw - 56, ch - 56);
      ctx.strokeStyle = "#C49E48";
      ctx.lineWidth = 8;
      ctx.strokeRect(48, 48, cw - 96, ch - 96);
      ctx.strokeStyle = "#8C6F34";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(62, 62, cw - 124, ch - 124);

      ctx.fillStyle = "#6E5A3E";
      ctx.textAlign = "center";
      ctx.font = '700 28px "Cinzel", Georgia, serif';
      ctx.fillText("STATE UNIVERSITY", cw * 0.5, 134);
      ctx.fillStyle = "#241E18";
      ctx.font = '800 72px "Cinzel", Georgia, serif';
      ctx.fillText(title, cw * 0.5, 224);
      ctx.fillStyle = "#6E5A3E";
      ctx.font = '600 24px "Inter", sans-serif';
      ctx.fillText(subtitle, cw * 0.5, 290);
      ctx.fillStyle = "#2E241C";
      ctx.font = 'italic 700 64px Georgia, serif';
      ctx.fillText(recipient, cw * 0.5, 378);
      ctx.fillStyle = "#8C7658";
      ctx.fillRect(cw * 0.24, 412, cw * 0.52, 4);

      // Crimson wax seal + gold ribbons
      const sx = cw * 0.78;
      const sy = ch * 0.74;
      ctx.fillStyle = "#E0B642";
      ctx.beginPath(); ctx.moveTo(sx - 20, sy + 18); ctx.lineTo(sx - 34, sy + 96); ctx.lineTo(sx - 4, sy + 76); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(sx + 20, sy + 18); ctx.lineTo(sx + 34, sy + 96); ctx.lineTo(sx + 4, sy + 76); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#F0C858";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.stroke();
    } else if (kind === "newspaper") {
      ctx.fillStyle = "#EBE6D8";
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = "#262422";
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, cw - 36, ch - 36);
      ctx.fillStyle = "#1E1D1B";
      ctx.fillRect(36, 36, cw - 72, 74);
      ctx.fillStyle = "#F7F3E8";
      ctx.textAlign = "center";
      ctx.font = '800 50px "Cinzel", Georgia, serif';
      ctx.fillText(subtitle || "DAILY CHRONICLE", cw * 0.5, 88);
      ctx.fillStyle = "#1C1A18";
      ctx.font = '900 62px "Poppins", sans-serif';
      ctx.fillText(title, cw * 0.5, 190);
      ctx.fillStyle = "#3E4A5C";
      ctx.fillRect(46, 224, cw * 0.46, ch - 270);
      ctx.fillStyle = "#686258";
      for (let ly = 242; ly < ch - 52; ly += 30) {
        ctx.fillRect(cw * 0.54, ly, cw * 0.38, 12);
      }
    } else {
      // Aged royal scroll decree
      ctx.fillStyle = "#E6D3AA";
      ctx.fillRect(16, 16, cw - 32, ch - 32);
      ctx.strokeStyle = "#8C6838";
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 24, cw - 48, ch - 48);
      ctx.fillStyle = "#2C2014";
      ctx.textAlign = "center";
      ctx.font = '800 62px "Cinzel", Georgia, serif';
      ctx.fillText(title, cw * 0.5, ch * 0.44);
      ctx.font = '600 32px Georgia, serif';
      ctx.fillText(recipient, cw * 0.5, ch * 0.62);
    }
  };
  return createCanvasTableau({ width, height, texW: 1024, texH: 680, drawFn, transparent: false });
}
