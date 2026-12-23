// Stylized elastic sphere-cluster cartoon dust puffs (S01 throne pop, sign slams)
import * as THREE from "three";
import { clamp, easeOutCubic, mulberry32 } from "../clock.js";

export function createDustPuffBurst({ count = 12, color = 0xf4ecd8, spread = 2.0, seed = 19 } = {}) {
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  const geo = new THREE.SphereGeometry(0.28, 10, 8);
  const mat = new THREE.MeshBasicMaterial({ color });

  const puffs = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    const side = i % 2 === 0 ? -1 : 1;
    const vx = side * (0.55 + rng() * 0.95) * spread;
    const vy = (0.1 + rng() * 0.65) * spread * 0.5;
    const vz = (rng() - 0.5) * 0.6;
    const maxScale = 0.6 + rng() * 0.95;
    m.visible = false;
    g.add(m);
    puffs.push({ m, vx, vy, vz, maxScale, delay: rng() * 0.08 });
  }

  g.userData.updateBurst = (tCam, triggerTime, duration = 0.72) => {
    const dt = tCam - triggerTime;
    if (dt <= 0 || dt > duration + 0.1) {
      for (const p of puffs) p.m.visible = false;
      return;
    }
    for (const p of puffs) {
      const u = clamp((dt - p.delay) / duration, 0, 1);
      if (u <= 0 || u >= 1) {
        p.m.visible = false;
        continue;
      }
      p.m.visible = true;
      const move = easeOutCubic(u);
      // Fast pop in, smooth shrink out
      const sc = u < 0.25 ? (u / 0.25) * p.maxScale : Math.pow(1 - (u - 0.25) / 0.75, 1.4) * p.maxScale;
      p.m.position.set(p.vx * move, p.vy * move, p.vz * move);
      p.m.scale.setScalar(Math.max(0.001, sc));
    }
  };
  return g;
}
