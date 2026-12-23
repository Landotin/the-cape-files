// Diegetic 2D screen-space vector overlays (rendered cleanly on #overlay-2d at 1920x1080 / 4K):
// 1. Character intro callout labels ("doctor doom", "victor", "the baron") — bold lowercase geometric sans + curved tapered arrow
// 2. Globe location pop-in ("Latveria") — crisp white bold sans with elastic scale pop

import { clamp, springPop, easeOutCubic } from "../clock.js";

export function drawCharacterCallout(ctx, width, height, tCam, opts) {
  const {
    text,
    triggerTime = 0.2,
    x = 0.22, // normalized 0..1
    y = 0.50,
    color = "#181A1D", // dark charcoal on light bg, "#F6F5F0" on dark bg
    fontSize = 72,
    arrowStart = [0.31, 0.54],
    arrowCtrl = [0.30, 0.63],
    arrowEnd = [0.40, 0.62],
  } = opts;

  const dt = tCam - triggerTime;
  if (dt < 0) return;

  const scale = springPop(dt, 0, 0.28, 1.9);
  const arrowProg = opts.meshAnchor ? 1 : easeOutCubic(clamp((dt - 0.08) / 0.24, 0, 1));
  const sx = width < height ? width / 1080 : width / 1920; // portrait keeps 16:9-sized type (readable on phones)

  ctx.save();
  if(opts.halo){ctx.shadowColor=color==='#181A1D'?'#fff1ce':'#0e1428';ctx.shadowBlur=9*sx;}
  // Text with elastic pop
  const tx = x * width;
  const ty = y * height;
  ctx.translate(tx, ty);
  ctx.scale(scale, scale);
  ctx.font = `700 ${Math.round(fontSize * sx)}px "Poppins", "Montserrat", "Inter", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();

  // Curved vector arrow drawing cleanly from text toward character
  if (arrowProg > 0.02) {
    const p0x = arrowStart[0] * width;
    const p0y = arrowStart[1] * height;
    const pcx = arrowCtrl[0] * width;
    const pcy = arrowCtrl[1] * height;
    const p1x = arrowEnd[0] * width;
    const p1y = arrowEnd[1] * height;

    // Sample quadratic bezier up to arrowProg
    const steps = 28;
    const maxStep = Math.max(2, Math.floor(steps * arrowProg));
    ctx.save();
    if (opts.meshAnchor) ctx.globalAlpha = clamp(dt / .18);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(5, 7 * sx);
    ctx.lineCap = "round";
    ctx.beginPath();
    let prevX = p0x;
    let prevY = p0y;
    let tipX = p0x;
    let tipY = p0y;
    ctx.moveTo(p0x, p0y);
    for (let i = 1; i <= maxStep; i++) {
      const u = (i / steps);
      const inv = 1 - u;
      const bx = inv * inv * p0x + 2 * inv * u * pcx + u * u * p1x;
      const by = inv * inv * p0y + 2 * inv * u * pcy + u * u * p1y;
      ctx.lineTo(bx, by);
      prevX = tipX;
      prevY = tipY;
      tipX = bx;
      tipY = by;
    }
    // Clean sharp triangular arrowhead at tip
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(7, 10 * sx);
    ctx.stroke();

    if (arrowProg > 0.45) {
      const headScale = clamp((arrowProg - 0.45) / 0.55, 0, 1);
      const ang = Math.atan2(tipY - prevY, tipX - prevX);
      const hl = 34 * sx * headScale;
      const hw = 19 * sx * headScale;
      ctx.translate(tipX, tipY);
      ctx.rotate(ang);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(hl * 0.50, 0);
      ctx.lineTo(-hl * 0.65, -hw);
      ctx.lineTo(-hl * 0.35, 0);
      ctx.lineTo(-hl * 0.65, hw);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawMapLabel(ctx, width, height, tCam, opts) {
  const { text = "Latveria", triggerTime = 0.35, x = 0.59, y = 0.51, fontSize = 56 } = opts;
  const dt = tCam - triggerTime;
  if (dt < 0) return;

  const sc = springPop(dt, 0, 0.30, 1.8);
  const sx = width < height ? width / 1080 : width / 1920; // portrait keeps 16:9-sized type (readable on phones)

  ctx.save();
  ctx.translate(x * width, y * height);
  ctx.scale(sc, sc);
  ctx.font = `700 ${Math.round(fontSize * sx)}px "Poppins", "Montserrat", sans-serif`;
  ctx.shadowColor = "rgba(8, 12, 24, 0.55)";
  ctx.shadowBlur = 12 * sx;
  ctx.shadowOffsetY = 3 * sx;
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
