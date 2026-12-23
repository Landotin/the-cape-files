// Set 5: Medieval Latveria Cobblestone Town Square (S07 — S07_mid.jpg)
// Half-timber plaster houses, gabled roofs, colored louvered shutters, flower boxes,
// red-and-white striped market stall, stone wishing well, barrels, pigeons on roof!

import * as THREE from "three";
import { flatMat, cobbleMat, woodPlankMat } from "./materials.js";
import { createBarrel } from "./props_common.js";

function createHalfTimberHouse({
  width = 3.8,
  height = 4.2,
  wallColor = 0xe9e2cf,
  roofColor = 0x6f4a33,
  shutterColor = 0x45608a,
  halfTimber = true,
} = {}) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 2.6), flatMat(wallColor));
  wall.position.y = height * 0.5;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Gabled pitched roof
  const rShape = new THREE.Shape();
  rShape.moveTo(-width * 0.56, 0);
  rShape.lineTo(0, 1.55);
  rShape.lineTo(width * 0.56, 0);
  rShape.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rShape, { depth: 2.95, bevelEnabled: false }), flatMat(roofColor));
  roof.position.set(0, height - 0.05, -1.45);
  roof.castShadow = true;
  g.add(roof);

  // Half-timber brown wood beams on upper floor
  if (halfTimber) {
    const beamMat = flatMat(0x5a3e2c);
    const horiz = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.14, 0.08), beamMat);
    horiz.position.set(0, height * 0.52, 1.32);
    g.add(horiz);
    for (const bx of [-width * 0.45, 0, width * 0.45]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height * 0.48, 0.08), beamMat);
      post.position.set(bx, height * 0.76, 1.32);
      g.add(post);
    }
    // Diagonal V-braces
    for (const side of [-1, 1]) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.55, 0.08), beamMat);
      br.position.set(side * width * 0.16, height * 0.76, 1.32);
      br.rotation.z = side * 0.28;
      g.add(br);
    }
  }

  // Two pairs of windows with shutters & flower boxes
  const winGlass = flatMat(0x3a4859);
  const shutter = flatMat(shutterColor);
  for (const wy of [height * 0.74, height * 0.28]) {
    for (const wx of [-width * 0.26, width * 0.26]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.80, 0.08), winGlass);
      w.position.set(wx, wy, 1.31);
      g.add(w);
      // Louvered shutters left & right
      for (const s of [-0.46, 0.46]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.80, 0.10), shutter);
        sh.position.set(wx + s, wy, 1.33);
        g.add(sh);
      }
      // Flower box on upper floor
      if (wy > height * 0.5) {
        const fb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.20), flatMat(0x6c4830));
        fb.position.set(wx, wy - 0.46, 1.38);
        g.add(fb);
        const foliage = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.16), flatMat(0x4b8744));
        foliage.position.set(wx, wy - 0.34, 1.38);
        g.add(foliage);
      }
    }
  }
  return g;
}

export function createLatveriaTownSet() {
  const root = new THREE.Group();

  // Cobblestone plaza ground
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), cobbleMat(9, 7));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  // Three hero half-timbered houses matching S07_mid.jpg!
  const houseCenter = createHalfTimberHouse({
    width: 3.9, height: 3.85, wallColor: 0xe6decb, roofColor: 0x6f4a31, shutterColor: 0xa8383b, halfTimber: false,
  });
  houseCenter.position.set(0, 0, -4.4);
  root.add(houseCenter);

  const houseLeft = createHalfTimberHouse({
    width: 3.8, height: 4.55, wallColor: 0xece6d8, roofColor: 0x5c3645, shutterColor: 0x456396, halfTimber: true,
  });
  houseLeft.position.set(-4.15, 0, -4.2);
  root.add(houseLeft);

  const houseRight = createHalfTimberHouse({
    width: 3.8, height: 4.55, wallColor: 0xeae3d2, roofColor: 0x3b4d78, shutterColor: 0x3f784a, halfTimber: true,
  });
  houseRight.position.set(4.15, 0, -4.2);
  root.add(houseRight);

  // Outer wing houses framing edges
  const houseFarL = createHalfTimberHouse({ width: 3.0, height: 4.2, wallColor: 0xd9d2c0, roofColor: 0x7c2d2d, shutterColor: 0x3f784a });
  houseFarL.position.set(-7.6, 0, -3.5);
  const houseFarR = createHalfTimberHouse({ width: 3.0, height: 4.2, wallColor: 0xdcd4c2, roofColor: 0x7c2d2d, shutterColor: 0x3f784a });
  houseFarR.position.set(7.6, 0, -3.5);
  root.add(houseFarL, houseFarR);

  // Red & white striped market stall on left (S07_mid.jpg)
  const stall = new THREE.Group();
  stall.position.set(-4.1, 0, -1.65);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.92, 0.95), woodPlankMat("#785032", "#52351F", 2, 1));
  counter.position.y = 0.46;
  counter.castShadow = true;
  counter.receiveShadow = true;
  stall.add(counter);

  for (const sx of [-1.18, 1.18]) {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.35, 0.10), flatMat(0x5a3c26));
    pole.position.set(sx, 1.18, 0.40);
    stall.add(pole);
  }
  // Striped awning segments
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 1.15),
      flatMat(i % 2 === 0 ? 0xf2eee4 : 0xa5222c)
    );
    stripe.position.set(-1.12 + i * 0.45, 2.38, 0.12);
    stripe.rotation.x = 0.25;
    stall.add(stripe);
  }
  root.add(stall);

  // Stone wishing well on right (S07_mid.jpg)
  const well = new THREE.Group();
  well.position.set(2.95, 0, -1.85);
  const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.95, 8), flatMat(0x949aa4));
  wellBase.position.y = 0.475;
  wellBase.castShadow = true;
  well.add(wellBase);
  for (const sx of [-0.62, 0.62]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.45, 0.11), flatMat(0x5b3b24));
    p.position.set(sx, 1.65, 0);
    well.add(p);
  }
  const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.78, 4), flatMat(0x7c3630));
  wellRoof.rotation.y = Math.PI * 0.25;
  wellRoof.position.y = 2.62;
  well.add(wellRoof);
  root.add(well);

  // Wooden bucket & apple basket props
  const barrel = createBarrel(0.75);
  barrel.position.set(-5.8, 0, -1.1);
  root.add(barrel);

  // Distant clock tower peeking over roofs
  const clockT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.2, 1.8), flatMat(0xcac4b5));
  clockT.position.set(1.6, 3.6, -7.2);
  root.add(clockT);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18), flatMat(0xf4f0e2));
  clockFace.position.set(1.6, 5.7, -6.28);
  root.add(clockFace);

  return {
    root,
    update() {},
  };
}
