// Bespoke Chapter 3 Set: Hospital Clinic Ward, Sink Mirror Reflection & Dream Cloud Backdrop
// Supports 3 modes:
//   - "ward"   (S102, S103, S105, S108, S109, S113): Mint tiled hospital wall, bright leafy window, iron medical bed,
//              IV nightstand w/ bottles & pitcher, telemetry graph frame, silver radiator, folding privacy screen!
//   - "mirror" (S106, S107): Tiled washroom sink + dual brass taps + wooden-framed mirror reflecting unbandaged/scarred face!
//   - "dream"  (S85, S111): Soft pastel layered clouds + twinkling golden four-point sparkles!

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, marbleFloorMat } from "../../../engine/sets/materials.js";
import { createLowPolyCloud } from "../../../engine/sets/props_common.js";
import { createPaintedVistaPlane, createSunbeamShaft, createRadialSunburst } from "../../../engine/sets/prefabs.js";

function createHeartChartMat() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F5F2EA";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "#C8C2B6";
  ctx.lineWidth = 2;
  for (let x = 24; x < 240; x += 32) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 172); ctx.stroke(); }
  ctx.strokeStyle = "#B83834";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, 148); ctx.lineTo(78, 128); ctx.lineTo(118, 72); ctx.lineTo(156, 108); ctx.lineTo(222, 42);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

