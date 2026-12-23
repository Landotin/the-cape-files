// Bespoke Native 9:16 Set 6: `battleworld_throne` (Round 2 Polish)
// Modes: `battleworld_white_gold`, `fraud_stamp_outro`
// Opts:
//   - `hideThrone: true` -> hides `doom_throne.glb` & dais for S04 (zero spoiling Doom's throne!)
//   - `stampText` / `stampSub` -> dynamic crisp crimson stamp decal (0.56x width, y = 2.48 above heads!)
//   - `mindWipe` / `spiral` -> emerald spiral centered on Reed (`x = -0.82, y = 1.48, z = 0.22`) + arc from Doom!
// Mounts Bob hero props:
//   - `assets/models/doom_throne.glb` grounded flush on stepped dais (`topY = 0.24, z = -0.78`)
//   - `assets/models/fraud_rubber_stamp.glb` animated slam-drop on `fraud_stamp_outro` ONLY (HIDDEN in `battleworld_white_gold`!)

import * as THREE from "three";
import { group, floor, art, put, box, drum, flatMat } from "../../../engine/sets/stage_kit.js";
import { clamp } from "../../../engine/clock.js";
import {
  addBackdropFill,
  createSoftMotes,
  drawBakedCornerAO,
  drawFadedMist,
  drawHangingBanner,
  drawSparkleStar,
  makeFloorOverlay,
  mountNormalizedBobProp,
  num,
  rr,
  sanitizeDims,
} from "./_set_utils.js";

function drawThroneBackdrop(ctx, w, h, t, isOutro = false) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (isOutro) {
    bg.addColorStop(0.0, "#705658");
    bg.addColorStop(0.42, "#B49B8C");
    bg.addColorStop(0.76, "#8D756A");
    bg.addColorStop(1.0, "#503E3A");
  } else {
    bg.addColorStop(0.0, "#6E6A74");
    bg.addColorStop(0.38, "#DBD4C8");
    bg.addColorStop(0.74, "#BEB5A6");
    bg.addColorStop(1.0, "#7A7064");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(186,148,58,0.42)";
  ctx.lineWidth = 6;
  for (let x = W * 0.12; x < W; x += W * 0.25) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H * 0.80);
    ctx.stroke();
  }

  // Grand arched cathedral cosmic window
  const wx = W * 0.5;
  const wy = H * 0.36;
  const rw = W * 0.28;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx - rw, H * 0.68);
  ctx.lineTo(wx - rw, wy);
  ctx.arc(wx, wy, rw, Math.PI, 0);
  ctx.lineTo(wx + rw, H * 0.68);
  ctx.closePath();
  ctx.clip();

  const cos = ctx.createLinearGradient(0, wy - rw, 0, H * 0.68);
  cos.addColorStop(0.0, isOutro ? "#52202E" : "#3E2D62");
  cos.addColorStop(0.48, isOutro ? "#9E383C" : "#7E5698");
  cos.addColorStop(0.84, "#D6B06A");
  cos.addColorStop(1.0, "#FFF0C2");
  ctx.fillStyle = cos;
  ctx.fillRect(wx - rw, wy - rw, rw * 2, H * 0.72);

  ctx.strokeStyle = "rgba(255,244,196,0.78)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(wx, wy - 20, rw * 0.72, 34, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  drawSparkleStar(ctx, wx - rw * 0.42, wy - 88, 18, "#FFF6C8", T * 0.4);
  drawSparkleStar(ctx, wx + rw * 0.48, wy - 56, 14, "#7CFFA8", -T * 0.5);

  ctx.strokeStyle = "#D4AE4A";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(wx, wy - rw);
  ctx.lineTo(wx, H * 0.68);
  ctx.moveTo(wx - rw, wy + 40);
  ctx.lineTo(wx + rw, wy + 40);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = "#C99F3B";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(wx - rw, H * 0.68);
  ctx.lineTo(wx - rw, wy);
  ctx.arc(wx, wy, rw, Math.PI, 0);
  ctx.lineTo(wx + rw, H * 0.68);
  ctx.stroke();

  const sway = Math.sin(T * 1.6) * 5;
  drawHangingBanner(ctx, W * 0.14, H * 0.18, 76, 280, sway, {
    bg: "#1B5E38", trim: "#DFB84C", emblem: "D", emblemColor: "#F6DC78",
  });
  drawHangingBanner(ctx, W * 0.86, H * 0.18, 76, 280, -sway, {
    bg: "#1B5E38", trim: "#DFB84C", emblem: "D", emblemColor: "#F6DC78",
  });

  ctx.fillStyle = "#4F463C";
  ctx.fillRect(0, 0, W, H * 0.10);
  ctx.fillStyle = "#D4AE4A";
  ctx.fillRect(0, H * 0.098, W, 14);

  drawFadedMist(ctx, W, H, (mctx) => {
    const col = isOutro ? "255,132,120" : "255,238,186";
    const g = mctx.createRadialGradient(W * 0.50, H * 0.24, 18, W * 0.50, H * 0.42, W * 0.44);
    g.addColorStop(0.0, `rgba(${col},0.34)`);
    g.addColorStop(0.6, `rgba(${col},0.10)`);
    g.addColorStop(1.0, `rgba(${col},0)`);
    mctx.fillStyle = g;
    mctx.fillRect(0, H * 0.12, W, H * 0.62);
  }, 0.0, 0.22, 0.86);

  drawBakedCornerAO(ctx, W, H, 0.20);
}

