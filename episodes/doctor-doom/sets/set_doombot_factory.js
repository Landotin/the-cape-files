// Bespoke Chapter 4 Set: Doombot Industrial Steel Factory & Destroyed Decoy Pile
// Upgraded Visual Craft:
//   - Reuses exact `drawDoombotCutout`, `drawDoombotWreckHeap` & `drawDoomMaskFace` (zero boxy rectangle bots!)
//   - Yellow-and-black painted industrial floor hazard stripes + spare wall Doom mask rack
//   - Optional sparking open robot chest workbench (`opts.showOpenBench`) for S150 tinkering!

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, cobbleMat } from "../../../engine/sets/materials.js";
import { createBillowingSmoke, createCanvasTableau, createSunbeamShaft } from "../../../engine/sets/prefabs.js";
import { drawDoombotCutout, drawDoombotWreckHeap } from "../../../engine/sets/illustrations.js";
import { drawDoomMaskFace } from "../../../engine/rig/anatomy_eyes.js";

function drawSchematicScreen(ctx, w, h) {
  ctx.fillStyle = "#0F241C";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#52E884";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = "rgba(82, 232, 132, 0.24)";
  ctx.lineWidth = 2;
  for (let x = 48; x < w; x += 56) { ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, h - 14); ctx.stroke(); }
  for (let y = 48; y < h; y += 56) { ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(w - 14, y); ctx.stroke(); }

  // Technical holographic Doom mask schematic inside diagnostic display
  ctx.save();
  drawDoomMaskFace(ctx, { cx: w * 0.30, cy: h * 0.45, headW: 165, headH: 175, expression: "stern", showEyes: false, maskAlpha: 0.9 });
  ctx.restore();

  ctx.strokeStyle = "#88FFB0";
  ctx.lineWidth = 4;
  ctx.strokeRect(w * 0.54, h * 0.18, 250, 195);
  ctx.fillStyle = "#7CFF98";
  ctx.font = '700 22px "Inter", monospace';
  ctx.fillText("CHASSIS MK-IV", w * 0.57, h * 0.31);
  ctx.fillText("OPTICS: ONLINE", w * 0.57, h * 0.43);
  ctx.fillText("VOICE: 100%", w * 0.57, h * 0.55);
  ctx.fillText("UNIT DOOM-BOT // SYNC 100%", 48, h - 34);
}

function drawSpareMaskRack(ctx, w, h) {
  // Steel wall pegboard holding 2 gleaming spare Doom iron masks
  ctx.fillStyle = "#242C36";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#5B6878";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = "#465260";
  ctx.fillRect(28, h * 0.48, w - 56, 12);
  drawDoomMaskFace(ctx, { cx: w * 0.28, cy: h * 0.50, headW: 168, headH: 178, expression: "stern", showEyes: false, maskAlpha: 1.0 });
  drawDoomMaskFace(ctx, { cx: w * 0.72, cy: h * 0.50, headW: 168, headH: 178, expression: "stern", showEyes: false, maskAlpha: 1.0 });
}

function createHazardStripeMesh(width, depth) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#D4A626";
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = "#22262E";
  for (let x = -64; x < 576; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 32, 0);
    ctx.lineTo(x + 6, 64);
    ctx.lineTo(x - 26, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, Math.round(width / 2.2)), 1);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshLambertMaterial({ map: tex })
  );
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.receiveShadow = true;
  return mesh;
}

function makeGear(radius, teeth, colorHex) {
  const g = new THREE.Group();
  const mat = metalMat(colorHex, { metalness: 0.72, roughness: 0.38 });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.16, 8, 20), mat));
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.26, radius * 0.32, radius * 0.18), mat);
    t.position.set(Math.cos(a) * (radius + radius * 0.18), Math.sin(a) * (radius + radius * 0.18), 0);
    t.rotation.z = a - Math.PI * 0.5;
    g.add(t);
  }
  for (let s = 0; s < 3; s++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.9, radius * 0.14, radius * 0.12), mat);
    sp.rotation.z = (s / 3) * Math.PI;
    g.add(sp);
  }
  return g;
}

