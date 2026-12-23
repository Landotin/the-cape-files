// Bespoke Chapter 3 Set: University Physics Lecture Hall & Interactive Blueprint Board
// Supports 2 seamless modes:
//   - "chalkboard" (S71, S72, S76, S77, S87, S89, S90): Green physics chalkboard ("Damped motion", spring graph),
//     Periodic Table poster, pendulum clock, lecture desk + `"the way through"` equation monitor!
//   - "formula_sheet" (S88, S91, S92, S110): Tight diegetic camera insert of `"the machine"` parchment sheet
//     with live 12fps animated red math-error circles (`S91-S92`) or green verification checkmarks (`S110`)!

import * as THREE from "three";
import { flatMat, metalMat, emissiveMat, woodPlankMat, tentRugMat } from "../../../engine/sets/materials.js";
import { createSunbeamShaft, createBookshelf } from "../../../engine/sets/prefabs.js";

function createChalkboardTex() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Dusty green slate surface
  const gr = ctx.createLinearGradient(0, 0, 1024, 512);
  gr.addColorStop(0, "#244839");
  gr.addColorStop(0.5, "#2C5544");
  gr.addColorStop(1, "#214335");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle chalk smudge clouds
  ctx.fillStyle = "rgba(230,240,235,0.05)";
  ctx.fillRect(60, 45, 380, 340);
  ctx.fillRect(540, 80, 400, 290);

  // Physics Equations ("Damped motion", Laplace characteristic roots, Q-factor & spring wave!)
  ctx.fillStyle = "#E8EEEA";
  ctx.font = 'italic 34px "Georgia", serif';
  ctx.fillText("Damped motion", 56, 76);
  ctx.font = '26px "Georgia", serif';
  ctx.fillText("m x'' + c x' + k x = 0", 56, 134);
  ctx.fillText("x'' + 2β x' + ω² x = 0", 56, 186);
  ctx.fillText("try  x = A e^(λt)", 56, 238);
  ctx.fillText("λ² + 2β λ + ω² = 0", 56, 290);
  ctx.fillText("λ = -β ± i ω₁", 56, 348);

  ctx.fillText("x(t) = A e^(-βt) cos(ω₁ t + φ)", 390, 86);
  ctx.fillText("ω₁² = ω² - β²", 390, 138);
  ctx.fillText("E = ½ m v² + ½ k x²", 390, 192);
  ctx.fillText("dE/dt = -c v² < 0", 390, 244);
  ctx.fillText("F = -k x - c v", 410, 336);
  ctx.fillText("= m a", 495, 378);

  // Right side spring block & decaying oscillation graph!
  ctx.strokeStyle = "#E5ECE8";
  ctx.lineWidth = 4;
  ctx.strokeRect(720, 62, 235, 165);
  ctx.beginPath();
  for (let x = 0; x <= 210; x += 4) {
    const py = 144 - Math.exp(-x * 0.012) * Math.sin(x * 0.14) * 58;
    if (x === 0) ctx.moveTo(732 + x, py);
    else ctx.lineTo(732 + x, py);
  }
  ctx.stroke();

  // Spring coil + mass block + Q formula box
  ctx.beginPath();
  ctx.moveTo(720, 278);
  for (let k = 0; k < 6; k++) ctx.lineTo(735 + k * 16, k % 2 === 0 ? 260 : 296);
  ctx.lineTo(835, 278);
  ctx.stroke();
  ctx.strokeRect(835, 256, 46, 44);
  ctx.fillText("m", 848, 286);
  ctx.strokeRect(765, 344, 155, 56);
  ctx.font = '28px "Georgia", serif';
  ctx.fillText("Q = ω / 2β", 782, 381);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonitorTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F4F0E4";
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = "#2A2420";
  ctx.font = 'italic 20px "Georgia", serif';
  ctx.fillText("the way through", 44, 42);
  ctx.font = '22px "Georgia", serif';
  ctx.fillText("ψ = A e^(-βt)", 54, 92);
  ctx.fillText("λ = -β ± i ω", 54, 128);
  ctx.strokeStyle = "#2A2420";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(82, 164, 14, 0, Math.PI * 2);
  ctx.moveTo(108, 164); ctx.lineTo(158, 164);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(178, 164, 14, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPeriodicTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#EFEAE0";
  ctx.fillRect(0, 0, 256, 384);
  const cols = ["#E27D60", "#E8A87C", "#85CDCA", "#C38D9E", "#659DBD"];
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 10; col++) {
      if (r === 0 && col > 0 && col < 9) continue;
      ctx.fillStyle = cols[(r + col) % cols.length];
      ctx.fillRect(18 + col * 22, 48 + r * 36, 19, 30);
    }
  }
  ctx.fillStyle = "#2A2A2A";
  ctx.font = '700 18px sans-serif';
  ctx.fillText("THE ELEMENTS", 48, 344);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClassroomHallSet() {
  const root = new THREE.Group();

  // ================= MODE A: PHYSICS LECTURE HALL =================
  const hallGroup = new THREE.Group();
  root.add(hallGroup);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), woodPlankMat("#6B4B33", "#4E3422", 6, 4));
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  hallGroup.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.8), tentRugMat());
  rug.rotation.x = -Math.PI * 0.5;
  rug.position.set(0, 0.02, 2.2);
  hallGroup.add(rug);

  // Raised wooden lecture stage + 2 steps
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.42, 3.6), woodPlankMat("#7A563B", "#583B25", 4, 2)).translateY(0.21).translateZ(-2.0));
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.21, 0.55), woodPlankMat("#7A563B", "#583B25", 4, 1)).translateY(0.105).translateZ(0.05));

  // Wood-paneled back wall
  hallGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(22, 11), woodPlankMat("#5A3E2B", "#422C1D", 6, 4)).translateY(5.2).translateZ(-3.6));

  // Wide green chalkboard with brass chalk tray
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.45, 0.14), flatMat(0x52341e)).translateX(-0.2).translateY(3.15).translateZ(-3.52));
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.1), new THREE.MeshLambertMaterial({ map: createChalkboardTex() }));
  boardFace.position.set(-0.2, 3.15, -3.43);
  hallGroup.add(boardFace);
  // Chalk & eraser resting on tray
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.18), flatMat(0x3a2618)).translateX(-1.4).translateY(1.48).translateZ(-3.36));

  // Periodic table poster on left + framed diagram & brass wall clock on right
  hallGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.15), new THREE.MeshLambertMaterial({ map: createPeriodicTex() })).translateX(-5.25).translateY(3.0).translateZ(-3.50));
  hallGroup.add(new THREE.Mesh(new THREE.RingGeometry(0.32, 0.40, 20), flatMat(0xd4ac44)).translateX(4.85).translateY(3.95).translateZ(-3.48));
  hallGroup.add(new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), flatMat(0xf5f0e2)).translateX(4.85).translateY(3.95).translateZ(-3.49));

  // Professor's lectern / side desk + banker's lamp + formula display monitor (`the way through`)!
  const lectern = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 1.15), woodPlankMat("#5E3C24", "#442B19", 2, 2));
  lectern.position.set(3.25, 0.94, -1.65);
  hallGroup.add(lectern);
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.10, 1.28), flatMat(0x6e472b)).translateX(3.25).translateY(1.48).translateZ(-1.65));
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.78, 0.12), metalMat(0x282b30)).translateX(3.05).translateY(1.92).translateZ(-1.65));
  const monFace = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.68), new THREE.MeshBasicMaterial({ map: createMonitorTex() }));
  monFace.position.set(3.05, 1.92, -1.58);
  monFace.userData.noShadow = true;
  hallGroup.add(monFace);
  // Warm green glass banker's desk lamp + subtle diagonal sunbeam across chalkboard
  hallGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 0.42, 8), metalMat(0xd4ac44)).translateX(3.92).translateY(1.72).translateZ(-1.55));
  hallGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.22), flatMat(0x27854d, { emissive: 0x3ad478, emissiveIntensity: 0.45 })).translateX(3.92).translateY(1.94).translateZ(-1.55));
  const hallSunbeam = createSunbeamShaft({ width: 2.2, height: 6.4, color: 0xfff3cc, opacity: 0.075, tilt: -0.24 });
  hallSunbeam.position.set(-1.6, 3.2, -1.8);
  hallGroup.add(hallSunbeam);

  // Foreground lecture hall wooden bench row + seated student silhouettes for 3-layer parallax (S71, S76!)
  const fgDesks = new THREE.Group();
  fgDesks.position.set(0, 0, 1.35);
  fgDesks.add(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.78, 0.48), woodPlankMat("#563824", "#3D2618", 4, 1)).translateY(0.39));
  fgDesks.add(new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 0.62), flatMat(0x6b462c)).translateY(0.80));
  for (const [sx, coat, hair] of [[-2.6, 0x7c3338, 0x3e271c], [-1.35, 0x3b5878, 0xc89a44], [0.15, 0x4b6b4d, 0x261d19], [1.65, 0x6b4875, 0x7a4224]]) {
    const st = new THREE.Group();
    st.position.set(sx, 0, 0.45);
    st.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.34), flatMat(coat)).translateY(0.75));
    st.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), flatMat(hair)).translateY(1.26));
    fgDesks.add(st);
  }
  hallGroup.add(fgDesks);

  // ================= MODE B: INTERACTIVE `"the machine"` BLUEPRINT BOARD (S88, S91, S92, S110!) =================
  const sheetGroup = new THREE.Group();
  root.add(sheetGroup);

  const sheetCanvas = document.createElement("canvas");
  sheetCanvas.width = 1280;
  sheetCanvas.height = 720;
  const sctx = sheetCanvas.getContext("2d");
  const sheetTex = new THREE.CanvasTexture(sheetCanvas);
  sheetTex.colorSpace = THREE.SRGBColorSpace;
  const sheetPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 4.95), new THREE.MeshBasicMaterial({ map: sheetTex }));
  sheetPlane.position.set(0, 1.8, -1.5);
  sheetPlane.userData.noShadow = true;
  sheetGroup.add(sheetPlane);

  // 3D wooden corkboard border + flanking dark mahogany office shelf + glowing green banker's desk lamp (S88/S91 REF!)
  const boardEdgeMat = flatMat(0x52341e);
  sheetGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.2, 0.20), boardEdgeMat).translateX(-3.15).translateY(1.8).translateZ(-1.42));
  sheetGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.2, 0.20), boardEdgeMat).translateX(3.15).translateY(1.8).translateZ(-1.42));
  // Brass thumbtacks pinning parchment corners
  for (const [px, py] of [[-2.42, 3.85], [2.42, 3.85], [-2.42, -0.25], [2.42, -0.25]]) {
    const tack = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), metalMat(0xe6be4c));
    tack.position.set(px, py, -1.42);
    sheetGroup.add(tack);
  }
  const sheetShelf = createBookshelf({ width: 1.8, height: 4.2, depth: 0.55, rows: 5, seed: 88 });
  sheetShelf.position.set(4.15, -0.35, -1.35);
  sheetGroup.add(sheetShelf);
  const deskLampGlow = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.36, 10), flatMat(0x2d9458, { emissive: 0x35c972, emissiveIntensity: 0.55 }));
  deskLampGlow.position.set(-3.75, 2.05, -0.45);
  deskLampGlow.rotation.z = -0.35;
  sheetGroup.add(deskLampGlow);

  let _lastKey = "";
  function drawFormulaSheet(circleStage, checkProgress) {
    const key = `${circleStage}|${checkProgress}`;
    if (key === _lastKey) return;
    _lastKey = key;

    const w = 1280, h = 720;
    // Warm cork/wood wall surround
    sctx.fillStyle = "#7D6652";
    sctx.fillRect(0, 0, w, h);

    // Warm cream parchment technical sheet centered
    sctx.fillStyle = "#EDE6D4";
    sctx.fillRect(260, 22, 760, 676);
    sctx.strokeStyle = "#C9BFA8";
    sctx.lineWidth = 4;
    sctx.strokeRect(260, 22, 760, 676);

    // Header `"the machine"`
    sctx.fillStyle = "#5B554C";
    sctx.font = 'italic 30px "Georgia", serif';
    sctx.fillText("the machine", 335, 70);

    // Subtle right schematic drawings (portal ring rays, 2r dimension, sine wave, coils, cylinder)
    sctx.strokeStyle = "#3E3B36";
    sctx.lineWidth = 3;
    // Ring w/ rays
    sctx.beginPath(); sctx.arc(820, 128, 46, 0, Math.PI * 2); sctx.stroke();
    sctx.beginPath(); sctx.arc(820, 128, 22, 0, Math.PI * 2); sctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      sctx.beginPath();
      sctx.moveTo(820 + Math.cos(a) * 46, 128 + Math.sin(a) * 46);
      sctx.lineTo(820 + Math.cos(a) * 62, 128 + Math.sin(a) * 62);
      sctx.stroke();
    }
    // Sinusoid
    sctx.beginPath();
    for (let x = 0; x <= 140; x += 4) {
      const yy = 285 - Math.sin(x * 0.14) * 20;
      if (x === 0) sctx.moveTo(750 + x, yy); else sctx.lineTo(750 + x, yy);
    }
    sctx.stroke();
    // Circle diagram + lower arrow
    sctx.strokeStyle = "#D4C294";
    sctx.lineWidth = 4;
    sctx.beginPath(); sctx.arc(820, 415, 54, 0, Math.PI * 2); sctx.stroke();
    sctx.strokeStyle = "#3E3B36";
    sctx.beginPath(); sctx.moveTo(770, 560); sctx.lineTo(870, 560); sctx.moveTo(820, 515); sctx.lineTo(820, 558); sctx.stroke();

    // 6 Core Numerical Specifications
    const rows = [
      { label: "radius =", val: "3.1416", y: 150, err: false },
      { label: "field =", val: "432.07", y: 240, err: true },
      { label: "load =", val: "7.3105", y: 330, err: false },
      { label: "hold =", val: "0.0417", y: 420, err: true },
      { label: "coils =", val: "1984", y: 510, err: true },
      { label: "width =", val: "0.5772", y: 600, err: false },
    ];
    sctx.font = '32px "Georgia", serif';
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      sctx.fillStyle = "#5B554C";
      sctx.fillText(r.label, 335, r.y);
      sctx.fillStyle = "#2E2A26";
      sctx.fillText(r.val, 475, r.y);

      // Animated hand-drawn RED error rings around faulty numbers (S91-S92!)
      if (circleStage > 0 && r.err) {
        const showThis = (circleStage >= 2) || (i === 1 || i === 3);
        if (showThis) {
          sctx.strokeStyle = "#C62828";
          sctx.lineWidth = 6;
          sctx.beginPath();
          sctx.ellipse(522, r.y - 10, 74, 34, -0.06, 0, Math.PI * 2);
          sctx.stroke();
        }
      }

      // Animated crisp GREEN checkmarks in S110 ("His math had been flawless!")
      if (checkProgress > i) {
        sctx.strokeStyle = "#3B8E44";
        sctx.lineWidth = 9;
        sctx.lineCap = "round";
        sctx.lineJoin = "round";
        sctx.beginPath();
        sctx.moveTo(645, r.y - 14);
        sctx.lineTo(664, r.y + 4);
        sctx.lineTo(705, r.y - 38);
        sctx.stroke();
      }
    }
    sheetTex.needsUpdate = true;
  }
  drawFormulaSheet(0, 0);

  return {
    root,
    update(tCam, tRig, opts = {}) {
      const isSheet = opts.mode === "formula_sheet";
      hallGroup.visible = !isSheet;
      sheetGroup.visible = isSheet;
      if (!isSheet) {
        fgDesks.visible = Boolean(opts.showForegroundStudents);
      }
      if (isSheet) {
        const cStage = opts.circleStage ?? 0;
        const checks = opts.checkCount !== undefined
          ? opts.checkCount
          : opts.animateChecks
            ? Math.min(6, Math.floor(tRig * 1.4) + 1)
            : 0;
        drawFormulaSheet(cStage, checks);
      }
    },
  };
}