// Dramatic crimson-gold fraud backdrop when `hideThrone === true` (S04 — ZERO throne spoiler!)
function drawFraudStageBackdrop(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.46, 30, W * 0.5, H * 0.48, W * 0.66);
  bg.addColorStop(0.0, "#C44238");
  bg.addColorStop(0.45, "#7E2428");
  bg.addColorStop(1.0, "#38141A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Rotating sunburst comic rays
  ctx.save();
  ctx.translate(W * 0.5, H * 0.46);
  ctx.rotate(T * 0.12);
  ctx.fillStyle = "rgba(255,214,120,0.12)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -H * 0.62);
    ctx.lineTo(42, -H * 0.62);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  drawBakedCornerAO(ctx, W, H, 0.22);
}

// Swirling emerald/violet mind-wipe spiral + soft glowing core
function drawMindWipeSpiral(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(T * 3.0);

  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(62,255,148,0.82)" : "rgba(196,102,255,0.74)";
    ctx.lineWidth = 10 - i * 1.2;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.5; a += 0.18) {
      const r = a * 18 + i * 16;
      if (r > W * 0.46) break;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Crackling emerald arc shooting from Doom's right hand to Reed's head/spiral (S37!)
function drawMindWipeArc(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.strokeStyle = "#5EFFA6";
  ctx.shadowColor = "#24E878";
  ctx.shadowBlur = 16;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const x = W * (0.94 - u * 0.88);
    const y = H * 0.5 + Math.sin(u * Math.PI * 4 - T * 14) * 26 * Math.sin(u * Math.PI);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#E8FFF0";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function drawBrazierFlame(ctx, w, h, t) {
  const [W, H] = sanitizeDims(w, h);
  const T = num(t, 0);
  ctx.clearRect(0, 0, W, H);
  const wob = Math.sin(T * 11) * 10;
  const g = ctx.createRadialGradient(W * 0.5, H * 0.72, 10, W * 0.5, H * 0.55, W * 0.42);
  g.addColorStop(0.0, "#FFF6B8");
  g.addColorStop(0.42, "#54FF9E");
  g.addColorStop(1.0, "rgba(28,180,96,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(W * 0.24, H * 0.88);
  ctx.quadraticCurveTo(W * 0.18, H * 0.42, W * 0.50 + wob, H * 0.08);
  ctx.quadraticCurveTo(W * 0.82, H * 0.42, W * 0.76, H * 0.88);
  ctx.closePath();
  ctx.fill();
}

// Compact crisp crimson stamp decal with generous border margins — ZERO left/right clipping!
function drawFraudStampDecal(ctx, w, h, label = "CERTIFIED FRAUD", sub = "") {
  const [W, H] = sanitizeDims(w, h);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(-0.08);

  const bw = W * 0.84;
  const bh = H * 0.72;
  ctx.fillStyle = "rgba(255,246,244,0.92)";
  rr(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = "#D81E24";
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.strokeStyle = "#D81E24";
  ctx.lineWidth = 5;
  rr(ctx, -bw * 0.46, -bh * 0.42, bw * 0.92, bh * 0.84, 14);
  ctx.stroke();

  ctx.fillStyle = "#D81E24";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const txt = String(label || "CERTIFIED FRAUD").trim();
  const hasSub = Boolean(sub && String(sub).trim());
  if (txt.includes(" ") && txt.length > 10) {
    const parts = txt.split(/\s+/);
    const l1 = parts.slice(0, Math.ceil(parts.length / 2)).join(" ");
    const l2 = parts.slice(Math.ceil(parts.length / 2)).join(" ");
    ctx.font = "900 54px Poppins, sans-serif";
    ctx.fillText(l1, 0, hasSub ? -48 : -32, bw * 0.82);
    ctx.font = "900 72px Poppins, sans-serif";
    ctx.fillText(l2, 0, hasSub ? 14 : 32, bw * 0.82);
  } else {
    ctx.font = "900 76px Poppins, sans-serif";
    ctx.fillText(txt, 0, hasSub ? -16 : 2, bw * 0.82);
  }
  if (hasSub) {
    ctx.fillStyle = "#7E161C";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.fillText(String(sub).trim(), 0, bh * 0.28, bw * 0.82);
  }
  ctx.restore();
}

export function createBattleworldThroneSet() {
  const root = new THREE.Group();
  const daisTopY = 0.24;

  floor(root, flatMat(0xd6cfc2), 44, 44);
  makeFloorOverlay(root, 18, 22, (c, w, h) => {
    c.fillStyle = "#DCD6CA";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(186,154,82,0.34)";
    c.lineWidth = 4;
    for (let y = 0; y < h; y += 72) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 72) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = "#1D5E38";
    c.fillRect(w * 0.37, 0, w * 0.26, h);
    c.fillStyle = "#DFB84C";
    c.fillRect(w * 0.37, 0, 14, h);
    c.fillRect(w * 0.63 - 14, 0, 14, h);
  }, 512);

  // Stepped dais (hidden when `opts.hideThrone === true`!)
  const daisGrp = group(root, 0, 0, -0.78);
  box(daisGrp, flatMat(0xe5dfd2), 0, 0.06, 0, 3.60, 0.12, 2.25);
  box(daisGrp, flatMat(0xd4ae4a), 0, 0.12, 0.02, 3.66, 0.02, 2.30);
  box(daisGrp, flatMat(0xf0ece0), 0, 0.18, -0.06, 2.75, 0.12, 1.75);
  box(daisGrp, flatMat(0xd4ae4a), 0, daisTopY - 0.01, -0.04, 2.80, 0.02, 1.80);

  // Overscan backdrop planes
  const bgWhiteGold = art(root, 0, 5.0, -5.4, 18, 24, (c, w, h, t) => drawThroneBackdrop(c, w, h, t, false), 768);
  const bgOutro = art(root, 0, 5.0, -5.4, 18, 24, (c, w, h, t) => drawThroneBackdrop(c, w, h, t, true), 768);
  const bgFraudNoThrone = art(root, 0, 5.0, -5.4, 18, 24, drawFraudStageBackdrop, 768);
  bgOutro.visible = false;
  bgFraudNoThrone.visible = false;
  const fillMesh = addBackdropFill(root, 0x5c5864, -6.8, 5.5);

  // Subtle violet/emerald rim glow plane behind throne backrest so `sue_twisted` & Doom pop cleanly in S38!
  const throneRimGlow = art(root, 0, 1.62, -1.24, 3.10, 3.10, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.08, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0.0, "rgba(132,255,198,0.52)");
    g.addColorStop(0.45, "rgba(176,120,255,0.28)");
    g.addColorStop(1.0, "rgba(176,120,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 256);
  throneRimGlow.renderOrder = -1;

  for (const sx of [-2.95, 2.95]) {
    drum(root, flatMat(0xe8e2d6), sx, 4.4, -1.65, 0.34, 12.6, 0.38, 16).userData.noShadow = true;
    drum(root, flatMat(0xd4ae4a), sx, 0.16, -1.65, 0.48, 0.32, 0.52, 16).userData.noShadow = true;
    drum(root, flatMat(0xd4ae4a), sx, 5.6, -1.65, 0.46, 0.24, 0.38, 16).userData.noShadow = true;
  }

  // Glowing mind-wipe spiral centered directly on Reed (`x = -0.82, y = 1.48, z = 0.22`) + emerald arc from Doom!
  const spiralArt = art(root, -0.82, 1.48, 0.22, 1.85, 1.85, drawMindWipeSpiral, 384);
  const arcArt = art(root, -0.26, 1.50, 0.18, 1.18, 0.52, drawMindWipeArc, 256);
  spiralArt.renderOrder = 12;
  arcArt.renderOrder = 11;
  spiralArt.visible = false;
  arcArt.visible = false;

  // Hero Bob prop 1: `doom_throne.glb` grounded flush on dais (`topY = 0.24, z = -0.78`)
  const throneSlot = group(root, 0, daisTopY, -0.78);
  // Hero Bob prop 2: `fraud_rubber_stamp.glb` (STRICTLY hidden in `battleworld_white_gold`!)
  const stampSlot = group(root, 0.72, 4.6, 0.86);
  stampSlot.visible = false;

  const ready = Promise.all([
    mountNormalizedBobProp("assets/models/doom_throne.glb", throneSlot, {
      targetHeight: 2.65,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: 0,
      glowColor: 0x3ef290,
    }),
    mountNormalizedBobProp("assets/models/fraud_rubber_stamp.glb", stampSlot, {
      targetHeight: 1.05,
      x: 0,
      groundY: 0,
      z: 0,
      rotY: -0.22,
      glowColor: 0xff4242,
    }),
  ]);

  // Dynamic compact crimson stamp decal (`0.56×` width, lifted to `y = 2.48` cleanly above heads!)
  let _lastStampKey = "";
  const decalArt = art(root, -0.06, 2.48, 0.84, 1.88, 0.96, (c, w, h) => {
    drawFraudStampDecal(c, w, h, "CERTIFIED FRAUD", "");
  }, 512);
  decalArt.renderOrder = 14;
  decalArt.visible = false;

  // Brazier flames
  const flames = [];
  for (const [bx, bz] of [[-2.18, 1.95], [2.25, 2.05]]) {
    const brz = group(root, bx, 0, bz);
    drum(brz, flatMat(0xc8a040), 0, 0.56, 0, 0.24, 1.12, 0.18, 12).userData.noShadow = true;
    drum(brz, flatMat(0x2a3034), 0, 1.14, 0, 0.34, 0.18, 0.22, 12).userData.noShadow = true;
    const fl = art(brz, 0, 1.56, 0, 0.72, 0.88, drawBrazierFlame, 256);
    fl.renderOrder = 6;
    flames.push(fl);
  }

  const motesGold = put(root, createSoftMotes({
    count: 28, bounds: [9, 9, 3], origin: [0, 3.0, -1.4], color: 0xffe89e, size: 0.055, speedY: 0.18, driftX: 0.20, opacity: 0.54, seed: 801,
  }));
  const motesOutro = put(root, createSoftMotes({
    count: 30, bounds: [9, 9, 3], origin: [0, 3.0, -1.4], color: 0xff5a52, size: 0.06, speedY: 0.24, driftX: 0.24, opacity: 0.56, seed: 802,
  }));
  motesOutro.visible = false;

  function applyMode(opts = {}) {
    const mode = opts.mode || "battleworld_white_gold";
    const isOutro = mode === "fraud_stamp_outro";
    const hideThrone = Boolean(opts.hideThrone);

    daisGrp.visible = !hideThrone;
    throneSlot.visible = !hideThrone;
    throneRimGlow.visible = !hideThrone;

    bgFraudNoThrone.visible = hideThrone;
    bgWhiteGold.visible = !isOutro && !hideThrone;
    bgOutro.visible = isOutro && !hideThrone;

    stampSlot.visible = isOutro;
    if (!isOutro) decalArt.visible = false;

    motesGold.visible = !isOutro;
    motesOutro.visible = isOutro;
    fillMesh.material.color.setHex(isOutro ? 0x503a40 : 0x5c5864);
  }

  return {
    root,
    ready,
    meta: {
      id: "battleworld_throne",
      daisTopY,
      thronePos: [0, daisTopY, -0.78],
    },
    setMode(opts = {}) { applyMode(opts); },
    update(tCam, _tRig, opts = {}) {
      const mode = opts.mode || "battleworld_white_gold";
      applyMode(opts);
      const T = num(tCam, 0);

      if (bgWhiteGold.visible) bgWhiteGold.userData.redraw?.(T);
      if (bgOutro.visible) bgOutro.userData.redraw?.(T);
      if (bgFraudNoThrone.visible) bgFraudNoThrone.userData.redraw?.(T);
      for (const fl of flames) fl.userData.redraw?.(T);

      const showSpiral = Boolean(opts.mindWipe || opts.spiral);
      spiralArt.visible = showSpiral;
      arcArt.visible = showSpiral;
      if (showSpiral) {
        spiralArt.userData.redraw?.(T);
        arcArt.userData.redraw?.(T);
      }

      if (mode === "fraud_stamp_outro") {
        const label = opts.stampText || "CERTIFIED FRAUD";
        const sub = opts.stampSub || "";
        const key = `${label}::${sub}`;
        if (key !== _lastStampKey) {
          _lastStampKey = key;
          const ctx = decalArt.material.map.image.getContext("2d");
          drawFraudStampDecal(ctx, decalArt.material.map.image.width, decalArt.material.map.image.height, label, sub);
          decalArt.material.map.needsUpdate = true;
        }

        const slamT = opts.stampProgress != null ? clamp(opts.stampProgress) : clamp(T / 0.34);
        if (slamT < 0.72) {
          const k = slamT / 0.72;
          const easeIn = k * k * k;
          stampSlot.position.set(0.45, 4.4 - easeIn * 2.15, 0.90);
          stampSlot.rotation.set(0.24 * (1 - k), -0.22, -0.18 * (1 - k));
          stampSlot.scale.set(1, 1, 1);
          decalArt.visible = false;
        } else {
          const rk = clamp((slamT - 0.72) / 0.28);
          const lift = Math.sin(rk * Math.PI * 0.5) * 0.58;
          // Rebound neatly inside right upper margin clear of letters & faces!
          stampSlot.position.set(0.76 + rk * 0.14, 2.38 + lift, 0.92);
          stampSlot.rotation.set(0.18 * rk, -0.22, -0.28 * rk);
          const sq = 1 - Math.exp(-rk * 10) * 0.14;
          stampSlot.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));

          decalArt.visible = true;
          const popScale = 1.0 + Math.exp(-rk * 8) * 0.14;
          decalArt.scale.setScalar(popScale);
        }
      } else {
        decalArt.visible = false;
      }

      if (motesGold.visible) motesGold.userData.update(T);
      if (motesOutro.visible) motesOutro.userData.update(T);
    },
  };
}
