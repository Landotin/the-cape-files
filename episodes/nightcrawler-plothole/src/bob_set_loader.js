// Bob 3D Full-Environment Hybrid Set Builders for `nightcrawler-plothole`.
// EVERY 3D room, wall, floor, street, cabin, corkboard, planet, bomb, glider, shuttle wreck,
// lamp, crate, candle rack, and sky backdrop comes from Bob 1.1 (`.pipe` -> `.glb` / PNG).
// Characters remain crisp lineless 2.5D CutoutCharacter rigs placed inside Bob 3D space!

import * as THREE from "three";
import { loadScultaAsset, extractScultaParts } from "../../../engine/sets/sculta_loader.js";
import { art, put } from "../../../engine/sets/stage_kit.js";
import {
  drawBamfSmoke,
  drawPlanetaryBlast,
  drawWebLines,
  drawShuttleSmoke,
  drawX2RangeMap,
  drawHrChecklist,
  drawUberReceipt,
  drawOutOfSkinBadge,
} from "./vfx_2d.js";
import { createPassengerSilhouetteMesh } from "./silhouette_props.js";

const _texLoader = new THREE.TextureLoader();

function loadBackdropPlane(url, width, height, { x = 0, y = 2.8, z = -6.5 } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x16192a, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(x, y, z);
  mesh.userData.noShadow = true;
  const ready = new Promise((resolve) => {
    _texLoader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
        resolve(mesh);
      },
      undefined,
      () => resolve(mesh)
    );
  });
  return { mesh, ready };
}

function makeLightPool(parent, color, intensity, distance, x, y, z) {
  const light = new THREE.PointLight(color, intensity, distance, 1.6);
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}

/** 1. X-Mansion War Room */
export function createWarRoomSet() {
  const root = new THREE.Group();
  let bombProp = null;

  const bg = loadBackdropPlane("assets/backdrops/war_room_window.png", 16, 12, { x: 0, y: 4.1, z: -5.2 });
  root.add(bg.mesh);

  makeLightPool(root, 0xffd28a, 8, 12, -2.2, 3.2, -1.8);
  makeLightPool(root, 0x56d8ff, 5, 9, 0, 1.8, -1.85);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/set_war_room.glb", { flatShading: false }),
    loadScultaAsset("assets/models/anti_matter_bomb.glb", { flatShading: false }),
  ]).then(([, room, bomb]) => {
    root.add(room);
    bombProp = put(root, bomb, 0, 0.84, -1.85);
    bombProp.scale.setScalar(0.88);
    bombProp.visible = false;
  });

  const bamfPlane = art(root, 0.85, 1.05, -0.35, 2.2, 2.2, (c, w, h, t) => drawBamfSmoke(c, w, h, t, { intensity: 0.92 }), 512);
  bamfPlane.visible = false;

  // Compact 9:16-safe floating green HR approval checkmarks directly above Logan & Wade!
  const checkMarks = art(
    root,
    0,
    2.24,
    0.1,
    2.15,
    0.72,
    (c, w, h, t) => {
      c.clearRect(0, 0, w, h);
      const drawCk = (cx, delay) => {
        if (t < delay) return;
        const p = Math.min(1, (t - delay) * 6);
        c.save();
        c.translate(cx, h * 0.5);
        c.scale(1.3 - 0.3 * p, 1.3 - 0.3 * p);
        c.fillStyle = "rgba(22, 163, 74, 0.95)";
        c.beginPath();
        c.arc(0, 0, h * 0.38, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#ffffff";
        c.lineWidth = 18;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        c.moveTo(-40, 4);
        c.lineTo(-8, 36);
        c.lineTo(46, -30);
        c.stroke();
        c.restore();
      };
      drawCk(w * 0.24, 0.08);
      drawCk(w * 0.76, 0.38);
    },
    512
  );
  checkMarks.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      if (bombProp) {
        bombProp.visible = Boolean(opts.showBomb);
        bombProp.rotation.y = tCam * 0.7;
        if (opts.bombPos) bombProp.position.set(...opts.bombPos);
        if (opts.bombScale) bombProp.scale.setScalar(opts.bombScale);
      }
      bamfPlane.visible = Boolean(opts.showBamf);
      if (opts.bamfPos) bamfPlane.position.set(...opts.bamfPos);
      if (opts.showBamf) bamfPlane.userData.redraw(tCam);
      checkMarks.visible = Boolean(opts.showChecks);
      if (opts.showChecks) checkMarks.userData.redraw(tCam);
    },
  };
}

