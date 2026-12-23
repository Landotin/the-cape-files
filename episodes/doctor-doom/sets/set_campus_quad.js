// Bespoke Chapter 3 Set: Empire State University Brick Campus Quad (S70, S73, S74, S75, S78, S81, S82)
// Supports "day" and "dusk" (warm glowing windows + iron streetlamp glow pools!)

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, cobbleMat, woodPlankMat } from "../../../engine/sets/materials.js";
import { createLowPolyCloud, createStarfield } from "../../../engine/sets/props_common.js";
import { createMullionedWindow, createLayeredTree } from "../../../engine/sets/prefabs.js";

function createBrickMat(base = "#8E3E30", mortar = "#6E2E24", rx = 8, ry = 5) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rows = 12;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = ((r + col) % 3 === 0) ? "rgba(0,0,0,0.08)" : ((r * 2 + col) % 4 === 0 ? "rgba(255,220,180,0.06)" : "transparent");
      ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  ctx.strokeStyle = mortar;
  ctx.lineWidth = 4;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(512, r * rh); ctx.stroke();
    const off = (r % 2) * (cw * 0.5);
    for (let col = 0; col <= cols; col++) {
      ctx.beginPath(); ctx.moveTo(col * cw + off, r * rh); ctx.lineTo(col * cw + off, (r + 1) * rh); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  return new THREE.MeshLambertMaterial({ map: tex });
}

