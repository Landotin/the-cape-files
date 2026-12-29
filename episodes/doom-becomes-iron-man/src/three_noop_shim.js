// Tiny zero-WebGL Canvas2D shim for `three` so CutoutCharacter & drawPassengerSilhouette
// run purely in Canvas2D on top of Bob v1.3.1 path-traced frames (ZERO Three.js / ZERO Sculta!).

class Vec {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
}
class Obj {
  constructor() {
    this.position = new Vec();
    this.rotation = new Vec();
    this.scale = new Vec(1, 1, 1);
    this.children = [];
    this.visible = true;
    this.userData = {};
  }
  add(...xs) { this.children.push(...xs); return this; }
}
export class Color { constructor(v = 0) { this.v = v; } setHex(v) { this.v = v; return this; } }
export class CanvasTexture {
  constructor(canvas) { this.image = canvas; this.needsUpdate = false; }
  dispose() {}
}
export class PlaneGeometry { constructor(w = 1, h = 1) { this.w = w; this.h = h; } translate() { return this; } }
export class BufferGeometry {}
export class MeshLambertMaterial { constructor(o = {}) { Object.assign(this, o); } }
export class MeshBasicMaterial { constructor(o = {}) { Object.assign(this, o); } }
export class MeshDepthMaterial { constructor(o = {}) { Object.assign(this, o); } }
export class Mesh extends Obj { constructor(g, m) { super(); this.geometry = g; this.material = m; } }
export class Group extends Obj {}
export const SRGBColorSpace = "srgb";
export const LinearMipmapLinearFilter = 0;
export const LinearFilter = 1;
export const DoubleSide = 2;
export const RGBADepthPacking = 3201;
