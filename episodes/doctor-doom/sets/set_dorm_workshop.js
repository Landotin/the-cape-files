// Bespoke Chapter 3 Set: Victor's College Dorm, Secret Portal Machine & Dean's Expulsion Office
// Supports 3 modes:
//   - "dorm" (S79, S80): Dorm cot bed, bookshelves, desk lamp, window overlooking ESU clock tower!
//   - "lab"  (S83, S84, S86, S93-S101): Heavy riveted brass Portal Ring, flanked by copper Tesla coils + glowing green orbs,
//            analog pressure dial + red throw lever (`leverDown`), wooden dorm doorway (`doorOpen`), and 4 portal states:
//            "off" | "charging" | "hell_rift" (Mephisto & pleading Cynthia inside gate + crackling lightning!) | "exploded" (charred smoke clouds!)
//   - "expulsion_office" (S104): Angry Dean behind mahogany "DEAN" desk framed by campus quad brick window!

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, woodPlankMat, tentRugMat } from "../../../engine/sets/materials.js";
import { createStylizedFlame } from "../../../engine/sets/props_common.js";
import { createAmbientMotes } from "../../../engine/vfx/particles.js";
import {
  createPaintedVistaPlane,
  createBookshelf,
  createBillowingSmoke,
  createCanvasTableau,
  createSunbeamShaft,
} from "../../../engine/sets/prefabs.js";

