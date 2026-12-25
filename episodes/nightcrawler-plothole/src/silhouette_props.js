// Lineless 0px-stroke seated Avengers passenger silhouette Canvas2D + Three.js factory
// Matches exact CutoutCharacter seated proportions (512x570 == 1/2 of 1024x1140)
// for X-Jet Uber evacuation jump-seats (S20, S22, S23, S24).

import * as THREE from "three";

const TEX_W = 512;
const TEX_H = 570;

export const PASSENGER_ARCHETYPES = [
  "cap_shield",
  "iron_helm",
  "thor_cape",
  "hulk_big",
  "hawkeye_bow",
  "widow_bob",
  "generic",
];

function rrect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawSeatedSilhouetteArm(ctx, side, sx, sy, torsoH, shoulderAng, elbowAng, fill, thumbsUp = false) {
  const upperLen = torsoH * 0.38;
  const foreLen = torsoH * 0.34;
  const armW = 29;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(shoulderAng);
  ctx.fillStyle = fill;
  rrect(ctx, -armW * 0.48, -armW * 0.36, armW * 0.96, upperLen + armW * 0.36, armW * 0.46);
  ctx.fill();

  ctx.translate(0, upperLen);
  ctx.rotate(elbowAng);
  rrect(ctx, -armW * 0.42, -armW * 0.32, armW * 0.84, foreLen + armW * 0.32, armW * 0.40);
  ctx.fill();

  // Mitten hand (zero outer ink strokes!)
  ctx.translate(0, foreLen + 7);
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  if (thumbsUp) {
    // Classic awkward polite thumbs-up for X-Jet Uber passengers (S22)!
    ctx.beginPath();
    ctx.ellipse(side * 6, -15, 6.5, 13, side * -0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pure Canvas2D draw helper for a lineless seated passenger silhouette.
 * Default canvas size: 512 x 570 (exact 1024:1140 aspect ratio).
 */
export function drawPassengerSilhouette(ctx, opts = {}) {
  const {
    archetype = "generic",
    pose = "neutral", // "neutral" | "polite_thumbs_up" | "look_window" | "slumped" | "wave_awkward"
    tint = "#1C2232",
    rimColor = "#3B4761",
    eyeColor = "#9CA9BF",
    showEyes = true,
    flipX = false,
  } = opts;

  const w = ctx.canvas?.width ?? TEX_W;
  const h = ctx.canvas?.height ?? TEX_H;
  const scale = w / TEX_W;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.scale(scale, scale);

  if (flipX) {
    ctx.translate(TEX_W, 0);
    ctx.scale(-1, 1);
  }

  // Exact 0.5x CutoutCharacter seated proportions
  const isHulk = archetype === "hulk_big";
  const cx = TEX_W * 0.5;
  const footY = TEX_H - 13;
  const headW = isHulk ? 214 : 202;
  const headH = isHulk ? 216 : 211;
  const legH = isHulk ? 98 : 93;
  const torsoH = isHulk ? 178 : 168;
  const torsoW = isHulk ? 204 : 168;

  const hipY = footY - legH;
  const shoulderY = hipY - torsoH + 11;
  const headCy = shoulderY - headH * 0.44 + (pose === "slumped" ? 12 : 0);
  const headTilt = pose === "look_window" ? -0.14 : pose === "slumped" ? 0.16 : pose === "wave_awkward" ? 0.06 : 0;

  // Back silhouette props (cape / shield / quiver)
  ctx.fillStyle = tint;
  if (archetype === "thor_cape") {
    ctx.beginPath();
    ctx.moveTo(cx - torsoW * 0.62, shoulderY - 4);
    ctx.lineTo(cx + torsoW * 0.62, shoulderY - 4);
    ctx.quadraticCurveTo(cx + torsoW * 0.92, hipY, cx + torsoW * 0.88, footY - 36);
    ctx.lineTo(cx - torsoW * 0.88, footY - 36);
    ctx.quadraticCurveTo(cx - torsoW * 0.92, hipY, cx - torsoW * 0.62, shoulderY - 4);
    ctx.closePath();
    ctx.fill();
  } else if (archetype === "cap_shield") {
    ctx.beginPath();
    ctx.arc(cx - 52, shoulderY + 46, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx - 52, shoulderY + 46, 52, Math.PI * 0.72, Math.PI * 1.56);
    ctx.stroke();
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 52, shoulderY + 46, 36, Math.PI * 0.85, Math.PI * 1.42);
    ctx.stroke();
  } else if (archetype === "hawkeye_bow") {
    ctx.save();
    ctx.translate(cx + 52, shoulderY + 14);
    ctx.rotate(0.45);
    rrect(ctx, -14, -72, 28, 96, 6);
    ctx.fill();
    for (const fx of [-8, 0, 8]) {
      ctx.fillStyle = rimColor;
      ctx.fillRect(fx - 2, -92, 4, 22);
    }
    ctx.restore();
  }

  // Seated legs & planted boots (matches CutoutCharacter seated geometry)
  const legW = torsoW * 0.33;
  for (const s of [-1, 1]) {
    const hipX = cx + s * torsoW * 0.20;
    const kneeX = cx + s * torsoW * 0.30;
    const kneeY = hipY + 27;
    const shinW = legW * 0.94;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.moveTo(hipX - legW * 0.45, hipY - 9);
    ctx.lineTo(hipX + legW * 0.45, hipY - 9);
    ctx.lineTo(kneeX + shinW * 0.54, kneeY + 4);
    ctx.lineTo(kneeX - shinW * 0.54, kneeY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(kneeX, kneeY, shinW * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    rrect(ctx, kneeX - shinW * 0.48, kneeY + 3, shinW * 0.96, footY - kneeY - 11, 8);
    ctx.fill();

    const bw = shinW * 1.30;
    ctx.beginPath();
    ctx.moveTo(kneeX - bw * 0.50, footY);
    ctx.quadraticCurveTo(kneeX - bw * 0.48, footY - 26, kneeX + s * 4, footY - 25);
    ctx.quadraticCurveTo(kneeX + bw * 0.54, footY - 22, kneeX + bw * 0.52, footY);
    ctx.closePath();
    ctx.fill();
  }

  // Torso with subtle inner cabin rim-light gradient
  const tGrad = ctx.createLinearGradient(cx - torsoW * 0.5, shoulderY, cx + torsoW * 0.5, hipY);
  tGrad.addColorStop(0, rimColor);
  tGrad.addColorStop(0.24, tint);
  tGrad.addColorStop(1, tint);
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(cx - torsoW * 0.46, shoulderY + 6);
  ctx.quadraticCurveTo(cx, shoulderY - 6, cx + torsoW * 0.46, shoulderY + 6);
  ctx.lineTo(cx + torsoW * 0.53, hipY + 8);
  ctx.lineTo(cx - torsoW * 0.53, hipY + 8);
  ctx.closePath();
  ctx.fill();

  // Arms by pose
  let lSh = 0.22, lEl = -0.18, lThumb = false;
  let rSh = -0.22, rEl = 0.18, rThumb = false;
  if (pose === "polite_thumbs_up") {
    lSh = 0.22; lEl = -0.45;
    rSh = -1.22; rEl = -0.35; rThumb = true;
  } else if (pose === "wave_awkward") {
    lSh = 0.20; lEl = -0.15;
    rSh = -2.05; rEl = -0.25;
  } else if (pose === "slumped") {
    lSh = 0.12; lEl = -0.05;
    rSh = -0.12; rEl = 0.05;
  } else if (pose === "look_window") {
    lSh = 0.30; lEl = -0.95;
    rSh = -0.28; rEl = 0.85;
  }
  drawSeatedSilhouetteArm(ctx, -1, cx - torsoW * 0.46, shoulderY + 17, torsoH, lSh, lEl, tint, lThumb);
  drawSeatedSilhouetteArm(ctx, 1, cx + torsoW * 0.46, shoulderY + 17, torsoH, rSh, rEl, tint, rThumb);

  // Head silhouette (rotated smoothly around neck pivot!)
  ctx.save();
  ctx.translate(cx, shoulderY - 6);
  ctx.rotate(headTilt);
  ctx.translate(-cx, -(shoulderY - 6));

  // Main head oval with smooth interior directional cabin rim-light (no detached crescent!)
  const hGrad = ctx.createRadialGradient(cx - headW * 0.26, headCy - headH * 0.24, 10, cx + headW * 0.06, headCy + headH * 0.08, headW * 0.62);
  hGrad.addColorStop(0, rimColor);
  hGrad.addColorStop(0.45, tint);
  hGrad.addColorStop(1, tint);
  ctx.fillStyle = hGrad;
  if (archetype === "iron_helm") {
    // Sleek angular flat-cheek helmet silhouette
    rrect(ctx, cx - headW * 0.44, headCy - headH * 0.47, headW * 0.88, headH * 0.94, headW * 0.26);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Archetype head silhouette details (0px outlines!)
  ctx.fillStyle = tint;
  if (archetype === "cap_shield") {
    // Tiny subtle winged-helmet nubs
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.45, headCy - headH * 0.16);
      ctx.lineTo(cx + s * headW * 0.58, headCy - headH * 0.28);
      ctx.lineTo(cx + s * headW * 0.49, headCy - headH * 0.04);
      ctx.closePath();
      ctx.fill();
    }
  } else if (archetype === "thor_cape") {
    // Long flowing silhouette hair framing shoulders + tiny helmet wing nubs
    rrect(ctx, cx - headW * 0.52, headCy - headH * 0.10, headW * 1.04, headH * 0.72, 26);
    ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.44, headCy - headH * 0.12);
      ctx.lineTo(cx + s * headW * 0.64, headCy - headH * 0.36);
      ctx.lineTo(cx + s * headW * 0.49, headCy - headH * 0.02);
      ctx.closePath();
      ctx.fill();
    }
  } else if (archetype === "widow_bob") {
    // Clean shoulder-length bob silhouette with soft top rim highlight
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.54, headCy + headH * 0.44);
    ctx.quadraticCurveTo(cx - headW * 0.58, headCy - headH * 0.44, cx, headCy - headH * 0.52);
    ctx.quadraticCurveTo(cx + headW * 0.58, headCy - headH * 0.44, cx + headW * 0.54, headCy + headH * 0.44);
    ctx.closePath();
    ctx.fill();
  } else if (archetype === "hawkeye_bow" || archetype === "hulk_big") {
    // Subtle spiky hair crown silhouette
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.44, headCy - headH * 0.28);
    ctx.lineTo(cx - headW * 0.26, headCy - headH * 0.56);
    ctx.lineTo(cx - headW * 0.06, headCy - headH * 0.44);
    ctx.lineTo(cx + headW * 0.12, headCy - headH * 0.58);
    ctx.lineTo(cx + headW * 0.30, headCy - headH * 0.45);
    ctx.lineTo(cx + headW * 0.44, headCy - headH * 0.26);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle deadpan silhouette eyes (clueless glances away or iron visor slit!)
  if (showEyes) {
    const gx = pose === "look_window" ? -18 : pose === "polite_thumbs_up" ? 8 : 0;
    const gy = pose === "slumped" ? 8 : 0;
    if (archetype === "iron_helm") {
      ctx.fillStyle = "#67E8F9";
      for (const s of [-1, 1]) {
        rrect(ctx, cx + s * 34 + gx * 0.5 - 16, headCy - 12 + gy, 32, 10, 4);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = eyeColor;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * 34 + gx, headCy - 10 + gy, 11, pose === "slumped" ? 6 : 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Create a CanvasTexture for a single seated Avengers passenger silhouette.
 */
export function createPassengerSilhouetteTexture(archetype = "generic", opts = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  drawPassengerSilhouette(ctx, { archetype, ...opts });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return { canvas, ctx, texture: tex };
}

/**
 * Create a Three.js Group containing a lineless seated Avengers passenger silhouette plane,
 * anchored at y = 0 (feet on cabin floor) with dynamic deterministic setPose(pose) support.
 */
export function createPassengerSilhouetteMesh(archetype = "generic", opts = {}) {
  const height = opts.height ?? (archetype === "hulk_big" ? 1.66 : 1.48);
  const width = height * (TEX_W / TEX_H);
  const { canvas, ctx, texture } = createPassengerSilhouetteTexture(archetype, opts);

  const geo = new THREE.PlaneGeometry(width, height);
  geo.translate(0, height * 0.5, 0);

  const mat = new THREE.MeshLambertMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: texture,
    emissiveIntensity: opts.emissiveLift ?? 0.10,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: texture,
    alphaTest: 0.45,
  });

  const group = new THREE.Group();
  group.name = `passenger_${archetype}`;
  group.add(mesh);

  let currentPose = opts.pose ?? "neutral";
  return {
    group,
    mesh,
    canvas,
    texture,
    setPose(pose, extra = {}) {
      const next = pose || "neutral";
      if (next === currentPose && !Object.keys(extra).length) return;
      currentPose = next;
      drawPassengerSilhouette(ctx, { archetype, ...opts, ...extra, pose: next });
      texture.needsUpdate = true;
    },
  };
}
