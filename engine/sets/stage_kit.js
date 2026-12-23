/**
 * Compact Stage Kit (`engine/sets/stage_kit.js`)
 * Ergonomic, zero-boilerplate 3D + Multiplane 2.5D Canvas helpers for story-native sets.
 * Promoted from proven one-shot Chapter 5–7 production patterns so any new chapter or
 * brand-new superhero/history episode stays concise (~80–130 lines per multi-mode set).
 */
import * as THREE from "three";
import { flatMat, emissiveMat } from "./materials.js";
import {
  createCanvasTableau,
  createHeroInsertCard,
  createMultiplaneWall,
  createMicroClutterStrip,
  createSkyVistaLayer,
} from "./prefabs.js";

export { THREE as T, flatMat, emissiveMat };
export const glow = emissiveMat;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// --- 3D Placement & Geometry Primitives ---

export function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}

export const group = (parent, x = 0, y = 0, z = 0) => put(parent, new THREE.Group(), x, y, z);

export function shape(parent, geometry, colorOrMat, x = 0, y = 0, z = 0) {
  const mat = colorOrMat && colorOrMat.isMaterial ? colorOrMat : flatMat(colorOrMat);
  return put(parent, new THREE.Mesh(geometry, mat), x, y, z);
}

export const box = (p, c, x, y, z, w, h, d) => shape(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
export const drum = (p, c, x, y, z, rTop, h, rBot = rTop, segs = 32) =>
  shape(p, new THREE.CylinderGeometry(rTop, rBot, h, segs), c, x, y, z);
export const ring = (p, c, x, y, z, r, tube = 0.025) =>
  shape(p, new THREE.TorusGeometry(r, tube, 8, 64), c, x, y, z);

export function ball(p, c, x, y, z, rx, ry = rx, rz = rx) {
  const mesh = shape(p, new THREE.SphereGeometry(1, 24, 16), c, x, y, z);
  mesh.scale.set(rx, ry, rz);
  return mesh;
}

export function floor(p, color, width = 30, depth = 22) {
  return box(p, color, 0, -0.105, 0, width, 0.2, depth);
}

// --- Multiplane 2.5D Backdrops & Illustrated Canvas2D Layers ---

export function wall(p, style, color, z = -4, { width = 20, height = 8, lightPool = { x: 0.53, y: 0.36 } } = {}) {
  return put(p, createMultiplaneWall({ style, width, height, baseColor: color, lightPool }), 0, height * 0.475, z);
}

export function vista(p, theme, { width = 42, height = 18, y = 4, z = -10 } = {}) {
  return put(p, createSkyVistaLayer({ width, height, theme }), 0, y, z);
}

export function trim(p, kind, y, z, { width = 12, height = 1.2 } = {}) {
  return put(p, createMicroClutterStrip({ width, height, kind }), 0, y, z);
}

export function panel(p, x, y, z, w, h, drawCustom) {
  return put(p, createHeroInsertCard({ width: w, height: h, drawCustom }), x, y, z);
}

/**
 * Auto-aspect-ratio procedural Canvas2D plate layered in 3D space.
 * Always disables depthWrite on transparent planes so layered flames/silhouettes/VFX
 * never cut black alpha-box holes through background layers.
 */
export function art(p, x, y, z, w, h, drawFn, res = 768) {
  const texH = Math.max(64, Math.round((res * h) / Math.max(0.01, w)));
  const plane = put(p, createCanvasTableau({ width: w, height: h, texW: res, texH, drawFn, transparent: true }), x, y, z);
  plane.material.depthWrite = false;
  return plane;
}

export function title(ctx, w, h, text, ink, bg) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ink;
  ctx.lineWidth = w * 0.018;
  ctx.strokeRect(0.03 * w, 0.055 * h, 0.94 * w, 0.89 * h);
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.round(0.56 * h)}px Georgia`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h * 0.54, 0.85 * w);
}

export function poly(ctx, color, pts) {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

export function disk(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- Deterministic Animated VFX Prefabs (Zero Raw 3D Primitive Slop) ---

/** Vertical luminous beam (ascension pillar, teleport shaft, champion spotlight) with rising motes */
export function lightColumn(p, x, z, { rgb = "255,217,102", moteColor = "#fffae8", width = 2.8, height = 7.4 } = {}) {
  const column = art(
    p,
    x,
    height * 0.493,
    z,
    width,
    height,
    (c, w, h, t) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      const stops = [
        [0, 0], [0.12, 0.08], [0.22, 0.51], [0.26, 0.94], [0.29, 0.73],
        [0.5, 0.94], [0.71, 0.73], [0.74, 0.94], [0.78, 0.51], [0.88, 0.08], [1, 0],
      ];
      for (const [pos, a] of stops) g.addColorStop(pos, `rgba(${rgb},${a})`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = moteColor;
      for (let i = 0; i < 96; i++) {
        const mx = w * (0.5 + 0.44 * Math.sin(i * 57));
        const my = h - ((i * 271 + t * (120 + (i % 17) * 13)) % h);
        c.fillRect(mx, my, 1 + (i % 3), 7 + (i % 19));
      }
    },
    384
  );
  column.visible = false;
  return (active, t, strength = 1) => {
    column.visible = Boolean(active);
    if (active) {
      column.scale.x = strength;
      column.userData.redraw(t);
    }
  };
}

/** Rotating mystic/cosmic sigil mandala */
export function spell(p, x, y, z, color, size = 2.8) {
  return art(
    p,
    x,
    y,
    z,
    size,
    size,
    (c, w, h, t) => {
      c.save();
      c.translate(w / 2, h / 2);
      c.rotate(t * 0.54);
      c.strokeStyle = color;
      c.shadowColor = color;
      c.shadowBlur = 13;
      for (const r of [117, 194, 266, 285]) {
        c.lineWidth = r === 194 ? 9 : 4;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();
      }
      for (let i = 0; i < 18; i++) {
        c.rotate(Math.PI / 9);
        c.beginPath();
        c.moveTo(0, -314);
        c.lineTo(55, -180);
        c.lineTo(-81, -138);
        c.stroke();
        disk(c, "#fffde0", 0, -236, 7);
      }
      c.restore();
    },
    512
  );
}

/** Deterministic travelling energy bolt -> starburst impact burst evaluated purely from age = t - impactTime */
export function spellImpact(root, fromX, toX, ink = "#ffcc53", { y = 1.08, z = 0.33, travelDur = 0.3, burstDur = 0.38 } = {}) {
  const plane = art(
    root,
    0,
    y,
    z,
    1.41,
    1.41,
    (ctx, w, h, age) => {
      const k = clamp(age / burstDur);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.globalAlpha = 1 - k * k;
      ctx.shadowBlur = 16;
      ctx.shadowColor = ink;
      if (age < 0) {
        disk(ctx, ink, 0, 0, 30);
        disk(ctx, "#fffddc", 0, 0, 14);
        for (let j = 0; j < 5; j++) {
          disk(ctx, ink, -33 - 17 * j, 9 * Math.sin(age * 19 + j), Math.max(2, 10 - j * 1.5));
        }
      } else {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 0, 35 + 90 * k, 0, Math.PI * 2);
        ctx.stroke();
        for (let j = 0; j < 13; j++) {
          ctx.rotate((Math.PI * 2) / 13);
          const d = 23 + 117 * k;
          poly(ctx, j % 2 ? ink : "#fffbd9", [
            [d - 19, -10],
            [d + 74 * (1 - k) * (1 + (j % 3) * 0.32), 0],
            [d - 19, 10],
          ]);
        }
        disk(ctx, "#fffacc", 0, 0, 39 * (1 - k));
      }
      ctx.restore();
    },
    384
  );
  plane.visible = false;
  return (age) => {
    plane.visible = age >= -travelDur && age < burstDur;
    if (!plane.visible) return;
    const k = clamp(1 + age / travelDur);
    plane.position.x = fromX + (toX - fromX) * k;
    plane.position.y = y - 0.18 * k + 0.12 * Math.sin(k * Math.PI);
    plane.userData.redraw(age);
  };
}

// --- Non-Destructive Set Decorator & Sculta Sightline Helpers ---

/**
 * Wrap any existing set factory with chapter-specific props/screens/overlays
 * without mutating earlier chapters' shared set definitions.
 * `enhanceFn(scene)` may return an extra `(tCam, tRig, opts) => void` updater.
 */
export function decorateSet(baseFactory, enhanceFn) {
  return (...args) => {
    const scene = baseFactory(...args);
    const extraUpdate = enhanceFn(scene);
    return {
      ...scene,
      update(tCam, tRig, opts = {}) {
        scene.update(tCam, tRig, opts);
        if (typeof extraUpdate === "function") extraUpdate(tCam, tRig, opts);
      },
    };
  };
}

/**
 * Part front upright bars/struts of a loaded Sculta cage/chamber/cockpit `.glb`
 * so an actor standing inside has a 100% clear sightline to their face.
 */
export function widenFrontSightline(model, leftNameRe, rightNameRe, delta = 0.17) {
  model.traverse((obj) => {
    if (!obj.name) return;
    if (leftNameRe.test(obj.name)) obj.position.x -= delta;
    else if (rightNameRe.test(obj.name)) obj.position.x += delta;
  });
  return model;
}
