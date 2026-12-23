// Shared Bob 3D + Path-Traced Backdrop + Animated VFX Helpers for `doomsday-background-scenes`
// - Strips embedded Bob glTF lights/cameras so `manifest/lighting.js` controls calibrated contrast
// - Softens extreme un-envmapped metalness on Bob PBR materials so brass/gold/steel gleam warmly
// - Awaits ALL `.glb` and `TextureLoader` promises so frame 0 renders 100% populated
// - Uses crisp Canvas2D dynamic cards (vfx_2d.js) placed cleanly above actors & subtitle lane (y = 75.5%)
// - Zero `.emissive` mutations on MeshBasicMaterial, zero chained `.rotate*().translate*()`

import * as THREE from "three";
import { mulberry32, clamp } from "../../../engine/clock.js";
import { loadScultaAsset } from "../../../engine/sets/sculta_loader.js";

export function num(v, d = 0) {
  return Number.isFinite(v) ? v : d;
}

const _texLoader = new THREE.TextureLoader();
const _texCache = new Map();

/**
 * Load a Bob-compiled `.glb` environment/prop via `loadScultaAsset`, strip embedded Bob
 * lights & cameras, keep `glow_*` / `emissive_*` MeshBasicMaterials indexed for safe `.color` pulsing,
 * and soften pure-metalness (`> 0.42`) when no scene envMap is bound so brass/gold/steel never render black.
 */
export async function loadBobModel(
  url,
  {
    x = 0,
    y = 0,
    z = 0,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    scale = 1,
    glowColor = 0x5ce8ff,
    castShadow = true,
    receiveShadow = true,
    maxMetalness = 0.42,
    minRoughness = 0.30,
  } = {}
) {
  const root = await loadScultaAsset(url, { glowColor, castShadow, receiveShadow, scale });

  const toRemove = [];
  const glowMeshes = [];
  const stdMaterials = [];
  const meshMap = new Map();

  root.traverse((obj) => {
    if (obj.isLight || obj.isCamera) {
      toRemove.push(obj);
      return;
    }
    if (obj.name) meshMap.set(obj.name.toLowerCase(), obj);
    if (!obj.isMesh) return;

    const lowerName = (obj.name || "").toLowerCase();
    const mat = obj.material;
    if (!mat) return;

    if (mat.isMeshBasicMaterial) {
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.userData.noShadow = true;
      glowMeshes.push({
        mesh: obj,
        name: lowerName,
        mat,
        baseColor: mat.color ? mat.color.clone() : new THREE.Color(glowColor),
      });
    } else if (mat.isMeshStandardMaterial) {
      // Preserve Bob's sculpted PBR feel while preventing black un-envmapped pure metals
      if (mat.metalness > maxMetalness) {
        mat.metalness = maxMetalness;
      }
      if (mat.roughness < minRoughness) {
        mat.roughness = minRoughness;
      }
      mat.needsUpdate = true;
      stdMaterials.push({
        mesh: obj,
        name: lowerName,
        mat,
        baseColor: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
      });
    }
  });

  for (const node of toRemove) {
    if (node.parent) node.parent.remove(node);
  }

  root.position.set(x, y, z);
  root.rotation.set(rotX, rotY, rotZ);

  return { root, glowMeshes, stdMaterials, meshMap };
}

/**
 * Load a Bob `1080x1920` path-traced sky backdrop PNG as an overscanned opaque plane far behind
 * the 3D diorama (`transparent: false, depthWrite: true, userData.noShadow = true`).
 */