function createBlueprintMat(variant = 1) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#356BA0";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "rgba(235,245,255,0.22)";
  ctx.lineWidth = 1;
  for (let x = 20; x < 256; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke(); }
  for (let y = 20; y < 192; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  ctx.strokeStyle = "#F0F8FF";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 168);
  if (variant === 1) {
    ctx.beginPath(); ctx.arc(128, 96, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(128, 96, 26, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(128, 96); ctx.lineTo(128 + Math.cos(a) * 62, 96 + Math.sin(a) * 62); ctx.stroke();
    }
  } else {
    ctx.beginPath();
    for (let x = 28; x <= 228; x += 4) {
      const yy = 96 - Math.sin((x - 28) * 0.08) * 44;
      if (x === 28) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

function createDeanSignMat() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#52321E";
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = "#DCB848";
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 244, 52);
  ctx.fillStyle = "#E5C154";
  ctx.textAlign = "center";
  ctx.font = '700 32px "Cinzel", Georgia, serif';
  ctx.fillText("DEAN", 128, 43);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

export function createDormWorkshopSet() {
  const root = new THREE.Group();

  // ================= MODE A: COLLEGE DORM ROOM (S79, S80) =================
  const dormGroup = new THREE.Group();
  root.add(dormGroup);

  dormGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 16), woodPlankMat("#6B4E37", "#4D3624", 5, 4)).rotateX(-Math.PI * 0.5));
  const dRug = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), tentRugMat());
  dRug.rotation.x = -Math.PI * 0.5;
  dRug.position.set(-0.5, 0.02, 1.0);
  dormGroup.add(dRug);

  // Bright sunlit cream plaster dorm walls + warm oak wainscot molding (S79-S80 REF!)
  dormGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 10), flatMat(0xece2ce)).translateY(4.8).translateZ(-3.2));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(20, 1.35, 0.14), woodPlankMat("#745238", "#563B27", 6, 1)).translateY(0.68).translateZ(-3.12));

  // Dorm window framing painted sunlit ESU red-brick hall & clock tower outside (S79-S80 REF!)
  const dormVista = createPaintedVistaPlane({ width: 3.3, height: 2.6, mode: "campus_quad_brick" });
  dormVista.position.set(-1.45, 2.95, -3.14);
  dormGroup.add(dormVista);
  const mtn = flatMat(0x4a3222);
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 0.16), mtn).translateX(-1.45).translateY(1.65).translateZ(-3.04));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 0.14), mtn).translateX(-1.45).translateY(4.25).translateZ(-3.04));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.10, 0.10), mtn).translateX(-1.45).translateY(2.95).translateZ(-3.04));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.65, 0.10), mtn).translateX(-1.45).translateY(2.95).translateZ(-3.04));

  // Rich stocked mahogany dorm bookshelf + warm nightstand lamp pool + radiator
  const dormShelf = createBookshelf({ width: 1.9, height: 2.7, depth: 0.62, rows: 4, seed: 79 });
  dormShelf.position.set(-4.15, 0, -2.65);
  dormGroup.add(dormShelf);
  // Wooden nightstand + glowing warm desk lamp + PointLight
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.85), flatMat(0x4b2f1c)).translateX(-1.65).translateY(0.52).translateZ(-2.35));
  dormGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.38, 10), emissiveMat(0xfff0b2)).translateX(-1.65).translateY(1.42).translateZ(-2.35));
  const dormLampLight = new THREE.PointLight(0xffd282, 2.4, 9, 1.5);
  dormLampLight.position.set(-1.65, 1.65, -2.0);
  dormGroup.add(dormLampLight);
  // Wooden college bed frame with neat slate-blue folded blanket & pillow (right!)
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.52, 1.85), flatMat(0x4a2f1d)).translateX(2.45).translateY(0.32).translateZ(-2.15));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.38, 1.68), flatMat(0xf4f0e6)).translateX(2.45).translateY(0.75).translateZ(-2.15));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.42, 1.72), flatMat(0x365278)).translateX(2.95).translateY(0.78).translateZ(-2.15));
  dormGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 1.25), flatMat(0xf8f6f0)).translateX(0.92).translateY(1.02).translateZ(-2.15));

  // ================= MODE B: SECRET DIMENSIONAL PORTAL LAB (S83, S84, S86, S93-S101!) =================
  const labGroup = new THREE.Group();
  root.add(labGroup);

  labGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 18), woodPlankMat("#5A4232", "#402E22", 6, 4)).rotateX(-Math.PI * 0.5));
  const lRug = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.2), flatMat(0x7c2038));
  lRug.rotation.x = -Math.PI * 0.5;
  lRug.position.set(-1.6, 0.02, 1.4);
  labGroup.add(lRug);

  // Warm purple/plum curtained back lab wall + cyan mechanical blueprints + wooden left doorway!
  labGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 10), flatMat(0x7c6a74)).translateY(4.8).translateZ(-3.4));
  // Heavy striped purple curtains framing workshop alcove
  for (let cx = -1.2; cx <= 5.6; cx += 0.65) {
    labGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.52, 5.2, 0.14), flatMat(Math.round(cx * 2) % 2 === 0 ? 0x7c5876 : 0x6a4966)).translateX(cx).translateY(2.8).translateZ(-3.26));
  }
  // Left study desk & pinned cyan portal blueprints + warm work lamp illuminating blueprints!
  labGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 1.1), flatMat(0x68432a)).translateX(-2.25).translateY(0.48).translateZ(-2.3));
  labGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.28, 8), emissiveMat(0xb8f5c8)).translateX(-1.65).translateY(1.22).translateZ(-2.25));
  const deskLampLight = new THREE.PointLight(0xffe0a4, 2.2, 10, 1.4);
  deskLampLight.position.set(-1.65, 2.0, -1.6);
  labGroup.add(deskLampLight);
  labGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), createBlueprintMat(1)).translateX(-2.85).translateY(3.15).translateZ(-3.22));
  labGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), createBlueprintMat(2)).translateX(-1.55).translateY(3.15).translateZ(-3.22));

  // Pivoting wooden exit door on left (`doorOpen` for S96-S98 when Victor kicks Reed out!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-4.65, 0, -2.9);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.25, 0.14), woodPlankMat("#62412A", "#462C1A", 2, 3));
  doorLeaf.position.set(0.72, 1.62, 0);
  doorPivot.add(doorLeaf);
  doorPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), flatMat(0xe2bc4a)).translateX(1.25).translateY(1.48).translateZ(0.12));
  labGroup.add(doorPivot);
  // Warm hallway light rectangle revealed ONLY when door swings open!
  const doorHallGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.3), emissiveMat(0xf5e8c8)).translateX(-3.92).translateY(1.65).translateZ(-3.28);
  doorHallGlow.visible = false;
  labGroup.add(doorHallGlow);

  // --- GIANT CIRCULAR BRASS & STEEL DIMENSIONAL PORTAL RING (x = 1.9, z = -1.6) ---
  const portalGroup = new THREE.Group();
  portalGroup.position.set(1.95, 0, -1.65);
  labGroup.add(portalGroup);

  // Heavy dark iron base platform
  portalGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.48, 2.2), metalMat(0x28323e, { roughness: 0.48, metalness: 0.55 })).translateY(0.24));
  // Giant outer iron ring + metallic bronze riveted segments!
  const ringMat = metalMat(0x3a4856, { roughness: 0.38, metalness: 0.62 });
  const ringBronze = metalMat(0xc76b38, { roughness: 0.32, metalness: 0.68 });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.26, 10, 28), ringMat);
  outerRing.position.y = 2.45;
  portalGroup.add(outerRing);
  const bronzeRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.10, 8, 28), ringBronze);
  bronzeRing.position.y = 2.45;
  portalGroup.add(bronzeRing);

  // Bolt rivets & glowing indicator lights studded around portal perimeter!
  const rivetMat = metalMat(0xe4b848, { roughness: 0.28, metalness: 0.72 });
  const portalRivets = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rv = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.42), rivetMat);
    rv.position.set(Math.cos(a) * 2.05, 2.45 + Math.sin(a) * 2.05, 0.04);
    rv.rotation.z = a;
    portalGroup.add(rv);
    portalRivets.push(rv);
  }

  // Flanking Copper-Wound Tesla Coils topped with green plasma spheres!
  const plasmaOrbs = [];
  for (const sx of [-2.45, 2.45]) {
    portalGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 0.75), flatMat(0x2c3642)).translateX(sx).translateY(0.95));
    // Stacked copper rings
    for (let cy = 1.75; cy <= 3.15; cy += 0.22) {
      const coilRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), ringBronze);
      coilRing.rotation.x = Math.PI * 0.5;
      coilRing.position.set(sx, cy, 0);
      portalGroup.add(coilRing);
    }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), emissiveMat(0x69f28b));
    orb.position.set(sx, 3.65, 0);
    portalGroup.add(orb);
    plasmaOrbs.push(orb);
    // Red insulated high-voltage power cables arcing into portal ring
    const cable = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 5, 10, Math.PI * 0.65), flatMat(0xa82828));
    cable.position.set(sx * 0.85, 2.65, 0.1);
    portalGroup.add(cable);
  }

  // Analog Pressure Meter + Throw Lever Box beside portal base (clear of center stage!)
  const leverBox = new THREE.Group();
  leverBox.position.set(-2.25, 0, 0.35);
  leverBox.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.08, 0.58), flatMat(0x2c3642)).translateY(0.54));
  leverBox.add(new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), flatMat(0xf4eee0)).translateY(0.76).translateZ(0.30));
  const gaugeNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.02), flatMat(0xc82424));
  gaugeNeedle.position.set(0, 0.78, 0.32);
  leverBox.add(gaugeNeedle);
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.30, 1.08, 0);
  leverPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.60, 0.07), flatMat(0xb8c2ce)).translateY(0.30));
  leverPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), flatMat(0xc82828)).translateY(0.62));
  leverBox.add(leverPivot);
  portalGroup.add(leverBox);

  // Right Chemical Flask Rack (green glowing cylinders S84, S99-S101!)
  for (const [fx, col] of [[2.65, 0x6ef79a], [3.02, 0x62f295], [3.38, 0xa8f57c]]) {
    portalGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.65, 8), emissiveMat(col)).translateX(fx).translateY(1.15).translateZ(0.55));
  }

  // --- PORTAL INTERIOR STATES ---
  // 1) Swirling glowing green vortex disk (`charging`)
  const portalGreenGroup = new THREE.Group();
  portalGreenGroup.position.set(0, 2.45, -0.08);
  portalGreenGroup.add(new THREE.Mesh(new THREE.CircleGeometry(1.78, 28), emissiveMat(0x52c478, 1, 0.72)));
  const swirlRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.72, 24), emissiveMat(0xa6ffb8, 1, 0.88));
  swirlRing.position.z = 0.04;
  portalGreenGroup.add(swirlRing);
  portalGroup.add(portalGreenGroup);

  // 2) Illustrated High-Detail Blazing Hell Rift with Mephisto + Pleading Cynthia (`hell_rift`, S99-S100!)
  const portalHellGroup = new THREE.Group();
  portalHellGroup.position.set(0, 2.45, -0.04);
  portalHellGroup.add(new THREE.Mesh(new THREE.RingGeometry(1.62, 1.92, 32), emissiveMat(0x74ff9b)).translateZ(0.06));
  const hellTableau = createCanvasTableau({
    width: 3.55,
    height: 3.55,
    texW: 768,
    texH: 768,
    transparent: true,
    drawFn: (ctx, w, h, tRig) => {
      const cx = w * 0.5, cy = h * 0.5, rad = w * 0.47;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();

      // Fiery inferno radial gradient sky
      const bg = ctx.createRadialGradient(cx, cy + 40, 30, cx, cy, rad);
      bg.addColorStop(0, "#FF9A28");
      bg.addColorStop(0.45, "#B81D18");
      bg.addColorStop(1, "#3A080C");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Jagged volcanic hellscape rocks in background
      ctx.fillStyle = "#5A0D10";
      ctx.beginPath();
      ctx.moveTo(0, h); ctx.lineTo(130, 420); ctx.lineTo(240, 520); ctx.lineTo(410, 360); ctx.lineTo(580, 490); ctx.lineTo(w, 380); ctx.lineTo(w, h);
      ctx.closePath(); ctx.fill();

      const bob = Math.sin(tRig * 10) * 10;
      const wave = Math.sin(tRig * 12) * 18;

      // Towering Horned Crimson Demon Mephisto on left-center (looming & laughing!)
      ctx.save();
      ctx.translate(cx - 58, cy + 15 + bob * 0.5);
      // Dark flared demon cape
      ctx.fillStyle = "#48070B";
      ctx.beginPath();
      ctx.moveTo(-170, 210); ctx.quadraticCurveTo(-185, -30, -90, -145);
      ctx.lineTo(105, -145); ctx.quadraticCurveTo(190, -20, 175, 210); ctx.closePath(); ctx.fill();
      // Broad red muscular torso & claw arm reaching toward Cynthia
      ctx.fillStyle = "#C62220";
      ctx.beginPath(); ctx.ellipse(0, 85, 118, 130, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 34; ctx.strokeStyle = "#C62220"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(75, 25); ctx.quadraticCurveTo(145, -10, 185, 38); ctx.stroke();
      // Sculpted demon head + sweeping curved horns
      ctx.fillStyle = "#D42A24";
      ctx.beginPath(); ctx.ellipse(0, -85, 86, 94, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7D0E10";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 54, -135);
        ctx.quadraticCurveTo(s * 128, -205, s * 86, -248);
        ctx.quadraticCurveTo(s * 76, -182, s * 28, -155);
        ctx.closePath(); ctx.fill();
      }
      // Glowing yellow angled demon eyes + wicked jagged grin
      ctx.fillStyle = "#FFE858";
      ctx.beginPath(); ctx.moveTo(-54, -104); ctx.lineTo(-14, -84); ctx.lineTo(-46, -74); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(54, -104); ctx.lineTo(14, -84); ctx.lineTo(46, -74); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2E0608";
      ctx.beginPath(); ctx.arc(0, -40, 48, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#FFF4D2";
      for (let tx = -36; tx <= 30; tx += 16) {
        ctx.beginPath(); ctx.moveTo(tx, -38); ctx.lineTo(tx + 8, -20); ctx.lineTo(tx + 16, -38); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Pleading Trapped Cynthia reaching out from right side of hell gate!
      ctx.save();
      ctx.translate(cx + 150, cy + 75 - bob * 0.6);
      // Crimson dress + scarf
      ctx.fillStyle = "#9C2430";
      ctx.beginPath(); ctx.moveTo(-48, 165); ctx.lineTo(-28, 22); ctx.lineTo(28, 22); ctx.lineTo(48, 165); ctx.closePath(); ctx.fill();
      // Raised pleading arms
      ctx.strokeStyle = "#E5A074"; ctx.lineWidth = 18; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-26, 36); ctx.lineTo(-76, -18 + wave * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, 36); ctx.lineTo(74, -22 - wave * 0.4); ctx.stroke();
      // Head + golden headscarf + wide scared eyes & crying mouth
      ctx.fillStyle = "#E5A074";
      ctx.beginPath(); ctx.ellipse(0, -18, 42, 46, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#D8A638";
      ctx.beginPath(); ctx.arc(0, -24, 44, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#F5EFE4";
      ctx.beginPath(); ctx.ellipse(-14, -20, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, -20, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1E1412";
      ctx.beginPath(); ctx.arc(-14, -20, 5, 0, Math.PI * 2); ctx.arc(14, -20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3E0E14";
      ctx.beginPath(); ctx.ellipse(0, 6, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Roaring animated foreground flame tongues across bottom rim
      for (let i = 0; i < 9; i++) {
        const fx = 65 + i * 80;
        const fh = 125 + Math.sin(tRig * 14 + i * 1.4) * 34;
        ctx.fillStyle = i % 2 === 0 ? "#FF7B1A" : "#FFC83D";
        ctx.beginPath();
        ctx.moveTo(fx - 52, h);
        ctx.quadraticCurveTo(fx - 12, h - fh * 0.65, fx + Math.sin(tRig * 10 + i) * 16, h - fh);
        ctx.quadraticCurveTo(fx + 22, h - fh * 0.55, fx + 52, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
  });
  portalHellGroup.add(hellTableau);
  portalGroup.add(portalHellGroup);

  // Crackling jagged cyan/white lightning bolts arcing off Tesla coils (`hell_rift`)!
  const arcBolts = [];
  for (const sx of [-1, 1]) {
    const bg = new THREE.Group();
    bg.position.set(sx * 1.9, 3.0, 0.15);
    for (let k = 0; k < 4; k++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.05), emissiveMat(0x9cf0ff));
      seg.position.set(-sx * k * 0.28, (k % 2 === 0 ? 0.14 : -0.14), 0);
      seg.rotation.z = k % 2 === 0 ? -0.5 : 0.5;
      seg.userData.noShadow = true;
      bg.add(seg);
    }
    portalGroup.add(bg);
    arcBolts.push(bg);
  }

  // 3) Post-Explosion Translucent Billowing Smoke Plumes + Blast Flash (`exploded`, S101 — ZERO dark rock balls!)
  const smokeGroup = createBillowingSmoke({
    count: 16,
    colorInner: "rgba(92, 98, 110, 0.88)",
    colorMid: "rgba(56, 62, 72, 0.55)",
    radius: 2.35,
    seed: 101,
  });
  smokeGroup.position.set(0, 2.65, 0.28);
  const blastFlash = new THREE.Mesh(
    new THREE.CircleGeometry(1.95, 24),
    emissiveMat(0xffd278, 1, 0.55)
  );
  blastFlash.position.z = -0.15;
  blastFlash.userData.noShadow = true;
  smokeGroup.add(blastFlash);
  portalGroup.add(smokeGroup);

  const labLight = new THREE.PointLight(0x7aff9e, 0, 14, 1.4);
  labLight.position.set(1.95, 2.5, 0.8);
  labGroup.add(labLight);

  // ================= MODE C: DEAN EXPULSION OFFICE (S104!) =================
  const expelGroup = new THREE.Group();
  root.add(expelGroup);
  expelGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 16), woodPlankMat("#563B27", "#3B2718", 5, 4)).rotateX(-Math.PI * 0.5));
  const eRug = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 3.2), tentRugMat());
  eRug.rotation.x = -Math.PI * 0.5;
  eRug.position.set(0, 0.02, 1.2);
  expelGroup.add(eRug);
  // Warm wood-paneled back wall framing wide sunlit arched window looking out at ESU red-brick hall + clocktower!
  expelGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 10), woodPlankMat("#5B3D28", "#422B1B", 6, 4)).translateY(4.8).translateZ(-3.55));
  const deanVista = createPaintedVistaPlane({ width: 5.4, height: 3.4, mode: "campus_quad_brick" });
  deanVista.position.set(-0.2, 3.05, -3.48);
  expelGroup.add(deanVista);
  const dWinFrame = flatMat(0xf2ece0);
  expelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.18), dWinFrame).translateX(-0.2).translateY(1.36).translateZ(-3.40));
  expelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.18), dWinFrame).translateX(-0.2).translateY(4.74).translateZ(-3.40));
  for (const wx of [-2.9, -1.1, 0.7, 2.5]) {
    expelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.4, 0.14), dWinFrame).translateX(wx).translateY(3.05).translateZ(-3.40));
  }
  const officeBeam = createSunbeamShaft({ width: 2.6, height: 5.5, color: 0xfff5d4, opacity: 0.075, tilt: 0.18 });
  officeBeam.position.set(-0.2, 2.6, -2.2);
  expelGroup.add(officeBeam);
  // Stocked mahogany bookcases flanking the Dean's window + grandfather clock left!
  for (const [bx, sd] of [[-4.2, 104], [3.8, 105]]) {
    const sh = createBookshelf({ width: 2.2, height: 4.1, depth: 0.65, rows: 5, woodColor: 0x4f321e, seed: sd });
    sh.position.set(bx, 0, -3.10);
    expelGroup.add(sh);
  }
  // Mahogany `"DEAN"` desk centered in room + desk top molding + brass desk lamp
  expelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.12, 1.35), woodPlankMat("#5A3822", "#402616", 3, 2)).translateY(0.56).translateZ(-0.6));
  expelGroup.add(new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.10, 1.48), flatMat(0x6b4329)).translateY(1.14).translateZ(-0.6));
  expelGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.30), createDeanSignMat()).translateY(0.84).translateZ(0.10));
  expelGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.38, 8), metalMat(0xdcb448)).translateX(-1.55).translateY(1.36).translateZ(-0.55));
  expelGroup.add(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 8), flatMat(0x2d8b4e, { emissive: 0x35c972, emissiveIntensity: 0.45 })).translateX(-1.55).translateY(1.58).translateZ(-0.55));

  const motes = createAmbientMotes({ count: 30, bounds: [9, 5, 5], origin: [0, 2.4, -0.5], color: 0xffe4bd, size: 0.024, seed: 830 });
  root.add(motes);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "lab"; // dorm | lab | expulsion_office
      dormGroup.visible = mode === "dorm";
      labGroup.visible = mode === "lab";
      expelGroup.visible = mode === "expulsion_office";

      if (mode === "lab") {
        const pMode = opts.portalMode || "off"; // off | charging | hell_rift | exploded
        portalGreenGroup.visible = pMode === "charging";
        portalHellGroup.visible = pMode === "hell_rift";
        smokeGroup.visible = pMode === "exploded";

        doorHallGlow.visible = Boolean(opts.doorOpen);
        doorPivot.rotation.y = opts.doorOpen ? -1.15 : 0;
        leverPivot.rotation.z = opts.leverDown ? -0.75 : 0.45;
        gaugeNeedle.rotation.z = pMode === "off" ? 0.5 : pMode === "exploded" ? 0.9 : -0.75 + Math.sin(tCam * 12) * 0.25;

        const active = pMode === "charging" || pMode === "hell_rift";
        for (const orb of plasmaOrbs) {
          orb.material.color.setHex(pMode === "exploded" ? 0x3b4448 : active ? 0x86ff9f : 0x4ca864);
          orb.scale.setScalar(active ? 1.0 + Math.sin(tCam * 16) * 0.14 : 1.0);
        }
        for (const ab of arcBolts) {
          ab.visible = pMode === "hell_rift" || pMode === "charging";
          if (ab.visible) ab.scale.setScalar(0.8 + Math.abs(Math.sin(tRig * 28)) * 0.45);
        }
        if (pMode === "charging") {
          swirlRing.rotation.z = -tCam * 4.5;
          labLight.color.setHex(0x7aff9e);
          labLight.intensity = 4.2 + Math.sin(tCam * 10) * 0.8;
        } else if (pMode === "hell_rift") {
          hellTableau.userData.redraw(tRig);
          labLight.color.setHex(0xff5e28);
          labLight.intensity = 5.4 + Math.sin(tCam * 16) * 1.1;
        } else if (pMode === "exploded") {
          smokeGroup.userData.updateSmoke(tCam);
          blastFlash.material.opacity = Math.max(0, 0.72 - Math.max(0, tCam - 1.35) * 0.85);
          labLight.color.setHex(0xffb866);
          labLight.intensity = Math.max(0.8, 4.5 - Math.max(0, tCam - 1.35) * 3.2);
        } else {
          labLight.intensity = 1.2;
        }
      }
      motes.userData.update(tCam);
    },
  };
}
