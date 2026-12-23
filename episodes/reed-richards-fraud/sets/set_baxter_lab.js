// Bespoke Native 9:16 Set 1: `baxter_lab` (Round 2 Polish)
// Modes: `lab_clean`, `incursion_alert`, `radar_blindspot`, `mit_flashback`
// Opts:
//   - `redFlagCard: true` -> floating crimson "RED FLAG: DICTATOR!" dossier upper-left (S10)
//   - `headline: "STUDY BUDDIES!"` -> bold warm header above heads on `mit_flashback` (S13)
// Mounts Bob hero prop:
//   - `assets/models/mit_diploma_pedestal.glb` (`x = 0.85, groundY = 0, z = -0.35, targetHeight = 1.15`; HIDDEN in `mit_flashback`!)

import * as THREE from "three";
import { group, floor, art, put, box, drum, flatMat, emissiveMat } from "../../../engine/sets/stage_kit.js";
import { mulberry32 } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawHangingBanner,
  drawLitArrow,
  fillEllipse,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";

function drawBaxterBackdrop(ctx, w, h, t, variant = "clean") {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const isMit = variant === "mit";
  const isRadar = variant === "radar";
  const isAlert = variant === "alert";

  // Layer 1: Architectural steel-blue lab wall or warm sepia MIT lecture hall (luma >= 0.16!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (isMit) {
    bg.addColorStop(0.0, "#4F3D2C");
    bg.addColorStop(0.36, "#7A5F42");
    bg.addColorStop(0.72, "#6B5238");
    bg.addColorStop(1.0, "#423224");
  } else if (isAlert) {
    bg.addColorStop(0.0, "#3A2832");
    bg.addColorStop(0.42, "#543642");
    bg.addColorStop(0.76, "#422E38");
    bg.addColorStop(1.0, "#2C2028");
  } else if (isRadar) {
    bg.addColorStop(0.0, "#2B384A");
    bg.addColorStop(0.42, "#3D5068");
    bg.addColorStop(0.76, "#344456");
    bg.addColorStop(1.0, "#232E3B");
  } else {
    bg.addColorStop(0.0, "#354B64");
    bg.addColorStop(0.40, "#4F6B88");
    bg.addColorStop(0.74, "#405872");
    bg.addColorStop(1.0, "#2A3A4E");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural panel grid seams
  ctx.strokeStyle = isMit
    ? "rgba(255,228,180,0.08)"
    : isAlert
    ? "rgba(255,140,140,0.09)"
    : "rgba(186,226,255,0.09)";
  ctx.lineWidth = 3;
  for (let x = W * 0.08; x < W; x += W * 0.14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H * 0.78);
    ctx.stroke();
  }
  for (let y = H * 0.18; y < H * 0.78; y += H * 0.095) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Layer 2: Panoramic arched rear windows with multi-stop sky, clouds & skyline/campus
  const winX = W * 0.18;
  const winY = H * 0.25;
  const winW = W * 0.64;
  const winH = H * 0.20;
  ctx.save();
  rr(ctx, winX, winY, winW, winH, 36);
  ctx.clip();
  const skyG = ctx.createLinearGradient(0, winY, 0, winY + winH);
  if (isMit) {
    skyG.addColorStop(0.0, "#C99F64");
    skyG.addColorStop(0.55, "#EAC98C");
    skyG.addColorStop(1.0, "#F6DFB0");
  } else if (isAlert) {
    skyG.addColorStop(0.0, "#5C2A36");
    skyG.addColorStop(0.60, "#9E464C");
    skyG.addColorStop(1.0, "#D67A68");
  } else if (isRadar) {
    skyG.addColorStop(0.0, "#2B415C");
    skyG.addColorStop(0.60, "#4B6988");
    skyG.addColorStop(1.0, "#6E8EA6");
  } else {
    skyG.addColorStop(0.0, "#4D7DA8");
    skyG.addColorStop(0.56, "#88B9DE");
    skyG.addColorStop(1.0, "#C6E3F6");
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(winX, winY, winW, winH);

  // Soft drifting clouds
  ctx.fillStyle = isMit ? "rgba(255,246,222,0.42)" : "rgba(235,248,255,0.42)";
  for (let i = 0; i < 4; i++) {
    const cx = winX + ((i * winW * 0.30 + T * 14) % (winW + 140)) - 70;
    const cy = winY + winH * (0.28 + (i % 2) * 0.18);
    fillEllipse(ctx, cx, cy, 58, 18);
    fillEllipse(ctx, cx + 32, cy - 8, 36, 14);
  }

  // Skyline / MIT Dome silhouette
  ctx.fillStyle = isMit ? "#7A5B3E" : isAlert ? "#3E262E" : "#38506A";
  if (isMit) {
    ctx.fillRect(winX + winW * 0.24, winY + winH * 0.56, winW * 0.52, winH * 0.44);
    ctx.beginPath();
    ctx.arc(winX + winW * 0.50, winY + winH * 0.56, winW * 0.12, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(winX + winW * 0.04, winY + winH * 0.68, winW * 0.18, winH * 0.32);
    ctx.fillRect(winX + winW * 0.78, winY + winH * 0.64, winW * 0.18, winH * 0.36);
  } else {
    const rng = mulberry32(404);
    for (let i = 0; i < 12; i++) {
      const bx = winX + i * (winW / 12);
      const bw = winW / 12 - 4;
      const bh = winH * (0.28 + rng() * 0.50);
      ctx.fillRect(bx, winY + winH - bh, bw, bh);
      ctx.fillStyle = "rgba(255,244,204,0.45)";
      for (let wy = 16; wy < bh - 12; wy += 18) {
        if ((i + wy) % 3 === 0) ctx.fillRect(bx + 8, winY + winH - wy, bw - 16, 6);
      }
      ctx.fillStyle = isAlert ? "#3E262E" : "#38506A";
    }
  }
  ctx.restore();

  // Window frame
  ctx.strokeStyle = isMit ? "#4A3420" : "#2D3E52";
  ctx.lineWidth = 14;
  rr(ctx, winX, winY, winW, winH, 36);
  ctx.stroke();
  ctx.fillStyle = isMit ? "#4A3420" : "#2D3E52";
  ctx.fillRect(winX + winW * 0.33, winY, 10, winH);
  ctx.fillRect(winX + winW * 0.66, winY, 10, winH);
  ctx.fillRect(winX - 18, winY + winH - 4, winW + 36, 18);

  if (isMit) {
    // Subtle wood wainscoting on lower classroom wall
    ctx.fillStyle = "#4A3524";
    ctx.fillRect(0, H * 0.66, W, H * 0.14);
    ctx.fillStyle = "#8A6642";
    ctx.fillRect(0, H * 0.655, W, 10);
    drawHangingBanner(ctx, W * 0.38, H * 0.12, 68, 138, Math.sin(T * 1.4) * 3, {
      bg: "#8A2E34",
      trim: "#E6C978",
      emblem: "M",
      emblemColor: "#F6E8BE",
    });
  } else {
    // Server racks & Fantastic "4" crest medallion
    ctx.fillStyle = "#2A394C";
    rr(ctx, W * 0.10, H * 0.50, W * 0.14, H * 0.24, 10);
    ctx.fill();
    rr(ctx, W * 0.76, H * 0.50, W * 0.14, H * 0.24, 10);
    ctx.fill();
    for (let side = 0; side < 2; side++) {
      const rx = side === 0 ? W * 0.118 : W * 0.778;
      for (let i = 0; i < 6; i++) {
        const ly = H * 0.525 + i * 38;
        const pulse = Math.sin(T * 3 + i * 1.7 + side * 2) > 0.2;
        ctx.fillStyle = (isRadar || isAlert) && i % 2 === 0 ? "#FF5448" : (pulse ? "#56E8FF" : "#287690");
        ctx.fillRect(rx, ly, W * 0.095, 10);
      }
    }

    const emX = W * 0.50;
    const emY = H * 0.19;
    ctx.fillStyle = "#EAF6FF";
    fillEllipse(ctx, emX, emY, 54, 54);
    ctx.fillStyle = isAlert ? "#9E262E" : "#24578E";
    fillEllipse(ctx, emX, emY, 44, 44);
    ctx.fillStyle = "#F2FAFF";
    ctx.font = "900 58px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("4", emX, emY + 4);

    ctx.fillStyle = "#283648";
    ctx.fillRect(0, H * 0.72, W, H * 0.07);
    ctx.fillStyle = isRadar || isAlert ? "#FF4A42" : "#52D8FF";
    ctx.fillRect(0, H * 0.718, W, 6);
  }

  // Ceiling beams
  ctx.fillStyle = isMit ? "#3D2D20" : "#243242";
  ctx.fillRect(0, 0, W, H * 0.105);
  for (let i = 0; i < 3; i++) {
    const lx = W * (0.24 + i * 0.26);
    ctx.fillStyle = isMit ? "#FFE0A0" : isAlert ? "#FFA4A0" : "#C8F0FF";
    rr(ctx, lx - 58, H * 0.105, 116, 12, 6);
    ctx.fill();
  }

  // Layer 5: Soft volumetric skylight beams
  drawFadedMist(ctx, W, H, (mctx) => {
    const col = isMit ? "255,212,130" : (isRadar || isAlert ? "255,108,96" : "120,214,255");
    const g = mctx.createRadialGradient(W * 0.50, H * 0.22, 16, W * 0.50, H * 0.36, W * 0.42);
    g.addColorStop(0.0, `rgba(${col},0.28)`);
    g.addColorStop(0.6, `rgba(${col},0.09)`);
    g.addColorStop(1.0, `rgba(${col},0)`);
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.10, W, H * 0.58);
  }, 0.0, 0.22, 0.84);

  drawBakedCornerAO(ctx, W, H, 0.24);
}