/** 2. Cosmic Incursion Orbit */
export function createIncursionOrbitSet() {
  const root = new THREE.Group();
  let planets = null;
  let bombProp = null;

  const bg = loadBackdropPlane("assets/backdrops/cosmic_incursion_sky.png", 28, 40, { x: 0, y: 1.5, z: -9.5 });
  root.add(bg.mesh);
  makeLightPool(root, 0xffaa66, 10, 22, 2.5, 3.0, 2.5);
  makeLightPool(root, 0x8b6dff, 9, 18, -2.5, 2.2, 2.0);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/incursion_planets.glb", { flatShading: false }),
    loadScultaAsset("assets/models/anti_matter_bomb.glb", { flatShading: false }),
  ]).then(([, p, bomb]) => {
    planets = put(root, p, 0, 1.8, -3.8);
    bombProp = put(root, bomb, 0.36, 1.32, 0.25);
    bombProp.scale.setScalar(0.68);
    bombProp.visible = false;
  });

  const bamf = art(root, 0, 1.55, -0.35, 3.1, 3.1, (c, w, h, t) => drawBamfSmoke(c, w, h, t, { intensity: 0.90 }), 512);
  bamf.visible = false;

  const blast = art(root, 1.45, 1.85, -2.5, 7.0, 7.0, (c, w, h, t) => drawPlanetaryBlast(c, w, h, t, { progress: Math.min(1, t / 1.9), sparkOnly: false }), 768);
  blast.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      if (planets) {
        planets.rotation.y = Math.sin(tCam * 0.25) * 0.12;
        planets.position.y = opts.planetsY ?? 1.8;
        planets.position.z = opts.planetsZ ?? -3.8;
        planets.scale.setScalar(opts.planetsScale ?? 1.0);
      }
      if (bombProp) {
        bombProp.visible = Boolean(opts.showBomb);
        if (opts.bombPos) bombProp.position.set(...opts.bombPos);
        if (opts.bombScale) bombProp.scale.setScalar(opts.bombScale);
        bombProp.rotation.y = tCam * 1.4;
      }
      bamf.visible = Boolean(opts.showBamf);
      if (opts.showBamf) bamf.userData.redraw(tCam);
      blast.visible = Boolean(opts.showBlast);
      if (opts.showBlast) blast.userData.redraw(tCam);
    },
  };
}

/** 3. Brick Alley X2 (bamf smoke strictly BEHIND Kurt!) */
export function createBrickAlleySet() {
  const root = new THREE.Group();
  const bg = loadBackdropPlane("assets/backdrops/alley_rain_sky.png", 18, 22, { x: 0, y: 5.5, z: -6.8 });
  root.add(bg.mesh);
  makeLightPool(root, 0xffd088, 9, 13, -2.1, 3.3, 0.3);
  makeLightPool(root, 0x6ea0f5, 6, 11, 2.2, 4.0, 2.2);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/set_brick_alley.glb", { flatShading: false }),
  ]).then(([, alley]) => {
    root.add(alley);
  });

  // Behind Kurt (z = -1.28) + hollowCenter so his shocked face stays 100% crisp!
  const bamf = art(root, 0, 1.32, -1.28, 3.0, 3.0, (c, w, h, t) => drawBamfSmoke(c, w, h, t, { intensity: Math.max(0.25, 1.0 - t * 0.28), hollowCenter: true }), 512);
  bamf.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      bamf.visible = Boolean(opts.showBamf);
      if (opts.showBamf) bamf.userData.redraw(tCam);
    },
  };
}

