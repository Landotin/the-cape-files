// Deterministic 24fps ambient particle fields:
// - Floating indoor dust motes (signature across almost every throne/tent/castle shot)
// - Gentle snowfall (S18, S19)
// - Rising glowing campfire embers & soft smoke puffs

import * as THREE from "three";
import { mulberry32 } from "../clock.js";

export function createAmbientMotes({
  count = 55,
  bounds = [14, 8, 8],
  origin = [0, 3.2, -1.5],
  color = 0xfff8e6,
  size = 0.045,
  speedY = 0.14,
  driftX = 0.22,
  opacity = 0.72,
  seed = 42,
} = {}) {
  // Soft radial-gradient circular glow sprite (NEVER hard-edged CircleGeometry(size, 6) hexagons!)
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const col = new THREE.Color(color);
  const r = Math.round(col.r * 255);
  const gCh = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0.0, `rgba(255,255,255,${opacity})`);
  grad.addColorStop(0.38, `rgba(${r},${gCh},${b},${opacity * 0.85})`);
  grad.addColorStop(1.0, `rgba(${r},${gCh},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const geo = new THREE.PlaneGeometry(size * 2.1, size * 2.1);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });

  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    const ix = (rng() - 0.5) * bounds[0];
    const iy = (rng() - 0.5) * bounds[1];
    const iz = (rng() - 0.5) * bounds[2];
    const ph = rng() * Math.PI * 2;
    const sp = 0.65 + rng() * 0.85;
    const sc = 0.55 + rng() * 0.9;
    m.scale.setScalar(sc);
    g.add(m);
    items.push({ m, ix, iy, iz, ph, sp });
  }

  g.userData.update = (tCam) => {
    const [bx, by] = bounds;
    for (const it of items) {
      let y = it.iy + tCam * speedY * it.sp;
      // Wrap smoothly inside vertical bounds
      y = ((((y + by * 0.5) % by) + by) % by) - by * 0.5;
      const x = it.ix + Math.sin(tCam * 0.9 * it.sp + it.ph) * driftX;
      it.m.position.set(origin[0] + x, origin[1] + y, origin[2] + it.iz);
    }
  };
  return g;
}

export function createSmokeColumn({ origin = [0, 1.4, 0], count = 14, color = 0x9aa4bd, seed = 88, maxOpacity = 0.24 } = {}) {
  // Soft radial-gradient translucent rising wisps (zero hard-edged paper circles!)
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const col = new THREE.Color(color);
  const r = Math.round(col.r * 255);
  const gCh = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, `rgba(${r},${gCh},${b},0.85)`);
  grad.addColorStop(0.5, `rgba(${r},${gCh},${b},0.34)`);
  grad.addColorStop(1, `rgba(${r},${gCh},${b},0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const geo = new THREE.PlaneGeometry(0.95, 0.95);
  const items = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: maxOpacity,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    g.add(m);
    items.push({ m, mat, offset: i / count, wobble: rng() * Math.PI * 2 });
  }
  g.userData.update = (tCam) => {
    for (const it of items) {
      const u = (tCam * 0.24 + it.offset) % 1.0;
      const y = origin[1] + u * 5.0;
      const x = origin[0] + Math.sin(u * 4.5 + it.wobble) * (0.18 + u * 0.45) + u * 0.42;
      const s = 0.42 + u * 1.35;
      it.m.position.set(x, y, origin[2] - u * 0.15);
      it.m.scale.setScalar(s);
      it.mat.opacity = Math.sin(u * Math.PI) * maxOpacity;
    }
  };
  return g;
}
