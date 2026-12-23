// Bespoke Living Set 2: `tobey_apartment` (Native 9:16 1080x1920 — Round 1 Polish)
// Modes: `no_tower`, `sewing_bench`, `shoebox_cu`, `landlord_door`, `sad_corner`
// Mounts Bob hero props:
//   - `assets/models/sewing_machine.glb` grounded cleanly on workbench (`tableTopY = 0.88`)
//   - `assets/models/shoebox_rent.glb` grounded cleanly on workbench (`tableTopY = 0.88`)

import * as THREE from "three";
import { group, floor, art, put, box, flatMat } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  fillEllipse,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";
import {
  drawStarkCrossedOut,
  drawRentTag,
} from "../src/vfx_2d.js";

function drawApartmentBackdrop(ctx, w, h, t, variant = "warm") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isSad = variant === "sad";

  // Layer 1: Aged NYC plaster & warm brick accent wall (luma >= 0.16!)
  const wallG = ctx.createLinearGradient(0, 0, 0, H);
  if (isSad) {
    wallG.addColorStop(0.0, "#3D4759");
    wallG.addColorStop(0.45, "#4E5868");
    wallG.addColorStop(0.76, "#3F4652");
    wallG.addColorStop(1.0, "#2B2E36");
  } else {
    wallG.addColorStop(0.0, "#7A5B44");
    wallG.addColorStop(0.44, "#967255");
    wallG.addColorStop(0.74, "#7B5B42");
    wallG.addColorStop(1.0, "#503929");
  }
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, W, H);

  const rng = mulberry32(202);
  for (let x = 0; x < W; x += W * 0.08) {
    ctx.fillStyle = isSad ? "rgba(210,224,242,0.04)" : "rgba(255,232,190,0.06)";
    ctx.fillRect(x, 0, W * 0.038, H * 0.72);
  }
  ctx.fillStyle = isSad ? "rgba(68,56,56,0.40)" : "rgba(136,72,52,0.42)";
  for (let row = 0; row < 10; row++) {
    const by = H * 0.42 + row * 24;
    const off = (row % 2) * 28;
    for (let col = 0; col < 5; col++) {
      if (rng() > 0.25) ctx.fillRect(W * 0.08 + col * 52 + off, by, 46, 18);
    }
  }
  // Wooden baseboard & chair rail extending full width
  ctx.fillStyle = isSad ? "#353740" : "#4E3422";
  ctx.fillRect(0, H * 0.62, W, H * 0.16);
  ctx.fillStyle = isSad ? "#4C505D" : "#6B4A32";
  ctx.fillRect(0, H * 0.615, W, 12);

  // Layer 2: Multiplane Queens window (NO Stark Tower!)
  const winX = W * 0.34;
  const winY = H * 0.37;
  const winW = W * 0.32;
  const winH = H * 0.20;
  ctx.fillStyle = isSad ? "#2F3946" : "#4A3222";
  rr(ctx, winX - 16, winY - 14, winW + 32, winH + 34, 6);
  ctx.fill();

  const skyG = ctx.createLinearGradient(0, winY, 0, winY + winH);
  if (isSad) {
    skyG.addColorStop(0.0, "#23304A");
    skyG.addColorStop(1.0, "#4A5C7A");
  } else {
    skyG.addColorStop(0.0, "#6E8BB6");
    skyG.addColorStop(0.60, "#E0AC7E");
    skyG.addColorStop(1.0, "#F2CF98");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(winX, winY, winW, winH);

  ctx.fillStyle = isSad ? "#2C3546" : "#5D4E52";
  const bldgs = [
    [0.02, 0.45, 0.16], [0.17, 0.62, 0.18], [0.34, 0.38, 0.14],
    [0.49, 0.56, 0.17], [0.65, 0.42, 0.16], [0.80, 0.64, 0.18],
  ];
  for (const [bx, bh, bw] of bldgs) {
    ctx.fillRect(winX + bx * winW, winY + winH * (1 - bh), bw * winW, winH * bh);
    ctx.fillStyle = isSad ? "rgba(218,232,255,0.40)" : "rgba(255,232,162,0.68)";
    for (let wy = 0.12; wy < bh - 0.12; wy += 0.16) {
      for (let wx = bx + 0.03; wx < bx + bw - 0.04; wx += 0.06) {
        if ((Math.round(wx * 100 + wy * 50) % 3) !== 0) {
          ctx.fillRect(winX + wx * winW, winY + winH * (1 - wy), 6, 8);
        }
      }
    }
    ctx.fillStyle = isSad ? "#2C3546" : "#5D4E52";
  }

  if (isSad) {
    ctx.strokeStyle = "rgba(186,214,250,0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const rx = winX + ((i * 37) % winW);
      const ry = winY + ((i * 49 + T * 240) % winH);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, Math.min(winY + winH, ry + 26));
    }
    ctx.stroke();
  }

  // Clean window mullions + sill
  ctx.fillStyle = isSad ? "#3D4450" : "#5D402C";
  ctx.fillRect(winX + winW * 0.5 - 5, winY, 10, winH);
  ctx.fillRect(winX, winY + winH * 0.5 - 5, winW, 10);
  ctx.fillRect(winX - 22, winY + winH, winW + 44, 18);

  // Layer 3: Cork pinboard with red/blue suit fabric swatches
  ctx.fillStyle = isSad ? "#47434B" : "#6E4B32";
  rr(ctx, W * 0.11, H * 0.40, W * 0.18, H * 0.14, 6);
  ctx.fill();
  ctx.fillStyle = isSad ? "#6F645B" : "#B08A60";
  rr(ctx, W * 0.12, H * 0.41, W * 0.16, H * 0.12, 4);
  ctx.fill();
  ctx.fillStyle = "#F4E598"; ctx.fillRect(W * 0.135, H * 0.425, W * 0.055, H * 0.042);
  ctx.fillStyle = "#B8343C"; ctx.fillRect(W * 0.20, H * 0.43, W * 0.06, H * 0.045);
  ctx.fillStyle = "#2F4E88"; ctx.fillRect(W * 0.145, H * 0.478, W * 0.075, H * 0.036);

  // Hanging ceiling pendant shade attached cleanly to cord (high above window, zero stray mullion square!)
  ctx.strokeStyle = "#2A2422";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W * 0.50, H * 0.18);
  ctx.lineTo(W * 0.50, H * 0.285);
  ctx.stroke();
  ctx.fillStyle = isSad ? "#3D4450" : "#5D402C";
  ctx.beginPath();
  ctx.moveTo(W * 0.46, H * 0.315);
  ctx.lineTo(W * 0.485, H * 0.28);
  ctx.lineTo(W * 0.515, H * 0.28);
  ctx.lineTo(W * 0.54, H * 0.315);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = isSad ? "#B0C8E8" : "#FFF2B2";
  fillEllipse(ctx, W * 0.50, H * 0.318, 12, 10);

  // Soft pendant glow cone (destination-in fade, radial <= 0.44w)
  drawFadedMist(ctx, W, H, (mctx) => {
    const col = isSad ? "148,184,230" : "255,212,130";
    const g = mctx.createRadialGradient(W * 0.50, H * 0.35, 10, W * 0.50, H * 0.43, W * 0.38);
    g.addColorStop(0.0, `rgba(${col},0.30)`);
    g.addColorStop(0.55, `rgba(${col},0.10)`);
    g.addColorStop(1.0, `rgba(${col},0)`);
    mctx.fillStyle = g;
    mctx.fillRect(W * 0.08, H * 0.22, W * 0.84, H * 0.46);
  }, 0.0, 0.25, 0.84);

  // Timber ceiling rafters
  ctx.fillStyle = isSad ? "#2F323A" : "#442C1E";
  ctx.fillRect(0, 0, W, H * 0.18);
  ctx.fillStyle = isSad ? "#404550" : "#5D3E2A";
  ctx.fillRect(0, H * 0.175, W, 14);

  ctx.fillStyle = "rgba(42,30,22,0.16)";
  fillEllipse(ctx, W * 0.78, H * 0.34, W * 0.08, H * 0.04, 0.2);

  drawBakedCornerAO(ctx, W, H, 0.28);
}