// Compact centered MIT chalkboard + full "MIT '99" pennant fitting 100% inside 9:16!
function drawMitChalkboardPanel(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);

  // Oak outer frame
  ctx.fillStyle = "#5E3F26";
  rr(ctx, 18, 86, W - 36, H - 104, 16);
  ctx.fill();
  // Slate green chalkboard inside
  ctx.fillStyle = "#2A4A3C";
  rr(ctx, 36, 104, W - 72, H - 140, 8);
  ctx.fill();

  // Chalk formulas sized comfortably inside 9:16 frame
  ctx.fillStyle = "rgba(250,244,224,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 42px Georgia, serif";
  ctx.fillText("E = mc²   ∇ × B = μ₀J", W * 0.5, 198);
  ctx.font = "800 40px Poppins, sans-serif";
  ctx.fillText("PLASMA BRIDGE v0.1", W * 0.5, 286);
  ctx.fillStyle = "#FFE08A";
  ctx.font = "800 38px Poppins, sans-serif";
  ctx.fillText("REED + VICTOR  (A+)", W * 0.5, 372);

  // Small chalk orbit doodle bottom-left
  ctx.strokeStyle = "rgba(250,244,224,0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, 444, 128, 22, 0.04, 0, Math.PI * 2);
  ctx.stroke();

  // Full uncropped crimson "MIT '99" pennant hanging cleanly above-right corner!
  ctx.save();
  ctx.translate(W * 0.72, 62);
  ctx.rotate(-0.06 + Math.sin(T * 1.8) * 0.015);
  ctx.fillStyle = "#A42832";
  ctx.beginPath();
  ctx.moveTo(-124, -46);
  ctx.lineTo(132, 0);
  ctx.lineTo(-124, 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#F6E8BE";
  ctx.fillRect(-132, -52, 14, 104);
  ctx.font = "900 36px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MIT '99", -24, 2);
  ctx.restore();
}

