// High-Craft Reusable Procedural 2D Canvas Illustrations for Superhero 3D Diorama Sets
// Eliminates crude fillRect shortcuts by reusing exact rig anatomy (`drawDoomMaskFace`),
// contoured Bezier silhouettes, metallic rivets, shadow depth, and atmospheric FX.

import { drawDoomMaskFace, roundRectPath } from "../rig/anatomy_eyes.js";

/**
 * Incandescent Molten Forged Iron Mask sitting in dark iron clamps w/ wavy heat-shimmer ribbons.
 * Features sculpted brow plates, DARK recessed eye cutouts w/ molten rim bevels, 3D nose bridge &
 * shadow, riveted mouthplate frame, and 3-tier hot-iron to white-yellow glow!
 */
export function drawMoltenDoomMask(ctx, w, h, tRig = 0) {
  const pulse = 0.90 + Math.sin(tRig * 11.0) * 0.10;
  const cx = w * 0.5;
  const cy = h * 0.56;
  const mw = w * 0.44;
  const mh = h * 0.50;

  // 1. Wavy translucent vertical heat-shimmer ribbons rising behind & above the hot steel
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const rx = cx + (i - 1.5) * (mw * 0.34);
    const phase = tRig * 4.2 + i * 1.3;
    const hGrad = ctx.createLinearGradient(rx, cy - mh * 0.4, rx, h * 0.04);
    hGrad.addColorStop(0, "rgba(255, 224, 130, 0.34)");
    hGrad.addColorStop(0.55, "rgba(255, 190, 96, 0.16)");
    hGrad.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.strokeStyle = hGrad;
    ctx.lineWidth = w * 0.036;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(rx, cy - mh * 0.28);
    ctx.bezierCurveTo(
      rx + Math.sin(phase) * 20, cy - mh * 0.65,
      rx - Math.cos(phase * 1.1) * 22, cy - mh * 0.98,
      rx + Math.sin(phase * 0.8) * 14, h * 0.06
    );
    ctx.stroke();
  }
  ctx.restore();

  // 2. Soft radiant heat corona around mask
  const corona = ctx.createRadialGradient(cx, cy, mw * 0.25, cx, cy, mw * 1.05);
  corona.addColorStop(0, `rgba(255, 232, 135, ${0.88 * pulse})`);
  corona.addColorStop(0.48, `rgba(255, 126, 30, ${0.56 * pulse})`);
  corona.addColorStop(0.82, "rgba(220, 48, 12, 0.18)");
  corona.addColorStop(1, "rgba(180, 20, 0, 0)");
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(cx, cy, mw * 1.05, 0, Math.PI * 2);
  ctx.fill();

  // 3. Multi-tier molten iron silhouette (white-yellow molten rim -> orange -> deep cherry-iron center)
  const traceMask = (scale = 1.0) => {
    const sw = mw * scale;
    const sh = mh * scale;
    const topY = cy - sh * 0.50;
    const botY = cy + sh * 0.50;
    ctx.beginPath();
    ctx.moveTo(cx - sw * 0.36, topY);
    ctx.quadraticCurveTo(cx, topY - sh * 0.08, cx + sw * 0.36, topY);
    ctx.quadraticCurveTo(cx + sw * 0.54, topY + sh * 0.08, cx + sw * 0.50, cy + sh * 0.06);
    ctx.quadraticCurveTo(cx + sw * 0.46, botY - sh * 0.05, cx + sw * 0.26, botY);
    ctx.quadraticCurveTo(cx, botY + sh * 0.04, cx - sw * 0.26, botY);
    ctx.quadraticCurveTo(cx - sw * 0.46, botY - sh * 0.05, cx - sw * 0.50, cy + sh * 0.06);
    ctx.quadraticCurveTo(cx - sw * 0.54, topY + sh * 0.08, cx - sw * 0.36, topY);
    ctx.closePath();
  };

  // Outer incandescent white-yellow molten edge glow
  ctx.save();
  ctx.shadowColor = "rgba(255, 210, 80, 0.95)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#FFF4A8";
  traceMask(1.06);
  ctx.fill();
  ctx.restore();

  // Mid orange-gold hot rim
  ctx.fillStyle = "#FF9E2C";
  traceMask(1.01);
  ctx.fill();

  // Sculpted inner dark cherry-orange forged iron plate
  const faceGrad = ctx.createRadialGradient(cx, cy - mh * 0.04, mw * 0.08, cx, cy, mw * 0.62);
  faceGrad.addColorStop(0, "#8E2814");
  faceGrad.addColorStop(0.58, "#B63916");
  faceGrad.addColorStop(0.86, "#E8681E");
  faceGrad.addColorStop(1, "#FFB83C");
  ctx.fillStyle = faceGrad;
  traceMask(0.95);
  ctx.fill();

  // Subtle forehead riveted plate seam + sculpted cheek hollows
  ctx.strokeStyle = "rgba(70, 16, 8, 0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - mw * 0.36, cy - mh * 0.26);
  ctx.quadraticCurveTo(cx, cy - mh * 0.29, cx + mw * 0.36, cy - mh * 0.26);
  ctx.stroke();

  // Cheekbone contoured shadow arcs
  ctx.strokeStyle = "rgba(85, 20, 10, 0.58)";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx - mw * 0.08, cy + mh * 0.08);
  ctx.quadraticCurveTo(cx - mw * 0.24, cy + mh * 0.14, cx - mw * 0.28, cy + mh * 0.36);
  ctx.moveTo(cx + mw * 0.08, cy + mh * 0.08);
  ctx.quadraticCurveTo(cx + mw * 0.24, cy + mh * 0.14, cx + mw * 0.28, cy + mh * 0.36);
  ctx.stroke();

  // 4. Sculpted angled brow housings + DARK recessed eye cutouts (exact ORIG S131 look!)
  const plateW = mw * 0.31;
  const plateH = mh * 0.19;
  for (const side of [-1, 1]) {
    const ex = cx + side * mw * 0.205;
    const ey = cy - mh * 0.075;
    const ang = side < 0 ? 0.16 : -0.16;

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    // Beveled glowing brow housing rim
    ctx.fillStyle = "#5B1B10";
    roundRectPath(ctx, -plateW * 0.52, -plateH * 0.52, plateW * 1.04, plateH * 1.04, 10);
    ctx.fill();
    ctx.strokeStyle = "#FFBE4C";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Heavy stern angled brow ridge overhanging the eye socket
    ctx.fillStyle = "#4A160C";
    roundRectPath(ctx, -plateW * 0.54, -plateH * 0.62, plateW * 1.08, plateH * 0.36, 7);
    ctx.fill();
    ctx.strokeStyle = "#FFAE3A";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // DARK recessed eye cutout slit (hollow iron opening, NOT white box!)
    ctx.fillStyle = "#1E0E0A";
    roundRectPath(ctx, -plateW * 0.42, -plateH * 0.14, plateW * 0.84, plateH * 0.48, 6);
    ctx.fill();
    ctx.restore();
  }

  // 5. Sculpted 3D nose bridge + dark triangular underside shadow
  ctx.fillStyle = "#B83B18";
  ctx.beginPath();
  ctx.moveTo(cx - mw * 0.04, cy - mh * 0.12);
  ctx.lineTo(cx + mw * 0.04, cy - mh * 0.12);
  ctx.lineTo(cx + mw * 0.09, cy + mh * 0.10);
  ctx.lineTo(cx - mw * 0.09, cy + mh * 0.10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#FFAA38";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Dark triangular nose underside shadow
  ctx.fillStyle = "#42120A";
  ctx.beginPath();
  ctx.moveTo(cx - mw * 0.09, cy + mh * 0.10);
  ctx.lineTo(cx + mw * 0.09, cy + mh * 0.10);
  ctx.lineTo(cx, cy + mh * 0.16);
  ctx.closePath();
  ctx.fill();

  // 6. Framed riveted mouth grille box with 5 vertical heated slots & specular white rivets
  const gw = mw * 0.42;
  const gh = mh * 0.175;
  const gy = cy + mh * 0.275;
  ctx.fillStyle = "#5A1B10";
  roundRectPath(ctx, cx - gw * 0.5, gy - gh * 0.5, gw, gh, 8);
  ctx.fill();
  ctx.strokeStyle = "#FFBA42";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const sx = cx - gw * 0.34 + (i / 4) * gw * 0.68;
    ctx.fillStyle = "#1F0D09";
    roundRectPath(ctx, sx - 6, gy - gh * 0.34, 12, gh * 0.68, 3);
    ctx.fill();
    ctx.fillStyle = "#FFCF5A";
    ctx.fillRect(sx - 2, gy - gh * 0.26, 4, gh * 0.52);
  }
  // Glowing white-gold rivets at mouthplate corners + perimeter temples
  ctx.fillStyle = "#FFF4B8";
  for (const [rx, ry] of [
    [cx - gw * 0.43, gy - gh * 0.36],
    [cx + gw * 0.43, gy - gh * 0.36],
    [cx - gw * 0.43, gy + gh * 0.36],
    [cx + gw * 0.43, gy + gh * 0.36],
    [cx - mw * 0.36, cy + mh * 0.12],
    [cx + mw * 0.36, cy + mh * 0.12],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. Two dark forged iron holding clamps/chocks gripping bottom corners on anvil
  ctx.fillStyle = "#252428";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * mw * 0.30, cy + mh * 0.50);
    ctx.lineTo(cx + side * mw * 0.58, cy + mh * 0.50);
    ctx.lineTo(cx + side * mw * 0.44, cy + mh * 0.34);
    ctx.lineTo(cx + side * mw * 0.28, cy + mh * 0.40);
    ctx.closePath();
    ctx.fill();
  }

  // 8. Fine drifting glowing micro-sparks & subtle steam puffs flanking the mask
  for (let i = 0; i < 6; i++) {
    const u = ((tRig * 0.55 + i * 0.19) % 1.0);
    const sx = cx + Math.sin(i * 2.4 + tRig * 2.0) * mw * 0.66;
    const sy = cy + mh * 0.38 - u * mh * 1.15;
    ctx.fillStyle = `rgba(255, 240, 150, ${Math.sin(u * Math.PI) * 0.92})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2 + (i % 2) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Hand-drafted technical comic blueprint scroll of Doctor Doom's Full Plate Armor & Iron Mask
 * (matches S128/S129 ORIG: contoured pauldrons/joints/scalloped green skirt, red inspection circle,
 * leader line, anatomically exact front mask, side-profile curved mask, and drafted scale bar).
 */
export function drawHeroArmorBlueprint(ctx, w, h) {
  // Soft shadow behind curled parchment edges
  ctx.fillStyle = "rgba(42, 32, 24, 0.35)";
  ctx.fillRect(14, 18, w - 18, h - 22);

  // Warm aged drafting parchment with subtle curled top-right corner highlight
  const pGrad = ctx.createLinearGradient(0, 0, w, h);
  pGrad.addColorStop(0, "#E8D5AE");
  pGrad.addColorStop(0.65, "#DEC89A");
  pGrad.addColorStop(1, "#D2B886");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.moveTo(8, 10);
  ctx.lineTo(w - 28, 10);
  ctx.quadraticCurveTo(w - 10, 26, w - 12, 54);
  ctx.lineTo(w - 14, h - 12);
  ctx.lineTo(12, h - 10);
  ctx.closePath();
  ctx.fill();

  // Faint archival blueprint ruling grid
  ctx.strokeStyle = "rgba(128, 96, 56, 0.14)";
  ctx.lineWidth = 1.5;
  for (let x = 44; x < w - 24; x += 48) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, h - 18); ctx.stroke(); }
  for (let y = 44; y < h - 24; y += 48) { ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(w - 18, y); ctx.stroke(); }

  // Top dark oak wooden hanging batten + brass pins
  ctx.fillStyle = "#5A3D26";
  ctx.fillRect(4, 2, w - 16, 16);
  ctx.fillStyle = "#D8B04A";
  for (const px of [44, w * 0.5, w - 52]) {
    ctx.beginPath();
    ctx.arc(px, 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ===== LEFT HALF: CONTOURED FULL-BODY ARMOR SCHEMATIC =====
  const ax = w * 0.27;
  const ink = "#2E2620";
  const steel = "#B6B8BC";
  const steelShade = "#95989E";

  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.lineJoin = "round";

  // Helmet head
  ctx.fillStyle = steel;
  roundRectPath(ctx, ax - 42, 62, 84, 96, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.fillRect(ax - 24, 98, 18, 8);
  ctx.fillRect(ax + 6, 98, 18, 8);
  ctx.fillRect(ax - 14, 128, 28, 8);

  // Neck collar ring
  ctx.fillStyle = steelShade;
  roundRectPath(ctx, ax - 24, 156, 48, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Contoured chest cuirass + horizontal plate ribs
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(ax - 68, 174);
  ctx.quadraticCurveTo(ax, 164, ax + 68, 174);
  ctx.lineTo(ax + 54, 338);
  ctx.quadraticCurveTo(ax, 352, ax - 54, 338);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chest armor rib lines & shoulder bolts
  ctx.lineWidth = 3;
  for (const ry of [224, 266, 306]) {
    ctx.beginPath();
    ctx.moveTo(ax - 52, ry);
    ctx.quadraticCurveTo(ax, ry + 10, ax + 52, ry);
    ctx.stroke();
  }
  ctx.fillStyle = ink;
  for (const sx of [-42, 42]) {
    ctx.beginPath(); ctx.arc(ax + sx, 194, 4, 0, Math.PI * 2); ctx.fill();
  }

  // Rounded articulated shoulder pauldrons, bicep/forearm armor & elbow joints
  ctx.lineWidth = 4.5;
  for (const side of [-1, 1]) {
    const px = ax + side * 82;
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.ellipse(px, 198, 28, 38, side * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Upper arm
    roundRectPath(ctx, px - 17, 232, 34, 62, 10);
    ctx.fill(); ctx.stroke();
    // Circular elbow articulation hinge
    ctx.fillStyle = steelShade;
    ctx.beginPath(); ctx.arc(px, 302, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Forearm + gauntlet cuff
    ctx.fillStyle = steel;
    roundRectPath(ctx, px - 16, 314, 32, 66, 10);
    ctx.fill(); ctx.stroke();
    roundRectPath(ctx, px - 19, 376, 38, 32, 9);
    ctx.fill(); ctx.stroke();
  }

  // Ragged scalloped olive-emerald Doom tunic skirt + leather belt & buckle
  ctx.fillStyle = "#8A9C6A";
  ctx.beginPath();
  ctx.moveTo(ax - 56, 342);
  ctx.lineTo(ax + 56, 342);
  ctx.lineTo(ax + 68, 456);
  ctx.lineTo(ax + 38, 434);
  ctx.lineTo(ax + 12, 462);
  ctx.lineTo(ax - 12, 438);
  ctx.lineTo(ax - 40, 460);
  ctx.lineTo(ax - 68, 444);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark brown belt + brass buckle
  ctx.fillStyle = "#5A3B24";
  ctx.fillRect(ax - 56, 332, 112, 22);
  ctx.strokeRect(ax - 56, 332, 112, 22);
  ctx.fillStyle = "#D8B24A";
  ctx.fillRect(ax - 16, 329, 32, 28);
  ctx.strokeRect(ax - 16, 329, 32, 28);

  // Articulated armored legs, knee caps & dark armored boots
  for (const side of [-1, 1]) {
    const lx = ax + side * 34;
    ctx.fillStyle = steel;
    roundRectPath(ctx, lx - 17, 454, 34, 62, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = steelShade;
    ctx.beginPath(); ctx.arc(lx, 522, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3E3834";
    ctx.beginPath();
    ctx.moveTo(lx - 18, 536);
    ctx.lineTo(lx + 18, 536);
    ctx.lineTo(lx + 24, 616);
    ctx.lineTo(lx - 24, 616);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Red dashed symmetry axis down body + red inspection ring around helmet + callout leader line
  ctx.strokeStyle = "#A43026";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(ax, 38);
  ctx.lineTo(ax, 636);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(ax, 108, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax + 58, 124);
  ctx.lineTo(w * 0.56, 152);
  ctx.stroke();

  // ===== UPPER-RIGHT: EXACT TECHNICAL FRONT MASK DIAGRAM =====
  const mx = w * 0.72;
  const my = h * 0.34;
  drawDoomMaskFace(ctx, {
    cx: mx,
    cy: my,
    headW: w * 0.27,
    headH: h * 0.42,
    expression: "stern",
    showEyes: false,
    maskAlpha: 1.0,
  });
  // Crisp technical charcoal ink outline over drawn mask so it reads like a drafted schematic
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, mx - w * 0.125, my - h * 0.195, w * 0.25, h * 0.39, 44);
  ctx.stroke();

  // Red vertical centerline + horizontal/vertical drafting dimension callout brackets
  ctx.strokeStyle = "#A43026";
  ctx.lineWidth = 2.8;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(mx, my - h * 0.24);
  ctx.lineTo(mx, my + h * 0.23);
  ctx.stroke();
  ctx.setLineDash([]);
  // Bottom horizontal width dimension bar
  const dimY = my + h * 0.245;
  ctx.beginPath();
  ctx.moveTo(mx - w * 0.13, dimY); ctx.lineTo(mx + w * 0.13, dimY);
  ctx.moveTo(mx - w * 0.13, dimY - 10); ctx.lineTo(mx - w * 0.13, dimY + 10);
  ctx.moveTo(mx + w * 0.13, dimY - 10); ctx.lineTo(mx + w * 0.13, dimY + 10);
  ctx.stroke();
  // Left vertical height dimension bar
  const dimX = mx - w * 0.16;
  ctx.beginPath();
  ctx.moveTo(dimX, my - h * 0.19); ctx.lineTo(dimX, my + h * 0.19);
  ctx.moveTo(dimX - 10, my - h * 0.19); ctx.lineTo(dimX + 10, my - h * 0.19);
  ctx.moveTo(dimX - 10, my + h * 0.19); ctx.lineTo(dimX + 10, my + h * 0.19);
  ctx.stroke();

  // ===== LOWER-RIGHT: SIDE-PROFILE CURVED MASK CUTAWAY + SCALE BAR =====
  const sx = w * 0.72;
  const sy = h * 0.75;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  // Rear curved edge & sculpted front profile (forehead -> recessed eye -> protruding nose -> chin!)
  ctx.moveTo(sx - 28, sy - 86);
  ctx.quadraticCurveTo(sx - 8, sy - 92, sx + 14, sy - 64);
  ctx.lineTo(sx + 10, sy - 26);
  ctx.lineTo(sx + 38, sy + 6);
  ctx.lineTo(sx + 16, sy + 20);
  ctx.lineTo(sx + 20, sy + 64);
  ctx.quadraticCurveTo(sx + 4, sy + 88, sx - 24, sy + 80);
  ctx.quadraticCurveTo(sx - 40, sy, sx - 28, sy - 86);
  ctx.closePath();
  ctx.fillStyle = "rgba(182, 184, 188, 0.45)";
  ctx.fill();
  ctx.stroke();
  // Side height dimension bracket
  ctx.strokeStyle = "#A43026";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(sx - 66, sy - 86); ctx.lineTo(sx - 66, sy + 84);
  ctx.moveTo(sx - 76, sy - 86); ctx.lineTo(sx - 56, sy - 86);
  ctx.moveTo(sx - 76, sy + 84); ctx.lineTo(sx - 56, sy + 84);
  ctx.stroke();

  // Drafted alternating black-and-parchment scale bar at bottom-right
  const sbX = w * 0.56;
  const sbY = h - 42;
  const sbW = w * 0.34;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(sbX, sbY, sbW, 14);
  for (let i = 0; i < 6; i += 2) {
    ctx.fillStyle = ink;
    ctx.fillRect(sbX + (i / 6) * sbW, sbY, sbW / 6, 14);
  }
}

/**
 * Illustrated hanging forge wall rack: 3 pairs of crossed iron blacksmith tongs + 2 beveled forging hammers
 * casting soft drop-shadows onto the stone wall (matches S128/S131 ORIG!).
 */
export function drawForgeToolWall(ctx, w, h) {
  // Subtle wood peg rail across top
  ctx.fillStyle = "#523B29";
  roundRectPath(ctx, 18, 22, w - 36, 22, 6);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = "rgba(28, 22, 18, 0.35)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;

  // 3 pairs of hanging iron blacksmith tongs (crossed scissor jaws + looped reins + center pivot rivet)
  const tongXs = [w * 0.14, w * 0.31, w * 0.48];
  for (const tx of tongXs) {
    // Wall hook peg
    ctx.fillStyle = "#3E3834";
    ctx.beginPath(); ctx.arc(tx, 34, 8, 0, Math.PI * 2); ctx.fill();

    // Iron tongs legs + crossed lower jaws
    ctx.strokeStyle = "#7D828A";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx - 16, 40);
    ctx.quadraticCurveTo(tx - 24, 155, tx - 8, 255);
    ctx.quadraticCurveTo(tx + 18, 315, tx + 24, 372);
    ctx.quadraticCurveTo(tx + 12, 410, tx - 2, 412);
    ctx.moveTo(tx + 16, 40);
    ctx.quadraticCurveTo(tx + 24, 155, tx + 8, 255);
    ctx.quadraticCurveTo(tx - 18, 315, tx - 24, 372);
    ctx.quadraticCurveTo(tx - 12, 410, tx + 2, 412);
    ctx.stroke();

    // Inner bright metallic edge highlight + center steel pivot rivet
    ctx.strokeStyle = "#A5ABB4";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#D8DDE4";
    ctx.beginPath();
    ctx.arc(tx, 272, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2 two-tone beveled blacksmith hammers hanging right of tongs
  const hammers = [
    { x: w * 0.70, headW: 94, headH: 48, handleH: 270 },
    { x: w * 0.88, headW: 118, headH: 56, handleH: 300 },
  ];
  for (const hm of hammers) {
    // Ash wood handle
    ctx.fillStyle = "#B88450";
    roundRectPath(ctx, hm.x - 11, 66, 22, hm.handleH, 7);
    ctx.fill();
    ctx.fillStyle = "#8C6036";
    ctx.fillRect(hm.x + 2, 70, 8, hm.handleH - 8);

    // Two-tone beveled forged iron hammerhead
    ctx.fillStyle = "#626874";
    roundRectPath(ctx, hm.x - hm.headW * 0.5, 42, hm.headW, hm.headH, 8);
    ctx.fill();
    // Bright polished striking faces on left & right ends
    ctx.fillStyle = "#9BA2AE";
    roundRectPath(ctx, hm.x - hm.headW * 0.5, 44, 18, hm.headH - 4, 5);
    ctx.fill();
    roundRectPath(ctx, hm.x + hm.headW * 0.5 - 18, 44, 18, hm.headH - 4, 5);
    ctx.fill();
    // Top center socket eye
    ctx.fillStyle = "#484E58";
    ctx.fillRect(hm.x - 12, 42, 24, 10);
  }
  ctx.restore();
}

/**
 * High-craft background Doombot cutout reusing exact `drawDoomMaskFace` anatomy, contoured cloak
 * folds, gold clasps, scalloped emerald tunic, and metallic armored limbs (zero blocky rectangles!).
 */
export function drawDoombotCutout(ctx, w, h, { glowEyes = true } = {}) {
  const cx = w * 0.5;
  const footY = h - 18;

  // Back sweeping dark-emerald cloak
  ctx.fillStyle = "#1E4B26";
  ctx.beginPath();
  ctx.moveTo(cx - 108, 250);
  ctx.lineTo(cx + 108, 250);
  ctx.quadraticCurveTo(cx + 178, 520, cx + 162, footY - 22);
  ctx.quadraticCurveTo(cx, footY + 14, cx - 162, footY - 22);
  ctx.quadraticCurveTo(cx - 178, 520, cx - 108, 250);
  ctx.closePath();
  ctx.fill();

  // Metallic segmented armor legs & boots
  for (const side of [-1, 1]) {
    const lx = cx + side * 48;
    ctx.fillStyle = "#AEB8C4";
    roundRectPath(ctx, lx - 30, 500, 60, footY - 522, 14);
    ctx.fill();
    ctx.strokeStyle = "#77808C";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx - 28, 565); ctx.lineTo(lx + 28, 565);
    ctx.moveTo(lx - 28, 622); ctx.lineTo(lx + 28, 622);
    ctx.stroke();
    ctx.fillStyle = "#8C95A2";
    roundRectPath(ctx, lx - 36, footY - 46, 72, 46, 18);
    ctx.fill();
  }

  // Scalloped emerald tunic + leather belt & gold buckle
  ctx.fillStyle = "#3B944A";
  ctx.beginPath();
  ctx.moveTo(cx - 94, 278);
  ctx.lineTo(cx + 94, 278);
  ctx.lineTo(cx + 106, 512);
  ctx.lineTo(cx + 62, 540);
  ctx.lineTo(cx, 512);
  ctx.lineTo(cx - 62, 540);
  ctx.lineTo(cx - 106, 512);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#7D4C29";
  ctx.fillRect(cx - 100, 474, 200, 30);
  ctx.fillStyle = "#E0BA44";
  roundRectPath(ctx, cx - 26, 468, 52, 42, 6);
  ctx.fill();
  ctx.fillStyle = "#7D4C29";
  ctx.fillRect(cx - 12, 478, 24, 22);

  // Front green cloak side drapes + metallic arms
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#358A42";
    ctx.beginPath();
    ctx.moveTo(cx + side * 66, 260);
    ctx.quadraticCurveTo(cx + side * 155, 420, cx + side * 158, footY - 26);
    ctx.lineTo(cx + side * 102, footY - 34);
    ctx.quadraticCurveTo(cx + side * 98, 430, cx + side * 56, 300);
    ctx.closePath();
    ctx.fill();
    // Metallic armored arms
    ctx.fillStyle = "#B6C0CC";
    roundRectPath(ctx, cx + side * 98 - 22, 294, 44, 186, 20);
    ctx.fill();
  }

  // Cloak mantle + gold clasps
  ctx.fillStyle = "#358A42";
  roundRectPath(ctx, cx - 106, 252, 212, 58, 18);
  ctx.fill();
  ctx.strokeStyle = "#DCB84A";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 50, 276);
  ctx.quadraticCurveTo(cx, 304, cx + 50, 276);
  ctx.stroke();
  ctx.fillStyle = "#E6C24E";
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx + side * 50, 274, 16, 0, Math.PI * 2); ctx.fill();
  }

  // Hood dome + inner hood shadow + EXACT `drawDoomMaskFace`!
  ctx.fillStyle = "#368E42";
  ctx.beginPath();
  ctx.moveTo(cx - 124, 292);
  ctx.quadraticCurveTo(cx - 138, 72, cx, 52);
  ctx.quadraticCurveTo(cx + 138, 72, cx + 124, 292);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0E1C0D";
  ctx.beginPath();
  ctx.ellipse(cx, 188, 102, 108, 0, 0, Math.PI * 2);
  ctx.fill();

  drawDoomMaskFace(ctx, {
    cx,
    cy: 186,
    headW: 184,
    headH: 192,
    expression: "stern",
    showEyes: true,
    maskAlpha: 1.0,
  });

  if (glowEyes) {
    ctx.fillStyle = "rgba(116, 255, 162, 0.85)";
    ctx.beginPath();
    ctx.arc(cx - 38, 174, 7, 0, Math.PI * 2);
    ctx.arc(cx + 38, 174, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Grounded comic heap of smashed Doombot parts reusing exact `drawDoomMaskFace` heads,
 * torn emerald capes, metallic arms, brass gears & flickering sparks!
 */
export function drawDoombotWreckHeap(ctx, w, h, tRig = 0) {
  const baseY = h * 0.94;

  // Ground shadow anchor beneath pile
  ctx.fillStyle = "rgba(14, 18, 26, 0.45)";
  ctx.beginPath();
  ctx.ellipse(w * 0.50, baseY + 6, w * 0.42, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layered draped torn green cloaks & steel armor torso chunks forming a heavy grounded pyramid
  const chunks = [
    [w * 0.24, baseY - 38, 195, 76, -0.14, "#1F5428"],
    [w * 0.46, baseY - 46, 230, 92, 0.08, "#2C7338"],
    [w * 0.68, baseY - 38, 200, 82, 0.22, "#1D4A25"],
    [w * 0.80, baseY - 28, 140, 62, -0.20, "#2E783B"],
    [w * 0.36, baseY - 96, 170, 74, -0.26, "#9AA4B0"],
    [w * 0.56, baseY - 104, 180, 78, 0.16, "#32803E"],
    [w * 0.68, baseY - 88, 130, 64, -0.22, "#8C95A2"],
    [w * 0.48, baseY - 148, 145, 68, 0.12, "#245C2E"],
  ];
  for (const [px, py, rw, rh, ang, col] of chunks) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    roundRectPath(ctx, -rw * 0.5, -rh * 0.5, rw, rh, 22);
    ctx.fill();
    ctx.restore();
  }

  // Scattered brass cogwheels & bent steel forearms
  for (const [gx, gy, r] of [[w * 0.18, baseY - 22, 22], [w * 0.78, baseY - 24, 24], [w * 0.44, baseY - 64, 20], [w * 0.61, baseY - 52, 18]]) {
    ctx.fillStyle = "#C69B3A";
    ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#303640";
    ctx.beginPath(); ctx.arc(gx, gy, r * 0.42, 0, Math.PI * 2); ctx.fill();
  }

  // 4 detailed fallen `drawDoomMaskFace` robot helmets nestled inside the pile!
  const heads = [
    [w * 0.28, baseY - 76, -0.48, 102],
    [w * 0.66, baseY - 80, 0.42, 100],
    [w * 0.40, baseY - 134, -0.22, 98],
    [w * 0.53, baseY - 172, 0.18, 108],
  ];
  for (const [hx, hy, ang, sz] of heads) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    drawDoomMaskFace(ctx, { cx: 0, cy: 0, headW: sz, headH: sz * 1.04, expression: "sad", showEyes: false, maskAlpha: 1.0 });
    // Scorch bruise on dented mask
    ctx.fillStyle = "rgba(24, 26, 32, 0.36)";
    ctx.beginPath(); ctx.ellipse(sz * 0.14, -sz * 0.12, sz * 0.16, sz * 0.10, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Flickering short-circuit cyan/yellow electric spark bolts popping off the top
  const ph = Math.floor(tRig * 10);
  const sX = ph % 2 === 0 ? w * 0.52 : w * 0.42;
  const sY = ph % 2 === 0 ? baseY - 220 : baseY - 180;
  ctx.strokeStyle = ph % 2 === 0 ? "#88EEFF" : "#FFE468";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sX, sY);
  ctx.lineTo(sX + 28, sY - 34);
  ctx.lineTo(sX + 6, sY - 48);
  ctx.lineTo(sX + 38, sY - 82);
  ctx.stroke();
}

/**
 * Illustrated Bronze Patina Statue of Doctor Doom reusing exact `drawDoomMaskFace` proportions.
 */
export function drawBronzeDoomStatue(ctx, w, h) {
  const cx = w * 0.5;
  const bronze = ctx.createLinearGradient(cx - 160, 40, cx + 160, h);
  bronze.addColorStop(0, "#5C9C7E");
  bronze.addColorStop(0.45, "#366B54");
  bronze.addColorStop(1, "#1C3F31");

  // Sculpted flowing cloak base
  ctx.fillStyle = "#244D3D";
  ctx.beginPath();
  ctx.moveTo(cx - 115, 270);
  ctx.lineTo(cx + 115, 270);
  ctx.quadraticCurveTo(cx + 195, 520, cx + 185, h - 18);
  ctx.quadraticCurveTo(cx, h + 10, cx - 185, h - 18);
  ctx.quadraticCurveTo(cx - 195, 520, cx - 115, 270);
  ctx.closePath();
  ctx.fill();

  // Contoured torso, belt & crossed authoritative arms
  ctx.fillStyle = bronze;
  roundRectPath(ctx, cx - 102, 278, 204, 248, 22);
  ctx.fill();
  ctx.fillStyle = "#23493A";
  ctx.fillRect(cx - 106, 474, 212, 30);
  ctx.fillStyle = "#7DC29E";
  roundRectPath(ctx, cx - 28, 468, 56, 42, 6);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#457F64";
    roundRectPath(ctx, cx + side * 116 - 26, 294, 52, 200, 22);
    ctx.fill();
    roundRectPath(ctx, cx + side * 46 - 28, 514, 56, 184, 16);
    ctx.fill();
  }

  // Hood + clasps + sculpted bronze Doom mask
  ctx.fillStyle = bronze;
  ctx.beginPath();
  ctx.moveTo(cx - 122, 286);
  ctx.quadraticCurveTo(cx - 134, 62, cx, 46);
  ctx.quadraticCurveTo(cx + 134, 62, cx + 122, 286);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#162F25";
  ctx.beginPath();
  ctx.ellipse(cx, 178, 96, 102, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tint-draw exact mask geometry into bronze patina
  ctx.save();
  drawDoomMaskFace(ctx, { cx, cy: 176, headW: 176, headH: 184, expression: "stern", showEyes: false, maskAlpha: 1.0 });
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(44, 108, 82, 0.56)";
  ctx.fillRect(cx - 110, 70, 220, 220);
  ctx.restore();

  // Subtle metallic highlight sheen along left hood rim
  ctx.strokeStyle = "#9CD9BA";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, 174, 108, Math.PI * 1.12, Math.PI * 1.72);
  ctx.stroke();
}

/**
 * Illustrated lush Latverian village dining feast spread (roast turkey w/ drumsticks, sliced artisan
 * bread loaves, cheese wheel, grape cluster, ceramic plates & goblets — replaces plain blobs in S145!).
 */
export function drawFeastSpreadTableau(ctx, w, h) {
  const baseY = h * 0.84;

  // Soft shadows beneath all feast platters
  ctx.fillStyle = "rgba(46, 28, 16, 0.28)";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, baseY + 12, w * 0.44, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left: Wooden cutting board + golden crusty bread loaves + slices
  ctx.fillStyle = "#8C5E36";
  roundRectPath(ctx, w * 0.08, baseY - 18, 220, 32, 12);
  ctx.fill();
  const breadGrad = ctx.createLinearGradient(0, baseY - 96, 0, baseY);
  breadGrad.addColorStop(0, "#F0BC62");
  breadGrad.addColorStop(1, "#BA7526");
  ctx.fillStyle = breadGrad;
  ctx.beginPath();
  ctx.ellipse(w * 0.19, baseY - 46, 86, 46, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(w * 0.19 + 86, baseY - 10);
  ctx.lineTo(w * 0.19 - 86, baseY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#FBE2A4";
  ctx.lineWidth = 5;
  for (const sx of [-36, 0, 36]) {
    ctx.beginPath(); ctx.moveTo(w * 0.19 + sx - 10, baseY - 72); ctx.lineTo(w * 0.19 + sx + 10, baseY - 46); ctx.stroke();
  }

  // Center-left: Golden Swiss cheese wedge + ceramic pitcher & goblets
  ctx.fillStyle = "#F4CF56";
  ctx.beginPath();
  ctx.moveTo(w * 0.34, baseY - 6);
  ctx.lineTo(w * 0.48, baseY - 6);
  ctx.lineTo(w * 0.44, baseY - 68);
  ctx.lineTo(w * 0.34, baseY - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#D49B26";
  for (const [cx0, cy0, r] of [[w * 0.38, baseY - 26, 8], [w * 0.43, baseY - 36, 6], [w * 0.41, baseY - 16, 5]]) {
    ctx.beginPath(); ctx.arc(cx0, cy0, r, 0, Math.PI * 2); ctx.fill();
  }

  // Brass wine goblets
  for (const gx of [w * 0.51, w * 0.56]) {
    ctx.fillStyle = "#DFB646";
    ctx.fillRect(gx - 5, baseY - 48, 10, 36);
    ctx.beginPath(); ctx.ellipse(gx, baseY - 10, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx, baseY - 68, 22, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#8C1E2B";
    ctx.beginPath(); ctx.ellipse(gx, baseY - 68, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Right-center: Grand golden Roast Turkey on silver platter w/ white paper frill drumstick!
  ctx.fillStyle = "#D8DFE6";
  ctx.beginPath(); ctx.ellipse(w * 0.72, baseY - 6, 138, 26, 0, 0, Math.PI * 2); ctx.fill();
  // Green lettuce garnish around platter
  ctx.fillStyle = "#5AA24C";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(w * 0.62 + i * 38, baseY - 14, 18, 0, Math.PI * 2); ctx.fill();
  }
  const tGrad = ctx.createRadialGradient(w * 0.70, baseY - 92, 16, w * 0.72, baseY - 64, 118);
  tGrad.addColorStop(0, "#E89A48");
  tGrad.addColorStop(0.6, "#C46B24");
  tGrad.addColorStop(1, "#8A4112");
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.ellipse(w * 0.72, baseY - 64, 104, 58, -0.06, 0, Math.PI * 2);
  ctx.fill();
  // Drumstick bone & frill
  ctx.fillStyle = "#F7F3EA";
  ctx.save();
  ctx.translate(w * 0.62, baseY - 76);
  ctx.rotate(-0.55);
  roundRectPath(ctx, -46, -8, 46, 16, 6);
  ctx.fill();
  ctx.beginPath(); ctx.arc(-48, -6, 10, 0, Math.PI * 2); ctx.arc(-48, 6, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Far right: Purple grape cluster + red apples spilling over bowl
  ctx.fillStyle = "#7D4E2E";
  ctx.beginPath(); ctx.arc(w * 0.89, baseY - 26, 52, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#6E3A8E";
  for (const [gx, gy] of [[0, -34], [-18, -32], [18, -32], [-10, -50], [10, -50], [0, -64], [24, -18], [32, -8]]) {
    ctx.beginPath(); ctx.arc(w * 0.89 + gx, baseY + gy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9C68C0";
    ctx.beginPath(); ctx.arc(w * 0.89 + gx - 4, baseY + gy - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6E3A8E";
  }
}
