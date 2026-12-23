// Set 4: Medieval Castle Stone Throne Room
// Supports both S06 (Generic King's massive golden-and-crimson throne, frame_0008s.jpg)
// and S26 (The Baron's dark wood gold-studded throne with Latverian crest, S26_mid.jpg / frame_0330s.jpg)

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, castleStoneMat, woodPlankMat } from "./materials.js";
import { createStylizedFlame } from "./props_common.js";
import { createSunbeamShaft } from "./prefabs.js";
import { createAmbientMotes } from "../vfx/particles.js";

export function createBaronCastleSet() {
  const root = new THREE.Group();

  // Stone floor + stone back wall
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), flatMat(0x55525c));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  root.add(floor);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 0.5), castleStoneMat("#535666", "#3E414F", 6, 4));
  wall.position.set(0, 5, -3.5);
  wall.receiveShadow = true;
  root.add(wall);

  // Carpet with gold borders running down floor (crimson default, emerald in doom_green)
  const carpetMat = flatMat(0x8c1926);
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 12), carpetMat);
  carpet.position.set(0, 0.02, 1.5);
  carpet.receiveShadow = true;
  root.add(carpet);
  for (const sx of [-1.52, 1.52]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 12), flatMat(0xe5b93a));
    trim.position.set(sx, 0.025, 1.5);
    root.add(trim);
  }

  // Night castle windows flanking throne + volumetric light shafts
  for (const sx of [-3.4, 3.4]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.8, 0.14), flatMat(0x6b6f7e));
    winFrame.position.set(sx, 3.9, -3.22);
    root.add(winFrame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.55, 0.08), emissiveMat(0x47598a));
    glass.position.set(sx, 3.9, -3.17);
    root.add(glass);

    // Subtle diagonal volumetric god-ray beam
    const ray = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 5.2),
      new THREE.MeshBasicMaterial({ color: 0xb8c8f0, transparent: true, opacity: 0.055, depthWrite: false, side: THREE.DoubleSide })
    );
    ray.position.set(sx * 0.92, 2.3, -2.6);
    ray.rotation.z = sx < 0 ? 0.18 : -0.18;
    root.add(ray);
  }

  // --- VARIANT A: S06 KING'S MASSIVE GOLD & CRIMSON THRONE (frame_0008s.jpg) ---
  const goldThrone = new THREE.Group();
  root.add(goldThrone);

  const gGold = flatMat(0xf0c642, { emissive: 0x4a3808, emissiveIntensity: 0.42 });
  const gGoldDark = flatMat(0xd4a62a);
  const gRed = flatMat(0xb6182a, { emissive: 0x2a0408, emissiveIntensity: 0.25 });

  const gBack = new THREE.Mesh(new THREE.BoxGeometry(2.65, 4.4, 0.35), gGold);
  gBack.position.set(0, 2.2, -1.8);
  gBack.castShadow = true;
  gBack.receiveShadow = true;
  goldThrone.add(gBack);

  const gVelvet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.85, 0.08), gRed);
  gVelvet.position.set(0, 2.05, -1.60);
  gVelvet.receiveShadow = true;
  goldThrone.add(gVelvet);

  const gSeat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 1.35), gRed);
  gSeat.position.set(0, 0.28, -1.0);
  goldThrone.add(gSeat);

  // Iconic boxy 3D gold cube armrests with front round medallion (frame_0008s.jpg!)
  for (const sx of [-1.08, 1.08]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 1.48), gGold);
    arm.position.set(sx, 0.48, -0.82);
    arm.castShadow = true;
    arm.receiveShadow = true;
    goldThrone.add(arm);

    const med = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), gGoldDark);
    med.position.set(sx + (sx < 0 ? -0.15 : 0.15), 0.78, -0.07);
    goldThrone.add(med);
  }

  // Hanging royal blue & gold banners upper corners (frame_0008s.jpg)
  for (const sx of [-3.9, 3.9]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.8, 0.06), flatMat(0x284e94));
    b.position.set(sx, 4.4, -3.14);
    b.rotation.z = sx < 0 ? -0.45 : 0.45;
    goldThrone.add(b);
  }

  // --- VARIANT B: S26 BARON'S DARK WOOD GOLD-STUDDED THRONE (S26_mid.jpg) ---
  const baronThrone = new THREE.Group();
  baronThrone.visible = false;
  root.add(baronThrone);

  const darkWood = woodPlankMat("#5D3C27", "#42291A", 2, 2);
  const trimGold = flatMat(0xdcb43e);

  // Crimson gold-studded canopy backdrop behind throne
  const bCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5.2, 0.14), flatMat(0x7c1824));
  bCanopy.position.set(0, 2.6, -2.55);
  baronThrone.add(bCanopy);
  for (const sx of [-1.68, 1.68]) {
    const bTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.18), trimGold);
    bTrim.position.set(sx, 2.6, -2.52);
    baronThrone.add(bTrim);
  }

  // Main wooden throne back + gold corner studs (exact match to S26_mid.jpg!)
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 4.3, 0.35), darkWood);
  bBack.position.set(0, 2.15, -1.9);
  bBack.receiveShadow = true;
  baronThrone.add(bBack);

  const bInset = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.85, 0.08), flatMat(0x75523b));
  bInset.position.set(0, 1.85, -1.70);
  bInset.receiveShadow = true;
  baronThrone.add(bInset);

  for (const sx of [-1.05, 1.05]) {
    for (let i = 0; i < 6; i++) {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 6), trimGold);
      stud.rotation.x = Math.PI * 0.5;
      stud.position.set(sx, 0.85 + i * 0.58, -1.68);
      baronThrone.add(stud);
    }
  }

  for (const sx of [-1.02, 1.02]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 1.38), flatMat(0x80593f));
    arm.position.set(sx, 0.44, -0.95);
    arm.receiveShadow = true;
    baronThrone.add(arm);
  }

  // Wall torches flanking Baron's throne
  const torches = [];
  for (const sx of [-2.45, 2.45]) {
    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.55, 6), flatMat(0x3a3b42));
    sconce.position.set(sx, 3.0, -3.15);
    baronThrone.add(sconce);
    const fl = createStylizedFlame({ scale: 0.52, blue: false });
    fl.position.set(sx, 3.28, -3.10);
    baronThrone.add(fl);
    torches.push(fl);
  }

  // --- VARIANT C: DOCTOR DOOM GREEN LATVERIAN THRONE (Phase 3 S114) ---
  const doomThrone = new THREE.Group();
  doomThrone.visible = false;
  root.add(doomThrone);

  const dStone = metalMat(0x2d343d, { roughness: 0.56, metalness: 0.35 });
  const dGreen = flatMat(0x1f7642, { emissive: 0x0a3019, emissiveIntensity: 0.38 });
  const dGold = metalMat(0xe6be4c, { roughness: 0.28, metalness: 0.72 });

  // Two-tier stepped stone dais under Doom's throne
  doomThrone.add(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 3.2), flatMat(0x3a404c)).translateY(0.12).translateZ(-1.0));
  doomThrone.add(new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.22, 2.4), flatMat(0x454c5a)).translateY(0.35).translateZ(-1.05));

  const dBack = new THREE.Mesh(new THREE.BoxGeometry(2.75, 4.6, 0.36), dStone);
  dBack.position.set(0, 2.45, -1.85);
  doomThrone.add(dBack);

  const dInlay = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.85, 0.08), dGreen);
  dInlay.position.set(0, 2.25, -1.65);
  doomThrone.add(dInlay);

  const dSeat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 1.38), dGreen);
  dSeat.position.set(0, 0.58, -1.0);
  doomThrone.add(dSeat);

  for (const sx of [-1.1, 1.1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 1.46), dStone);
    arm.position.set(sx, 0.78, -0.84);
    doomThrone.add(arm);
    const crest = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), dGold);
    crest.position.set(sx, 1.06, -0.09);
    doomThrone.add(crest);
  }

  // Tall glowing emerald & gold stained-glass cathedral windows + diagonal volumetric god-rays (S114 ORIG!)
  for (const sx of [-3.4, 3.4]) {
    const sgFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 3.4, 0.16), dGold);
    sgFrame.position.set(sx, 3.8, -3.14);
    doomThrone.add(sgFrame);
    const sgGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 3.12), emissiveMat(0x52c86e));
    sgGlass.position.set(sx, 3.8, -3.05);
    sgGlass.userData.noShadow = true;
    doomThrone.add(sgGlass);
    // Glowing golden diamond stained-glass medallions inside each cathedral pane
    for (const dy of [2.95, 3.80, 4.65]) {
      const dm = new THREE.Mesh(new THREE.CircleGeometry(0.32, 4), emissiveMat(0xffe46b));
      dm.position.set(sx, dy, -3.02);
      dm.userData.noShadow = true;
      doomThrone.add(dm);
    }
    const ray = createSunbeamShaft({ width: 1.9, height: 5.8, color: 0xbef5a8, opacity: 0.12, tilt: sx < 0 ? 0.24 : -0.24 });
    ray.position.set(sx * 0.78, 2.55, -2.0);
    doomThrone.add(ray);
  }

  // Hanging emerald Doom banners + warm torches
  for (const sx of [-4.8, 4.8]) {
    const ban = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.8, 0.06), dGreen);
    ban.position.set(sx, 3.4, -3.14);
    doomThrone.add(ban);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.08), dGold);
    trim.position.set(sx, 5.25, -3.12);
    doomThrone.add(trim);
  }
  const doomTorches = [];
  for (const sx of [-2.25, 2.25]) {
    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.55, 6), metalMat(0x2d323a));
    sconce.position.set(sx, 3.1, -3.15);
    doomThrone.add(sconce);
    const fl = createStylizedFlame({ scale: 0.56, blue: false });
    fl.position.set(sx, 3.38, -3.10);
    doomThrone.add(fl);
    doomTorches.push(fl);
  }

  const motes = createAmbientMotes({ count: 38, bounds: [10, 6, 5], origin: [0, 2.5, -1], color: 0xffeacc, size: 0.03, seed: 309 });
  root.add(motes);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      motes.userData.update(tCam);
      const variant = opts.variant || "king_gold";
      goldThrone.visible = variant === "king_gold";
      baronThrone.visible = variant === "baron_wood";
      doomThrone.visible = variant === "doom_green";
      carpetMat.color.setHex(variant === "doom_green" ? 0x16532f : 0x8c1926);
      if (variant === "baron_wood") {
        torches.forEach((f, idx) => f.userData.updateFlame(tRig, idx + 1));
      } else if (variant === "doom_green") {
        doomTorches.forEach((f, idx) => f.userData.updateFlame(tRig, idx + 1));
      }
    },
  };
}