function drawStudyHeadlineBanner(ctx, w, h) {
  const [W, H] = sanitizeDims(w, h);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#8C262E";
  rr(ctx, 20, 18, W - 40, H - 36, 20);
  ctx.fill();
  ctx.strokeStyle = "#FFE082";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = "#FFF6D6";
  ctx.font = "900 54px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("STUDY BUDDIES!", W * 0.5, H * 0.52);
}

// Retro radar circles & waveforms for the previously blank left lab console (`S01, S02`)!
function drawLabConsoleScreen(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.fillStyle = "#0F2636";
  rr(ctx, 4, 4, W - 8, H - 8, 12);
  ctx.fill();
  ctx.strokeStyle = "#52DCFF";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Mini radar ring on left
  const rx = W * 0.30;
  const ry = H * 0.52;
  const rr0 = H * 0.32;
  ctx.strokeStyle = "rgba(86,238,255,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(rx, ry, rr0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rx, ry, rr0 * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  const a = T * 2.5;
  ctx.strokeStyle = "#6CFFBA";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + Math.cos(a) * rr0, ry + Math.sin(a) * rr0);
  ctx.stroke();

  // Waveform graph + bar telemetry on right
  ctx.strokeStyle = "#76F8FF";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const px = W * 0.56 + (i / 18) * W * 0.38;
    const py = H * 0.36 + Math.sin(i * 0.7 + T * 5) * 20;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const bh = 18 + Math.abs(Math.sin(T * 3 + i * 1.1)) * 38;
    ctx.fillStyle = i === 3 ? "#FFD256" : "#52DCFF";
    ctx.fillRect(W * 0.57 + i * 24, H * 0.84 - bh, 14, bh);
  }
}