/** 4. Gothic Sunlit Chapel (compact 9:16-safe OUT OF SKIN! badge!) */
export function createChapelSet() {
  const root = new THREE.Group();
  const bg = loadBackdropPlane("assets/backdrops/chapel_rose_window.png", 12, 16, { x: 0, y: 4.9, z: -5.4 });
  root.add(bg.mesh);
  makeLightPool(root, 0xffdf96, 10, 16, 0, 5.2, -2.6);
  makeLightPool(root, 0xffc668, 5, 8, -1.4, 1.6, 0.6);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/set_chapel.glb", { flatShading: false }),
    loadScultaAsset("assets/models/hero_clutter.glb", { flatShading: false }),
  ]).then(([, chapel, clutter]) => {
    root.add(chapel);
    const parts = extractScultaParts(clutter, {
      candle: { match: "candle_rack", offsetX: 4.0 },
    });
    if (parts.candle.children.length) {
      const c1 = put(root, parts.candle.clone(true), -1.35, 0, 0.45);
      c1.scale.setScalar(0.95);
      const c2 = put(root, parts.candle.clone(true), 1.42, 0, -0.55);
      c2.scale.setScalar(0.95);
    }
  });

  // Compact native-9:16 width (1.06m x 0.42m) fits cleanly inside 9:16 left/right margins!
  const skinBadge = art(root, 0, 2.08, 0.35, 1.06, 0.42, (c, w, h, t) => drawOutOfSkinBadge(c, w, h, t), 512);
  skinBadge.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      skinBadge.visible = Boolean(opts.showSkinMeter);
      if (opts.showSkinMeter) skinBadge.userData.redraw(tCam);
    },
  };
}