export function createCampusQuadSet() {
  const root = new THREE.Group();

  // Campus lawn + cobblestone courtyard walkway
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), flatMat(0x6ea04c));
  grass.rotation.x = -Math.PI * 0.5;
  grass.receiveShadow = true;
  root.add(grass);

  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 24), cobbleMat(3, 12));
  walkway.rotation.x = -Math.PI * 0.5;
  walkway.position.set(0, 0.025, 2.0);
  walkway.receiveShadow = true;
  root.add(walkway);

  // Raised stone pathway curbs lining both edges of the cobblestone quad walk
  for (const cx of [-2.78, 2.78]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 14), flatMat(0xd6d0c4));
    curb.position.set(cx, 0.05, 3.2);
    root.add(curb);
  }

  const crossWalk = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.2), cobbleMat(14, 2));
  crossWalk.rotation.x = -Math.PI * 0.5;
  crossWalk.position.set(0, 0.02, -0.4);
  crossWalk.receiveShadow = true;
  root.add(crossWalk);

  // Sky clouds (day) & starfield (dusk)
  const dayClouds = new THREE.Group();
  for (const [cx, cy, cz, sc] of [[-7.2, 8.2, -18, 1.5], [1.8, 9.0, -20, 1.8], [9.5, 7.6, -17, 1.35]]) {
    const cl = createLowPolyCloud(sc, 0xf2f6fa, 0xd8e2ec);
    cl.position.set(cx, cy, cz);
    dayClouds.add(cl);
  }
  const duskStars = createStarfield({ count: 160, width: 46, height: 18, z: -20, seed: 707 });
  root.add(dayClouds, duskStars);

  // Red Brick Empire State University Hall facade
  const hall = new THREE.Group();
  hall.position.set(0, 0, -6.6);
  const brickMat = createBrickMat("#A64736", "#803428", 7, 3);
  const stoneTrim = flatMat(0xf4efe4);
  const darkRoof = flatMat(0x28323e);
  const winGlowMat = emissiveMat(0x7da4c4);

  // Main brick body + stone base + cornice roof
  const body = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.6, 3.2), brickMat);
  body.position.y = 3.8;
  body.castShadow = true;
  body.receiveShadow = true;
  hall.add(body);
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(15.9, 0.45, 3.4), stoneTrim).translateY(7.65));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 2.2, 4), darkRoof);
  roof.rotation.y = Math.PI * 0.25;
  roof.scale.set(1.25, 1, 0.45);
  roof.position.y = 8.95;
  hall.add(roof);

  // Central white portico pediment + 4 fluted columns + granite steps + double mahogany doors!
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 1.6), stoneTrim).translateY(0.16).translateZ(2.25));
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 1.1), stoneTrim).translateY(0.45).translateZ(2.05));
  for (const cx of [-1.75, -0.75, 0.75, 1.75]) {
    hall.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 10), stoneTrim).translateX(cx).translateY(2.65).translateZ(2.25));
  }
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.45, 3), stoneTrim);
  pediment.rotation.y = Math.PI;
  pediment.rotation.z = 0;
  pediment.scale.set(1.35, 1, 0.25);
  pediment.position.set(0, 5.55, 2.25);
  hall.add(pediment);
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 0.8), stoneTrim).translateY(4.95).translateZ(2.25));
  // Arch transom & dark doors
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, 0.16), flatMat(0x281e1c)).translateY(1.85).translateZ(1.62));
  hall.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 14, 0, Math.PI), winGlowMat).translateY(3.15).translateZ(1.64));

  // Tall arched multi-pane Georgian windows with stone sills & white muntins (Glow warmly at dusk!)
  const winGlassMats = [winGlowMat];
  for (const wx of [-5.8, -3.7, 3.7, 5.8]) {
    for (const wy of [2.4, 5.3]) {
      const mw = createMullionedWindow({
        width: 1.18,
        height: 1.62,
        cols: 2,
        rows: 3,
        frameColor: 0xf0ebe0,
        glassColor: 0x7da4c4,
        arched: wy > 4.0,
        emissive: true,
      });
      mw.position.set(wx, wy, 1.62);
      hall.add(mw);
      winGlassMats.push(mw.userData.glassMat);
    }
  }

  // Tall Red-Brick Clock Tower on upper right of Hall (S70, S81!)
  const tower = new THREE.Group();
  tower.position.set(5.4, 7.6, 0.2);
  tower.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 2.2), brickMat).translateY(1.6));
  tower.add(new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.25, 2.38), stoneTrim).translateY(3.25));
  tower.add(new THREE.Mesh(new THREE.ConeGeometry(1.85, 2.0, 4), flatMat(0x2c645a)).rotateY(Math.PI * 0.25).translateY(4.35));
  // Clock dial + hands
  tower.add(new THREE.Mesh(new THREE.CircleGeometry(0.68, 20), flatMat(0xf7f3e6)).translateY(1.95).translateZ(1.13));
  tower.add(new THREE.Mesh(new THREE.RingGeometry(0.66, 0.76, 20), flatMat(0x3a2e28)).translateY(1.95).translateZ(1.14));
  tower.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.04), flatMat(0x222022)).translateY(2.12).translateZ(1.16));
  tower.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.04), flatMat(0x222022)).translateX(0.14).translateY(1.95).translateZ(1.16));
  hall.add(tower);
  root.add(hall);

  // Foreground Campus Bench (Left), Pinned Wooden Noticeboard (Right, S78/S82!), Lamp Posts, Bicycles & Trees
  const bench = new THREE.Group();
  bench.position.set(-3.15, 0, -1.6);
  const bWood = woodPlankMat("#7A4F2E", "#52321B", 2, 1);
  bench.add(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.65), bWood).translateY(0.55));
  bench.add(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.48, 0.10), bWood).translateY(0.92).translateZ(-0.28));
  for (const bx of [-0.78, 0.78]) {
    bench.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.55), flatMat(0x26282e)).translateX(bx).translateY(0.28));
  }
  root.add(bench);

  // Campus Cork Noticeboard with colorful pinned flyers (prominent right of quad S78, S82!)
  const board = new THREE.Group();
  board.position.set(2.55, 0, -1.2);
  board.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), flatMat(0x52341e)).translateX(-0.92).translateY(1.0));
  board.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), flatMat(0x52341e)).translateX(0.92).translateY(1.0));
  board.add(new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.38, 0.14), flatMat(0x633f24)).translateY(1.62));
  board.add(new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.16, 0.16), flatMat(0xc8a472)).translateY(1.62));
  for (const [fx, fy, col] of [[-0.52, 1.82, 0xf7f2e4], [0.05, 1.78, 0xf2df8a], [0.55, 1.68, 0xf7f2e4], [-0.28, 1.32, 0xc8e2f0], [0.35, 1.34, 0xf7f2e4]]) {
    board.add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.48), flatMat(col)).translateX(fx).translateY(fy).translateZ(0.09));
  }
  const boardRoof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.35, 4), flatMat(0x4b2f1c));
  boardRoof.rotation.y = Math.PI * 0.25;
  boardRoof.scale.set(1.25, 1, 0.4);
  boardRoof.position.y = 2.48;
  board.add(boardRoof);
  root.add(board);

  // Two Black Iron Streetlamps with glowing glass globes + Light pools!
  const lampBulbs = [];
  const lampLights = [];
  for (const [lx, lz] of [[-4.8, -2.5], [4.6, -2.2]]) {
    const lp = new THREE.Group();
    lp.position.set(lx, 0, lz);
    lp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.3, 8), flatMat(0x22262c)).translateY(1.65));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), emissiveMat(0xfff0a8));
    bulb.position.y = 3.45;
    lp.add(bulb);
    const pl = new THREE.PointLight(0xffd274, 0, 12, 1.4);
    pl.position.y = 3.4;
    lp.add(pl);
    lampBulbs.push(bulb);
    lampLights.push(pl);
    root.add(lp);
  }

  // Layered multi-tone leafy Quad Trees flanking brick building + shrubs
  const leafMat = flatMat(0x3f7a44);
  for (const [tx, tz, sc, sd] of [[-7.2, -3.6, 1.12, 11], [7.4, -3.4, 1.18, 22], [-8.8, -6.2, 1.25, 33], [8.8, -6.5, 1.22, 44]]) {
    const tr = createLayeredTree({ scale: sc, seed: sd });
    tr.position.set(tx, 0, tz);
    root.add(tr);
  }
  // Low green hedges flanking steps & bronze campus founder statue far right
  for (const [sx, sz, r] of [[-2.4, -4.1, 0.55], [2.4, -4.1, 0.55], [-4.5, -4.2, 0.48], [4.5, -4.2, 0.48]]) {
    root.add(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), leafMat).translateX(sx).translateY(r * 0.65).translateZ(sz));
  }
  const statue = new THREE.Group();
  statue.position.set(6.4, 0, -1.5);
  statue.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.95), flatMat(0xcac4b6)).translateY(0.62));
  statue.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.45, 7), flatMat(0x4b746a)).translateY(1.95));
  statue.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), flatMat(0x4b746a)).translateY(2.85));
  root.add(statue);

  // Cute tiny bicycles left of quad (S70!)
  const bikeMat = flatMat(0x284e7c);
  const wheelMat = flatMat(0x222428);
  const bike = new THREE.Group();
  bike.position.set(-5.8, 0, 0.2);
  bike.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 5, 14), wheelMat).translateX(-0.48).translateY(0.35));
  bike.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 5, 14), wheelMat).translateX(0.48).translateY(0.35));
  bike.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.05), bikeMat).translateY(0.58));
  root.add(bike);

  // Tiny pecking cobblestone pigeons (12fps!)
  const pigeons = [];
  for (const [px, pz, ph] of [[-1.1, 1.6, 0], [0.85, 1.9, 1.7]]) {
    const pg = new THREE.Group();
    pg.position.set(px, 0.10, pz);
    const pgBody = new THREE.Mesh(new THREE.SphereGeometry(0.10, 7, 6), flatMat(0x88929e));
    pgBody.scale.set(1.2, 0.9, 0.85);
    pg.add(pgBody);
    pg.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), flatMat(0x747e8a)).translateX(0.08).translateY(0.08));
    root.add(pg);
    pigeons.push({ pg, ph });
  }

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const dusk = opts.mode === "dusk";
      grass.material.color.setHex(dusk ? 0x649048 : 0x6ea04c);
      dayClouds.visible = true;
      duskStars.visible = false;
      for (const gm of winGlassMats) gm.color.setHex(dusk ? 0xffe494 : 0x8bb6d8);
      for (const lb of lampBulbs) lb.material.color.setHex(dusk ? 0xfff1a4 : 0xe4edf5);
      for (const pl of lampLights) pl.intensity = dusk ? 1.8 : 0;
      for (const p of pigeons) {
        p.pg.rotation.z = Math.max(0, Math.sin(tRig * 5 + p.ph)) * 0.25;
      }
    },
  };
}