// Crimson colliding-Earth alert screen (`mode: "incursion_alert"` — S06!)
function drawIncursionAlertScreen(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const flash = Math.sin(T * 10) > -0.2;

  ctx.fillStyle = "#1E1418";
  rr(ctx, 8, 8, W - 16, H - 16, 22);
  ctx.fill();
  ctx.strokeStyle = flash ? "#FF3838" : "#A82424";
  ctx.lineWidth = 10;
  rr(ctx, 16, 16, W - 32, H - 32, 16);
  ctx.stroke();

  // Header alert bar
  ctx.fillStyle = flash ? "#C62228" : "#80181E";
  ctx.fillRect(28, 28, W - 56, 84);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 48px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("INCURSION ALERT!", W * 0.5, 72);

  // Colliding twin Earths diagram centered
  const cy = H * 0.52;
  const shift = 48 - Math.sin(T * 4) * 10;
  ctx.fillStyle = "#3A82D0";
  fillEllipse(ctx, W * 0.5 - shift, cy, 86, 86);
  ctx.fillStyle = "#C6383E";
  fillEllipse(ctx, W * 0.5 + shift, cy, 86, 86);

  // Bright collision flash seam
  ctx.strokeStyle = "#FFF0A0";
  ctx.shadowColor = "#FF6A28";
  ctx.shadowBlur = 18;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(W * 0.5, cy - 104);
  ctx.lineTo(W * 0.5 - 12, cy - 28);
  ctx.lineTo(W * 0.5 + 14, cy + 28);
  ctx.lineTo(W * 0.5, cy + 104);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#FFE066";
  ctx.font = "900 34px Poppins, sans-serif";
  ctx.fillText("COLLISION IMMINENT", W * 0.5, H * 0.84);
}