/** 5. NYC Incursion Street */
export function createNycStreetSet() {
  const root = new THREE.Group();
  let shuttle = null;
  let bomb = null;
  let glider = null;

  const bg = loadBackdropPlane("assets/backdrops/nyc_incursion_sky.png", 30, 38, { x: 0, y: 9.0, z: -18.0 });
  root.add(bg.mesh);
  makeLightPool(root, 0xffae66, 10, 18, -3.0, 5.8, 2.5);
  makeLightPool(root, 0x62f5a0, 5, 10, 1.5, 2.2, 0.8);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/set_nyc_street.glb", { flatShading: false }),
    loadScultaAsset("assets/models/x_shuttle_wreck.glb", { flatShading: false }),
    loadScultaAsset("assets/models/anti_matter_bomb.glb", { flatShading: false }),
    loadScultaAsset("assets/models/goblin_glider.glb", { flatShading: false }),
    loadScultaAsset("assets/models/hero_clutter.glb", { flatShading: false }),
  ]).then(([, street, sh, b, gl, clutter]) => {
    root.add(street);
    shuttle = put(root, sh, 0.15, 0.0, -2.55);
    shuttle.rotation.y = 0.25;
    shuttle.visible = false;

    bomb = put(root, b, 0.0, 0.0, -0.4);
    bomb.scale.setScalar(1.0);
    bomb.visible = false;

    glider = put(root, gl, 2.8, 2.1, -0.35);
    glider.scale.setScalar(1.05);
    glider.visible = false;

    const parts = extractScultaParts(clutter, {
      trash: { match: "trash_can", offsetX: 0 },
      crate: { match: "crate", offsetX: 2.0 },
    });
    if (parts.trash.children.length) {
      put(root, parts.trash.clone(true), 2.15, 0, -0.65);
    }
    if (parts.crate.children.length) {
      put(root, parts.crate.clone(true), -2.15, 0, 0.2);
    }
  });

  const bamf = art(root, 0, 1.0, -0.35, 2.5, 2.5, (c, w, h, t) => drawBamfSmoke(c, w, h, t, { intensity: 0.85, hollowCenter: true }), 512);
  bamf.visible = false;

  const shuttleSmoke = art(root, 0.2, 1.65, -2.8, 3.2, 3.2, (c, w, h, t) => drawShuttleSmoke(c, w, h, t), 512);
  shuttleSmoke.visible = false;

  const webs = art(root, 0, 0.78, 0.30, 3.2, 2.0, (c, w, h, t) => drawWebLines(c, w, h, t), 512);
  webs.visible = false;

  // Sparks BEHIND the bomb/glider impact seam (z=-0.55) with sparkOnly=true so Bob bomb stays 100% crisp!
  const sparkBurst = art(root, 0, 0.72, -0.58, 3.4, 3.4, (c, w, h, t) => drawPlanetaryBlast(c, w, h, t, { progress: Math.min(1, t / 0.9), sparkOnly: true }), 512);
  sparkBurst.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      if (shuttle) shuttle.visible = Boolean(opts.showShuttle);
      shuttleSmoke.visible = Boolean(opts.showShuttle);
      if (opts.showShuttle) shuttleSmoke.userData.redraw(tCam);
      if (bomb) {
        bomb.visible = Boolean(opts.showBomb);
        if (opts.bombPos) bomb.position.set(...opts.bombPos);
        bomb.rotation.z = opts.bombTilt ?? 0;
        bomb.scale.setScalar(opts.bombScale ?? 1.0);
      }
      if (glider) {
        glider.visible = Boolean(opts.showGlider);
        if (opts.showGlider) {
          const u = Math.min(1, Math.max(0, tCam / 1.15));
          glider.position.set(2.8 - u * 3.4, 2.1 - u * 1.5, -0.35 + u * 0.18);
          glider.rotation.set(0.18, -0.35, -0.36);
        }
      }
      bamf.visible = Boolean(opts.showBamf);
      if (opts.showBamf) {
        if (opts.bamfPos) bamf.position.set(...opts.bamfPos);
        bamf.userData.redraw(tCam);
      }
      webs.visible = Boolean(opts.showWebs);
      if (opts.showWebs) webs.userData.redraw(tCam);
      sparkBurst.visible = Boolean(opts.showSparkBurst);
      if (opts.showSparkBurst) sparkBurst.userData.redraw(Math.max(0, tCam - 0.55));
    },
  };
}