export function loadBackdropPlane(
  parent,
  url,
  { w = 28, h = 48, x = 0, y = 6.0, z = -12.0, tint = 0xffffff, renderOrder = -20 } = {}
) {
  const mat = new THREE.MeshBasicMaterial({
    color: tint,
    transparent: false,
    depthWrite: true,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = renderOrder;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.userData.noShadow = true;
  parent.add(mesh);

  if (!_texCache.has(url)) {
    _texCache.set(
      url,
      new Promise((resolve, reject) => {
        _texLoader.load(
          url,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            resolve(tex);
          },
          undefined,
          reject
        );
      })
    );
  }

  const ready = _texCache.get(url).then((tex) => {
    mat.map = tex;
    mat.needsUpdate = true;
    return mesh;
  });

  return { mesh, mat, ready };
}

/**
 * Soft drifting radial mote sprites (embers, cosmic motes, dust, frost sparkles).
 */
export function createSoftMotes({
  count = 26,
  bounds = [8, 7, 4],
  origin = [0, 2.2, -1.6],
  color = 0xfff4d6,
  size = 0.06,
  speedY = 0.22,
  driftX = 0.20,
  opacity = 0.58,
  seed = 42,
  renderOrder = 8,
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
  grad.addColorStop(0.35, `rgba(${r},${gCh},${b},${opacity * 0.80})`);
  grad.addColorStop(1.0, `rgba(${r},${gCh},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const geo = new THREE.PlaneGeometry(size, size);
  const grp = new THREE.Group();
  const rng = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = renderOrder;
    m.castShadow = false;
    m.receiveShadow = false;
    m.userData.noShadow = true;
    const ix = (rng() - 0.5) * bounds[0];
    const iy = (rng() - 0.5) * bounds[1];
    const iz = (rng() - 0.5) * bounds[2];
    const ph = rng() * Math.PI * 2;
    const sp = 0.65 + rng() * 0.85;
    m.scale.setScalar(0.55 + rng() * 0.90);
    grp.add(m);
    items.push({ m, ix, iy, iz, ph, sp });
  }
  grp.userData.mat = mat;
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
  grp.userData.update(0);
  return grp;
}

/**
 * Animated transparent Canvas2D VFX plane (fire tongues, frost mist, lightning bolts, impact bursts).
 * Always `depthWrite: false`, `userData.noShadow = true`, never casts shadows or punches black holes.
 */
export function createAnimatedVfxPlane(
  parent,
  {
    w = 2.0,
    h = 2.0,
    texW = 512,
    texH = 512,
    x = 0,
    y = 1.0,
    z = 0,
    renderOrder = 14,
    depthTest = true,
    opacity = 1.0,
    drawFn = null,
    fps = 12,
  } = {}
) {
  const c = document.createElement("canvas");
  c.width = texW;
  c.height = texH;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest,
    opacity,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = renderOrder;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.userData.noShadow = true;
  parent.add(mesh);

  let lastKey = "";
  const redraw = (t, opts = {}, force = false) => {
    if (!drawFn || !ctx) return;
    const quantT = fps > 0 ? Math.floor(num(t, 0) * fps) / fps : num(t, 0);
    const key = `${quantT.toFixed(3)}|${JSON.stringify(opts)}`;
    if (!force && key === lastKey) return;
    lastKey = key;
    ctx.clearRect(0, 0, texW, texH);
    drawFn(ctx, texW, texH, quantT, opts);
    tex.needsUpdate = true;
  };

  if (drawFn) redraw(0, {}, true);

  return { mesh, mat, tex, redraw };
}

/**
 * Dynamic high-resolution comic overlay card controller (1024x512 or 1024x1024).
 * Uses `depthTest: false, renderOrder: 20` so stamps/cards read crisply over the 3D scene
 * while staying anchored in the upper safe zone above actor heads & far above y = 75.5% subtitles.
 */
export function createOverlayCardSlot(parent, { texW = 1024, texH = 512, renderOrder = 20 } = {}) {
  const c = document.createElement("canvas");
  c.width = texW;
  c.height = texH;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.visible = false;
  mesh.renderOrder = renderOrder;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.userData.noShadow = true;
  parent.add(mesh);

  let lastCardKey = "";
  let lastBucket = -1;

  const hide = () => {
    mesh.visible = false;
  };

  const show = ({
    key,
    drawFn,
    drawOpts = {},
    t = 0,
    x = 0,
    y = 2.8,
    z = -0.2,
    w = 2.1,
    h = 1.05,
    popAt = 0.0,
    popDur = 0.22,
    fps = 12,
  }) => {
    mesh.visible = true;
    const elapsed = Math.max(0, num(t, 0) - popAt);
    const p = clamp(elapsed / Math.max(0.01, popDur), 0, 1);
    // Crisp overshoot comic slam scale (1.28 -> 0.96 -> 1.00)
    const easeOut = 1 - Math.pow(1 - p, 3);
    const overshoot = p < 1 ? 1.0 + Math.sin(p * Math.PI) * 0.14 - (1 - easeOut) * 0.18 : 1.0;
    const s = p < 0.01 ? 0.85 : overshoot;

    mesh.position.set(x, y, z);
    mesh.scale.set(w * s, h * s, 1);
    mat.opacity = clamp(p * 3.5, 0.25, 1.0);

    const bucket = Math.floor(num(t, 0) * fps);
    if (key !== lastCardKey || bucket !== lastBucket) {
      lastCardKey = key;
      lastBucket = bucket;
      if (ctx && drawFn) {
        ctx.clearRect(0, 0, texW, texH);
        drawFn(ctx, texW, texH, bucket / fps, drawOpts);
        tex.needsUpdate = true;
      }
    }
  };

  return { mesh, mat, show, hide };
}

/**
 * Safely pulse a Bob `glow_*` MeshBasicMaterial color by scalar multiplier `mult`.
 */
export function pulseGlow(glowItem, mult = 1.0, targetHex = null) {
  if (!glowItem?.mat?.color) return;
  if (targetHex !== null) {
    glowItem.mat.color.setHex(targetHex).multiplyScalar(mult);
  } else {
    glowItem.mat.color.copy(glowItem.baseColor).multiplyScalar(mult);
  }
}