// Floating crimson "RED FLAG: DICTATOR!" dossier card for S10 (`opts.redFlagCard`)
function drawRedFlagDossier(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const bob = Math.sin(T * 5) * 5;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = "#C41E24";
  rr(ctx, 14, 14, W - 28, H - 28, 22);
  ctx.fill();
  ctx.strokeStyle = "#FFE072";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 46px Poppins, sans-serif";
  // Crisp vector warning triangle (zero emoji dependency on headless Linux!)
  ctx.save();
  ctx.fillStyle = "#FFE072";
  ctx.beginPath();
  ctx.moveTo(W * 0.19, H * 0.25);
  ctx.lineTo(W * 0.26, H * 0.45);
  ctx.lineTo(W * 0.12, H * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#C41E24";
  ctx.font = "900 22px Poppins, sans-serif";
  ctx.fillText("!", W * 0.19, H * 0.38);
  ctx.restore();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 46px Poppins, sans-serif";
  ctx.fillText("RED FLAG", W * 0.56, H * 0.36);
  ctx.fillStyle = "#FFE88A";
  ctx.font = "900 44px Poppins, sans-serif";
  ctx.fillText("DICTATOR!", W * 0.5, H * 0.68);
  ctx.restore();
}

function drawUniverseScanner(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const flash = Math.sin(T * 7.5) > -0.15;

  ctx.fillStyle = "#1E2A3A";
  rr(ctx, 8, 8, W - 16, H - 16, 22);
  ctx.fill();
  ctx.strokeStyle = flash ? "#56F2A8" : "#349468";
  ctx.lineWidth = 8;
  rr(ctx, 16, 16, W - 32, H - 32, 16);
  ctx.stroke();

  ctx.fillStyle = "#14242E";
  rr(ctx, 26, 26, W - 52, H - 52, 12);
  ctx.fill();

  ctx.fillStyle = "#1B3A48";
  ctx.fillRect(30, 30, W - 60, 74);
  ctx.fillStyle = "#76F8FF";
  ctx.font = "900 38px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("UNIVERSE SCANNER", W * 0.5, 68);

  const cx = W * 0.5;
  const cy = H * 0.48;
  const rad = Math.min(W, H) * 0.25;
  ctx.strokeStyle = "rgba(86,242,168,0.28)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad * (i / 3), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
  ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
  ctx.stroke();

  const ang = (T * 2.2) % (Math.PI * 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const sg = ctx.createRadialGradient(0, 0, 8, 0, 0, rad);
  sg.addColorStop(0.0, "rgba(74,255,158,0.45)");
  sg.addColorStop(1.0, "rgba(74,255,158,0.04)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, rad, -0.65, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#6CFFBA";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(rad, 0);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = flash ? "#1E8F4E" : "#166238";
  rr(ctx, W * 0.14, H * 0.72, W * 0.72, 76, 14);
  ctx.fill();
  ctx.strokeStyle = "#7CFFA8";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#F4FFF8";
  ctx.font = "900 42px Poppins, sans-serif";
  ctx.fillText("100% ALL CLEAR", W * 0.5, H * 0.72 + 40);

  if (Math.sin(T * 10) > 0) {
    ctx.fillStyle = "#FF4238";
    ctx.font = "900 26px Poppins, sans-serif";
    ctx.fillText("▼ BASEMENT: UNSCANNED ▼", W * 0.5, H * 0.90);
  }
}

function drawFrostGratePlume(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);
  drawFadedMist(ctx, W, H, (mctx) => {
    for (let i = 0; i < 6; i++) {
      const px = W * (0.20 + i * 0.12) + Math.sin(T * 2.2 + i * 1.4) * 18;
      const py = H - ((T * 75 + i * 62) % (H * 0.95));
      const g = mctx.createRadialGradient(px, py, 6, px, py, 68);
      g.addColorStop(0.0, "rgba(182,240,255,0.46)");
      g.addColorStop(0.55, "rgba(120,210,255,0.18)");
      g.addColorStop(1.0, "rgba(120,210,255,0)");
      mctx.fillStyle = g;
      mctx.fillRect(0, 0, W, H);
    }
  }, 0.0, 0.20, 0.92);

  if (Math.sin(T * 8.5) > 0) {
    drawLitArrow(ctx, W * 0.5, H * 0.24, W * 0.5, H * 0.72, 26, 12, "#FF3838", "#FF7A6A");
  }
}

export function createBaxterLabSet() {
  const root = new THREE.Group();

  // Floor 1: Polished slate lab tiles
  floor(root, flatMat(0x3a4f66), 44, 44);
  const labFloor = makeFloorOverlay(root, 18, 22, (c, w, h) => {
    c.fillStyle = "#3E546E";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(188,228,255,0.20)";
    c.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = "rgba(92,222,255,0.34)";
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.48, w * 0.24, h * 0.14, 0, 0, Math.PI * 2);
    c.stroke();
  }, 512);

  // Floor 2: Warm classroom oak planks (`mit_flashback`)
  const mitFloor = makeFloorOverlay(root, 18, 22, (c, w, h) => {
    c.fillStyle = "#7D5938";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(52,32,16,0.44)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 116) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  }, 512, 0.018);
  mitFloor.visible = false;

  // Overscan backdrop planes
  const bgClean = art(root, 0, 4.8, -5.2, 18, 24, (c, w, h, t) => drawBaxterBackdrop(c, w, h, t, "clean"), 768);
  const bgAlert = art(root, 0, 4.8, -5.2, 18, 24, (c, w, h, t) => drawBaxterBackdrop(c, w, h, t, "alert"), 768);
  const bgRadar = art(root, 0, 4.8, -5.2, 18, 24, (c, w, h, t) => drawBaxterBackdrop(c, w, h, t, "radar"), 768);
  const bgMit = art(root, 0, 4.8, -5.2, 18, 24, (c, w, h, t) => drawBaxterBackdrop(c, w, h, t, "mit"), 768);
  bgAlert.visible = false;
  bgRadar.visible = false;
  bgMit.visible = false;
  const fillMesh = addBackdropFill(root, 0x354b64, -6.6, 5.4);

  // Flanking lab columns & pipe
  const colMat = flatMat(0x2d3f54);
  const trimMat = flatMat(0x52d4ff);
  for (const sx of [-3.4, 3.4]) {
    box(root, colMat, sx, 4.2, -1.6, 0.58, 12.8, 0.58).userData.noShadow = true;
    box(root, trimMat, sx > 0 ? sx - 0.29 : sx + 0.29, 3.4, -1.32, 0.06, 9.6, 0.06).userData.noShadow = true;
  }
  const pipeTop = drum(root, flatMat(0x4a6078), 0, 5.8, -2.1, 0.16, 8.8);
  pipeTop.rotation.z = Math.PI * 0.5;
  pipeTop.userData.noShadow = true;

  // Left holo console with illustrated retro radar & waveforms (fixes blank cyan rect in S01/S02!)
  const leftConsole = group(root, -1.62, 0, -1.25);
  box(leftConsole, flatMat(0x2a3b4f), 0, 0.48, 0, 0.92, 0.96, 0.56);
  box(leftConsole, flatMat(0x3f5875), 0, 0.99, 0.02, 0.98, 0.08, 0.62);
  const screenBack = box(leftConsole, flatMat(0x182636), 0, 1.24, -0.18, 0.78, 0.48, 0.06);
  screenBack.rotation.x = -0.14;
  screenBack.userData.noShadow = true;
  const screenArt = art(leftConsole, 0, 1.24, -0.14, 0.72, 0.42, drawLabConsoleScreen, 320);
  screenArt.rotation.x = -0.14;
  screenArt.renderOrder = 3;

  // Dedicated centered MIT chalkboard + full pennant (`mit_flashback`, zero 9:16 edge cropping!)
  const mitBoardGrp = group(root, 0, 2.75, -3.2);
  mitBoardGrp.visible = false;
  const mitBoardArt = art(mitBoardGrp, 0, 0, 0, 3.45, 1.90, drawMitChalkboardPanel, 768);
  mitBoardArt.renderOrder = 3;

  // Bold "STUDY BUDDIES!" header banner when `opts.headline === "STUDY BUDDIES!"`
  const studyBanner = art(root, 0, 3.72, -1.8, 2.55, 0.72, drawStudyHeadlineBanner, 512);
  studyBanner.renderOrder = 11;
  studyBanner.visible = false;

  // Floating crimson "RED FLAG: DICTATOR!" dossier card upper-left (`opts.redFlagCard === true`, S10!)
  const redFlagArt = art(root, -0.06, 2.78, -0.45, 1.36, 0.80, drawRedFlagDossier, 384);
  redFlagArt.renderOrder = 12;
  redFlagArt.visible = false;

  // Layer 4: Asymmetric foreground framing silhouettes
  box(root, flatMat(0x1f2b3a), -2.35, 0.55, 2.35, 0.68, 1.5, 0.55).userData.noShadow = true;
  drum(root, flatMat(0x223042), 2.55, 3.8, 2.4, 0.12, 9.2).userData.noShadow = true;

  // Hero Bob prop: `mit_diploma_pedestal.glb` (HIDDEN on `mit_flashback`!)
  const pedestalSlot = group(root, 0.85, 0, -0.35);
  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/mit_diploma_pedestal.glb", pedestalSlot, {
      targetHeight: 1.15,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.28,
      glowColor: 0xffe4a0,
    }),
  ]);

  // Animated huge "UNIVERSE SCANNER" wall map — lifted `+0.68 m` (`y = 3.43`) above Reed's head!
  const scannerGrp = group(root, 0, 3.43, -3.55);
  scannerGrp.visible = false;
  const scannerArt = art(scannerGrp, 0, 0, 0, 3.85, 2.55, drawUniverseScanner, 768);
  scannerArt.renderOrder = 3;

  // Crimson "INCURSION ALERT!" wall screen (`mode: "incursion_alert"`, S06!)
  const alertGrp = group(root, 0, 3.38, -3.55);
  alertGrp.visible = false;
  const alertArt = art(alertGrp, 0, 0, 0, 3.75, 2.38, drawIncursionAlertScreen, 768);
  alertArt.renderOrder = 3;

  // Floor red blinking grate + rising frost plume shifted LEFT to `x = -0.68` beside Reed!
  const grateGrp = group(root, -0.68, 0, -0.15);
  grateGrp.visible = false;
  box(grateGrp, flatMat(0x202a36), 0, 0.015, 0, 1.38, 0.03, 0.88).userData.noShadow = true;
  for (let i = -3; i <= 3; i++) {
    box(grateGrp, flatMat(0x3b4958), i * 0.18, 0.034, 0, 0.07, 0.02, 0.80).userData.noShadow = true;
  }
  const grateGlowMat = emissiveMat(0xff3838);
  box(grateGrp, grateGlowMat, 0, 0.02, 0, 1.22, 0.014, 0.72).userData.noShadow = true;
  const frostPlume = art(grateGrp, 0, 0.78, 0.08, 1.85, 1.50, drawFrostGratePlume, 384);
  frostPlume.renderOrder = 8;

  // Atmospheric motes
  const motesClean = put(root, createSoftMotes({
    count: 26, bounds: [9, 9, 3], origin: [0, 2.9, -1.8], color: 0x9be8ff, size: 0.055, speedY: 0.16, driftX: 0.18, opacity: 0.48, seed: 501,
  }));
  const motesMit = put(root, createSoftMotes({
    count: 24, bounds: [9, 9, 3], origin: [0, 2.9, -1.8], color: 0xffe09c, size: 0.055, speedY: 0.14, driftX: 0.16, opacity: 0.50, seed: 502,
  }));
  motesMit.visible = false;

  function applyMode(mode = "lab_clean", opts = {}) {
    const isMit = mode === "mit_flashback";
    const isRadar = mode === "radar_blindspot";
    const isAlert = mode === "incursion_alert";

    bgClean.visible = !isMit && !isRadar && !isAlert;
    bgAlert.visible = isAlert;
    bgRadar.visible = isRadar;
    bgMit.visible = isMit;

    labFloor.visible = !isMit;
    mitFloor.visible = isMit;
    mitBoardGrp.visible = isMit;
    studyBanner.visible = isMit && opts.headline === "STUDY BUDDIES!";

    motesClean.visible = !isMit;
    motesMit.visible = isMit;

    scannerGrp.visible = isRadar;
    alertGrp.visible = isAlert;
    grateGrp.visible = isRadar; // strictly OFF on incursion_alert!
    leftConsole.visible = !isMit;
    pedestalSlot.visible = !isMit; // HIDDEN on mit_flashback!
    redFlagArt.visible = Boolean(opts.redFlagCard);

    fillMesh.material.color.setHex(
      isMit ? 0x5c4734 : isAlert ? 0x3a2832 : isRadar ? 0x2d3b4d : 0x354b64
    );
    trimMat.color.setHex(
      isMit ? 0xe6c06e : (isRadar || isAlert) ? 0xff4c42 : 0x52d4ff
    );
  }

  return {
    root,
    ready,
    meta: {
      id: "baxter_lab",
      pedestalPos: [0.85, 0, -0.35],
      gratePos: [-0.68, 0.02, -0.15],
    },
    setMode(opts = {}) { applyMode(opts.mode || "lab_clean", opts); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "lab_clean";
      applyMode(mode, opts);
      const T = num(tCam, 0);

      if (bgClean.visible) bgClean.userData.redraw?.(T);
      if (bgAlert.visible) bgAlert.userData.redraw?.(T);
      if (bgRadar.visible) bgRadar.userData.redraw?.(T);
      if (bgMit.visible) bgMit.userData.redraw?.(T);

      if (leftConsole.visible) screenArt.userData.redraw?.(T);
      if (mitBoardGrp.visible) mitBoardArt.userData.redraw?.(T);
      if (scannerGrp.visible) scannerArt.userData.redraw?.(T);
      if (alertGrp.visible) alertArt.userData.redraw?.(T);
      if (redFlagArt.visible) redFlagArt.userData.redraw?.(T);
      if (grateGrp.visible) {
        frostPlume.userData.redraw?.(T);
        const blink = Math.sin(T * 8.5) > 0;
        grateGlowMat.color.setHex(blink ? 0xff3b3b : 0x5a2428);
      }

      if (motesClean.visible) motesClean.userData.update(T);
      if (motesMit.visible) motesMit.userData.update(T);
    },
  };
}