/** 6. X-Jet / Blackbird Cabin (driver_cap seated cleanly on Kurt's head or floor!) */
export function createXJetCabinSet() {
  const root = new THREE.Group();
  let capProp = null;

  const bg = loadBackdropPlane("assets/backdrops/xjet_sky_clouds.png", 14, 18, { x: 0, y: 3.1, z: -7.5 });
  root.add(bg.mesh);
  makeLightPool(root, 0xff3b3b, 9, 12, -1.6, 3.8, -1.2);
  makeLightPool(root, 0xff623b, 8, 12, 1.6, 3.8, -3.2);
  makeLightPool(root, 0xc9d9f0, 6, 10, 0, 2.8, 2.4);

  const ready = Promise.all([
    bg.ready,
    loadScultaAsset("assets/models/set_xjet_cabin.glb", { flatShading: false }),
    loadScultaAsset("assets/models/hero_clutter.glb", { flatShading: false }),
  ]).then(([, cabin, clutter]) => {
    root.add(cabin);
    const parts = extractScultaParts(clutter, {
      cap: { match: "driver_cap", offsetX: 6.0 },
    });
    if (parts.cap.children.length) {
      capProp = put(root, parts.cap.clone(true), 0, 1.56, -0.15);
      capProp.scale.setScalar(0.92);
      capProp.visible = false;
    }

    const seats = [
      { id: "cap_shield", x: -1.42, z: -1.0, ry: 0.48, pose: "polite_thumbs_up", scale: 0.92 },
      { id: "iron_helm", x: 1.42, z: -1.0, ry: -0.48, pose: "look_window", scale: 0.92 },
      { id: "thor_cape", x: -1.42, z: -2.4, ry: 0.42, pose: "wave_awkward", scale: 0.96 },
      { id: "widow_bob", x: 1.42, z: -2.4, ry: -0.42, pose: "polite_thumbs_up", scale: 0.88 },
      { id: "hawkeye_bow", x: -1.42, z: -3.8, ry: 0.35, pose: "look_window", scale: 0.90 },
      { id: "hulk_big", x: 1.42, z: -3.8, ry: -0.35, pose: "slumped", scale: 1.04 },
    ];
    for (const s of seats) {
      const p = createPassengerSilhouetteMesh(s.id, { pose: s.pose });
      p.group.position.set(s.x, 0.06, s.z);
      p.group.rotation.y = s.ry;
      p.group.scale.setScalar(s.scale);
      root.add(p.group);
    }
  });

  const bamf = art(root, 0, 1.15, -0.55, 2.5, 2.5, (c, w, h, t) => drawBamfSmoke(c, w, h, t, { intensity: Math.max(0.28, 0.88 - t * 0.25), hollowCenter: true }), 512);
  bamf.visible = false;

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      if (capProp) {
        const mode = opts.capMode || (opts.showCap ? "head" : "off");
        capProp.visible = mode !== "off";
        if (mode === "head") {
          const pos = opts.capPos || [0.0, 1.54, -0.14];
          capProp.position.set(...pos);
          capProp.rotation.set(0.08, 0.0, -0.12);
          capProp.scale.setScalar(0.92);
        } else if (mode === "floor") {
          capProp.position.set(-0.58, 0.04, -0.06);
          capProp.rotation.set(Math.PI, 0.38, 0.12);
          capProp.scale.setScalar(0.96);
        }
      }
      bamf.visible = Boolean(opts.showBamf);
      if (opts.showBamf) bamf.userData.redraw(tCam);
    },
  };
}

/** 7. Dedicated Oak-Framed Corkboard Insert Stage — FIXED depthWrite=true & renderOrder=2! */
export function createCorkboardInsertSet() {
  const root = new THREE.Group();
  makeLightPool(root, 0xffe6b8, 9, 12, 0, 4.1, 1.8);

  const ready = loadScultaAsset("assets/models/set_corkboard.glb", { flatShading: false }).then((board) => {
    root.add(board);
  });

  const makeCard = (drawFn) => {
    const plane = art(root, 0, 2.2, -0.09, 2.68, 3.74, drawFn, 1024);
    plane.material.transparent = false;
    plane.material.depthWrite = true;
    plane.material.needsUpdate = true;
    plane.renderOrder = 2;
    plane.userData.noShadow = true;
    plane.visible = false;
    return plane;
  };

  const cardX2 = makeCard((c, w, h, t) => drawX2RangeMap(c, w, h, t));
  const cardHr = makeCard((c, w, h, t) => drawHrChecklist(c, w, h, t, { showStamps: false }));
  const cardHrStamps = makeCard((c, w, h, t) => drawHrChecklist(c, w, h, t, { showStamps: true }));
  const cardUber = makeCard((c, w, h, t) => drawUberReceipt(c, w, h, t));

  return {
    root,
    ready,
    update(tCam, tRig, opts = {}) {
      const mode = opts.card || "x2";
      cardX2.visible = mode === "x2";
      cardHr.visible = mode === "hr";
      cardHrStamps.visible = mode === "hr_stamps";
      cardUber.visible = mode === "uber";
      if (cardX2.visible) cardX2.userData.redraw(tCam);
      if (cardHr.visible) cardHr.userData.redraw(tCam);
      if (cardHrStamps.visible) cardHrStamps.userData.redraw(tCam);
      if (cardUber.visible) cardUber.userData.redraw(tCam);
    },
  };
}
