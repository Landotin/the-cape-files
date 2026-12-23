// Shared Multiplane 2.5D Diorama Set Helpers for `reed-richards-fraud`
// - Native 9:16 overscan-safe backdrop fill & 12fps-safe soft motes
// - Vertical destination-in mist fade on offscreen scratch canvas (never punches holes in opaque bgs!)
// - Box3-normalized Bob (.glb) hero prop mounting grounded cleanly to exact groundY / tableTopY
// - Reusable comic signage / banner / pointer-arrow / frost-rim Canvas2D helpers

import * as THREE from "three";
import { mulberry32, clamp } from "../../../engine/clock.js";
import { loadScultaAsset } from "../../../engine/sets/sculta_loader.js";

export function num(v, d = 0) {
  return Number.isFinite(v) ? v : d;
}

export function sanitizeDims(w, h) {
  return [Math.max(1, num(w, 1080)), Math.max(1, num(h, 1920))];
}

export function addBackdropFill(parent, color, z = -6.8, y = 5.4, w = 52, h = 60) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color, depthWrite: false })
  );
  m.position.set(0, y, z);
  m.userData.noShadow = true;
  parent.add(m);
  return m;
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function fillEllipse(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBakedCornerAO(ctx, w, h, strength = 0.26) {
  const topAO = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  topAO.addColorStop(0.0, `rgba(10,12,18,${strength})`);
  topAO.addColorStop(1.0, "rgba(10,12,18,0)");
  ctx.fillStyle = topAO;
  ctx.fillRect(0, 0, w, h * 0.22);

  const botAO = ctx.createLinearGradient(0, h * 0.78, 0, h);
  botAO.addColorStop(0.0, "rgba(10,12,18,0)");
  botAO.addColorStop(1.0, `rgba(8,10,16,${strength * 1.12})`);
  ctx.fillStyle = botAO;
  ctx.fillRect(0, h * 0.78, w, h * 0.22);

  const sideAO = ctx.createLinearGradient(0, 0, w, 0);
  sideAO.addColorStop(0.0, `rgba(8,10,16,${strength * 0.72})`);
  sideAO.addColorStop(0.16, "rgba(8,10,16,0)");
  sideAO.addColorStop(0.84, "rgba(8,10,16,0)");
  sideAO.addColorStop(1.0, `rgba(8,10,16,${strength * 0.72})`);
  ctx.fillStyle = sideAO;
  ctx.fillRect(0, 0, w, h);
}

// Offscreen scratch canvas so `destination-in` vertical top-edge fade masks ONLY mist/glow,
// never punching transparent holes through opaque backdrops behind it.
let _mistCanvas = null;
function getMistScratch(w, h) {
  if (typeof document === "undefined") return null;
  if (!_mistCanvas) _mistCanvas = document.createElement("canvas");
  const sw = Math.max(1, Math.round(w));
  const sh = Math.max(1, Math.round(h));
  if (_mistCanvas.width !== sw) _mistCanvas.width = sw;
  if (_mistCanvas.height !== sh) _mistCanvas.height = sh;
  return _mistCanvas;
}

export function drawFadedMist(targetCtx, w, h, paintFn, topFade = 0.0, peakY = 0.34, botPeakY = 0.80) {
  const sc = getMistScratch(w, h);
  if (sc) {
    const mctx = sc.getContext("2d");
    if (!mctx) return;
    mctx.save();
    mctx.clearRect(0, 0, sc.width, sc.height);
    paintFn(mctx);
    mctx.globalCompositeOperation = "destination-in";
    const fade = mctx.createLinearGradient(0, 0, 0, sc.height);
    fade.addColorStop(0.0, `rgba(0,0,0,${topFade})`);
    fade.addColorStop(clamp(peakY, 0.06, 0.60), "rgba(0,0,0,0.92)");
    fade.addColorStop(clamp(botPeakY, 0.56, 0.96), "rgba(0,0,0,0.86)");
    fade.addColorStop(1.0, "rgba(0,0,0,0)");
    mctx.fillStyle = fade;
    mctx.fillRect(0, 0, sc.width, sc.height);
    mctx.restore();
    targetCtx.drawImage(sc, 0, 0, w, h);
  } else {
    targetCtx.save();
    paintFn(targetCtx);
    targetCtx.globalCompositeOperation = "destination-in";
    const fade = targetCtx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0.0, `rgba(0,0,0,${topFade})`);
    fade.addColorStop(0.35, "rgba(0,0,0,0.9)");
    fade.addColorStop(1.0, "rgba(0,0,0,0)");
    targetCtx.fillStyle = fade;
    targetCtx.fillRect(0, 0, w, h);
    targetCtx.restore();
  }
}

