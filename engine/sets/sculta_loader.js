// Reusable Sculta (.glb) Asset Loader & Multi-Part Extractor for Three.js Diorama Sets
// Loads watertight CSG/loft/bevel GLBs compiled via `npx -y sculta-3d eval --scene --out <file>.glb <file>.sculta`.
// Caches each URL once so instancing crates, barrels, lamps, ships, or machines costs zero extra network fetches.

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const _loader = new GLTFLoader();
const _cache = new Map();

function applyScultaMaterialDefaults(obj, { glowColor = 0xffe494, castShadow = true, receiveShadow = true, flatShading = false } = {}) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = castShadow;
    o.receiveShadow = receiveShadow;
    if (o.material) {
      const matName = (o.material.name || "").toLowerCase();
      if (matName.includes("glow") || matName.includes("emissive")) {
        const col = o.material.color ? o.material.color.getHex() : glowColor;
        o.material = new THREE.MeshBasicMaterial({ color: col });
        o.castShadow = false;
        o.userData.noShadow = true;
      } else {
        o.material = o.material.clone();
        o.material.flatShading = flatShading;
        o.material.needsUpdate = true;
      }
    }
  });
}

/**
 * Load a Sculta-compiled GLB asset and return a fresh cloned THREE.Group ready to mount in any 3D set.
 * @param {string} url - Relative URL to `.glb` (e.g. "assets/models/ship.glb")
 * @param {object} opts - { scale = 1, glowColor, castShadow = true, receiveShadow = true, flatShading = false }
 */
export async function loadScultaAsset(url, opts = {}) {
  if (!_cache.has(url)) {
    _cache.set(
      url,
      new Promise((resolve, reject) => {
        _loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      })
    );
  }
  const proto = await _cache.get(url);
  const clone = proto.clone(true);
  applyScultaMaterialDefaults(clone, opts);
  if (opts.scale && opts.scale !== 1) {
    clone.scale.setScalar(opts.scale);
  }
  return clone;
}

/**
 * Split a multi-prop Sculta `.glb` (e.g. `props.glb` containing crate at x=0, barrel at x=2, bollard at x=3.5)
 * into centered reusable THREE.Group prototypes keyed by prefix!
 * @param {THREE.Object3D} root - Loaded Sculta GLB scene from `loadScultaAsset`
 * @param {Record<string, { match: string, offsetX?: number, offsetY?: number, offsetZ?: number }>} spec
 */
export function extractScultaParts(root, spec) {
  const out = {};
  for (const key of Object.keys(spec)) out[key] = new THREE.Group();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const lower = (o.name || "").toLowerCase();
    for (const [key, cfg] of Object.entries(spec)) {
      if (lower.includes(cfg.match.toLowerCase())) {
        const c = o.clone();
        if (cfg.offsetX) c.position.x -= cfg.offsetX;
        if (cfg.offsetY) c.position.y -= cfg.offsetY;
        if (cfg.offsetZ) c.position.z -= cfg.offsetZ;
        out[key].add(c);
        break;
      }
    }
  });
  return out;
}