export function createHospitalClinicSet() {
  const root = new THREE.Group();

  // ================= MODE A: HOSPITAL CLINIC WARD (S102..S113) =================
  const wardGroup = new THREE.Group();
  root.add(wardGroup);

  // Checkered hospital floor + pale mint plaster wall + tiled lower wainscoting
  wardGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 18), marbleFloorMat(8, 6)).rotateX(-Math.PI * 0.5));
  wardGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 10), flatMat(0xdcece2)).translateY(4.8).translateZ(-3.2));
  wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(24, 1.55, 0.12), flatMat(0x9fb0a8)).translateY(0.78).translateZ(-3.12));

  // Wide bright sunny window looking onto a painted lush courtyard vista (ZERO pasted pine cones!)
  const vista = createPaintedVistaPlane({ width: 6.4, height: 3.35, mode: "campus_sunny" });
  vista.position.set(0.4, 3.15, -3.12);
  wardGroup.add(vista);
  const winBar = flatMat(0xf4f7f5);
  wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 0.22), winBar).translateX(0.4).translateY(1.54).translateZ(-2.96));
  wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 0.18), winBar).translateX(0.4).translateY(4.78).translateZ(-2.96));
  wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 0.12), winBar).translateX(0.4).translateY(3.15).translateZ(-2.98));
  for (const wx of [-2.75, -0.65, 1.45, 3.55]) {
    wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.25, 0.14), winBar).translateX(wx).translateY(3.15).translateZ(-2.98));
  }
  // Soft diagonal hospital sunlight shafts spilling across the ward
  for (const [sx, sy] of [[-1.0, 2.35], [1.4, 2.35]]) {
    const beam = createSunbeamShaft({ width: 1.75, height: 5.2, color: 0xfffce6, opacity: 0.085, tilt: 0.24 });
    beam.position.set(sx, sy, -1.85);
    wardGroup.add(beam);
  }

  // Framed telemetry graph + wall clock + ribbed silver radiator
  wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.45, 0.08), flatMat(0x523622)).translateX(-3.85).translateY(3.35).translateZ(-3.10));
  wardGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.25), createHeartChartMat()).translateX(-3.85).translateY(3.35).translateZ(-3.04));
  wardGroup.add(new THREE.Mesh(new THREE.RingGeometry(0.32, 0.38, 18), metalMat(0x464e52)).translateX(4.4).translateY(4.1).translateZ(-3.06));
  wardGroup.add(new THREE.Mesh(new THREE.CircleGeometry(0.32, 18), flatMat(0xf8faf8)).translateX(4.4).translateY(4.1).translateZ(-3.08));
  for (let rx = -3.3; rx <= -1.1; rx += 0.22) {
    wardGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.24), metalMat(0xaeb8bc)).translateX(rx).translateY(0.48).translateZ(-2.94));
  }

  // Hospital Rolling Metal Bed with clean white sheets, sky-blue blanket, plump pillow & nightstand (S102 REF!)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0.85, 0, -1.05);
  const chromeMat = metalMat(0xb2bec6);
  // Mattress + crisp white sheet base + chrome headboard/footboard
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 1.55), flatMat(0xf8fafb)).translateY(0.62));
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.12, 1.62), chromeMat).translateY(0.38));
  for (const [lx, lz] of [[-1.78, -0.72], [-1.78, 0.72], [1.78, -0.72], [1.78, 0.72]]) {
    bedGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), chromeMat).translateX(lx).translateY(0.21).translateZ(lz));
  }
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.38, 1.66), chromeMat).translateX(1.82).translateY(0.76));
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.98, 1.66), chromeMat).translateX(-1.82).translateY(0.56));
  // Soft sky-blue blanket draped over lower two-thirds + crisp folded white top sheet cuff
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.46, 1.62), flatMat(0x7fb4cc)).translateX(-0.55).translateY(0.68));
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 1.64), flatMat(0xffffff)).translateX(0.68).translateY(0.70));
  // Plump white pillow angled neatly against headboard
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.30, 1.25), flatMat(0xffffff));
  pillow.position.set(1.38, 0.96, 0);
  pillow.rotation.z = -0.32;
  bedGroup.add(pillow);
  // Low unobtrusive chrome guardrail bar + hooked chart clipboard at footboard
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.05), chromeMat).translateX(-0.15).translateY(0.96).translateZ(0.84));
  for (const px of [-0.95, -0.15, 0.65]) {
    bedGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), chromeMat).translateX(px).translateY(0.78).translateZ(0.84));
  }
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.34), flatMat(0x6e4a2e)).translateX(-1.90).translateY(0.74));
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.26), flatMat(0xf7f5ed)).translateX(-1.94).translateY(0.74));
  // Clean white bedside nightstand + water pitcher & medicine bottle
  bedGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.82), flatMat(0xf5f7f8)).translateX(2.65).translateY(0.52));
  bedGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 8), flatMat(0xc46b38)).translateX(2.50).translateY(1.16));
  bedGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.32, 8), flatMat(0xd8eef8)).translateX(2.84).translateY(1.22));
  wardGroup.add(bedGroup);

  // Standing cream privacy partition screen (`showScreen` S105!)
  const screenGroup = new THREE.Group();
  screenGroup.position.set(-2.35, 0, -0.95);
  screenGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 0.12), flatMat(0x583c26)).translateY(1.25));
  screenGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.95, 0.16), flatMat(0xf0eadc)).translateY(1.32));
  wardGroup.add(screenGroup);

  // ================= MODE B: BATHROOM SINK & MIRROR (S106, S107!) =================
  const mirrorGroup = new THREE.Group();
  root.add(mirrorGroup);
  mirrorGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 14), flatMat(0xd6e6dd)).rotateX(-Math.PI * 0.5));
  mirrorGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 10), flatMat(0xdcece2)).translateY(4.8).translateZ(-3.2));
  mirrorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(20, 1.75, 0.12), flatMat(0x9fb8ac)).translateY(0.88).translateZ(-3.12));

  // Left ceramic sink + brass taps + white hand towel on rack
  mirrorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 0.75), flatMat(0xf4f7f5)).translateX(-2.15).translateY(0.85).translateZ(-2.55));
  mirrorGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.85, 8), flatMat(0xe2e8e6)).translateX(-2.15).translateY(0.42).translateZ(-2.55));
  mirrorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.08), flatMat(0xfafafa)).translateX(-2.25).translateY(2.25).translateZ(-3.04));
  // Open wooden door edge & oak mirror frame around actor reflection!
  mirrorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.85, 3.65, 0.22), flatMat(0x6b472c)).translateX(-0.15).translateY(2.25).translateZ(-2.95));
  mirrorGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(2.45, 3.25), emissiveMat(0xa6b6be)).translateX(-0.15).translateY(2.25).translateZ(-2.82));

  // ================= MODE C: BRIGHT PASTEL DREAM CLOUDS + RADIANT SUNBURST (S85, S111!) =================
  const dreamGroup = new THREE.Group();
  root.add(dreamGroup);
  dreamGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(36, 22), emissiveMat(0xf8eefb)).translateY(4.5).translateZ(-11));
  const sunburst = createRadialSunburst({
    width: 18,
    height: 11,
    rays: 16,
    innerColor: "#FFFDF4",
    outerColor: "#F6D8F2",
    rayColor: "rgba(255, 224, 152, 0.72)",
  });
  sunburst.position.set(0, 1.85, -6.2);
  dreamGroup.add(sunburst);
  for (const [cx, cy, cz, sc, col] of [
    [-3.6, 0.8, -3.6, 2.0, 0xfff8fc],
    [3.6, 0.9, -3.5, 2.1, 0xfff8fc],
    [-2.4, 2.6, -4.6, 1.8, 0xf7eefa],
    [2.6, 2.5, -4.4, 1.9, 0xf7eefa],
    [0.0, 0.2, -3.2, 2.5, 0xf4e8fa],
  ]) {
    const cl = createLowPolyCloud(sc, col, 0xe8dcf5);
    cl.position.set(cx, cy, cz);
    dreamGroup.add(cl);
  }
  const dreamStars = [];
  for (const [sx, sy, sz] of [[-2.6, 3.4, -2.5], [2.4, 2.8, -2.2], [3.2, 1.2, -1.8], [-3.4, 1.6, -2.0]]) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), emissiveMat(0xfff49a));
    sp.position.set(sx, sy, sz);
    dreamGroup.add(sp);
    dreamStars.push(sp);
  }

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "ward"; // ward | mirror | dream
      wardGroup.visible = mode === "ward";
      mirrorGroup.visible = mode === "mirror";
      dreamGroup.visible = mode === "dream";

      if (mode === "ward") {
        bedGroup.visible = opts.showBed !== false;
        screenGroup.visible = Boolean(opts.showScreen);
      }
      if (mode === "dream") {
        for (let i = 0; i < dreamStars.length; i++) {
          const s = 0.8 + Math.sin(tCam * 4.5 + i * 1.4) * 0.3;
          dreamStars[i].scale.setScalar(s);
          dreamStars[i].rotation.z = tCam * 0.8;
        }
      }
    },
  };
}