export function drawSparkleStar(ctx, cx, cy, r, col = "#FFFFFF", rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.28;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLitArrow(ctx, x1, y1, x2, y2, headSize = 26, width = 12, color = "#FF3030", glow = "#FF6A5A") {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * headSize * 0.45, y2 - Math.sin(ang) * headSize * 0.45);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.55) * headSize, y2 - Math.sin(ang - 0.55) * headSize);
  ctx.lineTo(x2 - Math.cos(ang + 0.55) * headSize, y2 - Math.sin(ang + 0.55) * headSize);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHangingBanner(ctx, cx, topY, w, h, sway = 0, {
  bg = "#1B5E38",
  trim = "#D9B24A",
  emblem = "D",
  emblemColor = "#E6C768",
} = {}) {
  ctx.save();
  ctx.translate(cx, topY);
  // Subtle crossbar rod
  ctx.fillStyle = "#3A3F48";
  rr(ctx, -w * 0.62, -6, w * 1.24, 10, 4);
  ctx.fill();
  ctx.fillStyle = trim;
  fillEllipse(ctx, -w * 0.62, -1, 7, 7);
  fillEllipse(ctx, w * 0.62, -1, 7, 7);

  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 4);
  ctx.lineTo(w * 0.5, 4);
  ctx.quadraticCurveTo(w * 0.52 + sway * 0.6, h * 0.45, w * 0.48 + sway, h * 0.80);
  ctx.lineTo(sway * 1.08, h);
  ctx.lineTo(-w * 0.48 + sway, h * 0.80);
  ctx.quadraticCurveTo(-w * 0.52 + sway * 0.6, h * 0.45, -w * 0.5, 4);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.strokeStyle = trim;
  ctx.lineWidth = Math.max(3, w * 0.08);
  ctx.stroke();

  if (emblem) {
    ctx.fillStyle = emblemColor;
    ctx.font = `900 ${Math.round(w * 0.56)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emblem, sway * 0.45, h * 0.43);
  }
  ctx.restore();
}

export function createSoftMotes({
  count = 26,
  bounds = [10, 9, 4],
  origin = [0, 2.8, -1.8],
  color = 0xfff4d6,
  size = 0.055,
  speedY = 0.18,
  driftX = 0.18,
  opacity = 0.52,
  seed = 42,
} = {}) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const col = new THREE.Color(color);
  const r = Math.round(col.r * 255);
  const gCh = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
  grad.addColorStop(0.0, `rgba(255,255,255,${opacity})`);
  grad.addColorStop(0.35, `rgba(${r},${gCh},${b},${opacity * 0.78})`);
  grad.addColorStop(1.0, `rgba(${r},${gCh},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const geo = new THREE.PlaneGeometry(size, size);
  const grp = new THREE.Group();
  const rng = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    const ix = (rng() - 0.5) * bounds[0];
    const iy = (rng() - 0.5) * bounds[1];
    const iz = (rng() - 0.5) * bounds[2];
    const ph = rng() * Math.PI * 2;
    const sp = 0.65 + rng() * 0.85;
    m.scale.setScalar(0.55 + rng() * 0.85);
    grp.add(m);
    items.push({ m, ix, iy, iz, ph, sp });
  }
  grp.userData.update = (tCam) => {
    const t = num(tCam, 0);
    const [, by] = bounds;
    for (const it of items) {
      let y = it.iy + t * speedY * it.sp;
      y = ((((y + by * 0.5) % by) + by) % by) - by * 0.5;
      const x = it.ix + Math.sin(t * 0.85 * it.sp + it.ph) * driftX;
      it.m.position.set(origin[0] + x, origin[1] + y, origin[2] + it.iz);
    }
  };
  return grp;
}

/**
 * Load a Bob-compiled `.glb` via `loadScultaAsset`, auto-normalize its scale using `Box3`,
 * center X/Z on `(x, z)`, and ground its lowest vertex cleanly to `y = groundY`.
 * Adds the normalized wrapper Group to `parent` and returns Promise<THREE.Group>.
 */
export function mountNormalizedBobProp(
  url,
  parent,
  {
    targetHeight = null,
    targetWidth = null,
    maxDim = null,
    x = 0,
    groundY = 0,
    z = 0,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    glowColor = 0x5ce8ff,
    castShadow = true,
    receiveShadow = true,
    onLoaded = null,
  } = {}
) {
  return loadScultaAsset(url, { glowColor, castShadow, receiveShadow }).then((obj) => {
    const wrapper = new THREE.Group();
    obj.rotation.set(rotX, rotY, rotZ);
    obj.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    rawBox.getSize(size);

    let s = 1;
    if (targetHeight && size.y > 1e-4) s = targetHeight / size.y;
    else if (targetWidth && size.x > 1e-4) s = targetWidth / size.x;
    else if (maxDim) {
      const m = Math.max(size.x, size.y, size.z, 1e-4);
      s = maxDim / m;
    }
    obj.scale.multiplyScalar(s);
    obj.updateMatrixWorld(true);

    const normBox = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    const normSize = new THREE.Vector3();
    normBox.getCenter(center);
    normBox.getSize(normSize);

    obj.position.set(-center.x, -normBox.min.y, -center.z);
    wrapper.add(obj);
    wrapper.position.set(x, groundY, z);
    wrapper.userData.normInfo = { scale: s, size: normSize, url };
    parent.add(wrapper);
    if (onLoaded) onLoaded(wrapper, obj, wrapper.userData.normInfo);
    return wrapper;
  });
}

/** Floor plane helper enforcing full-coverage opaque render order (-10) with zero seam flicker */
export function makeFloorOverlay(parent, w, d, drawFn, res = 512, y = 0.015, z = 0.2) {
  const c = document.createElement("canvas");
  c.width = res;
  c.height = Math.max(64, Math.round((res * d) / Math.max(0.01, w)));
  const ctx = c.getContext("2d");
  drawFn(ctx, c.width, c.height, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false, depthWrite: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.position.set(0, y, z);
  mesh.renderOrder = -10;
  mesh.userData.noShadow = true;
  mesh.userData.redraw = (t) => {
    ctx.clearRect(0, 0, c.width, c.height);
    drawFn(ctx, c.width, c.height, t);
    tex.needsUpdate = true;
  };
  parent.add(mesh);
  return mesh;
}
