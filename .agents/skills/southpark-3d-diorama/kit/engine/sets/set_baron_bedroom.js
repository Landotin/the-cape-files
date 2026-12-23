// Set 11: Baron's Medieval Royal Bedchamber (S42, S45, S46)
// Dark stone castle walls, Gothic moonlit arched window, purple/gold rug, carved crimson-curtained
// four-poster canopy bed, pale sick Baroness lying peacefully under crimson quilt, flickering wall torch!

import * as THREE from "three";
import { flatMat, emissiveMat, castleStoneMat, woodPlankMat } from "./materials.js";
import { createStylizedFlame } from "./props_common.js";
import { createAmbientMotes } from "../vfx/particles.js";

function createBaronessHeadTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  const cx = 256, cy = 256;

  // Blonde hair bun on right
  ctx.fillStyle = "#C9A152";
  ctx.beginPath();
  ctx.arc(cx + 150, cy - 28, 56, 0, Math.PI * 2);
  ctx.fill();

  // Pale sick oval face (side-reclining on pillow)
  ctx.fillStyle = "#EDD2BC";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 138, 128, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blonde swept hair top
  ctx.fillStyle = "#CFA758";
  ctx.beginPath();
  ctx.arc(cx + 12, cy - 16, 134, -Math.PI * 0.65, Math.PI * 0.45);
  ctx.quadraticCurveTo(cx + 26, cy - 12, cx - 22, cy - 122);
  ctx.closePath();
  ctx.fill();

  // Closed tired eyes (peaceful curved eyelids)
  ctx.strokeStyle = "#5B4A40";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const [ex, ey] of [[cx - 56, cy - 30], [cx - 48, cy + 32]]) {
    ctx.beginPath();
    ctx.arc(ex, ey, 22, 0.65 * Math.PI, 1.35 * Math.PI);
    ctx.stroke();
  }
  // Faint worried frown mouth
  ctx.beginPath();
  ctx.arc(cx - 102, cy + 4, 18, -0.35 * Math.PI, 0.35 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBedroomRugMat() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#5A245E";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#E4BC4C";
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, 468, 212);
  ctx.fillStyle = "#D4A83E";
  ctx.beginPath();
  ctx.moveTo(256, 56);
  ctx.lineTo(340, 128);
  ctx.lineTo(256, 200);
  ctx.lineTo(172, 128);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