export function createDoombotFactorySet() {
  const root = new THREE.Group();

  // ================= MODE A: DOOMBOT ASSEMBLY FACTORY =================
  const factoryGroup = new THREE.Group();
  root.add(factoryGroup);

  const steelFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 24),
    metalMat(0x323c4a, { metalness: 0.42, roughness: 0.58 })
  );
  steelFloor.rotation.x = -Math.PI * 0.5;
  steelFloor.receiveShadow = true;
  factoryGroup.add(steelFloor);

  // Industrial yellow-and-black floor safety hazard stripes framing assembly floor
  const hzBack = createHazardStripeMesh(18, 0.28);
  hzBack.position.set(0, 0.014, -1.45);
  const hzFront = createHazardStripeMesh(18, 0.28);
  hzFront.position.set(0, 0.014, 1.85);
  factoryGroup.add(hzBack, hzFront);

  // Glowing emerald floor platform ring center stage
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.76, 32), emissiveMat(0x52e884, 1.0));
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.set(0, 0.02, 0);
  factoryGroup.add(ring);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(34, 10.5, 0.4), metalMat(0x3b4656));
  backWall.position.set(0, 5.0, -6.6);
  factoryGroup.add(backWall);

  // Overhead dark industrial truss gantry beams & green plasma conduit tubes
  const beamMat = metalMat(0x232a35);
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(26, 0.45, 0.55), beamMat);
  gantry.position.set(0, 5.6, -2.5);
  factoryGroup.add(gantry);
  for (const bx of [-5.5, 0, 5.5]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.45), beamMat);
    col.position.set(bx, 3.1, -6.1);
    factoryGroup.add(col);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.4, 10), emissiveMat(0x64f090, 1.15));
    tube.position.set(bx, 2.5, -5.8);
    tube.userData.noShadow = true;
    factoryGroup.add(tube);
    const beam = createSunbeamShaft({ width: 2.2, height: 5.8, color: 0x90ffb2, opacity: 0.085, tilt: 0 });
    beam.position.set(bx, 3.0, -3.2);
    factoryGroup.add(beam);
  }

  // Huge slowly turning background clockwork gears
  const g1 = makeGear(1.65, 10, 0xc29842);
  g1.position.set(-4.2, 3.6, -6.2);
  const g2 = makeGear(1.15, 8, 0x768394);
  g2.position.set(-1.55, 2.9, -6.2);
  const g3 = makeGear(1.55, 10, 0x8593a4);
  g3.position.set(4.1, 3.5, -6.2);
  factoryGroup.add(g1, g2, g3);

  // Center green diagnostic schematic wall display + Left spare steel Doom mask rack!
  const screen = createCanvasTableau({
    width: 3.4,
    height: 1.9,
    texW: 720,
    texH: 400,
    drawFn: drawSchematicScreen,
    transparent: false,
  });
  screen.position.set(0, 3.55, -6.28);
  factoryGroup.add(screen);

  const maskRack = createCanvasTableau({
    width: 2.15,
    height: 1.35,
    texW: 512,
    texH: 320,
    drawFn: drawSpareMaskRack,
    transparent: false,
  });
  maskRack.position.set(-3.35, 1.85, -6.22);
  factoryGroup.add(maskRack);

  // Optional open sparking robot workbench (`opts.showOpenBench` for S150!)
  const openBench = new THREE.Group();
  openBench.position.set(2.15, 0, -1.65);
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.95), metalMat(0x525e6e));
  bTop.position.y = 0.92;
  openBench.add(bTop);
  for (const lx of [-0.82, 0.82]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.82), beamMat);
    leg.position.set(lx, 0.46, 0);
    openBench.add(leg);
  }
  const benchGearA = makeGear(0.24, 8, 0xd4a846);
  benchGearA.position.set(-0.22, 1.24, 0.05);
  const benchGearB = makeGear(0.18, 7, 0x9aa6b4);
  benchGearB.position.set(0.18, 1.18, 0.05);
  const benchCore = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.42, 8), emissiveMat(0x70ff9c));
  benchCore.position.set(0.58, 1.20, 0);
  benchCore.userData.noShadow = true;
  openBench.add(benchGearA, benchGearB, benchCore);
  openBench.visible = false;
  factoryGroup.add(openBench);

  // Formation army of 21 high-craft Doombots (`drawDoombotCutout` reusing exact `drawDoomMaskFace`!)
  const armyGroup = new THREE.Group();
  factoryGroup.add(armyGroup);
  const armyBots = [];
  for (let row = 0; row < 3; row++) {
    const rz = -2.15 - row * 1.45;
    const cols = 7;
    for (let i = 0; i < cols; i++) {
      const rx = -4.2 + i * 1.4 + (row % 2 === 1 ? 0.55 : 0);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.06, 12), metalMat(0x4b5868));
      pad.position.set(rx, 0.03, rz);
      armyGroup.add(pad);
      const bot = createCanvasTableau({
        width: 1.38,
        height: 1.72,
        texW: 512,
        texH: 640,
        drawFn: (c, cw, ch) => drawDoombotCutout(c, cw, ch, { glowEyes: true }),
        transparent: true,
      });
      bot.position.set(rx, 0.88, rz);
      armyGroup.add(bot);
      armyBots.push({ bot, phase: i * 0.7 + row * 1.4 });
    }
  }

  // ================= MODE B: WRECKED DECOY AFTERMATH PLAZA =================
  const wreckGroup = new THREE.Group();
  wreckGroup.visible = false;
  root.add(wreckGroup);

  const wFloor = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), cobbleMat(8, 6));
  wFloor.rotation.x = -Math.PI * 0.5;
  wFloor.receiveShadow = true;
  wreckGroup.add(wFloor);
  const wWall = new THREE.Mesh(new THREE.PlaneGeometry(30, 11), metalMat(0x3e495c));
  wWall.position.set(0, 5.2, -5.2);
  wreckGroup.add(wWall);

  for (const bx of [-5.2, -1.8, 1.8, 5.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.8, 0.45), beamMat);
    col.position.set(bx, 3.4, -4.8);
    wreckGroup.add(col);
  }
  const wBeam = new THREE.Mesh(new THREE.BoxGeometry(16, 0.42, 0.48), beamMat);
  wBeam.position.set(0, 5.2, -4.8);
  wreckGroup.add(wBeam);
  const wGear = makeGear(1.25, 8, 0x768394);
  wGear.position.set(-3.4, 3.3, -4.7);
  wreckGroup.add(wGear);
  const wScreen = createCanvasTableau({
    width: 2.6,
    height: 1.5,
    texW: 720,
    texH: 400,
    drawFn: drawSchematicScreen,
    transparent: false,
  });
  wScreen.position.set(3.4, 3.2, -4.85);
  wreckGroup.add(wScreen);

  const wreckPile = createCanvasTableau({
    width: 4.9,
    height: 2.45,
    texW: 960,
    texH: 480,
    drawFn: drawDoombotWreckHeap,
    transparent: true,
  });
  wreckPile.position.set(1.25, 1.12, -2.05);
  wreckGroup.add(wreckPile);

  const wreckSmoke = createBillowingSmoke({ count: 14, radius: 1.8, seed: 512 });
  wreckSmoke.position.set(1.25, 1.65, -2.25);
  wreckGroup.add(wreckSmoke);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "factory";
      factoryGroup.visible = mode === "factory";
      wreckGroup.visible = mode === "battle_wreck";
      if (factoryGroup.visible) {
        g1.rotation.z = tRig * 0.35;
        g2.rotation.z = -tRig * 0.52;
        g3.rotation.z = tRig * 0.38;
        openBench.visible = Boolean(opts.showOpenBench);
        if (openBench.visible) {
          benchGearA.rotation.z = tRig * 1.4;
          benchGearB.rotation.z = -tRig * 1.9;
        }
        armyGroup.visible = opts.showArmy !== false;
        if (armyGroup.visible) {
          for (const item of armyBots) {
            item.bot.scale.y = 1.0 + Math.sin(tRig * 2.4 + item.phase) * 0.015;
          }
        }
      } else {
        wreckPile.userData.redraw(tRig);
        wreckSmoke.userData.updateSmoke(tCam);
      }
    },
  };
}
