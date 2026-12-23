// Set 2: Procedural Voronoi-Faceted Glowing Low-Poly Sun (S10 — frame_0015s.jpg)
// Features: custom Voronoi cellular GLSL shader on 3D sphere, dark sunspot craters,
// multi-layer jagged corona spike rings, curved glowing 3D plasma loop arcs, ejected fireball trail, and dark planet.

import * as THREE from "three";
import { flatMat, emissiveMat } from "./materials.js";
import { createStarfield } from "./props_common.js";
import { mulberry32 } from "../clock.js";

const VoronoiSunShader = {
  uniforms: {
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vPos;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPos = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vPos;

    // 3D deterministic hash for crisp low-poly Voronoi solar granulation cells
    vec3 hash3(vec3 p) {
      p = vec3(
        dot(p, vec3(127.1, 311.7, 74.7)),
        dot(p, vec3(269.5, 183.3, 246.1)),
        dot(p, vec3(113.5, 271.9, 124.6))
      );
      return fract(sin(p) * 43758.5453123);
    }

    vec2 voronoi3D(vec3 x) {
      vec3 n = floor(x);
      vec3 f = fract(x);
      float md = 8.0;
      float cellId = 0.0;
      for (int k = -1; k <= 1; k++) {
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec3 g = vec3(float(i), float(j), float(k));
            vec3 o = hash3(n + g);
            o = 0.5 + 0.42 * sin(uTime * 0.9 + 6.2831 * o);
            vec3 r = g + o - f;
            float d = dot(r, r);
            if (d < md) {
              md = d;
              cellId = fract(sin(dot(n + g, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
            }
          }
        }
      }
      return vec2(sqrt(md), cellId);
    }

    void main() {
      vec3 p = vPos * 10.5;
      vec2 v = voronoi3D(p);
      float cid = v.y;

      // Quantized Rover Explains solar palette: burnt orange -> vivid orange -> amber -> hot cream-yellow
      vec3 colDeep = vec3(0.76, 0.24, 0.06);
      vec3 colMid  = vec3(0.92, 0.41, 0.09);
      vec3 colHot  = vec3(0.98, 0.67, 0.18);
      vec3 colPeak = vec3(1.00, 0.95, 0.72);

      vec3 col = colDeep;
      if (cid > 0.86) col = colPeak;
      else if (cid > 0.56) col = colHot;
      else if (cid > 0.25) col = colMid;

      // Slight dark edge between Voronoi tiles for crisp faceted granulation
      float edge = smoothstep(0.45, 0.68, v.x);
      col = mix(col, colDeep * 0.75, edge * 0.55);

      // Dark hexagonal-style sunspots matching frame_0015s.jpg
      float spot1 = length(vPos - normalize(vec3(-0.34, -0.05, 0.93)));
      float spot2 = length(vPos - normalize(vec3(-0.18, -0.26, 0.94)));
      float spot3 = length(vPos - normalize(vec3(0.45, -0.58, 0.67)));
      float spot = min(spot1 / 0.19, min(spot2 / 0.11, spot3 / 0.13));
      if (spot < 1.0) {
        col = spot < 0.55 ? vec3(0.14, 0.06, 0.03) : vec3(0.42, 0.14, 0.05);
      }

      // Bright golden limb rim glow (strictly clamped to prevent pow(negative) NaN in bloom!)
      float rim = clamp(1.0 - clamp(vNormal.z, 0.0, 1.0), 0.0, 1.0);
      col += vec3(1.0, 0.72, 0.25) * pow(rim + 0.0001, 2.2) * 0.58;
      col = clamp(col, vec3(0.0), vec3(1.35));

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export function createVoronoiSunSet() {
  const root = new THREE.Group();

  const stars = createStarfield({ count: 220, width: 38, height: 22, z: -10, seed: 91 });
  root.add(stars);

  const sunGroup = new THREE.Group();
  root.add(sunGroup);

  // Concentric warm radial glow halos behind Sun
  for (const [r, col, op, z] of [
    [5.8, 0x3a0c05, 0.45, -1.6],
    [4.8, 0x5c1406, 0.42, -1.4],
    [3.9, 0x8f2608, 0.40, -1.2],
  ]) {
    const halo = new THREE.Mesh(new THREE.CircleGeometry(r, 32), emissiveMat(col, 1, op));
    halo.position.z = z;
    sunGroup.add(halo);
  }

  // Multi-layer jagged triangular corona spike rings (matches frame_0015s.jpg!)
  const makeSpikeRing = (count, innerR, maxOuterR, color, z, seed) => {
    const rng = mulberry32(seed);
    const shape = new THREE.Shape();
    for (let i = 0; i < count * 2; i++) {
      const a = (i / (count * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? innerR : innerR + (maxOuterR - innerR) * (0.45 + rng() * 0.65);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), emissiveMat(color));
    m.position.z = z;
    return m;
  };

  const spikesOuter = makeSpikeRing(26, 2.75, 5.4, 0xb82e0a, -0.95, 11);
  const spikesMid = makeSpikeRing(34, 2.55, 4.1, 0xe85a14, -0.65, 22);
  const spikesInner = makeSpikeRing(42, 2.45, 3.35, 0xffaa2b, -0.35, 33);
  sunGroup.add(spikesOuter, spikesMid, spikesInner);

  // Curved glowing magnetic plasma prominence loops arching off the sun's limb
  const makePlasmaLoop = (angle, radius, size, z) => {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -size * 0.55, 0),
      new THREE.Vector3(size * 0.85, -size * 0.42, 0),
      new THREE.Vector3(size * 1.05, 0, 0),
      new THREE.Vector3(size * 0.82, size * 0.45, 0),
      new THREE.Vector3(0, size * 0.55, 0),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.14, 6, false), emissiveMat(0xff6b1a)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.065, 6, false), emissiveMat(0xffe791)));
    g.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
    g.rotation.z = angle;
    return g;
  };
  const loops = [
    makePlasmaLoop(0.65, 2.38, 1.35, -0.15),
    makePlasmaLoop(-1.15, 2.38, 1.15, -0.15),
    makePlasmaLoop(2.65, 2.38, 0.95, -0.15),
  ];
  for (const l of loops) sunGroup.add(l);

  // Ejected solar flare fireball trail on left (frame_0015s.jpg)
  const flareGroup = new THREE.Group();
  for (const [fx, fy, fr] of [[-4.1, 0.65, 0.34], [-4.65, 0.86, 0.25], [-5.1, 0.95, 0.17], [-5.5, 0.85, 0.10]]) {
    const fb = new THREE.Mesh(new THREE.CircleGeometry(fr, 10), emissiveMat(0xff6818));
    fb.position.set(fx, fy, 0.1);
    const core = new THREE.Mesh(new THREE.CircleGeometry(fr * 0.55, 10), emissiveMat(0xffe785));
    core.position.set(fx, fy, 0.12);
    flareGroup.add(fb, core);
  }
  sunGroup.add(flareGroup);

  // Core Voronoi 3D Sun Sphere
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: VoronoiSunShader.vertexShader,
    fragmentShader: VoronoiSunShader.fragmentShader,
  });
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(2.62, 48, 36), sunMat);
  sunGroup.add(sunSphere);

  // Tiny shadowed dark rocky planet bottom-left
  const tinyPlanet = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), flatMat(0x40261b));
  tinyPlanet.position.set(-4.7, -2.5, 0.6);
  root.add(tinyPlanet);

  // Orbiting hot embers
  const emberGroup = new THREE.Group();
  const rng = mulberry32(73);
  for (let i = 0; i < 65; i++) {
    const a = rng() * Math.PI * 2;
    const r = 3.0 + rng() * 2.8;
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.03 + rng() * 0.04, 6), emissiveMat(0xffe07d));
    e.position.set(Math.cos(a) * r, Math.sin(a) * r, (rng() - 0.5) * 1.2);
    emberGroup.add(e);
  }
  sunGroup.add(emberGroup);

  return {
    root,
    update(tCam) {
      stars.userData.updateStars(tCam);
      sunMat.uniforms.uTime.value = tCam * 1.4;
      sunSphere.rotation.y = tCam * 0.16;
      spikesOuter.rotation.z = tCam * 0.05;
      spikesMid.rotation.z = -tCam * 0.08;
      spikesInner.rotation.z = tCam * 0.11;
      emberGroup.rotation.z = tCam * 0.07;
      tinyPlanet.rotation.y = tCam * 0.35;
    },
  };
}