export function createBaronBedroomSet() {
  const root = new THREE.Group();

  // Dark hardwood floor + purple/gold Persian rug
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), woodPlankMat("#4F3B2E", "#38281E", 5, 4));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), createBedroomRugMat());
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(-1.1, 0.02, 1.45);
  rug.receiveShadow = true;
  root.add(rug);

  // Medieval stone back & side walls
  const wallMat = castleStoneMat("#443F4D", "#332F3B", 5, 3);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 11), wallMat);
  backWall.position.set(0, 5.2, -3.4);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), wallMat);
  leftWall.rotation.y = Math.PI * 0.5;
  leftWall.position.set(-7.4, 5.2, 1.5);
  root.add(leftWall);

  // Carved dark wood lower wainscoting rail + gold wall diamond emblem above bed (S42 REF!)
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(22, 1.45, 0.14), woodPlankMat("#3D2518", "#28170E", 8, 2));
  wainscot.position.set(0, 0.72, -3.32);
  root.add(wainscot);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(22, 0.12, 0.20), flatMat(0x5b3a24));
  rail.position.set(0, 1.46, -3.30);
  root.add(rail);

  // Ornate gold diamond crest centered on canopy headboard wall (S42 REF!)
  const emblem = new THREE.Group();
  emblem.position.set(2.55, 2.75, -3.28);
  const eOut = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), flatMat(0xdfb848));
  eOut.rotation.z = Math.PI * 0.25;
  const eMid = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), flatMat(0x4a2230));
  eMid.rotation.z = Math.PI * 0.25;
  eMid.position.z = 0.01;
  const eIn = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), flatMat(0xdfb848));
  eIn.rotation.z = Math.PI * 0.25;
  eIn.position.z = 0.02;
  emblem.add(eOut, eMid, eIn);
  root.add(emblem);

  // Cute tiny red royal slippers sitting on floor beside bed (S42 REF micro-detail!)
  for (const sx of [3.55, 3.92]) {
    const slip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.14), flatMat(0x9e2230));
    slip.position.set(sx, 0.04, 0.05);
    slip.rotation.y = 0.22;
    root.add(slip);
  }

  // Tall Gothic arched moonlit window with diamond mullions (S46!)
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.4, 3.2, -3.32);
  winGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.85), emissiveMat(0x526996)));
  const arch = new THREE.Mesh(new THREE.CircleGeometry(0.875, 16, 0, Math.PI), emissiveMat(0x526996));
  arch.position.y = 1.42;
  winGroup.add(arch);
  const mulMat = flatMat(0x2d2834);
  for (const mx of [-0.45, 0, 0.45]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.5, 0.05), mulMat);
    bar.position.set(mx, 0.3, 0.03);
    winGroup.add(bar);
  }
  for (const my of [-0.6, 0.35, 1.25]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.05), mulMat);
    bar.position.set(0, my, 0.03);
    winGroup.add(bar);
  }
  // Purple side curtains framing window
  for (const sx of [-1.02, 1.02]) {
    const cur = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.1, 0.14), flatMat(0x5b285a));
    cur.position.set(sx, 0.35, 0.06);
    winGroup.add(cur);
  }
  root.add(winGroup);

  // Wall portrait frame & flickering iron torch sconce on left
  const frame = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.54, 16), flatMat(0xdab244));
  frame.position.set(-3.9, 3.7, -3.32);
  root.add(frame);
  const frameIn = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), flatMat(0x3a2826));
  frameIn.position.set(-3.9, 3.7, -3.34);
  root.add(frameIn);

  const torchHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.55, 6), flatMat(0x2a272a));
  torchHolder.position.set(-5.0, 2.8, -3.15);
  root.add(torchHolder);
  const torchFlame = createStylizedFlame({ scale: 0.45, blue: false });
  torchFlame.position.set(-5.0, 3.08, -3.15);
  root.add(torchFlame);
  const torchLight = new THREE.PointLight(0xff9b44, 3.6, 12, 1.5);
  torchLight.position.set(-4.8, 3.3, -2.5);
  root.add(torchLight);

  // Wooden chair left of bed
  const chairWood = flatMat(0x5c3b26);
  const chair = new THREE.Group();
  chair.position.set(-3.55, 0, -2.1);
  chair.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.8), chairWood).translateY(0.75));
  chair.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 0.12), chairWood).translateY(1.38).translateZ(-0.34));
  for (const [lx, lz] of [[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.32], [0.36, 0.32]]) {
    chair.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.75, 0.10), chairWood).translateX(lx).translateY(0.375).translateZ(lz));
  }
  root.add(chair);

  // --- ORNATE FOUR-POSTER CRIMSON CANOPY BED (Right side, x = 2.6, z = -1.6) ---
  const bed = new THREE.Group();
  bed.position.set(2.75, 0, -1.65);
  root.add(bed);

  const woodDark = flatMat(0x4a2a1b);
  const crimson = flatMat(0x8c1e2a);
  const goldTrim = flatMat(0xdfb848);

  // Bed frame base + headboard
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 2.35), woodDark);
  base.position.y = 0.42;
  base.castShadow = true;
  base.receiveShadow = true;
  bed.add(base);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 2.4), woodDark);
  headboard.position.set(2.05, 1.35, 0);
  bed.add(headboard);

  // Four tall canopy posts + crimson canopy header & side drapes
  for (const [px, pz] of [[-2.05, -1.12], [2.05, -1.12], [-2.05, 1.12], [2.05, 1.12]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.1, 0.22), woodDark);
    post.position.set(px, 2.05, pz);
    bed.add(post);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), goldTrim);
    finial.position.set(px, 4.18, pz);
    bed.add(finial);
  }
  const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.48, 2.55), crimson);
  canopyTop.position.y = 3.92;
  bed.add(canopyTop);
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(4.50, 0.10, 2.60), goldTrim);
  canopyTrim.position.y = 3.68;
  bed.add(canopyTrim);
  // Tied-back crimson canopy side curtains with golden sash bands & tassels!
  for (const cx of [-1.85, 1.85]) {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.72, 3.05, 0.24), crimson);
    drape.position.set(cx, 2.15, 1.06);
    bed.add(drape);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.28), goldTrim);
    sash.position.set(cx, 1.85, 1.08);
    bed.add(sash);
  }

  // Mattress, soft white pillows & richly quilted stitched crimson bedspread!
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.42, 2.05), flatMat(0xefeae0));
  mattress.position.set(0, 0.92, 0);
  bed.add(mattress);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 1.48), flatMat(0xf7f3eb));
  pillow.position.set(1.42, 1.24, 0);
  pillow.rotation.z = 0.12;
  bed.add(pillow);

  // Stitched crimson quilt texture (adds dimensional sewn panels instead of flat red cube!)
  const qCanvas = document.createElement("canvas");
  qCanvas.width = 256;
  qCanvas.height = 128;
  const qctx = qCanvas.getContext("2d");
  qctx.fillStyle = "#981E2B";
  qctx.fillRect(0, 0, 256, 128);
  qctx.strokeStyle = "#751420";
  qctx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 32) { qctx.beginPath(); qctx.moveTo(x, 0); qctx.lineTo(x, 128); qctx.stroke(); }
  for (let y = 0; y <= 128; y += 32) { qctx.beginPath(); qctx.moveTo(0, y); qctx.lineTo(256, y); qctx.stroke(); }
  qctx.fillStyle = "#E4BC48";
  qctx.fillRect(0, 112, 256, 10);
  const quiltTex = new THREE.CanvasTexture(qCanvas);
  quiltTex.colorSpace = THREE.SRGBColorSpace;
  const quilt = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.66, 2.16), new THREE.MeshLambertMaterial({ map: quiltTex }));
  quilt.position.set(-0.52, 1.28, 0);
  quilt.castShadow = true;
  bed.add(quilt);

  // Sick Baroness torso (light blue nightgown) + resting pale head card on pillow!
  const gown = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.92), flatMat(0x7c9ec2));
  gown.position.set(0.68, 1.24, 0.08);
  bed.add(gown);

  const headCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.92),
    new THREE.MeshLambertMaterial({
      map: createBaronessHeadTexture(),
      transparent: true,
      alphaTest: 0.3,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.18,
    })
  );
  headCard.position.set(1.36, 1.56, 0.35);
  bed.add(headCard);

  // Ambient dust motes in candlelit chamber
  const motes = createAmbientMotes({ count: 28, bounds: [10, 5, 5], origin: [0, 2.4, -0.5], color: 0xffe4bd, size: 0.026, seed: 422 });
  root.add(motes);

  return {
    root,
    update(tCam, tRig) {
      torchFlame.userData.updateFlame(tRig, 3);
      torchLight.intensity = 3.5 + Math.sin(tRig * 13) * 0.45;
      // Gentle slow breathing rise on quilt
      quilt.scale.y = 1.0 + Math.sin(tCam * 1.4) * 0.03;
      motes.userData.update(tCam);
    },
  };
}
