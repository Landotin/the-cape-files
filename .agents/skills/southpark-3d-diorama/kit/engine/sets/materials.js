// Procedural CanvasTexture material factory — ZERO external images, ZERO AI art!
// Generates clean matte flat-shaded textures with subtle Rover Explains architectural seams
// (stone bricks, cobblestone pavers, wood planks, marble tiles, tent rug, snow/grass speckles).

import * as THREE from "three";
import { mulberry32 } from "../clock.js";

const _cache = new Map();

function makeTex(key, w, h, drawFn, repeatX = 1, repeatY = 1) {
  if (_cache.has(key)) return _cache.get(key);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  _cache.set(key, tex);
  return tex;
}

export function flatMat(hex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness ?? 0.86,
    metalness: opts.metalness ?? 0.04,
    flatShading: opts.flatShading ?? true,
    side: opts.side ?? THREE.FrontSide,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

export function metalMat(hex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness ?? 0.34,
    metalness: opts.metalness ?? 0.62,
    flatShading: opts.flatShading ?? true,
    side: opts.side ?? THREE.FrontSide,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

export function emissiveMat(hex, intensity = 1.0, opacity = 1.0) {
  return new THREE.MeshBasicMaterial({
    color: hex,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
  });
}

export function castleStoneMat(baseHex = "#515564", seamHex = "#3E4250", repeatX = 4, repeatY = 3) {
  const tex = makeTex(`stone_${baseHex}_${seamHex}_${repeatX}_${repeatY}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const rng = mulberry32(101);
    const rows = 8;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = (rng() - 0.5) * 14;
        ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
        ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 3;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rh);
      ctx.lineTo(w, r * rh);
      ctx.stroke();
      const off = (r % 2) * (cw * 0.5);
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cw + off, r * rh);
        ctx.lineTo(c * cw + off, (r + 1) * rh);
        ctx.stroke();
      }
    }
  }, repeatX, repeatY);

  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.90, metalness: 0.03 });
}

export function cobbleMat(repeatX = 7, repeatY = 7) {
  const tex = makeTex(`cobble_${repeatX}_${repeatY}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#8C877E";
    ctx.fillRect(0, 0, w, h);
    const rng = mulberry32(303);
    const rows = 14;
    const cols = 8;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 138 + Math.round((rng() - 0.5) * 26);
        ctx.fillStyle = `rgb(${v + 4},${v},${v - 7})`;
        ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
  }, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 });
}

export function marbleFloorMat(repeatX = 6, repeatY = 6) {
  const tex = makeTex(`marble_${repeatX}_${repeatY}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#EAE7DC";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D4D0C2";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      const p = (w / 4) * i;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }
  }, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.08 });
}

export function woodPlankMat(baseHex = "#7A583B", seamHex = "#5A3D26", repeatX = 3, repeatY = 3) {
  const tex = makeTex(`wood_${baseHex}_${repeatX}_${repeatY}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const rows = 6;
    const rh = h / rows;
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 3;
    for (let r = 0; r < rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke();
    }
  }, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.84, metalness: 0.04 });
}

export function tentRugMat() {
  const tex = makeTex("tent_rug", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#9C1E2C";
    ctx.fillRect(0, 0, w, h);
    // Fringed cream edges on top & bottom
    ctx.fillStyle = "#EFE6D4";
    for (let x = 8; x < w; x += 22) {
      ctx.fillRect(x, 0, 10, 22);
      ctx.fillRect(x, h - 22, 10, 22);
    }
    // Gold geometric border frame
    ctx.strokeStyle = "#E7BE58";
    ctx.lineWidth = 14;
    ctx.strokeRect(48, 54, w - 96, h - 108);
    ctx.lineWidth = 5;
    ctx.strokeRect(72, 78, w - 144, h - 156);
    // Center subtle medallion
    ctx.fillStyle = "#871724";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 118);
    ctx.lineTo(w * 0.68, h * 0.5);
    ctx.lineTo(w * 0.5, h - 118);
    ctx.lineTo(w * 0.32, h * 0.5);
    ctx.closePath();
    ctx.fill();
  });
  return new THREE.MeshLambertMaterial({ map: tex });
}

export function wallTapestryMat() {
  const tex = makeTex("wall_tapestry", 256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#992130";
    ctx.fillRect(0, 0, w, h - 46);
    ctx.fillStyle = "#E8C052";
    ctx.fillRect(0, 16, w, 14);
    ctx.fillRect(0, h - 108, w, 16);
    ctx.fillRect(0, h - 76, w, 14);
    // Teal geometric diamond emblem
    ctx.fillStyle = "#2A6B78";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 92);
    ctx.lineTo(w * 0.84, 185);
    ctx.lineTo(w * 0.5, 278);
    ctx.lineTo(w * 0.16, 185);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#E8C052";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 134);
    ctx.lineTo(w * 0.68, 185);
    ctx.lineTo(w * 0.5, 236);
    ctx.lineTo(w * 0.32, 185);
    ctx.closePath();
    ctx.fill();
    // Bottom fringe tassels
    ctx.fillStyle = "#EDE6D6";
    for (let x = 14; x < w; x += 22) {
      ctx.fillRect(x, h - 46, 8, 44);
    }
  });
  return new THREE.MeshLambertMaterial({ map: tex, transparent: true });
}
