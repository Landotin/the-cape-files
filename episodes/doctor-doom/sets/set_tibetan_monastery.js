// Bespoke Chapter 4 Set: Himalayan Tibetan Dzong Monastery Courtyard & Temple Study
// Modes:
//   - "courtyard": Whitewashed Dzong facade, crimson frieze + gold medallions, ornate lotus double doors,
//                  pagoda roof tiers, gilded chorten stupas, swinging prayer flags, lanterns & snow peaks.
//                  Supports `opts.night = true` for moonlit Doom mask reveal!
//   - "study":     Warm dark-timber Tibetan interior chamber with thangka tapestries, scroll racks,
//                  lotus incense braziers, golden sunbeams, and optional rotating mystical sigil wheel.

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, woodPlankMat, tentRugMat } from "../../../engine/sets/materials.js";
import { createPineTree } from "../../../engine/sets/props_common.js";
import {
  createBookshelf,
  createCanvasTableau,
  createSunbeamShaft,
} from "../../../engine/sets/prefabs.js";
import { createAmbientMotes, createSmokeColumn } from "../../../engine/vfx/particles.js";

function drawTempleDoors(ctx, w, h) {
  ctx.fillStyle = "#5C1217";
  ctx.fillRect(0, 0, w, h);
  // Gold outer mandala portal frame
  ctx.strokeStyle = "#E5B93A";
  ctx.lineWidth = 28;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = "#B8342E";
  ctx.lineWidth = 10;
  ctx.strokeRect(44, 44, w - 88, h - 88);

  // Left & Right crimson lacquered door leaves
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 58 : w * 0.5 + 8;
    const dw = w * 0.5 - 66;
    ctx.fillStyle = "#9C1E26";
    ctx.fillRect(x0, 58, dw, h - 116);
    ctx.strokeStyle = "#E8BF46";
    ctx.lineWidth = 8;
    ctx.strokeRect(x0 + 22, 82, dw - 44, h * 0.36);
    ctx.strokeRect(x0 + 22, h * 0.52, dw - 44, h * 0.36);
    // Ornamental gold studs grid
    ctx.fillStyle = "#F0CA54";
    for (let gx = x0 + 52; gx < x0 + dw - 32; gx += 46) {
      for (let gy of [120, 180, 240, 440, 500]) {
        ctx.beginPath();
        ctx.arc(gx, gy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Circular dragon/lotus bronze door ring handle near center split
    const rx = side === 0 ? x0 + dw - 44 : x0 + 44;
    ctx.fillStyle = "#E5B93A";
    ctx.beginPath();
    ctx.arc(rx, h * 0.46, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5A3810";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(rx, h * 0.48, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawThangkaScroll(ctx, w, h, variant = 0) {
  ctx.fillStyle = "#8C1E24";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#E0B642";
  ctx.lineWidth = 16;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.fillStyle = variant === 0 ? "#F0DEC0" : "#E4D8C6";
  ctx.fillRect(46, 46, w - 92, h - 92);

  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.strokeStyle = variant === 0 ? "#246B48" : "#9E2A2B";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.16, 0, Math.PI * 2);
  ctx.stroke();

  // Lotus petals around mandala center
  ctx.fillStyle = variant === 0 ? "#D68A2E" : "#346A8E";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * w * 0.21, cy + Math.sin(a) * w * 0.21);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#E8B93A";
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
}

function drawMysticSigil(ctx, w, h) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.48);
  grad.addColorStop(0, "rgba(120, 255, 168, 0.42)");
  grad.addColorStop(0.6, "rgba(255, 212, 92, 0.22)");
  grad.addColorStop(1, "rgba(80, 220, 140, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8CFFAE";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.38, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#FFE074";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i / 4) * Math.PI * 2 + pass * Math.PI * 0.25;
      const px = cx + Math.cos(a) * w * 0.34;
      const py = cy + Math.sin(a) * w * 0.34;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

export function createTibetanMonasterySet() {
  const root = new THREE.Group();

  // ================= MODE A: TIBETAN DZONG COURTYARD =================
  const courtGroup = new THREE.Group();
  root.add(courtGroup);

  // Distant Himalayan peaks backdrop
  const skyMtnDay = flatMat(0x8899b4);
  const skyMtnNight = flatMat(0x283452);
  const mtns = [];
  for (const [mx, mr, mh, mz] of [[-16, 8.5, 11, -19], [-6.5, 8.0, 12.5, -20], [5.5, 8.5, 13.0, -20], [16, 8.2, 10.5, -19]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 4), skyMtnDay);
    m.rotation.y = Math.PI * 0.25;
    m.position.set(mx, mh * 0.46, mz);
    m.userData.noShadow = true;
    courtGroup.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.42, mh * 0.42, 4), flatMat(0xeef3fa));
    cap.rotation.y = Math.PI * 0.25;
    cap.position.set(mx, mh * 0.72, mz + 0.04);
    cap.userData.noShadow = true;
    courtGroup.add(cap);
    mtns.push(m);
  }

  // Snow-dusted stone courtyard floor & stone steps
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), flatMat(0xd5dce6));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  courtGroup.add(floor);
  const stonePad = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.10, 8.5), flatMat(0xb6bcc8));
  stonePad.position.set(0, 0.05, -0.8);
  stonePad.receiveShadow = true;
  courtGroup.add(stonePad);

  // Entry stairs ascending to temple terrace
  const stepMat = flatMat(0xa4aab8);
  for (let s = 0; s < 3; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(4.4 - s * 0.2, 0.24, 1.3 - s * 0.25), stepMat);
    st.position.set(0, 0.12 + s * 0.24, -3.55 - s * 0.26);
    st.receiveShadow = true;
    courtGroup.add(st);
  }

  // Main Whitewashed Tibetan Dzong Facade
  const dzong = new THREE.Group();
  dzong.position.set(0, 0, -5.2);
  courtGroup.add(dzong);

  const plasterMat = flatMat(0xebe7dc);
  const crimsonMat = flatMat(0x881d25);
  const goldMat = metalMat(0xe6ba3c, { roughness: 0.30, metalness: 0.65 });
  const darkTrim = flatMat(0x1f1d24);

  const facade = new THREE.Mesh(new THREE.BoxGeometry(14.5, 5.4, 2.2), plasterMat);
  facade.position.set(0, 2.7, 0);
  facade.castShadow = true;
  facade.receiveShadow = true;
  dzong.add(facade);

  // Raised veranda plinth & dark lower stone trim
  dzong.add(new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.72, 2.55), flatMat(0x8d92a0)).translateY(0.36));

  // Ornate central crimson temple doors tableau
  const doors = createCanvasTableau({ width: 2.65, height: 2.95, texW: 640, texH: 720, drawFn: drawTempleDoors, transparent: false });
  doors.position.set(0, 2.22, 1.15);
  dzong.add(doors);

  // Crimson upper parapet frieze + embossed gold medallions
  dzong.add(new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.88, 2.32), crimsonMat).translateY(5.12));
  for (let gx = -6.0; gx <= 6.0; gx += 1.2) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), goldMat);
    disc.rotation.x = Math.PI * 0.5;
    disc.position.set(gx, 5.12, 1.18);
    dzong.add(disc);
  }

  // Traditional Tibetan tapered windows (black trapezoidal borders + toggleable night warm amber glow!)
  const winGlowMats = [];
  for (const wy of [2.3, 4.05]) {
    for (const wx of [-5.2, -3.1, 3.1, 5.2]) {
      dzong.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.12, 0.08), darkTrim).translateX(wx).translateY(wy).translateZ(1.12));
      const pMat = emissiveMat(0x283446, 0.8);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.82, 0.06), pMat);
      pane.position.set(wx, wy, 1.15);
      pane.userData.noShadow = true;
      dzong.add(pane);
      winGlowMats.push(pMat);
      // Horizontal dark wood sash lintel
      dzong.add(new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.14), flatMat(0x6b2824)).translateX(wx).translateY(wy + 0.56).translateZ(1.15));
    }
  }

  // Hanging red & gold monastery lanterns flanking doors
  const lanternMats = [];
  for (const lx of [-1.75, 1.75]) {
    dzong.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.45), flatMat(0x522a1e)).translateX(lx).translateY(3.62).translateZ(1.26));
    const lMat = emissiveMat(0xff9a38, 1.0);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.54, 10), lMat);
    lantern.position.set(lx, 3.22, 1.42);
    dzong.add(lantern);
    lanternMats.push(lMat);
    dzong.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 10), goldMat).translateX(lx).translateY(3.50).translateZ(1.42));
    dzong.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 10), goldMat).translateX(lx).translateY(2.94).translateZ(1.42));
  }

  // Brass prayer wheels & gilded chorten stupas flanking entrance
  for (const sx of [-2.4, 2.4]) {
    const ch = new THREE.Group();
    ch.position.set(sx, 0.72, 1.38);
    ch.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.45, 0.92), plasterMat).translateY(0.22));
    ch.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8), goldMat).translateY(0.68));
    ch.add(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.58, 10), goldMat).translateY(1.18));
    dzong.add(ch);
  }

  // Two-tier Golden & Crimson Pagoda Temple Crown
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.1, 4), crimsonMat);
  roof1.rotation.y = Math.PI * 0.25;
  roof1.position.set(0, 5.95, 0);
  dzong.add(roof1);
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.25, 2.0), crimsonMat);
  tier2.position.set(0, 6.45, 0);
  dzong.add(tier2);
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.35, 4), goldMat);
  roof2.rotation.y = Math.PI * 0.25;
  roof2.position.set(0, 7.65, 0);
  dzong.add(roof2);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.95, 8), goldMat);
  spire.position.set(0, 8.55, 0);
  dzong.add(spire);

  // Snow pines framing monastery courtyard
  for (const [px, pz, ph] of [[-7.2, -3.2, 4.4], [-5.9, -4.4, 5.1], [6.0, -4.2, 4.9], [7.4, -3.0, 4.3]]) {
    const p = createPineTree({ height: ph, snow: true, color: 0x2c4842 });
    p.position.set(px, 0, pz);
    courtGroup.add(p);
  }

  // Multi-color fluttering Tibetan Prayer Flags across foreground/mid courtyard
  const flagGroups = [];
  const flagCols = [0x2e64b8, 0xf2efe6, 0xc22b2f, 0x2f8a4c, 0xebc034];
  for (const [x0, y0, x1, y1, zP] of [[-6.8, 3.3, -1.6, 3.0, -2.2], [1.6, 3.0, 6.8, 3.3, -2.2]]) {
    const fg = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.5, 6), flatMat(0x583c24));
    post.position.set(x0 < 0 ? x0 : x1, 1.75, zP);
    courtGroup.add(post);
    const nFlags = 10;
    for (let i = 0; i < nFlags; i++) {
      const u = (i + 0.5) / nFlags;
      const fx = x0 + (x1 - x0) * u;
      const sag = Math.sin(u * Math.PI) * 0.42;
      const fy = y0 + (y1 - y0) * u - sag;
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.44), flatMat(flagCols[i % 5], { side: THREE.DoubleSide }));
      fl.position.set(fx, fy - 0.22, zP);
      fl.userData.baseRotX = 0.14;
      fg.add(fl);
    }
    courtGroup.add(fg);
    flagGroups.push(fg);
  }

  // ================= MODE B: TIBETAN MONASTERY STUDY =================
  const studyGroup = new THREE.Group();
  studyGroup.visible = false;
  root.add(studyGroup);

  studyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 18), woodPlankMat("#5D3C24", "#3F2717", 6, 4)).rotateX(-Math.PI * 0.5));
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.4), tentRugMat());
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0, 0.02, 0.4);
  studyGroup.add(rug);

  // Warm Tibetan temple interior wall + wooden pillar framing + thangka tapestries
  studyGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 10), flatMat(0xd4b68c)).translateY(4.8).translateZ(-3.6));
  studyGroup.add(new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 0.16), crimsonMat).translateY(0.7).translateZ(-3.52));

  for (const px of [-4.6, -1.8, 1.8, 4.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 6.5, 10), crimsonMat);
    col.position.set(px, 3.25, -3.2);
    studyGroup.add(col);
    studyGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.42, 10), goldMat).translateX(px).translateY(0.25).translateZ(-3.2));
  }

  // Painted sacred Thangkas hanging left & right
  const th0 = createCanvasTableau({ width: 1.75, height: 2.35, texW: 512, texH: 640, drawFn: (c, w, h) => drawThangkaScroll(c, w, h, 0), transparent: false });
  th0.position.set(-3.2, 2.95, -3.45);
  studyGroup.add(th0);
  const th1 = createCanvasTableau({ width: 1.75, height: 2.35, texW: 512, texH: 640, drawFn: (c, w, h) => drawThangkaScroll(c, w, h, 1), transparent: false });
  th1.position.set(3.2, 2.95, -3.45);
  studyGroup.add(th1);

  // Center tall lacquered bookcase filled with ancient scrolls & tomes
  const shelves = createBookshelf({ width: 2.6, height: 3.1, depth: 0.55, rows: 4, woodColor: 0x56241d, seed: 88 });
  shelves.position.set(0, 0, -3.2);
  studyGroup.add(shelves);

  // Brass incense braziers + rising smoke curls + golden beams
  const incSmokes = [];
  for (const bx of [-2.95, 2.95]) {
    studyGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.72, 10), goldMat).translateX(bx).translateY(0.36).translateZ(-1.6));
    const sm = createSmokeColumn({ origin: [bx, 0.85, -1.6], count: 8, color: 0xf4ead4, seed: 40 + bx });
    studyGroup.add(sm);
    incSmokes.push(sm);
  }
  for (const [bx, tilt] of [[-1.6, 0.22], [1.6, -0.22]]) {
    const beam = createSunbeamShaft({ width: 1.8, height: 5.5, color: 0xffe4a8, opacity: 0.09, tilt });
    beam.position.set(bx, 2.6, -2.0);
    studyGroup.add(beam);
  }

  // Optional floating glowing Emerald/Gold Sorcery Mandala Sigil (`opts.showMagicSigil`)
  const sigil = createCanvasTableau({ width: 2.6, height: 2.6, texW: 640, texH: 640, drawFn: drawMysticSigil, transparent: true });
  sigil.position.set(0.1, 2.25, -1.1);
  sigil.visible = false;
  studyGroup.add(sigil);

  const snow = createAmbientMotes({ count: 95, bounds: [20, 10, 12], origin: [0, 4.6, -1], color: 0xffffff, size: 0.048, speedY: -0.68, driftX: 0.35, opacity: 0.85, seed: 707 });
  courtGroup.add(snow);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const mode = opts.mode || "courtyard";
      const isNight = Boolean(opts.night || mode === "courtyard_night");
      courtGroup.visible = mode === "courtyard" || mode === "courtyard_night";
      studyGroup.visible = mode === "study";

      if (courtGroup.visible) {
        snow.userData.update(tCam);
        for (const m of mtns) m.material = isNight ? skyMtnNight : skyMtnDay;
        for (const wm of winGlowMats) {
          wm.color.setHex(isNight ? 0xffbf52 : 0x283446);
        }
        for (const lm of lanternMats) {
          lm.color.setHex(isNight ? (Math.sin(tRig * 6) > 0 ? 0xffb648 : 0xff9a38) : 0xe88632);
        }
        for (const fg of flagGroups) {
          fg.children.forEach((f, idx) => {
            f.rotation.x = f.userData.baseRotX + Math.sin(tRig * 4.5 + idx * 0.65) * 0.14;
          });
        }
      } else {
        for (const sm of incSmokes) sm.userData.update(tCam);
        sigil.visible = Boolean(opts.showMagicSigil);
        if (sigil.visible) {
          sigil.rotation.z = tRig * 0.38;
          sigil.scale.setScalar(0.96 + Math.sin(tRig * 3.5) * 0.05);
        }
      }
    },
  };
}