export function createTobeyApartmentSet() {
  const root = new THREE.Group();
  const tableTopY = 0.72;

  // Floor: worn hardwood planks + vintage patterned rug + subtle baseboard trim
  floor(root, flatMat(0x5d412d), 38, 38);
  makeFloorOverlay(root, 15, 18, (c, w, h) => {
    c.fillStyle = "#674730";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(42,26,16,0.45)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    // Cozy worn hallway/apartment rug adding visual richness to lower 9:16 band
    c.fillStyle = "rgba(122,56,48,0.56)";
    fillEllipse(c, w * 0.5, h * 0.45, w * 0.28, h * 0.18);
    c.strokeStyle = "rgba(226,186,120,0.34)";
    c.lineWidth = 7;
    c.beginPath(); c.ellipse(w * 0.5, h * 0.45, w * 0.24, h * 0.145, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "rgba(74,42,32,0.34)";
    fillEllipse(c, w * 0.5, h * 0.45, w * 0.14, h * 0.08);
  }, 512);

  const bgWarm = art(root, 0, 4.3, -5.0, 16, 23, (c, w, h, t) => drawApartmentBackdrop(c, w, h, t, "warm"), 768);
  const bgSad = art(root, 0, 4.3, -5.0, 16, 23, (c, w, h, t) => drawApartmentBackdrop(c, w, h, t, "sad"), 768);
  bgSad.visible = false;
  addBackdropFill(root, 0x3b2d22, -6.2, 5.2);

  const beamL = box(root, flatMat(0x4b3120), -3.25, 3.6, 1.0, 0.44, 13.0, 0.44);
  const beamR = box(root, flatMat(0x4b3120), 3.25, 3.6, 1.0, 0.44, 13.0, 0.44);
  beamL.userData.noShadow = beamR.userData.noShadow = true;
  beamL.castShadow = beamR.castShadow = false;

  // Real 3D wooden sewing workbench (exact surface top at y = tableTopY = 0.88)
  const benchGrp = group(root, 0, 0, -0.58);
  const benchW = 2.86;
  const benchD = 0.96;
  const slabT = 0.10;
  box(benchGrp, flatMat(0x7c5334), 0, tableTopY - slabT * 0.5, 0, benchW, slabT, benchD);
  box(benchGrp, flatMat(0x52341f), 0, tableTopY - slabT - 0.08, -0.02, benchW - 0.16, 0.12, benchD - 0.16);
  for (const lx of [-1.22, 1.22]) {
    for (const lz of [-0.34, 0.34]) {
      box(benchGrp, flatMat(0x462c1b), lx, (tableTopY - slabT) * 0.5, lz, 0.12, tableTopY - slabT, 0.12);
    }
  }
  // Vivid red/blue Spider-Man suit fabric swatches + upright red spool & needle prop on bench!
  const redCloth = box(benchGrp, flatMat(0xc82834), -0.18, tableTopY + 0.015, 0.18, 0.58, 0.03, 0.36);
  redCloth.rotation.y = 0.14;
  const blueCloth = box(benchGrp, flatMat(0x284e94), 0.12, tableTopY + 0.028, 0.22, 0.36, 0.024, 0.28);
  blueCloth.rotation.y = -0.18;
  const spoolRed = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.11, 14), flatMat(0xdc2626));
  spoolRed.position.set(0.28, tableTopY + 0.055, 0.08);
  benchGrp.add(spoolRed);
  const spoolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.018, 14), flatMat(0xc89a56));
  spoolCap.position.set(0.28, tableTopY + 0.11, 0.08);
  benchGrp.add(spoolCap);
  const needleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.004, 0.24, 8), flatMat(0xe8eef6));
  needleBar.position.set(-0.02, tableTopY + 0.12, 0.16);
  needleBar.rotation.z = -0.35;
  benchGrp.add(needleBar);

  // Hero Bob props seated flush on `tableTopY`!
  const sewingSlot = group(benchGrp, -0.78, tableTopY, 0.02);
  const shoeboxSlot = group(benchGrp, 0.78, tableTopY, 0.04);

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/sewing_machine.glb", sewingSlot, {
      targetHeight: 0.66,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: 0.28,
    }),
    mountNormalizedBobProp("assets/models/shoebox_rent.glb", shoeboxSlot, {
      targetHeight: 0.38,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.22,
    }),
  ]);

  // Grounded wooden apartment door (`landlord_door`, threshold flush to y = 0!)
  const doorGrp = group(root, 0.96, 0, -1.55);
  doorGrp.visible = false;
  box(doorGrp, flatMat(0x281c14), 0, 1.48, -0.02, 1.66, 3.04, 0.12); // dark interior recess to floor
  box(doorGrp, flatMat(0x3a2518), 0, 0.04, 0.04, 1.72, 0.08, 0.20); // grounded threshold strip
  box(doorGrp, flatMat(0x3a2518), -0.82, 1.50, 0.02, 0.12, 3.00, 0.16);
  box(doorGrp, flatMat(0x3a2518), 0.82, 1.50, 0.02, 0.12, 3.00, 0.16);
  box(doorGrp, flatMat(0x3a2518), 0, 2.98, 0.02, 1.76, 0.14, 0.16);
  const doorLeafPivot = group(doorGrp, 0.72, 0, 0.04);
  box(doorLeafPivot, flatMat(0x6e4930), -0.72, 1.46, 0, 1.44, 2.92, 0.09);
  box(doorLeafPivot, flatMat(0xd4a644), -1.24, 1.24, 0.07, 0.10, 0.10, 0.08);
  const doorAptNum = art(doorLeafPivot, -0.72, 2.02, 0.07, 0.44, 0.24, (c, w, h) => {
    c.fillStyle = "#E6BA48";
    rr(c, 12, 10, w - 24, h - 20, 10);
    c.fill();
    c.fillStyle = "#2A1E14";
    c.font = "900 72px Poppins, sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("4B", w * 0.5, h * 0.54);
  }, 256);
  doorAptNum.renderOrder = 4;

  // Holographic crossed-out Stark Tower icon raised WELL above Peter's hair (`no_tower`)
  const starkOutGrp = group(root, 0, 3.16, -2.05);
  starkOutGrp.visible = false;
  const starkOutArt = art(starkOutGrp, 0, 0, 0, 2.35, 2.35, (c, w, h, t) => drawStarkCrossedOut(c, w, h, t), 512);
  starkOutArt.renderOrder = 9;

  // Floating "RENT DUE" tag positioned UP-LEFT clear of Peter's face!
  const rentTagGrp = group(root, -0.35, 2.15, 0.15);
  rentTagGrp.visible = false;
  const rentTagArt = art(rentTagGrp, 0, 0, 0, 1.28, 0.72, (c, w, h, t) => drawRentTag(c, w, h, t), 512);
  rentTagArt.renderOrder = 14;

  const dustWarm = put(root, createSoftMotes({
    count: 24, bounds: [8, 8, 3], origin: [0, 2.6, -1.6], color: 0xffdea0, size: 0.05, speedY: 0.14, driftX: 0.18, opacity: 0.48, seed: 221,
  }));
  const dustSad = put(root, createSoftMotes({
    count: 22, bounds: [8, 8, 3], origin: [0, 2.6, -1.6], color: 0x9ec0f0, size: 0.05, speedY: -0.22, driftX: 0.12, opacity: 0.46, seed: 222,
  }));
  dustSad.visible = false;

  function applyMode(mode = "sewing_bench") {
    const isSad = mode === "sad_corner";
    const isDoor = mode === "landlord_door";
    const isShoeCU = mode === "shoebox_cu";
    const isNoTower = mode === "no_tower";

    bgWarm.visible = !isSad;
    bgSad.visible = isSad;
    dustWarm.visible = !isSad;
    dustSad.visible = isSad;

    starkOutGrp.visible = isNoTower;
    doorGrp.visible = isDoor;
    rentTagGrp.visible = isShoeCU || isDoor;
    benchGrp.visible = !isDoor;

    if (isShoeCU) {
      benchGrp.position.set(-0.24, 0, -0.45);
      sewingSlot.position.set(-0.88, tableTopY, 0.02);
      shoeboxSlot.position.set(0.28, tableTopY, 0.10);
      shoeboxSlot.scale.setScalar(1.24);
      rentTagGrp.position.set(-0.34, 2.02, -0.05);
    } else if (isDoor) {
      rentTagGrp.position.set(0.76, 2.28, -0.42);
    } else if (isSad) {
      // Push bench slightly back-left so Peter sits visibly sad beside his machine & shoebox!
      benchGrp.position.set(-0.36, 0, -1.55);
      sewingSlot.position.set(-0.78, tableTopY, 0.02);
      shoeboxSlot.position.set(0.78, tableTopY, 0.04);
      shoeboxSlot.scale.setScalar(1.0);
    } else {
      benchGrp.position.set(0, 0, -0.78);
      // Wide separation so sewing machine & shoebox NEVER block Peter's face!
      sewingSlot.position.set(-0.82, tableTopY, 0.02);
      shoeboxSlot.position.set(0.84, tableTopY, 0.04);
      shoeboxSlot.scale.setScalar(1.0);
    }
  }

  return {
    root,
    ready,
    meta: {
      tableTopY,
      benchZ: -0.78,
      sewingPos: [-0.82, tableTopY, -0.76],
      shoeboxPos: [0.84, tableTopY, -0.74],
      doorPos: [0.96, 0, -1.55],
    },
    setMode({ mode = "sewing_bench" } = {}) { applyMode(mode); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "sewing_bench";
      applyMode(mode);
      const T = num(tCam, 0);

      if (bgWarm.visible) bgWarm.userData.redraw?.(T);
      if (bgSad.visible) bgSad.userData.redraw?.(T);
      if (starkOutGrp.visible) starkOutArt.userData.redraw?.(T);
      if (rentTagGrp.visible) rentTagArt.userData.redraw?.(T);

      if (mode === "landlord_door") {
        const p = Math.min(1, Math.max(0, T / 0.22));
        const ease = 1 - Math.pow(1 - p, 3);
        doorLeafPivot.rotation.y = 0.08 + ease * 1.18 + Math.sin(T * 18) * 0.04 * (1 - ease);
      } else if (mode === "sewing_bench") {
        sewingSlot.position.y = tableTopY + Math.abs(Math.sin(T * 20)) * 0.012;
      }

      if (dustWarm.visible) dustWarm.userData.update(T);
      if (dustSad.visible) dustSad.userData.update(T);
    },
  };
}
