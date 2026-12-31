(() => {
  // episodes/thanos-yart-test/src/three_noop_shim.js
  var Vec = class {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(v) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
  };
  var Obj = class {
    constructor() {
      this.position = new Vec();
      this.rotation = new Vec();
      this.scale = new Vec(1, 1, 1);
      this.children = [];
      this.visible = true;
      this.userData = {};
    }
    add(...xs) {
      this.children.push(...xs);
      return this;
    }
  };
  var Color = class {
    constructor(v = 0) {
      this.v = v;
    }
    setHex(v) {
      this.v = v;
      return this;
    }
  };
  var CanvasTexture = class {
    constructor(canvas) {
      this.image = canvas;
      this.needsUpdate = false;
    }
    dispose() {
    }
  };
  var PlaneGeometry = class {
    constructor(w = 1, h = 1) {
      this.w = w;
      this.h = h;
    }
    translate() {
      return this;
    }
  };
  var MeshLambertMaterial = class {
    constructor(o = {}) {
      Object.assign(this, o);
    }
  };
  var MeshBasicMaterial = class {
    constructor(o = {}) {
      Object.assign(this, o);
    }
  };
  var MeshDepthMaterial = class {
    constructor(o = {}) {
      Object.assign(this, o);
    }
  };
  var Mesh = class extends Obj {
    constructor(g, m) {
      super();
      this.geometry = g;
      this.material = m;
    }
  };
  var Group = class extends Obj {
  };
  var SRGBColorSpace = "srgb";
  var LinearMipmapLinearFilter = 0;
  var LinearFilter = 1;
  var DoubleSide = 2;
  var RGBADepthPacking = 3201;

  // engine/rig/anatomy_eyes.js
  function darkenHex(hex, factor = 0.72) {
    const c = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.round((c >> 16 & 255) * factor));
    const g = Math.max(0, Math.round((c >> 8 & 255) * factor));
    const b = Math.max(0, Math.round((c & 255) * factor));
    return `rgb(${r},${g},${b})`;
  }
  var VALID_EXPRESSIONS = /* @__PURE__ */ new Set([
    "neutral",
    "happy",
    "happy_closed",
    "sad",
    "angry",
    "smug",
    "bored",
    "scared",
    "shock",
    "shocked",
    "sleep",
    "annoyed",
    "curious",
    "worried",
    "stern",
    "cold",
    "vitrine"
  ]);
  function drawHumanEyes(ctx, opts) {
    const {
      cx,
      cy,
      headW,
      skinColor = "#E59D6D",
      eyeColor = "#5B3522",
      scleraColor = "#F5EFE4",
      browColor = "#2A1E1B",
      expression: rawExpression = "neutral",
      blinkState = 0,
      // 0=open, 1=closed, 2=half
      gazeX = 0,
      // -1..1
      gazeY = 0,
      // -1..1
      browRaised = 0
    } = opts;
    if (!VALID_EXPRESSIONS.has(rawExpression)) {
      throw new Error(`Invalid character expression "${rawExpression}". Allowed: ${[...VALID_EXPRESSIONS].join(", ")}`);
    }
    const expression = rawExpression === "shocked" ? "shock" : rawExpression === "stern" ? "angry" : rawExpression === "cold" ? "bored" : rawExpression;
    const eyeRx = headW * 0.195;
    const eyeRy = eyeRx * 1.18;
    const spacing = eyeRx * 1.84;
    const leftX = cx - spacing * 0.5;
    const rightX = cx + spacing * 0.5;
    const creaseColor = darkenHex(skinColor, 0.72);
    if (expression === "happy_closed") {
      ctx.save();
      ctx.strokeStyle = "#2A1C19";
      ctx.lineWidth = Math.max(4.5, headW * 0.02);
      ctx.lineCap = "round";
      for (const ex of [leftX, rightX]) {
        ctx.beginPath();
        ctx.arc(ex, cy + eyeRy * 0.24, eyeRx * 0.72, 1.14 * Math.PI, 1.86 * Math.PI);
        ctx.stroke();
      }
      drawEyebrows(ctx, { leftX, rightX, cy, eyeRx, eyeRy, headW, browColor, expression: "happy", browRaised: browRaised + 0.25 });
      ctx.restore();
      return;
    }
    if (expression === "sleep") {
      ctx.save();
      ctx.strokeStyle = "#2A1C19";
      ctx.lineWidth = Math.max(3, headW * 0.018);
      ctx.lineCap = "round";
      for (const ex of [leftX, rightX]) {
        ctx.beginPath();
        ctx.arc(ex, cy, eyeRx * 0.48, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (blinkState === 1) {
      ctx.save();
      ctx.strokeStyle = creaseColor;
      ctx.lineWidth = Math.max(3.5, headW * 0.014);
      ctx.lineCap = "round";
      for (const ex of [leftX, rightX]) {
        ctx.beginPath();
        if (expression === "happy") {
          ctx.arc(ex, cy + eyeRy * 0.25, eyeRx * 0.78, 1.15 * Math.PI, 1.85 * Math.PI);
        } else {
          ctx.moveTo(ex - eyeRx * 0.82, cy + eyeRy * 0.05);
          ctx.quadraticCurveTo(ex, cy + eyeRy * 0.22, ex + eyeRx * 0.82, cy + eyeRy * 0.05);
        }
        ctx.stroke();
      }
      drawEyebrows(ctx, { leftX, rightX, cy, eyeRx, eyeRy, headW, browColor, expression, browRaised });
      ctx.restore();
      return;
    }
    let upperCutL = -eyeRy * 1.05;
    let upperCutR = -eyeRy * 1.05;
    let upperTiltL = 0;
    let upperTiltR = 0;
    let lowerArch = 0;
    switch (expression) {
      case "happy":
        upperCutL = -eyeRy * 0.58;
        upperCutR = -eyeRy * 0.58;
        upperTiltL = -0.06;
        upperTiltR = 0.06;
        lowerArch = 0.42;
        break;
      case "smug":
        upperCutL = -eyeRy * 0.34;
        upperCutR = -eyeRy * 0.34;
        upperTiltL = -0.05;
        upperTiltR = 0.05;
        lowerArch = 0.46;
        break;
      case "bored":
        upperCutL = -eyeRy * 0.24;
        upperCutR = -eyeRy * 0.24;
        upperTiltL = -0.03;
        upperTiltR = -0.03;
        lowerArch = 0.28;
        break;
      case "sad":
        upperCutL = -eyeRy * 0.38;
        upperCutR = -eyeRy * 0.38;
        upperTiltL = -0.22;
        upperTiltR = 0.22;
        lowerArch = 0.14;
        break;
      case "angry":
        upperCutL = -eyeRy * 0.32;
        upperCutR = -eyeRy * 0.32;
        upperTiltL = 0.26;
        upperTiltR = -0.26;
        lowerArch = 0.12;
        break;
      case "annoyed":
        upperCutL = -eyeRy * 0.22;
        upperCutR = -eyeRy * 0.3;
        upperTiltL = 0.15;
        upperTiltR = -0.06;
        lowerArch = 0.24;
        break;
      case "curious":
        upperCutL = -eyeRy * 0.96;
        upperCutR = -eyeRy * 0.78;
        upperTiltL = -0.04;
        upperTiltR = 0.04;
        lowerArch = 0.14;
        break;
      case "worried":
        upperCutL = -eyeRy * 0.54;
        upperCutR = -eyeRy * 0.54;
        upperTiltL = -0.18;
        upperTiltR = 0.18;
        lowerArch = 0.1;
        break;
      case "scared":
      case "shock":
        upperCutL = -eyeRy * 1.15;
        upperCutR = -eyeRy * 1.15;
        lowerArch = 0;
        break;
      default:
        upperCutL = -eyeRy * 0.72;
        upperCutR = -eyeRy * 0.72;
        lowerArch = 0.08;
        break;
    }
    if (blinkState === 2) {
      upperCutL = eyeRy * 0.15;
      upperCutR = eyeRy * 0.15;
    }
    const irisR = eyeRx * (expression === "scared" || expression === "shock" ? 0.33 : 0.42);
    const pupilR = irisR * 0.56;
    const maxGazeX = eyeRx * 0.32;
    const maxGazeY = eyeRy * 0.22;
    const eyes = [
      { x: leftX, cutY: upperCutL, tilt: upperTiltL },
      { x: rightX, cutY: upperCutR, tilt: upperTiltR }
    ];
    for (const e of eyes) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, cy, eyeRx, eyeRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = scleraColor;
      ctx.fill();
      ctx.clip();
      const eyeSh = ctx.createLinearGradient(e.x, cy - eyeRy, e.x, cy - eyeRy * 0.15);
      eyeSh.addColorStop(0, "rgba(38, 28, 34, 0.13)");
      eyeSh.addColorStop(1, "rgba(38, 28, 34, 0.0)");
      ctx.fillStyle = eyeSh;
      ctx.fillRect(e.x - eyeRx, cy - eyeRy, eyeRx * 2, eyeRy * 0.95);
      const ix = e.x + gazeX * maxGazeX;
      const iy = cy + eyeRy * 0.06 + gazeY * maxGazeY;
      ctx.beginPath();
      ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
      ctx.fillStyle = eyeColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix, iy, pupilR, 0, Math.PI * 2);
      ctx.fillStyle = "#1B1514";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix - pupilR * 0.42, iy - pupilR * 0.42, Math.max(2.2, pupilR * 0.38), 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      if (e.cutY > -eyeRy * 0.98) {
        ctx.save();
        ctx.translate(e.x, cy + e.cutY);
        ctx.rotate(e.tilt);
        ctx.fillStyle = skinColor;
        ctx.fillRect(-eyeRx * 1.6, -eyeRy * 2.2, eyeRx * 3.2, eyeRy * 2.2);
        ctx.strokeStyle = creaseColor;
        ctx.lineWidth = Math.max(3, headW * 0.012);
        ctx.beginPath();
        ctx.moveTo(-eyeRx * 1.4, 0);
        ctx.lineTo(eyeRx * 1.4, 0);
        ctx.stroke();
        ctx.restore();
      }
      if (lowerArch > 0.01) {
        const archY = cy + eyeRy * (1 - lowerArch * 0.55);
        ctx.beginPath();
        ctx.moveTo(e.x - eyeRx * 1.3, archY + eyeRy * 0.25);
        ctx.quadraticCurveTo(e.x, archY - eyeRy * lowerArch * 0.55, e.x + eyeRx * 1.3, archY + eyeRy * 0.25);
        ctx.lineTo(e.x + eyeRx * 1.3, cy + eyeRy * 1.6);
        ctx.lineTo(e.x - eyeRx * 1.3, cy + eyeRy * 1.6);
        ctx.closePath();
        ctx.fillStyle = skinColor;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(e.x - eyeRx * 1.15, archY + eyeRy * 0.22);
        ctx.quadraticCurveTo(e.x, archY - eyeRy * lowerArch * 0.55, e.x + eyeRx * 1.15, archY + eyeRy * 0.22);
        ctx.strokeStyle = creaseColor;
        ctx.lineWidth = Math.max(2.8, headW * 0.011);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawEyebrows(ctx, { leftX, rightX, cy, eyeRx, eyeRy, headW, browColor, expression, browRaised });
  }
  function drawEyebrows(ctx, { leftX, rightX, cy, eyeRx, eyeRy, headW, browColor, expression, browRaised }) {
    ctx.save();
    ctx.fillStyle = browColor;
    const bw = eyeRx * 1.05;
    const bh = Math.max(6, headW * 0.036);
    const baseY = cy - eyeRy * 1.15 - browRaised * eyeRy * 0.35;
    let angL = -0.14;
    let angR = 0.14;
    let arch = 0.22;
    let yOffL = 0;
    let yOffR = 0;
    if (expression === "angry") {
      angL = 0.3;
      angR = -0.3;
      arch = 0.05;
      yOffL = eyeRy * 0.28;
      yOffR = eyeRy * 0.28;
    } else if (expression === "sad" || expression === "scared") {
      angL = -0.32;
      angR = 0.32;
      arch = 0.12;
      yOffL = -eyeRy * 0.04;
      yOffR = -eyeRy * 0.04;
    } else if (expression === "smug") {
      angL = -0.22;
      angR = 0.14;
      yOffL = -eyeRy * 0.14;
      yOffR = -eyeRy * 0.02;
      arch = 0.34;
    } else if (expression === "happy") {
      angL = -0.16;
      angR = 0.16;
      arch = 0.42;
      yOffL = -eyeRy * 0.12;
      yOffR = -eyeRy * 0.12;
    } else if (expression === "bored") {
      angL = -0.08;
      angR = 0.08;
      arch = 0.06;
      yOffL = eyeRy * 0.14;
      yOffR = eyeRy * 0.14;
    } else if (expression === "annoyed") {
      angL = 0.22;
      angR = -0.08;
      arch = 0.1;
      yOffL = eyeRy * 0.22;
      yOffR = eyeRy * 0.02;
    } else if (expression === "curious") {
      angL = -0.22;
      angR = 0.08;
      arch = 0.44;
      yOffL = -eyeRy * 0.22;
      yOffR = -eyeRy * 0.04;
    } else if (expression === "worried") {
      angL = -0.28;
      angR = 0.28;
      arch = 0.18;
      yOffL = -eyeRy * 0.08;
      yOffR = -eyeRy * 0.08;
    } else if (expression === "shock") {
      angL = -0.24;
      angR = 0.24;
      arch = 0.55;
      yOffL = -eyeRy * 0.28;
      yOffR = -eyeRy * 0.28;
    }
    for (const b of [
      { x: leftX, y: baseY + yOffL, ang: angL },
      { x: rightX, y: baseY + yOffR, ang: angR }
    ]) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.ang);
      ctx.beginPath();
      ctx.moveTo(-bw * 0.55, bh * 0.35);
      ctx.quadraticCurveTo(0, -bh * (1.2 + arch * 1.4), bw * 0.55, bh * 0.2);
      ctx.quadraticCurveTo(0, -bh * (0.2 + arch * 0.9), -bw * 0.55, bh * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawDoomMaskFace(ctx, opts) {
    const {
      cx,
      cy,
      headW,
      headH,
      expression = "neutral",
      // neutral, stern, sad, angry, cold, vitrine
      gazeX = 0,
      gazeY = 0,
      showEyes = true,
      // false when displayed empty inside the glass vitrine (S03/S17)
      maskAlpha = 1,
      seed = 7
    } = opts;
    if (maskAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= maskAlpha;
    const w = headW * 0.96;
    const h = headH * 0.94;
    const topY = cy - h * 0.5;
    const botY = cy + h * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.36, topY);
    ctx.quadraticCurveTo(cx, topY - h * 0.08, cx + w * 0.36, topY);
    ctx.quadraticCurveTo(cx + w * 0.52, topY + h * 0.08, cx + w * 0.49, cy + h * 0.05);
    ctx.quadraticCurveTo(cx + w * 0.45, botY - h * 0.04, cx + w * 0.25, botY);
    ctx.quadraticCurveTo(cx, botY + h * 0.04, cx - w * 0.25, botY);
    ctx.quadraticCurveTo(cx - w * 0.45, botY - h * 0.04, cx - w * 0.49, cy + h * 0.05);
    ctx.quadraticCurveTo(cx - w * 0.52, topY + h * 0.08, cx - w * 0.36, topY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(cx - w * 0.45, topY, cx + w * 0.45, botY);
    grad.addColorStop(0, "#BCC0C7");
    grad.addColorStop(0.5, "#B0B3BA");
    grad.addColorStop(1, "#A1A5AD");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.16, cy - h * 0.14, w * 0.28, h * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(35,40,52,0.05)";
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.18, cy + h * 0.22, w * 0.34, h * 0.28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(25,28,36,0.04)";
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.2, cy - h * 0.04, w * 0.17, h * 0.15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.2, cy - h * 0.04, w * 0.17, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7D818A";
    ctx.lineWidth = Math.max(2.5, w * 0.011);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.4, cy - h * 0.28);
    ctx.lineTo(cx + w * 0.4, cy - h * 0.25);
    ctx.stroke();
    ctx.fillStyle = "#757A83";
    const rivetR = Math.max(2.6, w * 0.012);
    const rivets = [
      [cx + w * 0.01, cy - h * 0.36],
      [cx - w * 0.38, cy - h * 0.18],
      [cx + w * 0.39, cy - h * 0.16],
      [cx - w * 0.37, cy + h * 0.09],
      [cx + w * 0.37, cy + h * 0.11]
    ];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, rivetR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(225, 229, 236, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.035, cy - h * 0.12);
    ctx.lineTo(cx + w * 0.035, cy - h * 0.12);
    ctx.lineTo(cx + w * 0.075, cy + h * 0.09);
    ctx.lineTo(cx, cy + h * 0.12);
    ctx.lineTo(cx - w * 0.075, cy + h * 0.09);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#777B84";
    ctx.lineWidth = Math.max(2.5, w * 0.011);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.09, cy + h * 0.09);
    ctx.quadraticCurveTo(cx - w * 0.24, cy + h * 0.12, cx - w * 0.29, cy + h * 0.36);
    ctx.moveTo(cx + w * 0.09, cy + h * 0.09);
    ctx.quadraticCurveTo(cx + w * 0.24, cy + h * 0.12, cx + w * 0.29, cy + h * 0.36);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.16, cy + h * 0.41);
    ctx.quadraticCurveTo(cx, cy + h * 0.44, cx + w * 0.16, cy + h * 0.41);
    ctx.stroke();
    let slitAngL = 0.04;
    let slitAngR = -0.04;
    let browAngL = 0.06;
    let browAngR = -0.06;
    let browYOff = 0;
    if (expression === "angry" || expression === "stern") {
      slitAngL = 0.18;
      slitAngR = -0.18;
      browAngL = 0.26;
      browAngR = -0.26;
      browYOff = h * 0.015;
    } else if (expression === "sad") {
      slitAngL = -0.1;
      slitAngR = 0.15;
      browAngL = -0.14;
      browAngR = 0.24;
      browYOff = -h * 0.01;
    } else if (expression === "vitrine") {
      slitAngL = 0.08;
      slitAngR = -0.08;
      browAngL = 0.14;
      browAngR = -0.14;
    }
    const plateW = w * 0.32;
    const plateH = h * 0.2;
    const eyeOffX = w * 0.21;
    const eyeY = cy - h * 0.08;
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeOffX;
      const ang = side < 0 ? slitAngL : slitAngR;
      const bang = side < 0 ? browAngL : browAngR;
      ctx.save();
      ctx.translate(ex, eyeY);
      ctx.rotate(ang * 0.45);
      ctx.fillStyle = "#8C9098";
      roundRectPath(ctx, -plateW * 0.5, -plateH * 0.5, plateW, plateH, w * 0.025);
      ctx.fill();
      ctx.save();
      ctx.rotate(ang * 0.55);
      const sw = plateW * 0.84;
      const sh = plateH * 0.44;
      ctx.fillStyle = showEyes ? "#1B1E23" : "#2D313A";
      roundRectPath(ctx, -sw * 0.5, -sh * 0.2 + h * 0.02, sw, sh, sh * 0.22);
      ctx.fill();
      if (showEyes) {
        const dotR = sh * 0.34;
        const dx = gazeX * sw * 0.18 - side * sw * 0.06;
        const dy = h * 0.02 + sh * 0.3 + gazeY * sh * 0.12;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fillStyle = "#F5F2E6";
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(0, -plateH * 0.54 + browYOff);
      ctx.rotate(bang);
      ctx.shadowColor = "rgba(18, 20, 26, 0.24)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = "#6F737B";
      roundRectPath(ctx, -plateW * 0.48, -h * 0.024, plateW * 0.96, h * 0.046, h * 0.02);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }
    const gw = w * 0.4;
    const gh = h * 0.165;
    const gy = cy + h * 0.265;
    ctx.fillStyle = "#CBD0D8";
    roundRectPath(ctx, cx - gw * 0.5, gy - gh * 0.5, gw, gh, w * 0.025);
    ctx.fill();
    ctx.fillStyle = "#7D828B";
    const gr = Math.max(2.2, w * 0.01);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + sx * (gw * 0.42), gy + sy * (gh * 0.34), gr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const slotCount = 5;
    const innerW = gw * 0.68;
    const gap = innerW * 0.065;
    const slotW = (innerW - gap * (slotCount - 1)) / slotCount;
    const slotH = gh * 0.56;
    const startX = cx - innerW * 0.5;
    for (let i = 0; i < slotCount; i++) {
      const sx = startX + i * (slotW + gap);
      const sy = gy - slotH * 0.5;
      ctx.fillStyle = "#22252A";
      roundRectPath(ctx, sx, sy, slotW, slotH, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(180,190,205,0.16)";
      for (let k = 0; k < 6; k++) {
        const px = sx + (i * 19 + k * 37 + seed) % 10 / 10 * slotW;
        const py = sy + (i * 29 + k * 17 + seed) % 10 / 10 * slotH;
        ctx.fillRect(px, py, 2, 2);
      }
    }
    ctx.restore();
    ctx.restore();
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // engine/rig/anatomy_mouths.js
  var VALID_MOUTHS = /* @__PURE__ */ new Set([
    "neutral",
    "smile",
    "open_happy",
    "grin_teeth",
    "frown",
    "sad_deep",
    "smug",
    "gritted",
    "shock_o",
    "o_small",
    "shout",
    "wavy_nervous",
    "baby_sleep"
  ]);
  function drawMouth(ctx, opts) {
    const {
      cx,
      cy,
      headW,
      mouth = "neutral"
    } = opts;
    if (!VALID_MOUTHS.has(mouth)) {
      throw new Error(`Invalid character mouth "${mouth}". Allowed: ${[...VALID_MOUTHS].join(", ")}`);
    }
    ctx.save();
    const mw = headW * 0.34;
    const strokeW = Math.max(4, headW * 0.022);
    switch (mouth) {
      case "baby_sleep": {
        ctx.strokeStyle = "#3A221E";
        ctx.lineWidth = Math.max(3, headW * 0.018);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy - headW * 0.02, headW * 0.05, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case "smile": {
        ctx.fillStyle = "#1F1716";
        ctx.beginPath();
        ctx.moveTo(cx - mw * 0.52, cy - headW * 0.015);
        ctx.quadraticCurveTo(cx, cy + headW * 0.09, cx + mw * 0.52, cy - headW * 0.015);
        ctx.quadraticCurveTo(cx, cy + headW * 0.055, cx - mw * 0.52, cy - headW * 0.015);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "smug": {
        ctx.fillStyle = "#1F1716";
        ctx.beginPath();
        ctx.moveTo(cx - mw * 0.56, cy - headW * 0.01);
        ctx.quadraticCurveTo(cx, cy + headW * 0.075, cx + mw * 0.56, cy - headW * 0.025);
        ctx.quadraticCurveTo(cx, cy + headW * 0.04, cx - mw * 0.56, cy - headW * 0.01);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "open_happy": {
        const h = headW * 0.155;
        const w = mw * 0.96;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.5, cy - h * 0.25);
        ctx.quadraticCurveTo(cx, cy - h * 0.05, cx + w * 0.5, cy - h * 0.28);
        ctx.quadraticCurveTo(cx + w * 0.42, cy + h * 0.82, cx, cy + h * 0.86);
        ctx.quadraticCurveTo(cx - w * 0.42, cy + h * 0.82, cx - w * 0.5, cy - h * 0.25);
        ctx.closePath();
        ctx.fillStyle = "#43141E";
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#F7F5F0";
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.55, cy - h * 0.35);
        ctx.lineTo(cx + w * 0.55, cy - h * 0.35);
        ctx.lineTo(cx + w * 0.55, cy + h * 0.16);
        ctx.quadraticCurveTo(cx, cy + h * 0.24, cx - w * 0.55, cy + h * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#DF4A68";
        ctx.beginPath();
        ctx.ellipse(cx, cy + h * 0.8, w * 0.36, h * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case "frown":
      case "sad_deep": {
        const lift = mouth === "sad_deep" ? 0.08 : 0.055;
        const span = mouth === "sad_deep" ? 0.62 : 0.5;
        ctx.fillStyle = "#1D1514";
        ctx.beginPath();
        ctx.moveTo(cx - mw * span, cy + headW * lift);
        ctx.quadraticCurveTo(cx, cy - headW * lift * 1.15, cx + mw * span, cy + headW * lift);
        ctx.quadraticCurveTo(cx, cy - headW * lift * 0.48, cx - mw * span, cy + headW * lift);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "gritted": {
        const gw = mw * 0.82;
        const gh = headW * 0.088;
        ctx.fillStyle = "#F6F4EE";
        roundRectPath(ctx, cx - gw * 0.5, cy - gh * 0.42, gw, gh, gh * 0.44);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = "#241C1A";
        ctx.lineWidth = Math.max(2, headW * 8e-3);
        ctx.beginPath();
        ctx.moveTo(cx - gw * 0.5, cy + gh * 0.06);
        ctx.lineTo(cx + gw * 0.5, cy + gh * 0.06);
        const cols = 5;
        for (let i = 1; i < cols; i++) {
          const tx = cx - gw * 0.5 + gw * i / cols;
          ctx.moveTo(tx, cy - gh * 0.5);
          ctx.lineTo(tx, cy + gh * 0.6);
        }
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = "#241C1A";
        ctx.lineWidth = Math.max(2.2, headW * 9e-3);
        roundRectPath(ctx, cx - gw * 0.5, cy - gh * 0.42, gw, gh, gh * 0.44);
        ctx.stroke();
        break;
      }
      case "grin_teeth": {
        const h = headW * 0.145;
        const w = mw * 1.08;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.5, cy - h * 0.22);
        ctx.quadraticCurveTo(cx, cy - h * 0.06, cx + w * 0.5, cy - h * 0.22);
        ctx.quadraticCurveTo(cx + w * 0.44, cy + h * 0.78, cx, cy + h * 0.84);
        ctx.quadraticCurveTo(cx - w * 0.44, cy + h * 0.78, cx - w * 0.5, cy - h * 0.22);
        ctx.closePath();
        ctx.fillStyle = "#FAF8F2";
        ctx.fill();
        ctx.strokeStyle = "#2A1F1C";
        ctx.lineWidth = Math.max(2.4, headW * 9e-3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.44, cy + h * 0.28);
        ctx.quadraticCurveTo(cx, cy + h * 0.38, cx + w * 0.44, cy + h * 0.28);
        ctx.stroke();
        break;
      }
      case "shout": {
        const h = headW * 0.19;
        const w = mw * 0.94;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.48, cy + h * 0.22);
        ctx.quadraticCurveTo(cx, cy - h * 0.58, cx + w * 0.48, cy + h * 0.22);
        ctx.quadraticCurveTo(cx + w * 0.42, cy + h * 0.78, cx, cy + h * 0.72);
        ctx.quadraticCurveTo(cx - w * 0.42, cy + h * 0.78, cx - w * 0.48, cy + h * 0.22);
        ctx.closePath();
        ctx.fillStyle = "#3E111B";
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#F7F5EE";
        ctx.fillRect(cx - w * 0.5, cy - h * 0.45, w, h * 0.34);
        ctx.fillRect(cx - w * 0.5, cy + h * 0.48, w, h * 0.3);
        ctx.fillStyle = "#D94664";
        ctx.beginPath();
        ctx.ellipse(cx, cy + h * 0.46, w * 0.32, h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case "o_small": {
        const rx = mw * 0.18;
        const ry = headW * 0.048;
        ctx.fillStyle = "#2A1216";
        ctx.beginPath();
        ctx.ellipse(cx, cy + ry * 0.1, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "wavy_nervous": {
        ctx.strokeStyle = "#201716";
        ctx.lineWidth = strokeW * 0.72;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - mw * 0.44, cy + 4);
        ctx.bezierCurveTo(cx - mw * 0.22, cy - 12, cx - mw * 0.06, cy + 12, cx + mw * 0.08, cy - 8);
        ctx.quadraticCurveTo(cx + mw * 0.28, cy + 12, cx + mw * 0.44, cy);
        ctx.stroke();
        break;
      }
      case "shock_o": {
        const rx = mw * 0.28;
        const ry = headW * 0.072;
        ctx.fillStyle = "#2A1216";
        ctx.beginPath();
        ctx.ellipse(cx, cy + ry * 0.15, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#D44864";
        ctx.beginPath();
        ctx.ellipse(cx, cy + ry * 0.85, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      default: {
        ctx.strokeStyle = "#201716";
        ctx.lineWidth = strokeW * 0.7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - mw * 0.36, cy);
        ctx.quadraticCurveTo(cx, cy + headW * 0.015, cx + mw * 0.36, cy);
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  // engine/rig/anatomy_hands.js
  function darkenHex2(hex, factor = 0.76) {
    const c = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.round((c >> 16 & 255) * factor));
    const g = Math.max(0, Math.round((c >> 8 & 255) * factor));
    const b = Math.max(0, Math.round((c & 255) * factor));
    return `rgb(${r},${g},${b})`;
  }
  var VALID_HAND_POSES = /* @__PURE__ */ new Set([
    "open",
    "fist",
    "grip",
    "hold",
    "point",
    "beard_pinch",
    "panic",
    "wave",
    "hip",
    "cup_palm"
  ]);
  function drawHand(ctx, {
    x,
    y,
    size = 44,
    angle = 0,
    mirror = false,
    color = "#E59D6D",
    pose = "open"
  }) {
    if (!VALID_HAND_POSES.has(pose)) {
      throw new Error(`Invalid hand pose "${pose}". Allowed: ${[...VALID_HAND_POSES].join(", ")}`);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (mirror) ctx.scale(-1, 1);
    const s = size;
    const crease = darkenHex2(color, 0.74);
    ctx.shadowColor = "rgba(18, 16, 26, 0.20)";
    ctx.shadowBlur = s * 0.16;
    ctx.shadowOffsetY = s * 0.06;
    ctx.fillStyle = color;
    switch (pose) {
      case "fist":
      case "grip":
      case "hold": {
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.44, s * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-s * 0.34, -s * 0.08, s * 0.16, s * 0.24, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = crease;
        ctx.lineWidth = Math.max(2, s * 0.045);
        ctx.lineCap = "round";
        for (const fx of [-0.18, 0.02, 0.2]) {
          ctx.beginPath();
          ctx.moveTo(s * fx, -s * 0.25);
          ctx.lineTo(s * fx, s * 0.24);
          ctx.stroke();
        }
        break;
      }
      case "beard_pinch": {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.12, s * 0.42, s * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-s * 0.16, -s * 0.3, s * 0.14, s * 0.32, 0.28, 0, Math.PI * 2);
        ctx.ellipse(s * 0.18, -s * 0.26, s * 0.14, s * 0.3, -0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = crease;
        ctx.lineWidth = Math.max(2, s * 0.045);
        ctx.beginPath();
        ctx.arc(0, -s * 0.08, s * 0.16, 0.2, Math.PI - 0.2);
        ctx.stroke();
        break;
      }
      case "point": {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.08, s * 0.38, s * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 0.38, -s * 0.1, s * 0.34, s * 0.12, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-s * 0.1, -s * 0.28, s * 0.14, s * 0.22, -0.35, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "panic":
      case "wave": {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.14, s * 0.38, s * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        const fingers = [
          [-0.42, -0.05, -0.78, 0.26],
          [-0.24, -0.34, -0.32, 0.36],
          [-0.03, -0.42, -0.04, 0.4],
          [0.18, -0.38, 0.22, 0.38],
          [0.36, -0.22, 0.5, 0.3]
        ];
        for (const [fx, fy, fa, fl] of fingers) {
          ctx.save();
          ctx.translate(s * fx, s * fy);
          ctx.rotate(fa);
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.1, s * fl, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case "cup_palm": {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.1, s * 0.42, s * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        for (const [fx, fy, fa, fl] of [
          [-0.36, -0.06, -0.52, 0.24],
          [-0.18, -0.26, -0.22, 0.28],
          [0.02, -0.3, 0.02, 0.29],
          [0.2, -0.24, 0.24, 0.26],
          [0.34, -0.08, 0.48, 0.22]
        ]) {
          ctx.save();
          ctx.translate(s * fx, s * fy);
          ctx.rotate(fa);
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.095, s * fl, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case "hip":
      case "open":
      default: {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.08, s * 0.36, s * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        const fingers = [
          [-0.36, 0.04, -0.62, 0.22],
          [-0.2, -0.3, -0.16, 0.3],
          [-0.03, -0.35, -0.02, 0.33],
          [0.14, -0.32, 0.12, 0.31],
          [0.29, -0.22, 0.26, 0.25]
        ];
        for (const [fx, fy, fa, fl] of fingers) {
          ctx.save();
          ctx.translate(s * fx, s * fy);
          ctx.rotate(fa);
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.095, s * fl, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = crease;
        ctx.lineWidth = Math.max(1.8, s * 0.038);
        ctx.lineCap = "round";
        for (const sx of [-0.11, 0.055, 0.21]) {
          ctx.beginPath();
          ctx.moveTo(s * sx, -s * 0.16);
          ctx.lineTo(s * sx, -s * 0.36);
          ctx.stroke();
        }
        break;
      }
    }
    ctx.restore();
  }
  function drawGripOverlay(ctx, { x, y, size = 58, angle = 0, mirror = false, color = "#E59D6D" }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (mirror) ctx.scale(-1, 1);
    const s = size;
    const crease = darkenHex2(color, 0.72);
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(18, 16, 26, 0.18)";
    ctx.shadowBlur = s * 0.12;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.ellipse(s * 0.04, s * 0.04, s * 0.34, s * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-s * 0.24, -s * 0.1, s * 0.16, s * 0.22, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = crease;
    ctx.lineWidth = Math.max(2, s * 0.045);
    ctx.lineCap = "round";
    for (const fx of [-0.1, 0.06, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(s * fx, -s * 0.14);
      ctx.lineTo(s * fx, s * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // engine/clock.js
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // engine/rig/motion_grammar.js
  function computeBlinkState(tRig, charId) {
    const seed = hashString(charId || "actor");
    const period = 2.2 + seed % 17 / 17 * 1.8;
    const phaseOffset = (seed >>> 5) % 100 / 100 * period;
    const local = (tRig + phaseOffset) % period;
    if (local < 0.085) return 1;
    if (local < 0.17) return 2;
    return 0;
  }
  function computeBodyMotion(tRig, tCam, opts = {}) {
    const {
      charId = "actor",
      idleSway = 0,
      // radians amplitude (e.g. 0.04)
      swaySpeed = 1.6,
      waddle = 0,
      // >0 for 12fps South Park walk hop
      waddleSpeed = 5,
      hover = 0,
      // >0 for levitating Doom (S07)
      squashY = 1
    } = opts;
    const seed = hashString(charId);
    const phase = seed % 31 / 31 * Math.PI * 2;
    let rotZ = 0;
    let offsetY = 0;
    let scaleX = 1;
    let scaleY = squashY;
    if (idleSway > 0) {
      rotZ += Math.sin(tRig * swaySpeed + phase) * idleSway;
    }
    if (waddle > 0) {
      const cycle = tRig * waddleSpeed + phase;
      rotZ += Math.sin(cycle) * 0.085 * waddle;
      offsetY += Math.abs(Math.sin(cycle)) * 0.065 * waddle;
    }
    if (hover > 0) {
      offsetY += hover + Math.sin(tCam * 2.4 + phase) * 0.05;
    }
    if (squashY < 1) {
      scaleX = 1 + (1 - squashY) * 0.45;
    }
    return { rotZ, offsetY, scaleX, scaleY };
  }

  // engine/rig/cutout_character.js
  var VALID_PROPS = /* @__PURE__ */ new Set([
    "baby_victor",
    "empty_bowl",
    "walking_stick",
    "sword",
    "open_book",
    "stack_books",
    "wrench",
    "phone_and_letter",
    "cloak_bundle",
    "mug",
    "expulsion_paper",
    "clipboard",
    "purple_spark",
    "green_spark",
    "gold_spark",
    "iron_mask_hot",
    "crown_prop",
    "broom",
    "forge_hammer",
    "ancient_scroll",
    "bread_loaf",
    "newspaper"
  ]);
  var TEX_W = 1024;
  var TEX_H = 1140;
  function darken(hex, factor = 0.78) {
    const c = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.round((c >> 16 & 255) * factor));
    const g = Math.max(0, Math.round((c >> 8 & 255) * factor));
    const b = Math.max(0, Math.round((c & 255) * factor));
    return `rgb(${r},${g},${b})`;
  }
  var CutoutCharacter = class {
    constructor(id, config) {
      this.id = id;
      this.config = config;
      this.canvas = document.createElement("canvas");
      this.canvas.width = TEX_W;
      this.canvas.height = TEX_H;
      this.ctx = this.canvas.getContext("2d");
      this.texture = new CanvasTexture(this.canvas);
      this.texture.colorSpace = SRGBColorSpace;
      this.texture.minFilter = LinearMipmapLinearFilter;
      this.texture.magFilter = LinearFilter;
      this.texture.anisotropy = 4;
      const realH = config.height ?? 1.72;
      const realW = realH * (TEX_W / TEX_H);
      const geo = new PlaneGeometry(realW, realH);
      geo.translate(0, realH * 0.5, 0);
      const mat = new MeshLambertMaterial({
        map: this.texture,
        transparent: true,
        alphaTest: 0.35,
        side: DoubleSide,
        emissive: new Color(16777215),
        emissiveMap: this.texture,
        emissiveIntensity: config.emissiveLift ?? 0.11
      });
      this.mesh = new Mesh(geo, mat);
      this.mesh.castShadow = true;
      this.mesh.receiveShadow = true;
      this.mesh.customDepthMaterial = new MeshDepthMaterial({
        depthPacking: RGBADepthPacking,
        map: this.texture,
        alphaTest: 0.45
      });
      this.group = new Group();
      this.group.add(this.mesh);
      const shCanvas = document.createElement("canvas");
      shCanvas.width = 128;
      shCanvas.height = 128;
      const sctx = shCanvas.getContext("2d");
      const sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      sg.addColorStop(0, "rgba(18, 16, 28, 0.42)");
      sg.addColorStop(0.55, "rgba(18, 16, 28, 0.18)");
      sg.addColorStop(1, "rgba(18, 16, 28, 0.0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 128, 128);
      const shTex = new CanvasTexture(shCanvas);
      this.contactShadow = new Mesh(
        new PlaneGeometry(realW * 0.72, realW * 0.28),
        new MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
      );
      this.contactShadow.rotation.x = -Math.PI * 0.5;
      this.contactShadow.position.y = 0.015;
      this.group.add(this.contactShadow);
      this._lastKey = "";
    }
    update(tRig, tCam, pose = {}) {
      const view = pose.view || "front";
      const expression = pose.expression || "neutral";
      const mouth = pose.mouth || (expression === "happy" ? "smile" : expression === "sad" ? "frown" : "neutral");
      const blinkOverride = pose.blink;
      const blinkState = blinkOverride !== void 0 ? blinkOverride : view === "front" || view === "seated" ? computeBlinkState(tRig, this.id) : 0;
      const headTilt = Number((pose.headTilt ?? 0).toFixed(3));
      const gazeX = Number((pose.gazeX ?? 0).toFixed(2));
      const gazeY = Number((pose.gazeY ?? 0).toFixed(2));
      const maskAlpha = Number((pose.maskAlpha ?? (this.config.hasMask ? 1 : 0)).toFixed(2));
      const leftArm = pose.leftArm || { shoulder: 0.15, elbow: 0.1, hand: "open" };
      const rightArm = pose.rightArm || { shoulder: -0.15, elbow: -0.1, hand: "open" };
      const prop = pose.prop || null;
      if (prop && !VALID_PROPS.has(prop)) {
        throw new Error(`Invalid character prop "${prop}". Allowed: ${[...VALID_PROPS].join(", ")}`);
      }
      const propHand = pose.propHand || null;
      const scarStyle = pose.scarStyle || this.config.scarStyle || "ruined";
      const bm = computeBodyMotion(tRig, tCam, {
        charId: this.id,
        idleSway: pose.idleSway ?? 0.025,
        swaySpeed: pose.swaySpeed ?? 1.5,
        waddle: pose.waddle ?? 0,
        hover: pose.hover ?? 0,
        squashY: pose.squashY ?? 1
      });
      const shiver = pose.shiver ? Math.sin(tRig * 38 + this.id.length) * 0.025 * pose.shiver : 0;
      this.mesh.rotation.z = bm.rotZ + (pose.bodyLean ?? 0) + shiver;
      this.mesh.position.y = bm.offsetY;
      this.mesh.scale.set((pose.flipX ? -1 : 1) * bm.scaleX, bm.scaleY, 1);
      if (view === "vitrine_mask" || view === "cloak_stand" || view === "seated") {
        this.contactShadow.visible = false;
      } else {
        this.contactShadow.visible = true;
        const hoverFactor = Math.max(0, bm.offsetY);
        this.contactShadow.scale.set(1 + hoverFactor * 0.85, 1 + hoverFactor * 0.85, 1);
        this.contactShadow.material.opacity = Math.max(0.28, 1 - hoverFactor * 0.75);
      }
      const sparkFrame = this.config.robotDamaged ? Math.floor(tRig * 12) % 8 : 0;
      const cacheKey = JSON.stringify([
        view,
        expression,
        mouth,
        blinkState,
        headTilt,
        gazeX,
        gazeY,
        maskAlpha,
        leftArm.shoulder?.toFixed?.(2) ?? leftArm.shoulder,
        leftArm.elbow?.toFixed?.(2) ?? leftArm.elbow,
        leftArm.hand,
        leftArm.hidden ? 1 : 0,
        rightArm.shoulder?.toFixed?.(2) ?? rightArm.shoulder,
        rightArm.elbow?.toFixed?.(2) ?? rightArm.elbow,
        rightArm.hand,
        rightArm.hidden ? 1 : 0,
        prop,
        propHand,
        scarStyle,
        pose.magicGlow ? Math.round(pose.magicGlow * 10) : 0,
        pose.cue,
        sparkFrame,
        pose.maskOpen,
        pose.lift,
        pose.stride,
        pose.hideLeftArm ? 1 : 0,
        pose.hideRightArm ? 1 : 0
      ]);
      if (cacheKey === this._lastKey) return;
      this._lastKey = cacheKey;
      this.redraw({
        view,
        expression,
        mouth,
        blinkState,
        headTilt,
        gazeX,
        gazeY,
        maskAlpha,
        leftArm,
        rightArm,
        prop,
        propHand,
        scarStyle,
        magicGlow: pose.magicGlow ?? 0,
        cue: pose.cue,
        sparkFrame,
        maskOpen: pose.maskOpen,
        lift: pose.lift,
        stride: pose.stride,
        hideLeftArm: Boolean(pose.hideLeftArm),
        hideRightArm: Boolean(pose.hideRightArm)
      });
      this.texture.needsUpdate = true;
    }
    redraw(state) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, TEX_W, TEX_H);
      if (state.view === "vitrine_mask") {
        this._drawStandaloneVitrineMask(ctx);
        return;
      }
      if (state.view === "cloak_stand") {
        this._drawCloakOnStand(ctx);
        return;
      }
      const cfg = this.config;
      const isChild = Boolean(cfg.isChild);
      const cx = TEX_W * 0.5;
      const footY = TEX_H - 26;
      const headW = isChild ? 395 : 405;
      const headH = isChild ? 410 : 422;
      const legH = state.view === "seated" ? 185 : isChild ? 235 : 275;
      const torsoH = isChild ? 275 : 335;
      const torsoW = isChild ? 275 : 335;
      const hipY = footY - legH;
      const shoulderY = hipY - torsoH + 22;
      const headCy = shoulderY - headH * 0.44;
      cfg.drawAura?.(ctx, cx, headCy, state);
      if (state.view === "back") {
        this._drawBackView(ctx, { cx, footY, hipY, shoulderY, headCy, headW, headH, torsoW, torsoH, legH, state });
        return;
      }
      if (cfg.cape) {
        this._drawBackCape(ctx, cx, shoulderY, footY, torsoW, cfg.cape, state.view === "seated");
      }
      if (cfg.hair && cfg.hair.backLength) {
        ctx.save();
        ctx.fillStyle = cfg.hair.color;
        const bw = headW * 1.12;
        const bh = headH * cfg.hair.backLength;
        roundRectPath(ctx, cx - bw * 0.5, headCy - headH * 0.35, bw, bh, bw * 0.32);
        ctx.fill();
        ctx.restore();
      }
      this._drawLegs(ctx, cx, hipY, footY, torsoW, cfg, state.view === "seated", state.stride);
      this._drawTorso(ctx, cx, shoulderY, hipY, torsoW, torsoH, cfg);
      if (cfg.shawlColor) {
        this._drawShawl(ctx, cx, shoulderY, torsoW, torsoH, cfg.shawlColor);
      }
      if (cfg.cloakWrap) {
        this._drawCloakWrap(ctx, cx, shoulderY, footY, torsoW, cfg.cloakWrap);
      }
      if (cfg.cape && cfg.cape.frontDrapes) {
        this._drawFrontCapeDrapes(ctx, cx, shoulderY, footY, torsoW, cfg.cape, state.view === "seated");
      }
      const leftHand = state.hideLeftArm || state.leftArm?.hidden ? null : this._drawArm(ctx, -1, cx - torsoW * 0.46, shoulderY + 34, torsoH, state.leftArm, cfg);
      const rightHand = state.hideRightArm || state.rightArm?.hidden ? null : this._drawArm(ctx, 1, cx + torsoW * 0.46, shoulderY + 34, torsoH, state.rightArm, cfg);
      cfg.drawChest?.(ctx, cx, shoulderY);
      if (state.prop && leftHand && rightHand) {
        this._drawAttachedProp(ctx, state, leftHand, rightHand, { cx, shoulderY, hipY, footY, headCy, headW, torsoW });
      }
      if (rightHand) cfg.drawPalm?.(ctx, rightHand, state.cue);
      if (cfg.cape && cfg.cape.clasps) {
        this._drawCloakClasps(ctx, cx, shoulderY + 12, torsoW, cfg.cape);
      }
      if (cfg.furCollar) {
        this._drawFurCollar(ctx, cx, shoulderY - 6, torsoW, cfg.furCollar);
      }
      ctx.save();
      ctx.translate(cx, shoulderY - 12);
      ctx.rotate(state.headTilt);
      ctx.translate(-cx, -(shoulderY - 12));
      this._drawHead(ctx, cx, headCy, headW, headH, cfg, state);
      ctx.restore();
    }
    _drawBackCape(ctx, cx, shoulderY, footY, torsoW, cape, seated) {
      ctx.save();
      ctx.fillStyle = cape.backColor || darken(cape.color, 0.55);
      const botY = seated ? footY - 80 : footY - 22;
      const topW = torsoW * 1.18;
      const botW = torsoW * 1.95;
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.5, shoulderY - 10);
      ctx.lineTo(cx + topW * 0.5, shoulderY - 10);
      ctx.quadraticCurveTo(cx + botW * 0.56, (shoulderY + botY) * 0.55, cx + botW * 0.5, botY);
      ctx.quadraticCurveTo(cx, botY + 26, cx - botW * 0.5, botY);
      ctx.quadraticCurveTo(cx - botW * 0.56, (shoulderY + botY) * 0.55, cx - topW * 0.5, shoulderY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    _drawFrontCapeDrapes(ctx, cx, shoulderY, footY, torsoW, cape, seated) {
      ctx.save();
      ctx.fillStyle = cape.color;
      const botY = seated ? footY - 75 : footY - 18;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * torsoW * 0.38, shoulderY - 18);
        ctx.quadraticCurveTo(cx + side * torsoW * 0.88, shoulderY + 120, cx + side * torsoW * 0.96, botY);
        ctx.quadraticCurveTo(cx + side * torsoW * 0.72, botY + 22, cx + side * torsoW * 0.54, botY - 18);
        ctx.quadraticCurveTo(cx + side * torsoW * 0.52, shoulderY + 180, cx + side * torsoW * 0.34, shoulderY + 45);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = darken(cape.color, 0.78);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + side * torsoW * 0.52, shoulderY + 10);
        ctx.quadraticCurveTo(cx + side * torsoW * 0.76, shoulderY + 190, cx + side * torsoW * 0.78, botY - 26);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawLegs(ctx, cx, hipY, footY, torsoW, cfg, seated, stride = 0) {
      ctx.save();
      const legW = torsoW * 0.33;
      const gap = torsoW * 0.08;
      const pantsColor = cfg.pantsColor || "#3D3836";
      const bootColor = cfg.bootColor || "#232020";
      if (cfg.skirtColor) {
        const swTop = torsoW * 0.96;
        const swBot = torsoW * 1.24;
        const skBot = footY - 38;
        ctx.fillStyle = cfg.skirtColor;
        ctx.beginPath();
        ctx.moveTo(cx - swTop * 0.5, hipY - 18);
        ctx.lineTo(cx + swTop * 0.5, hipY - 18);
        ctx.lineTo(cx + swBot * 0.5, skBot);
        ctx.lineTo(cx - swBot * 0.5, skBot);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = darken(cfg.skirtColor, 0.82);
        ctx.lineWidth = 3;
        for (const f of [-0.25, 0, 0.25]) {
          ctx.beginPath();
          ctx.moveTo(cx + swTop * f, hipY - 6);
          ctx.lineTo(cx + swBot * f * 1.05, skBot - 4);
          ctx.stroke();
        }
        if (cfg.skirtTrim) {
          ctx.fillStyle = cfg.skirtTrim;
          ctx.fillRect(cx - swBot * 0.49, skBot - 16, swBot * 0.98, 12);
        }
        ctx.fillStyle = bootColor;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + side * torsoW * 0.24, footY - 16, 48, 22, 0, Math.PI, Math.PI * 2);
          ctx.lineTo(cx + side * torsoW * 0.24 + 48, footY);
          ctx.lineTo(cx + side * torsoW * 0.24 - 48, footY);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        return;
      }
      for (const side of [-1, 1]) {
        if (seated) {
          const hipX = cx + side * (torsoW * 0.2);
          const kneeX = cx + side * (torsoW * 0.3);
          const kneeY = hipY + 54;
          const shinW = legW * 0.94;
          ctx.fillStyle = darken(pantsColor, 0.92);
          ctx.beginPath();
          ctx.moveTo(hipX - legW * 0.45, hipY - 18);
          ctx.lineTo(hipX + legW * 0.45, hipY - 18);
          ctx.lineTo(kneeX + shinW * 0.54, kneeY + 8);
          ctx.lineTo(kneeX - shinW * 0.54, kneeY + 8);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = pantsColor;
          ctx.beginPath();
          ctx.ellipse(kneeX, kneeY, shinW * 0.56, 32, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = darken(pantsColor, 0.72);
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(kneeX, kneeY + 4, shinW * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
          ctx.fillStyle = pantsColor;
          roundRectPath(ctx, kneeX - shinW * 0.48, kneeY + 6, shinW * 0.96, footY - kneeY - 22, 16);
          ctx.fill();
          if (cfg.armorLegs) {
            ctx.strokeStyle = "#7D8590";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(kneeX - shinW * 0.46, kneeY + 20);
            ctx.lineTo(kneeX + shinW * 0.46, kneeY + 20);
            ctx.moveTo(kneeX - shinW * 0.46, kneeY + (footY - kneeY) * 0.56);
            ctx.lineTo(kneeX + shinW * 0.46, kneeY + (footY - kneeY) * 0.56);
            ctx.stroke();
          }
          const bw2 = shinW * 1.32;
          const bh2 = 54;
          ctx.fillStyle = bootColor;
          ctx.beginPath();
          ctx.moveTo(kneeX - bw2 * 0.5, footY);
          ctx.quadraticCurveTo(kneeX - bw2 * 0.48, footY - bh2, kneeX + side * 8, footY - bh2 * 0.96);
          ctx.quadraticCurveTo(kneeX + bw2 * 0.56, footY - bh2 * 0.86, kneeX + bw2 * 0.54, footY);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = darken(bootColor, 0.72);
          ctx.fillRect(kneeX - bw2 * 0.5, footY - 10, bw2 * 1.04, 10);
          ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
          ctx.beginPath();
          ctx.ellipse(kneeX + side * 4, footY - bh2 * 0.55, bw2 * 0.24, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const lx = cx + side * (gap * 0.5 + legW * 0.5);
        ctx.save();
        if (stride) {
          ctx.translate(lx, hipY);
          ctx.rotate(-side * 0.46 * stride);
          ctx.scale(1, 1 - 0.15 * Math.max(0, side * stride));
          ctx.translate(-lx, -hipY);
        }
        ctx.fillStyle = pantsColor;
        roundRectPath(ctx, lx - legW * 0.5, hipY - 24, legW, footY - hipY + 8, 18);
        ctx.fill();
        if (cfg.armorLegs) {
          ctx.strokeStyle = "#7D8590";
          ctx.lineWidth = 5;
          for (const frac of [0.35, 0.68]) {
            const ry = hipY + (footY - hipY) * frac;
            ctx.beginPath();
            ctx.moveTo(lx - legW * 0.48, ry);
            ctx.lineTo(lx + legW * 0.48, ry);
            ctx.stroke();
          }
        }
        const bw = legW * 1.18;
        const bh = 52;
        ctx.fillStyle = bootColor;
        ctx.beginPath();
        ctx.moveTo(lx - bw * 0.52, footY);
        ctx.quadraticCurveTo(lx - bw * 0.46, footY - bh, lx + side * 6, footY - bh * 0.96);
        ctx.quadraticCurveTo(lx + bw * 0.55, footY - bh * 0.88, lx + bw * 0.55, footY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    _drawTorso(ctx, cx, shoulderY, hipY, torsoW, torsoH, cfg) {
      ctx.save();
      ctx.shadowColor = "rgba(15, 14, 24, 0.18)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      const topW = torsoW * 0.92;
      const botW = torsoW * 1.06;
      const tGrad = ctx.createLinearGradient(cx - topW * 0.5, shoulderY, cx + botW * 0.5, hipY);
      tGrad.addColorStop(0, cfg.torsoColor || "#42A150");
      tGrad.addColorStop(0.68, cfg.torsoColor || "#42A150");
      tGrad.addColorStop(1, darken(cfg.torsoColor || "#42A150", 0.86));
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
      ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
      ctx.lineTo(cx + botW * 0.5, hipY + 16);
      if (cfg.scallopedHem) {
        const pts = 5;
        for (let i = pts; i >= 0; i--) {
          const px = cx - botW * 0.5 + botW * i / pts;
          const py = hipY + (i % 2 === 0 ? 16 : 52);
          ctx.lineTo(px, py);
        }
      } else {
        ctx.lineTo(cx - botW * 0.5, hipY + 16);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      if (!cfg.hood && !cfg.mummyBandage) {
        const neckSkin = cfg.skinColor || "#E59D6D";
        ctx.fillStyle = darken(neckSkin, 0.9);
        roundRectPath(ctx, cx - 36, shoulderY - 34, 72, 54, 18);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(24, 18, 28, 0.18)";
      ctx.beginPath();
      ctx.ellipse(cx, shoulderY + 14, topW * 0.34, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!cfg.cape?.clasps && !cfg.furCollar && !cfg.chestDiamond) {
        const collarFill = cfg.collarColor || (cfg.tieColor ? "#FAF8F2" : darken(cfg.torsoColor || "#EFE6D2", 0.94));
        ctx.fillStyle = collarFill;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * 44, shoulderY + 2);
          ctx.lineTo(cx + side * 12, shoulderY + 46);
          ctx.lineTo(cx, shoulderY + 22);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = darken(cfg.torsoColor || "#EFE6D2", 0.74);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 46, shoulderY + 6);
        ctx.lineTo(cx - 10, shoulderY + 44);
        ctx.lineTo(cx, shoulderY + 26);
        ctx.lineTo(cx + 10, shoulderY + 44);
        ctx.lineTo(cx + 46, shoulderY + 6);
        ctx.stroke();
        ctx.fillStyle = darken(cfg.torsoColor || "#EFE6D2", 0.72);
        for (const by of [shoulderY + 78, shoulderY + 148]) {
          ctx.beginPath();
          ctx.arc(cx, by, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        if (cfg.tieColor) {
          ctx.fillStyle = cfg.tieColor;
          ctx.beginPath();
          ctx.moveTo(cx - 13, shoulderY + 30);
          ctx.lineTo(cx + 13, shoulderY + 30);
          ctx.lineTo(cx + 20, hipY - 18);
          ctx.lineTo(cx, hipY + 8);
          ctx.lineTo(cx - 20, hipY - 18);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = darken(cfg.tieColor, 0.8);
          ctx.beginPath();
          ctx.moveTo(cx - 12, shoulderY + 28);
          ctx.lineTo(cx + 12, shoulderY + 28);
          ctx.lineTo(cx + 8, shoulderY + 48);
          ctx.lineTo(cx - 8, shoulderY + 48);
          ctx.closePath();
          ctx.fill();
        }
        if (cfg.jacketColor) {
          const jGrad = ctx.createLinearGradient(cx - topW * 0.5, shoulderY, cx + botW * 0.5, hipY);
          jGrad.addColorStop(0, cfg.jacketColor);
          jGrad.addColorStop(1, darken(cfg.jacketColor, 0.84));
          ctx.fillStyle = jGrad;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + side * topW * 0.16, shoulderY + 2);
            ctx.lineTo(cx + side * topW * 0.52, shoulderY + 12);
            ctx.lineTo(cx + side * botW * 0.53, hipY + 22);
            ctx.lineTo(cx + side * botW * 0.14, hipY + 22);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = darken(cfg.jacketColor, 0.72);
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx + side * topW * 0.16, shoulderY + 4);
            ctx.lineTo(cx + side * botW * 0.14, hipY + 20);
            ctx.stroke();
          }
        }
        if (cfg.labCoat) {
          ctx.fillStyle = "#F2F4F6";
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + side * topW * 0.14, shoulderY + 4);
            ctx.lineTo(cx + side * topW * 0.52, shoulderY + 12);
            ctx.lineTo(cx + side * botW * 0.54, hipY + 34);
            ctx.lineTo(cx + side * botW * 0.12, hipY + 34);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = "#CBD2DA";
          ctx.lineWidth = 4;
          ctx.strokeRect(cx + topW * 0.22, shoulderY + torsoH * 0.52, 54, 62);
        }
      }
      if (cfg.vestColor) {
        ctx.fillStyle = cfg.vestColor;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * topW * 0.14, shoulderY + 2);
          ctx.lineTo(cx + side * topW * 0.5, shoulderY + 14);
          ctx.lineTo(cx + side * botW * 0.5, hipY + 14);
          ctx.lineTo(cx + side * botW * 0.12, hipY + 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = darken(cfg.torsoColor, 0.78);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 8);
        ctx.lineTo(cx, hipY + 12);
        ctx.stroke();
      }
      if (cfg.apronColor) {
        const aw = torsoW * 0.74;
        ctx.fillStyle = cfg.apronColor;
        roundRectPath(ctx, cx - aw * 0.5, shoulderY + 75, aw, torsoH - 55, 8);
        ctx.fill();
        ctx.fillRect(cx - aw * 0.36, shoulderY + 6, 18, 76);
        ctx.fillRect(cx + aw * 0.36 - 18, shoulderY + 6, 18, 76);
        ctx.strokeStyle = darken(cfg.apronColor, 0.74);
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - 44, hipY - 82, 88, 56);
      }
      if (cfg.monkSash) {
        ctx.save();
        ctx.fillStyle = cfg.monkSash;
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.44, shoulderY + 4);
        ctx.lineTo(cx - topW * 0.14, shoulderY + 4);
        ctx.lineTo(cx + botW * 0.5, hipY + 12);
        ctx.lineTo(cx + botW * 0.24, hipY + 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = darken(cfg.monkSash, 0.72);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.28, shoulderY + 14);
        ctx.quadraticCurveTo(cx + 8, (shoulderY + hipY) * 0.52, cx + botW * 0.36, hipY + 8);
        ctx.stroke();
        ctx.restore();
      }
      if (cfg.royalButtons) {
        ctx.strokeStyle = darken(cfg.torsoColor, 0.72);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 28);
        ctx.lineTo(cx, hipY + 12);
        ctx.stroke();
        ctx.fillStyle = "#E6BD3E";
        for (const frac of [0.38, 0.66]) {
          ctx.beginPath();
          ctx.arc(cx + 18, shoulderY + torsoH * frac, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "#E6BD3E";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cx - torsoW * 0.24, shoulderY + 18);
        ctx.quadraticCurveTo(cx - 12, shoulderY + 108, cx + 16, shoulderY + 122);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 14, shoulderY + 122, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      if (cfg.chestDiamond) {
        ctx.fillStyle = cfg.chestDiamond;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 74);
        ctx.lineTo(cx + 26, shoulderY + 114);
        ctx.lineTo(cx, shoulderY + 154);
        ctx.lineTo(cx - 26, shoulderY + 114);
        ctx.closePath();
        ctx.fill();
      }
      if (cfg.chestEmblem) {
        ctx.save();
        const ey = shoulderY + 114;
        if (cfg.chestEmblem === "4") {
          ctx.fillStyle = "#F4F8FC";
          ctx.beginPath();
          ctx.arc(cx, ey, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#1E5290";
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.fillStyle = "#1E5290";
          ctx.font = '900 62px "Poppins", "Montserrat", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("4", cx - 1, ey + 3);
        } else if (cfg.chestEmblem === "star") {
          ctx.fillStyle = cfg.emblemColor || "#F4F6FA";
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 40 : 17;
            const a = -Math.PI * 0.5 + i * Math.PI / 5;
            if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, ey + Math.sin(a) * r);
            else ctx.lineTo(cx + Math.cos(a) * r, ey + Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else if (cfg.chestEmblem === "arc") {
          const g = ctx.createRadialGradient(cx, ey, 4, cx, ey, 44);
          g.addColorStop(0, "#FFFFFF");
          g.addColorStop(0.45, "#8EF4FF");
          g.addColorStop(1, "rgba(110, 224, 255, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, ey, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#D8FCFF";
          ctx.beginPath();
          ctx.arc(cx, ey, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#48B8E8";
          ctx.lineWidth = 5;
          ctx.stroke();
        } else if (cfg.chestEmblem === "panther") {
          ctx.strokeStyle = "#DFB848";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(cx, shoulderY + 34, 72, 0.25 * Math.PI, 0.75 * Math.PI);
          ctx.stroke();
          for (let i = -3; i <= 3; i++) {
            const ang = Math.PI * 0.5 + i * 0.16;
            const bx = cx + Math.cos(ang) * 72;
            const by = shoulderY + 34 + Math.sin(ang) * 72;
            ctx.fillStyle = i % 2 === 0 ? "#F2CE5E" : "#B874F8";
            ctx.beginPath();
            ctx.moveTo(bx - 6, by);
            ctx.lineTo(bx + 6, by);
            ctx.lineTo(bx + i * 3, by + 32);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }
      if (cfg.robotDamaged) {
        ctx.save();
        ctx.fillStyle = "rgba(28, 30, 36, 0.65)";
        ctx.beginPath();
        ctx.ellipse(cx + 22, shoulderY + torsoH * 0.46, 52, 34, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx - 42, shoulderY + torsoH * 0.64, 34, 22, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#181B22";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 10, shoulderY + torsoH * 0.32);
        ctx.lineTo(cx + 16, shoulderY + torsoH * 0.46);
        ctx.lineTo(cx - 4, shoulderY + torsoH * 0.58);
        ctx.stroke();
        ctx.restore();
      }
      if (cfg.beltColor) {
        const by = hipY - 38;
        const bw = botW * 0.96;
        const bh = 38;
        ctx.fillStyle = cfg.beltColor;
        ctx.fillRect(cx - bw * 0.5, by, bw, bh);
        ctx.fillStyle = darken(cfg.beltColor, 0.8);
        for (const sx of [-0.32, -0.18, 0.18, 0.32]) {
          ctx.fillRect(cx + bw * sx - 4, by, 8, bh);
        }
        if (cfg.buckleColor) {
          ctx.fillStyle = cfg.buckleColor;
          roundRectPath(ctx, cx - 28, by - 6, 56, bh + 12, 8);
          ctx.fill();
          ctx.fillStyle = cfg.beltColor;
          ctx.fillRect(cx - 13, by + 6, 26, bh - 12);
          ctx.fillStyle = cfg.buckleColor;
          ctx.fillRect(cx - 13, by + bh * 0.5 - 3, 20, 6);
        }
      }
      ctx.restore();
    }
    _drawArm(ctx, side, sx, sy, torsoH, armPose, cfg) {
      const upperLen = torsoH * 0.38;
      const foreLen = torsoH * 0.34;
      const armW = 58;
      const shoulderAng = armPose.shoulder ?? side * -0.16;
      const elbowAng = armPose.elbow ?? side * 0.1;
      const sleeveColor = side < 0 && cfg.leftSleeveColor ? cfg.leftSleeveColor : side > 0 && cfg.rightSleeveColor || cfg.sleeveColor || cfg.jacketColor || cfg.torsoColor || "#B9C3CC";
      const handColor = side < 0 && cfg.leftGloveColor ? cfg.leftGloveColor : side > 0 && cfg.rightGloveColor || cfg.gloveColor || cfg.skinColor || "#E59D6D";
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shoulderAng);
      ctx.shadowColor = "rgba(15, 14, 24, 0.24)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      const uGrad = ctx.createLinearGradient(-armW * 0.5, 0, armW * 0.5, 0);
      uGrad.addColorStop(0, sleeveColor);
      uGrad.addColorStop(0.75, sleeveColor);
      uGrad.addColorStop(1, darken(sleeveColor, 0.85));
      ctx.fillStyle = uGrad;
      roundRectPath(ctx, -armW * 0.48, -armW * 0.36, armW * 0.96, upperLen + armW * 0.36, armW * 0.46);
      ctx.fill();
      ctx.translate(0, upperLen);
      ctx.rotate(elbowAng);
      const fGrad = ctx.createLinearGradient(-armW * 0.44, 0, armW * 0.44, 0);
      fGrad.addColorStop(0, sleeveColor);
      fGrad.addColorStop(0.75, sleeveColor);
      fGrad.addColorStop(1, darken(sleeveColor, 0.84));
      ctx.fillStyle = fGrad;
      roundRectPath(ctx, -armW * 0.42, -armW * 0.32, armW * 0.84, foreLen + armW * 0.32, armW * 0.4);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = darken(sleeveColor, 0.72);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-armW * 0.4, foreLen * 0.74);
      ctx.lineTo(armW * 0.4, foreLen * 0.74);
      ctx.stroke();
      drawHand(ctx, {
        x: 0,
        y: foreLen + 14,
        size: 62,
        angle: Math.PI,
        // fingers pointing along forearm direction
        mirror: side > 0,
        color: handColor,
        pose: armPose.hand || "open"
      });
      ctx.restore();
      const totalAngle = shoulderAng + elbowAng;
      const elbowX = sx - Math.sin(shoulderAng) * upperLen;
      const elbowY = sy + Math.cos(shoulderAng) * upperLen;
      const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
      const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
      return { side, elbowX, elbowY, handX, handY, totalAngle, handColor, armPose };
    }
    _pickPropHand(state, leftHand, rightHand, defaultSide = "right") {
      if (state.propHand === "left") return leftHand;
      if (state.propHand === "right") return rightHand;
      const lGrip = state.leftArm?.hand === "grip" || state.leftArm?.hand === "hold" || state.leftArm?.hand === "cup_palm";
      const rGrip = state.rightArm?.hand === "grip" || state.rightArm?.hand === "hold" || state.rightArm?.hand === "cup_palm";
      if (lGrip && !rGrip) return leftHand;
      if (rGrip && !lGrip) return rightHand;
      const lLift = Math.abs(state.leftArm?.shoulder ?? 0);
      const rLift = Math.abs(state.rightArm?.shoulder ?? 0);
      if (Math.abs(lLift - rLift) > 0.25) return lLift > rLift ? leftHand : rightHand;
      return defaultSide === "left" ? leftHand : rightHand;
    }
    _drawAttachedProp(ctx, state, leftHand, rightHand, dims) {
      const { cx, shoulderY, hipY, footY, headCy, headW, torsoW } = dims;
      const gripOver = (h) => drawGripOverlay(ctx, {
        x: h.handX,
        y: h.handY,
        size: 60,
        angle: h.totalAngle + Math.PI,
        mirror: h.side > 0,
        color: h.handColor
      });
      switch (state.prop) {
        case "baby_victor": {
          const mx = (leftHand.handX + rightHand.handX) * 0.5;
          const my = (leftHand.handY + rightHand.handY) * 0.5;
          this._drawBabyVictor(ctx, mx, my, torsoW);
          gripOver(leftHand);
          gripOver(rightHand);
          break;
        }
        case "empty_bowl": {
          const mx = (leftHand.handX + rightHand.handX) * 0.5;
          const my = (leftHand.handY + rightHand.handY) * 0.5;
          this._drawEmptyBowl(ctx, mx, my, torsoW * 0.46);
          gripOver(leftHand);
          gripOver(rightHand);
          break;
        }
        case "stack_books": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          if (state.propHand === "both" || Math.abs(leftHand.handX - rightHand.handX) < torsoW * 1.1 && Math.abs(leftHand.handY - rightHand.handY) < 95) {
            this._drawStackBooks(ctx, (leftHand.handX + rightHand.handX) * 0.5, (leftHand.handY + rightHand.handY) * 0.5 - 12, torsoW);
            gripOver(leftHand);
            gripOver(rightHand);
          } else {
            this._drawStackBooks(ctx, h.handX, h.handY - 10, torsoW * 0.72);
            gripOver(h);
          }
          break;
        }
        case "walking_stick": {
          const h = this._pickPropHand(state, leftHand, rightHand, "left");
          this._drawWalkingStick(ctx, h.handX, h.handY, footY);
          gripOver(h);
          break;
        }
        case "sword": {
          const h = this._pickPropHand(state, leftHand, rightHand, "left");
          this._drawSword(ctx, h.handX, h.handY, h.totalAngle, h.side);
          gripOver(h);
          break;
        }
        case "open_book": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawOpenBook(ctx, h.handX, h.handY - 38);
          gripOver(h);
          break;
        }
        case "wrench": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawWrench(ctx, h.handX, h.handY, h.totalAngle);
          gripOver(h);
          break;
        }
        case "phone_and_letter": {
          this._drawPhoneAndLetter(ctx, leftHand, rightHand, headCy, headW);
          gripOver(leftHand);
          gripOver(rightHand);
          break;
        }
        case "cloak_bundle": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawCloakBundle(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "mug": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawMug(ctx, h.handX, h.handY, h.side);
          gripOver(h);
          break;
        }
        case "expulsion_paper": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawExpulsionPaper(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "clipboard": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawClipboard(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "purple_spark":
        case "green_spark":
        case "gold_spark": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          const ox = h.handX - Math.sin(h.totalAngle) * 28;
          const oy = h.handY + Math.cos(h.totalAngle) * 28;
          const glowColor = state.prop === "purple_spark" ? "#D682FF" : state.prop === "gold_spark" ? "#FFD654" : "#7DFF9C";
          this._drawHandSpark(ctx, ox, oy, glowColor, state.magicGlow || 1);
          break;
        }
        case "iron_mask_hot": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawIronMaskHot(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "crown_prop": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawCrownProp(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "broom": {
          const h = this._pickPropHand(state, leftHand, rightHand, "left");
          this._drawBroom(ctx, h.handX, h.handY, h.totalAngle, footY);
          gripOver(h);
          break;
        }
        case "forge_hammer": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawForgeHammer(ctx, h.handX, h.handY, h.totalAngle, h.side);
          gripOver(h);
          break;
        }
        case "ancient_scroll": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawAncientScroll(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "bread_loaf": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawBreadLoaf(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
        case "newspaper": {
          const h = this._pickPropHand(state, leftHand, rightHand, "right");
          this._drawNewspaper(ctx, h.handX, h.handY);
          gripOver(h);
          break;
        }
      }
    }
    _drawCloakClasps(ctx, cx, y, torsoW, cape) {
      ctx.save();
      ctx.shadowColor = "rgba(15, 14, 24, 0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = cape.color;
      ctx.beginPath();
      ctx.moveTo(cx - torsoW * 0.54, y - 10);
      ctx.lineTo(cx + torsoW * 0.54, y - 10);
      ctx.lineTo(cx + torsoW * 0.62, y + 66);
      ctx.lineTo(cx - torsoW * 0.62, y + 66);
      ctx.closePath();
      ctx.fill();
      const claspX = torsoW * 0.24;
      const claspY = y + 32;
      ctx.strokeStyle = cape.claspColor || "#DCB84A";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - claspX, claspY + 4);
      ctx.quadraticCurveTo(cx, claspY + 34, cx + claspX, claspY + 4);
      ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.fillStyle = cape.claspColor || "#DCB84A";
        ctx.beginPath();
        ctx.arc(cx + side * claspX, claspY, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = darken(cape.claspColor || "#DCB84A", 0.76);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx + side * claspX, claspY, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawFurCollar(ctx, cx, y, torsoW, furColor) {
      ctx.save();
      ctx.shadowColor = "rgba(15,14,24,0.20)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = furColor;
      const w = torsoW * 1.18;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.44, y - 10);
      ctx.lineTo(cx + w * 0.44, y - 10);
      ctx.lineTo(cx + w * 0.54, y + 72);
      ctx.lineTo(cx + w * 0.28, y + 54);
      ctx.lineTo(cx + w * 0.1, y + 76);
      ctx.lineTo(cx - w * 0.08, y + 58);
      ctx.lineTo(cx - w * 0.28, y + 74);
      ctx.lineTo(cx - w * 0.54, y + 66);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = darken(furColor, 0.78);
      ctx.lineWidth = 3;
      for (const sx of [-0.32, -0.14, 0.14, 0.34]) {
        ctx.beginPath();
        ctx.moveTo(cx + w * sx, y + 24);
        ctx.lineTo(cx + w * sx + 4, y + 48);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawHead(ctx, cx, cy, headW, headH, cfg, state) {
      ctx.save();
      const skin = cfg.skinColor || "#E59D6D";
      if (cfg.hood) {
        ctx.save();
        ctx.shadowColor = "rgba(12, 16, 12, 0.28)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        const hw = headW * 1.24;
        const hh = headH * 1.24;
        ctx.fillStyle = cfg.hood.color;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.52, cy + hh * 0.48);
        ctx.quadraticCurveTo(cx - hw * 0.58, cy - hh * 0.42, cx, cy - hh * 0.52);
        ctx.quadraticCurveTo(cx + hw * 0.58, cy - hh * 0.42, cx + hw * 0.52, cy + hh * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = darken(cfg.hood.color, 0.75);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.42, cy + hh * 0.42);
        ctx.quadraticCurveTo(cx - hw * 0.44, cy - hh * 0.26, cx - hw * 0.14, cy - hh * 0.44);
        ctx.moveTo(cx + hw * 0.42, cy + hh * 0.42);
        ctx.quadraticCurveTo(cx + hw * 0.44, cy - hh * 0.26, cx + hw * 0.14, cy - hh * 0.44);
        ctx.stroke();
        ctx.fillStyle = cfg.hood.innerShadow || "#0E1C0D";
        ctx.beginPath();
        ctx.ellipse(cx, cy + hh * 0.04, headW * 0.54, headH * 0.53, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (!cfg.hood) {
        for (const side of [-1, 1]) {
          const ex = cx + side * headW * 0.49;
          const ey = cy + headH * 0.04;
          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.ellipse(ex, ey, headW * 0.075, headH * 0.09, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = darken(skin, 0.74);
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(ex - side * 4, ey, headW * 0.032, side < 0 ? 0.5 : Math.PI - 0.5, side < 0 ? Math.PI * 1.4 : Math.PI * 1.85);
          ctx.stroke();
          if (cfg.earrings) {
            ctx.fillStyle = "#E8B93A";
            ctx.beginPath();
            ctx.arc(ex, ey + headH * 0.075, 11, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (cfg.drawReveal && state.lift > 0) {
        cfg.drawReveal(ctx, cx, cy, headW, headH, state);
        ctx.restore();
        return;
      }
      if (!cfg.hasMask || state.maskAlpha < 0.99) {
        ctx.save();
        ctx.shadowColor = "rgba(18, 14, 22, 0.22)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;
        const fGrad = ctx.createRadialGradient(
          cx - headW * 0.14,
          cy - headH * 0.16,
          headW * 0.08,
          cx + headW * 0.04,
          cy + headH * 0.06,
          headW * 0.62
        );
        fGrad.addColorStop(0, skin);
        fGrad.addColorStop(0.72, skin);
        fGrad.addColorStop(1, darken(skin, 0.88));
        ctx.fillStyle = fGrad;
        if (cfg.hood) {
          roundRectPath(ctx, cx - headW * 0.47, cy - headH * 0.46, headW * 0.94, headH * 0.92, headW * 0.28);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(cx, cy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        cfg.drawComplexion?.(ctx, cx, cy, headW, headH, state);
        if (cfg.scarred) {
          if (state.scarStyle === "thin") {
            this._drawThinScar(ctx, cx, cy, headW, headH);
          } else {
            this._drawDoomScars(ctx, cx, cy, headW, headH);
          }
        }
        if (cfg.beard) {
          this._drawBeard(ctx, cx, cy, headW, headH, cfg.beard);
        }
        drawHumanEyes(ctx, {
          cx,
          cy: cy - headH * 0.04,
          headW,
          skinColor: skin,
          eyeColor: cfg.eyeColor || "#5B3522",
          browColor: cfg.browColor || (cfg.hair ? cfg.hair.color : "#2A1D19"),
          expression: state.expression,
          blinkState: state.blinkState,
          gazeX: state.gazeX,
          gazeY: state.gazeY
        });
        drawMouth(ctx, {
          cx,
          cy: cy + headH * 0.26,
          headW,
          mouth: state.mouth
        });
        if (!cfg.hood) {
          if (cfg.hair) this._drawHair(ctx, cx, cy, headW, headH, cfg.hair);
          if (cfg.headscarf) this._drawHeadscarf(ctx, cx, cy, headW, headH, cfg.headscarf);
          if (cfg.redCap) this._drawRedCap(ctx, cx, cy, headW, headH, cfg.redCap);
          if (cfg.headBandage) this._drawHeadBandage(ctx, cx, cy, headW, headH);
          if (cfg.nurseCap) this._drawNurseCap(ctx, cx, cy, headW, headH);
          if (cfg.mummyBandage) this._drawMummyBandage(ctx, cx, cy, headW, headH);
          if (cfg.helmet) this._drawGuardHelmet(ctx, cx, cy, headW, headH, cfg.helmet);
          if (cfg.magnetoHelmet) this._drawMagnetoHelmet(ctx, cx, cy, headW, headH, cfg.magnetoHelmet);
          if (cfg.lokiHorns) this._drawLokiHorns(ctx, cx, cy - headH * 0.42, headW, cfg.lokiHorns);
          if (cfg.visor) this._drawVisor(ctx, cx, cy - headH * 0.04, headW, cfg.visor);
          if (cfg.crown) this._drawCrown(ctx, cx, cy - headH * 0.44, headW * 0.68, cfg.crown);
          if (cfg.glasses) this._drawGlasses(ctx, cx, cy - headH * 0.04, headW);
        }
      }
      cfg.drawHelmet?.(ctx, cx, cy, headW, headH);
      if (cfg.ghostMask) {
        this._drawGhostMask(ctx, cx, cy, headW, headH);
      }
      if (cfg.hasMask && state.maskAlpha > 0.01) {
        drawDoomMaskFace(ctx, {
          cx,
          cy: cy + headH * 0.01,
          headW: headW * 0.96,
          headH: headH * 0.94,
          expression: state.expression,
          gazeX: state.gazeX,
          gazeY: state.gazeY,
          showEyes: true,
          maskAlpha: state.maskAlpha
        });
      }
      cfg.drawPostMask?.(ctx, cx, cy, headW, headH, state);
      if (cfg.hood && cfg.crown) {
        this._drawCrown(ctx, cx, cy - headH * 0.51, headW * 0.66, cfg.crown);
      }
      if (cfg.robotDamaged) {
        ctx.save();
        ctx.fillStyle = "rgba(28, 30, 38, 0.52)";
        ctx.beginPath();
        ctx.ellipse(cx - headW * 0.16, cy - headH * 0.18, headW * 0.12, headH * 0.08, 0.3, 0, Math.PI * 2);
        ctx.fill();
        const sPhase = state.sparkFrame || 0;
        const sx0 = cx + (sPhase % 2 === 0 ? 1 : -1) * headW * 0.34;
        const sy0 = cy - headH * 0.16;
        ctx.strokeStyle = "#7CE8FF";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(sx0 + (sPhase % 2 === 0 ? 34 : -34), sy0 - 22 - sPhase % 3 * 10);
        ctx.lineTo(sx0 + (sPhase % 2 === 0 ? 18 : -18), sy0 - 44);
        ctx.lineTo(sx0 + (sPhase % 2 === 0 ? 52 : -52), sy0 - 62);
        ctx.stroke();
        ctx.strokeStyle = "#FFE868";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    _drawDoomScars(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#AE5C5C";
      ctx.beginPath();
      ctx.ellipse(cx - headW * 0.08, cy - headH * 0.34, headW * 0.14, headH * 0.08, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - headW * 0.26, cy + headH * 0.24, headW * 0.12, headH * 0.13, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + headW * 0.08, cy + headH * 0.06);
      ctx.quadraticCurveTo(cx + headW * 0.36, cy + headH * 0.04, cx + headW * 0.38, cy + headH * 0.26);
      ctx.quadraticCurveTo(cx + headW * 0.24, cy + headH * 0.42, cx + headW * 0.08, cy + headH * 0.38);
      ctx.closePath();
      ctx.fill();
      const drawStitchedLine = (pts) => {
        ctx.strokeStyle = "#E2C5B3";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
        ctx.strokeStyle = "#623A32";
        ctx.lineWidth = 4;
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i];
          const [x1, y1] = pts[i + 1];
          const dx = x1 - x0;
          const dy = y1 - y0;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len * 12;
          const ny = dx / len * 12;
          for (const f of [0.25, 0.65]) {
            const mx = x0 + dx * f;
            const my = y0 + dy * f;
            ctx.beginPath();
            ctx.moveTo(mx - nx, my - ny);
            ctx.lineTo(mx + nx, my + ny);
            ctx.stroke();
          }
        }
      };
      drawStitchedLine([
        [cx - headW * 0.02, cy - headH * 0.42],
        [cx + headW * 0.05, cy - headH * 0.14],
        [cx + headW * 0.07, cy + headH * 0.08],
        [cx + headW * 0.14, cy + headH * 0.24]
      ]);
      drawStitchedLine([
        [cx - headW * 0.29, cy + headH * 0.05],
        [cx - headW * 0.2, cy + headH * 0.18],
        [cx - headW * 0.17, cy + headH * 0.36]
      ]);
      drawStitchedLine([
        [cx + headW * 0.06, cy + headH * 0.38],
        [cx + headW * 0.22, cy + headH * 0.42],
        [cx + headW * 0.34, cy + headH * 0.34]
      ]);
      ctx.restore();
    }
    _drawThinScar(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.strokeStyle = "#A25856";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + headW * 0.2, cy + headH * 0.04);
      ctx.quadraticCurveTo(cx + headW * 0.24, cy + headH * 0.16, cx + headW * 0.18, cy + headH * 0.26);
      ctx.stroke();
      ctx.restore();
    }
    _drawBeard(ctx, cx, cy, headW, headH, beard) {
      ctx.save();
      ctx.fillStyle = beard.color || "#6B5647";
      if (beard.style === "full") {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.47, cy + headH * 0.06);
        ctx.quadraticCurveTo(cx - headW * 0.22, cy + headH * 0.16, cx, cy + headH * 0.12);
        ctx.quadraticCurveTo(cx + headW * 0.22, cy + headH * 0.16, cx + headW * 0.47, cy + headH * 0.06);
        ctx.quadraticCurveTo(cx + headW * 0.52, cy + headH * 0.54, cx, cy + headH * 0.54);
        ctx.quadraticCurveTo(cx - headW * 0.52, cy + headH * 0.54, cx - headW * 0.47, cy + headH * 0.06);
        ctx.closePath();
        ctx.fill();
      } else if (beard.style === "goatee") {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.18, cy + headH * 0.22);
        ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.14, cx, cy + headH * 0.18);
        ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.14, cx + headW * 0.18, cy + headH * 0.22);
        ctx.quadraticCurveTo(cx, cy + headH * 0.2, cx - headW * 0.18, cy + headH * 0.22);
        ctx.closePath();
        ctx.fill();
        roundRectPath(ctx, cx - headW * 0.14, cy + headH * 0.34, headW * 0.28, headH * 0.18, headW * 0.1);
        ctx.fill();
      } else if (beard.style === "mustache") {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.2, cy + headH * 0.22);
        ctx.quadraticCurveTo(cx, cy + headH * 0.12, cx + headW * 0.2, cy + headH * 0.22);
        ctx.quadraticCurveTo(cx, cy + headH * 0.2, cx - headW * 0.2, cy + headH * 0.22);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    _drawHair(ctx, cx, cy, headW, headH, hair) {
      ctx.save();
      ctx.fillStyle = hair.color || "#221816";
      const style = hair.style || "short";
      if (style === "spiky_victor") {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.49, cy - headH * 0.06);
        ctx.lineTo(cx - headW * 0.54, cy - headH * 0.34);
        ctx.lineTo(cx - headW * 0.38, cy - headH * 0.46);
        ctx.lineTo(cx - headW * 0.32, cy - headH * 0.68);
        ctx.lineTo(cx - headW * 0.14, cy - headH * 0.56);
        ctx.lineTo(cx + headW * 0.02, cy - headH * 0.74);
        ctx.lineTo(cx + headW * 0.18, cy - headH * 0.56);
        ctx.lineTo(cx + headW * 0.34, cy - headH * 0.66);
        ctx.lineTo(cx + headW * 0.44, cy - headH * 0.48);
        ctx.lineTo(cx + headW * 0.56, cy - headH * 0.44);
        ctx.lineTo(cx + headW * 0.5, cy - headH * 0.02);
        ctx.lineTo(cx + headW * 0.44, cy - headH * 0.28);
        ctx.quadraticCurveTo(cx, cy - headH * 0.42, cx - headW * 0.42, cy - headH * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#3E322D";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.2, cy - headH * 0.46);
        ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.58, cx + headW * 0.06, cy - headH * 0.44);
        ctx.moveTo(cx + headW * 0.14, cy - headH * 0.45);
        ctx.quadraticCurveTo(cx + headW * 0.26, cy - headH * 0.56, cx + headW * 0.34, cy - headH * 0.4);
        ctx.stroke();
      } else if (style === "bald_sides") {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + side * headW * 0.46, cy - headH * 0.08, headW * 0.07, headH * 0.18, side * -0.15, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style === "long_parted") {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.5, cy + headH * 0.04);
        ctx.quadraticCurveTo(cx - headW * 0.52, cy - headH * 0.56, cx, cy - headH * 0.54);
        ctx.quadraticCurveTo(cx + headW * 0.52, cy - headH * 0.56, cx + headW * 0.5, cy + headH * 0.04);
        ctx.lineTo(cx + headW * 0.42, cy - headH * 0.28);
        ctx.quadraticCurveTo(cx + headW * 0.14, cy - headH * 0.34, cx, cy - headH * 0.42);
        ctx.quadraticCurveTo(cx - headW * 0.14, cy - headH * 0.34, cx - headW * 0.42, cy - headH * 0.28);
        ctx.closePath();
        ctx.fill();
      } else if (style === "curly") {
        for (const [ox, oy, r] of [
          [-0.42, -0.26, 0.14],
          [-0.28, -0.44, 0.16],
          [-0.08, -0.5, 0.17],
          [0.12, -0.5, 0.17],
          [0.3, -0.42, 0.16],
          [0.42, -0.24, 0.14]
        ]) {
          ctx.beginPath();
          ctx.arc(cx + headW * ox, cy + headH * oy, headW * r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style === "ponytail") {
        ctx.beginPath();
        ctx.ellipse(cx + headW * 0.48, cy - headH * 0.08, headW * 0.13, headH * 0.22, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy - headH * 0.16, headW * 0.48, Math.PI * 1.05, Math.PI * 1.95);
        ctx.quadraticCurveTo(cx, cy - headH * 0.34, cx - headW * 0.46, cy - headH * 0.22);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.48, cy - headH * 0.12);
        ctx.quadraticCurveTo(cx - headW * 0.52, cy - headH * 0.56, cx, cy - headH * 0.54);
        ctx.quadraticCurveTo(cx + headW * 0.52, cy - headH * 0.56, cx + headW * 0.48, cy - headH * 0.12);
        ctx.lineTo(cx + headW * 0.42, cy - headH * 0.26);
        ctx.quadraticCurveTo(cx, cy - headH * 0.36, cx - headW * 0.42, cy - headH * 0.26);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    _drawHeadscarf(ctx, cx, cy, headW, headH, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.54, cy - headH * 0.14);
      ctx.quadraticCurveTo(cx - headW * 0.56, cy - headH * 0.62, cx, cy - headH * 0.6);
      ctx.quadraticCurveTo(cx + headW * 0.58, cy - headH * 0.6, cx + headW * 0.54, cy - headH * 0.14);
      ctx.quadraticCurveTo(cx, cy - headH * 0.38, cx - headW * 0.54, cy - headH * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.48, cy - headH * 0.24);
      ctx.quadraticCurveTo(cx - headW * 0.68, cy - headH * 0.08, cx - headW * 0.58, cy + headH * 0.12);
      ctx.quadraticCurveTo(cx - headW * 0.44, cy - headH * 0.02, cx - headW * 0.44, cy - headH * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = darken(color, 0.8);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.36, cy - headH * 0.36);
      ctx.quadraticCurveTo(cx, cy - headH * 0.48, cx + headW * 0.38, cy - headH * 0.34);
      ctx.stroke();
      ctx.restore();
    }
    _drawGuardHelmet(ctx, cx, cy, headW, headH, color) {
      ctx.save();
      ctx.fillStyle = color || "#9BA1AB";
      ctx.beginPath();
      ctx.arc(cx, cy - headH * 0.16, headW * 0.54, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + headW * 0.54, cy + headH * 0.02);
      ctx.lineTo(cx + headW * 0.44, cy - headH * 0.16);
      ctx.lineTo(cx - headW * 0.44, cy - headH * 0.16);
      ctx.lineTo(cx - headW * 0.54, cy + headH * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - headH * 0.66);
      ctx.lineTo(cx, cy - headH * 0.78);
      ctx.lineTo(cx + 18, cy - headH * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    _drawMagnetoHelmet(ctx, cx, cy, headW, headH, color) {
      ctx.save();
      ctx.shadowColor = "rgba(20, 8, 14, 0.28)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      const domeCol = color || "#9E1B2B";
      ctx.fillStyle = domeCol;
      ctx.beginPath();
      ctx.arc(cx, cy - headH * 0.12, headW * 0.56, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineTo(cx + headW * 0.56, cy + headH * 0.28);
      ctx.lineTo(cx + headW * 0.36, cy + headH * 0.36);
      ctx.lineTo(cx + headW * 0.34, cy - headH * 0.12);
      ctx.lineTo(cx + headW * 0.14, cy - headH * 0.18);
      ctx.lineTo(cx, cy - headH * 0.02);
      ctx.lineTo(cx - headW * 0.14, cy - headH * 0.18);
      ctx.lineTo(cx - headW * 0.34, cy - headH * 0.12);
      ctx.lineTo(cx - headW * 0.36, cy + headH * 0.36);
      ctx.lineTo(cx - headW * 0.56, cy + headH * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#5A1934";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.09, cy - headH * 0.66);
      ctx.lineTo(cx + headW * 0.09, cy - headH * 0.66);
      ctx.lineTo(cx + headW * 0.06, cy - headH * 0.04);
      ctx.lineTo(cx, cy + headH * 0.02);
      ctx.lineTo(cx - headW * 0.06, cy - headH * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    _drawLokiHorns(ctx, cx, baseY, headW, color) {
      ctx.save();
      ctx.shadowColor = "rgba(25, 20, 8, 0.26)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      const gold = color || "#DFB842";
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.roundRect(cx - headW * 0.44, baseY + 12, headW * 0.88, 28, 10);
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.24, baseY + 18);
        ctx.quadraticCurveTo(cx + s * headW * 0.62, baseY - 40, cx + s * headW * 0.48, baseY - 128);
        ctx.quadraticCurveTo(cx + s * headW * 0.34, baseY - 62, cx + s * headW * 0.1, baseY + 16);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    _drawVisor(ctx, cx, cy, headW, visor) {
      ctx.save();
      const w = headW * 0.88;
      const h = 64;
      ctx.fillStyle = visor.frame || "#C8A038";
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, 16);
      ctx.fill();
      ctx.fillStyle = visor.glow || "#FF2838";
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.44, cy - h * 0.28, w * 0.88, h * 0.56, 8);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 220, 220, 0.72)";
      ctx.fillRect(cx - w * 0.38, cy - h * 0.14, w * 0.76, 8);
      ctx.restore();
    }
    _drawGhostMask(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#2A2E38";
      ctx.beginPath();
      ctx.ellipse(cx, cy + headH * 0.02, headW * 0.44, headH * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [ox, oy, r] of [[-0.18, -0.04, 28], [0.18, -0.04, 28], [-0.28, -0.18, 14], [0.28, -0.18, 14]]) {
        const lx = cx + headW * ox;
        const ly = cy + headH * oy;
        ctx.fillStyle = "#52141C";
        ctx.beginPath();
        ctx.arc(lx, ly, r + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FF3844";
        ctx.beginPath();
        ctx.arc(lx, ly, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFC4C8";
        ctx.beginPath();
        ctx.arc(lx - r * 0.28, ly - r * 0.28, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    _drawCrown(ctx, cx, baseY, w, color) {
      ctx.save();
      ctx.shadowColor = "rgba(25,20,10,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = color || "#E5B93A";
      const h = w * 0.46;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.48, baseY + 12);
      ctx.lineTo(cx - w * 0.54, baseY - h * 0.85);
      ctx.lineTo(cx - w * 0.24, baseY - h * 0.35);
      ctx.lineTo(cx, baseY - h);
      ctx.lineTo(cx + w * 0.24, baseY - h * 0.35);
      ctx.lineTo(cx + w * 0.54, baseY - h * 0.85);
      ctx.lineTo(cx + w * 0.48, baseY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = darken(color || "#E5B93A", 0.84);
      ctx.fillRect(cx - w * 0.48, baseY - 2, w * 0.96, 14);
      ctx.restore();
    }
    _drawBabyVictor(ctx, cx, y, torsoW) {
      ctx.save();
      ctx.translate(cx - 10, y + 18);
      ctx.rotate(-0.18);
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#F4F0E8";
      ctx.beginPath();
      ctx.ellipse(0, 12, torsoW * 0.64, torsoW * 0.34, 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#DED8CC";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.36, -12);
      ctx.quadraticCurveTo(0, 42, torsoW * 0.48, 22);
      ctx.stroke();
      const bx = -torsoW * 0.3;
      const by = -18;
      ctx.fillStyle = "#E9AB82";
      ctx.beginPath();
      ctx.arc(bx, by, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#221816";
      ctx.beginPath();
      ctx.ellipse(bx + 4, by - 54, 24, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3A221E";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const dx of [-22, 22]) {
        ctx.beginPath();
        ctx.arc(bx + dx, by - 4, 12, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(225, 118, 122, 0.55)";
      ctx.beginPath();
      ctx.ellipse(bx - 30, by + 16, 11, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(bx + 30, by + 16, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by + 22, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    _drawEmptyBowl(ctx, cx, y, w) {
      ctx.save();
      ctx.fillStyle = "#7C5234";
      ctx.beginPath();
      ctx.arc(cx, y, w * 0.56, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5B3B24";
      ctx.beginPath();
      ctx.ellipse(cx, y, w * 0.56, w * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    _drawWalkingStick(ctx, x, yTop, footY) {
      ctx.save();
      ctx.strokeStyle = "#5E432C";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x - 16, footY);
      ctx.stroke();
      ctx.restore();
    }
    _drawShawl(ctx, cx, shoulderY, torsoW, torsoH, color) {
      ctx.save();
      ctx.shadowColor = "rgba(18,12,18,0.20)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx - torsoW * 0.54, shoulderY + 12);
      ctx.quadraticCurveTo(cx, shoulderY - 10, cx + torsoW * 0.54, shoulderY + 12);
      ctx.lineTo(cx + torsoW * 0.62, shoulderY + torsoH * 0.56);
      ctx.lineTo(cx, shoulderY + torsoH * 0.72);
      ctx.lineTo(cx - torsoW * 0.62, shoulderY + torsoH * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = darken(color, 0.76);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - torsoW * 0.28, shoulderY + 16);
      ctx.lineTo(cx - torsoW * 0.08, shoulderY + torsoH * 0.58);
      ctx.moveTo(cx + torsoW * 0.28, shoulderY + 16);
      ctx.lineTo(cx + torsoW * 0.08, shoulderY + torsoH * 0.58);
      ctx.stroke();
      ctx.restore();
    }
    _drawCloakWrap(ctx, cx, shoulderY, footY, torsoW, color) {
      ctx.save();
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      const topW = torsoW * 1.12;
      const botW = torsoW * 1.56;
      const botY = footY - 48;
      const grad = ctx.createLinearGradient(cx - topW * 0.5, shoulderY, cx + botW * 0.5, botY);
      grad.addColorStop(0, color);
      grad.addColorStop(0.75, color);
      grad.addColorStop(1, darken(color, 0.8));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.5, shoulderY + 4);
      ctx.quadraticCurveTo(cx, shoulderY - 14, cx + topW * 0.5, shoulderY + 4);
      ctx.lineTo(cx + botW * 0.5, botY);
      ctx.quadraticCurveTo(cx, botY + 24, cx - botW * 0.5, botY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = darken(color, 0.84);
      roundRectPath(ctx, cx - topW * 0.44, shoulderY - 6, topW * 0.88, 52, 22);
      ctx.fill();
      ctx.strokeStyle = darken(color, 0.72);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, shoulderY + 44);
      ctx.lineTo(cx, botY + 8);
      ctx.stroke();
      ctx.restore();
    }
    _drawGlasses(ctx, cx, cy, headW) {
      ctx.save();
      const rx = headW * 0.215;
      const spacing = headW * 0.195 * 1.84;
      ctx.strokeStyle = "#1E1E22";
      ctx.lineWidth = 14;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + side * spacing * 0.5, cy, rx, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 4);
      ctx.lineTo(cx + 12, cy - 4);
      ctx.stroke();
      ctx.restore();
    }
    _drawHeadBandage(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#EAE4D8";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.5, cy - headH * 0.14);
      ctx.quadraticCurveTo(cx - headW * 0.52, cy - headH * 0.58, cx, cy - headH * 0.56);
      ctx.quadraticCurveTo(cx + headW * 0.52, cy - headH * 0.58, cx + headW * 0.5, cy - headH * 0.14);
      ctx.quadraticCurveTo(cx, cy - headH * 0.26, cx - headW * 0.5, cy - headH * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#C9C0B0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.42, cy - headH * 0.34);
      ctx.quadraticCurveTo(cx, cy - headH * 0.42, cx + headW * 0.42, cy - headH * 0.26);
      ctx.stroke();
      ctx.restore();
    }
    _drawMummyBandage(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#EAE3D2";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.51, cy - headH * 0.19);
      ctx.quadraticCurveTo(cx - headW * 0.54, cy - headH * 0.57, cx, cy - headH * 0.56);
      ctx.quadraticCurveTo(cx + headW * 0.54, cy - headH * 0.57, cx + headW * 0.51, cy - headH * 0.19);
      ctx.quadraticCurveTo(cx, cy - headH * 0.25, cx - headW * 0.51, cy - headH * 0.19);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.5, cy + headH * 0.08);
      ctx.quadraticCurveTo(cx, cy + headH * 0.14, cx + headW * 0.5, cy + headH * 0.08);
      ctx.quadraticCurveTo(cx + headW * 0.52, cy + headH * 0.54, cx, cy + headH * 0.55);
      ctx.quadraticCurveTo(cx - headW * 0.52, cy + headH * 0.54, cx - headW * 0.5, cy + headH * 0.08);
      ctx.closePath();
      ctx.fill();
      for (const side of [-1, 1]) {
        roundRectPath(ctx, cx + side * headW * 0.38 - 22, cy - headH * 0.22, 44, headH * 0.34, 14);
        ctx.fill();
      }
      ctx.strokeStyle = "#C6BCAE";
      ctx.lineWidth = 4;
      for (const [x0, y0, cx0, cy0, x1, y1] of [
        [-0.46, -0.38, 0, -0.44, 0.46, -0.3],
        [-0.44, -0.26, 0, -0.2, 0.44, -0.28],
        [-0.46, 0.2, 0, 0.32, 0.46, 0.22],
        [-0.4, 0.38, 0, 0.28, 0.4, 0.42]
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx + headW * x0, cy + headH * y0);
        ctx.quadraticCurveTo(cx + headW * cx0, cy + headH * cy0, cx + headW * x1, cy + headH * y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawNurseCap(ctx, cx, cy, headW, headH) {
      ctx.save();
      ctx.fillStyle = "#F4F6F8";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.28, cy - headH * 0.46);
      ctx.lineTo(cx - headW * 0.22, cy - headH * 0.66);
      ctx.lineTo(cx + headW * 0.22, cy - headH * 0.66);
      ctx.lineTo(cx + headW * 0.28, cy - headH * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#C9323A";
      ctx.fillRect(cx - 6, cy - headH * 0.62, 12, 34);
      ctx.fillRect(cx - 17, cy - headH * 0.58, 34, 12);
      ctx.restore();
    }
    _drawRedCap(ctx, cx, cy, headW, headH, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy - headH * 0.14, headW * 0.52, Math.PI * 1.02, Math.PI * 1.98);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = darken(color, 0.78);
      roundRectPath(ctx, cx - headW * 0.54, cy - headH * 0.24, headW * 1.08, 36, 16);
      ctx.fill();
      ctx.restore();
    }
    _drawSword(ctx, x, y, wristAngle = 0, side = -1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(wristAngle + (side < 0 ? 1.05 : -1.05));
      ctx.fillStyle = "#D4DCE4";
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.lineTo(12, -22);
      ctx.lineTo(8, -230);
      ctx.lineTo(0, -268);
      ctx.lineTo(-8, -230);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#F4F8FC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, -225);
      ctx.stroke();
      ctx.fillStyle = "#E0B844";
      roundRectPath(ctx, -38, -28, 76, 18, 6);
      ctx.fill();
      ctx.fillStyle = "#4F3624";
      roundRectPath(ctx, -10, -10, 20, 46, 6);
      ctx.fill();
      ctx.fillStyle = "#E0B844";
      ctx.beginPath();
      ctx.arc(0, 40, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    _drawOpenBook(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.12);
      ctx.shadowColor = "rgba(18,14,22,0.24)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = "#8C2228";
      roundRectPath(ctx, -118, -74, 236, 148, 10);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#F5EFE0";
      ctx.beginPath();
      ctx.moveTo(-104, -62);
      ctx.quadraticCurveTo(-50, -76, 0, -56);
      ctx.quadraticCurveTo(50, -76, 104, -62);
      ctx.lineTo(104, 62);
      ctx.quadraticCurveTo(50, 48, 0, 64);
      ctx.quadraticCurveTo(-50, 48, -104, 62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#BDB29E";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, 64);
      for (const row of [-32, -10, 12, 34]) {
        ctx.moveTo(-84, row);
        ctx.lineTo(-18, row);
        ctx.moveTo(18, row);
        ctx.lineTo(84, row);
      }
      ctx.stroke();
      ctx.restore();
    }
    _drawStackBooks(ctx, cx, y, torsoW) {
      ctx.save();
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.save();
      ctx.translate(cx - torsoW * 0.42, y + 10);
      ctx.rotate(-0.18);
      ctx.fillStyle = "#2E6F4E";
      roundRectPath(ctx, -56, -72, 112, 144, 8);
      ctx.fill();
      ctx.fillStyle = "#F2EAD4";
      ctx.fillRect(42, -62, 12, 124);
      ctx.fillStyle = "#E4BC48";
      ctx.fillRect(-38, -12, 62, 14);
      ctx.restore();
      ctx.save();
      ctx.translate(cx + torsoW * 0.56, y - 48);
      ctx.rotate(0.22);
      ctx.fillStyle = "#94242E";
      roundRectPath(ctx, -54, -70, 108, 140, 8);
      ctx.fill();
      ctx.fillStyle = "#F2EAD4";
      ctx.fillRect(-52, -60, 12, 120);
      ctx.fillStyle = "#E4BC48";
      ctx.fillRect(-24, -14, 58, 14);
      ctx.restore();
      ctx.restore();
    }
    _drawWrench(ctx, x, y, wristAngle = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(wristAngle + Math.PI);
      ctx.fillStyle = "#AEB7C2";
      roundRectPath(ctx, -11, -102, 22, 122, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -110, 30, 0.35 * Math.PI, 2.15 * Math.PI);
      ctx.lineTo(0, -102);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    _drawPhoneAndLetter(ctx, leftHand, rightHand, headCy, headW) {
      ctx.save();
      const px = leftHand.handX;
      const py = leftHand.handY;
      ctx.fillStyle = "#202226";
      ctx.strokeStyle = "#202226";
      ctx.lineWidth = 32;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px - 10, py - 92);
      ctx.quadraticCurveTo(px - 28, py, px + 8, py + 76);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px - 10, py - 92, 28, 0, Math.PI * 2);
      ctx.arc(px + 8, py + 76, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(rightHand.handX, rightHand.handY);
      ctx.rotate(0.28);
      ctx.fillStyle = "#F5F2EA";
      ctx.beginPath();
      ctx.ellipse(0, -58, 22, 68, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#B8AE9A";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(8, -120);
      ctx.stroke();
      ctx.restore();
    }
    _drawCloakBundle(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowColor = "rgba(18,14,22,0.24)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.strokeStyle = "#4A311E";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 18, 24, Math.PI, Math.PI * 2);
      ctx.stroke();
      const grad = ctx.createLinearGradient(-64, 24, 64, 134);
      grad.addColorStop(0, "#8B6849");
      grad.addColorStop(1, "#62462E");
      ctx.fillStyle = grad;
      roundRectPath(ctx, -64, 26, 128, 102, 24);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#4A311E";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-58, 56);
      ctx.quadraticCurveTo(0, 82, 58, 56);
      ctx.stroke();
      ctx.fillStyle = "#4A311E";
      ctx.fillRect(-34, 26, 12, 98);
      ctx.fillRect(22, 26, 12, 98);
      ctx.fillStyle = "#DDB648";
      ctx.fillRect(-36, 62, 16, 14);
      ctx.fillRect(20, 62, 16, 14);
      ctx.restore();
    }
    _drawHandSpark(ctx, x, y, color, intensity = 1) {
      ctx.save();
      const r = 84 * intensity;
      const outer = ctx.createRadialGradient(x, y, 4, x, y, r);
      outer.addColorStop(0, "#FFFFFF");
      outer.addColorStop(0.24, "#FFFFFF");
      outer.addColorStop(0.48, color);
      outer.addColorStop(0.78, color + "55");
      outer.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.42, r * 0.2, 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.4, r * 0.18, -0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    _drawMug(ctx, x, y, side = 1) {
      ctx.save();
      ctx.translate(x, y);
      const dir = side > 0 ? 1 : -1;
      ctx.shadowColor = "rgba(18,14,22,0.20)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.strokeStyle = "#D4CCB8";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#F3EFE6";
      roundRectPath(ctx, dir > 0 ? 8 : -64, -34, 56, 68, 9);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#4A2E1B";
      ctx.beginPath();
      ctx.ellipse(dir > 0 ? 36 : -36, -28, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const sx of [-8, 8]) {
        ctx.beginPath();
        ctx.moveTo((dir > 0 ? 36 : -36) + sx, -42);
        ctx.quadraticCurveTo((dir > 0 ? 36 : -36) + sx - 8, -56, (dir > 0 ? 36 : -36) + sx + 4, -70);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawExpulsionPaper(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.14);
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#F6F2E8";
      roundRectPath(ctx, -44, -98, 88, 114, 6);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#B83232";
      ctx.fillRect(-30, -82, 60, 16);
      ctx.fillStyle = "#7D7870";
      for (const ry of [-52, -34, -16]) ctx.fillRect(-30, ry, 58, 6);
      ctx.restore();
    }
    _drawClipboard(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.1);
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#6E4A2E";
      roundRectPath(ctx, -44, -84, 88, 116, 8);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#F7F4EC";
      ctx.fillRect(-35, -70, 70, 92);
      ctx.fillStyle = "#9BA2AC";
      ctx.fillRect(-16, -82, 32, 13);
      ctx.fillStyle = "#7C8694";
      for (const ry of [-48, -32, -16, 0]) ctx.fillRect(-26, ry, 52, 5);
      ctx.restore();
    }
    _drawIronMaskHot(ctx, x, y) {
      ctx.save();
      ctx.translate(x - 42, y - 54);
      ctx.rotate(-0.14);
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
      aura.addColorStop(0, "rgba(255, 220, 110, 0.85)");
      aura.addColorStop(0.55, "rgba(255, 92, 24, 0.45)");
      aura.addColorStop(1, "rgba(255, 60, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.fill();
      const mGrad = ctx.createLinearGradient(0, -68, 0, 68);
      mGrad.addColorStop(0, "#E07232");
      mGrad.addColorStop(0.55, "#B63D1E");
      mGrad.addColorStop(1, "#FF9A44");
      ctx.fillStyle = mGrad;
      roundRectPath(ctx, -50, -66, 100, 132, 28);
      ctx.fill();
      ctx.fillStyle = "#FFF4B0";
      ctx.fillRect(-34, -22, 26, 12);
      ctx.fillRect(8, -22, 26, 12);
      for (const gx of [-22, -11, 0, 11, 22]) {
        ctx.fillRect(gx - 3, 24, 6, 22);
      }
      ctx.restore();
    }
    _drawCrownProp(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y - 22);
      ctx.rotate(-0.12);
      this._drawCrown(ctx, 0, 18, 126, "#EAC03C");
      for (const [gx, col] of [[-32, "#32A852"], [0, "#D4323C"], [32, "#32A852"]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(gx, 22, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    _drawBroom(ctx, x, y, wristAngle = 0, footY = 1114) {
      ctx.save();
      ctx.translate(x, y);
      const sweepLen = Math.max(220, Math.min(420, footY - y + 20));
      ctx.rotate(-0.28 + wristAngle * 0.25);
      ctx.strokeStyle = "#6B4A2E";
      ctx.lineWidth = 15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -86);
      ctx.lineTo(0, sweepLen - 45);
      ctx.stroke();
      ctx.fillStyle = "#D4AF5A";
      ctx.beginPath();
      ctx.moveTo(-16, sweepLen - 68);
      ctx.lineTo(16, sweepLen - 68);
      ctx.lineTo(48, sweepLen + 12);
      ctx.lineTo(-48, sweepLen + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8C2C26";
      ctx.fillRect(-18, sweepLen - 72, 36, 12);
      ctx.restore();
    }
    _drawForgeHammer(ctx, x, y, wristAngle = 0, side = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(wristAngle + (side < 0 ? 0.85 : -0.85));
      ctx.fillStyle = "#6B4528";
      roundRectPath(ctx, -9, -116, 18, 138, 7);
      ctx.fill();
      ctx.fillStyle = "#525864";
      roundRectPath(ctx, -46, -150, 92, 44, 8);
      ctx.fill();
      ctx.fillStyle = "#8B93A0";
      ctx.fillRect(-46, -148, 14, 40);
      ctx.fillRect(32, -148, 14, 40);
      ctx.restore();
    }
    _drawAncientScroll(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y - 42);
      ctx.rotate(-0.18);
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#F3E6C8";
      roundRectPath(ctx, -56, -54, 112, 108, 8);
      ctx.fill();
      ctx.shadowColor = "transparent";
      for (const ry of [-60, 48]) {
        ctx.fillStyle = "#8E2228";
        roundRectPath(ctx, -64, ry, 128, 18, 6);
        ctx.fill();
        ctx.fillStyle = "#E0B844";
        ctx.fillRect(-74, ry + 3, 12, 12);
        ctx.fillRect(62, ry + 3, 12, 12);
      }
      ctx.strokeStyle = "#2E7A48";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -4, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#8A5E36";
      ctx.lineWidth = 3;
      for (const yOff of [-32, 26, 36]) {
        ctx.beginPath();
        ctx.moveTo(-36, yOff);
        ctx.lineTo(36, yOff);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawBreadLoaf(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y - 14);
      ctx.rotate(-0.15);
      ctx.shadowColor = "rgba(18,14,22,0.22)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      const bGrad = ctx.createLinearGradient(-58, -32, 58, 32);
      bGrad.addColorStop(0, "#E8B058");
      bGrad.addColorStop(0.6, "#D6933E");
      bGrad.addColorStop(1, "#A86A22");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#F5D28C";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (const sx of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.moveTo(sx - 10, -14);
        ctx.lineTo(sx + 8, 12);
        ctx.stroke();
      }
      ctx.restore();
    }
    _drawNewspaper(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y - 62);
      ctx.rotate(0.08);
      ctx.shadowColor = "rgba(18,14,22,0.24)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#EAE5D8";
      roundRectPath(ctx, -68, -76, 136, 152, 6);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#222630";
      ctx.fillRect(-56, -64, 112, 20);
      ctx.fillStyle = "#F7F4EC";
      ctx.font = '700 13px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("USA NEWS", 0, -49);
      ctx.fillStyle = "#2E6FB8";
      roundRectPath(ctx, -54, -36, 56, 56, 6);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '900 38px "Poppins", sans-serif';
      ctx.fillText("4", -26, 4);
      ctx.fillStyle = "#4A4E58";
      for (const ry of [-32, -16, 0, 16, 36, 52]) {
        const rx = ry < 24 ? 10 : -54;
        const rw = ry < 24 ? 46 : 110;
        ctx.fillRect(rx, ry, rw, 7);
      }
      ctx.restore();
    }
    _drawBackView(ctx, { cx, footY, hipY, shoulderY, headCy, headW, headH, torsoW, torsoH, state }) {
      const cfg = this.config;
      this._drawLegs(ctx, cx, hipY, footY, torsoW, cfg, false);
      if (cfg.cape) {
        if (state.leftArm) {
          this._drawArm(ctx, -1, cx - torsoW * 0.44, shoulderY + 42, torsoH, state.leftArm, cfg);
        }
        if (state.rightArm) {
          this._drawArm(ctx, 1, cx + torsoW * 0.44, shoulderY + 42, torsoH, state.rightArm, cfg);
        }
      }
      if (cfg.cape) {
        ctx.save();
        ctx.fillStyle = cfg.cape.color;
        const topW = torsoW * 1.1;
        const botW = torsoW * 1.92;
        const botY = footY - 26;
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.5, shoulderY + 6);
        ctx.lineTo(cx + topW * 0.5, shoulderY + 6);
        ctx.quadraticCurveTo(cx + botW * 0.56, (shoulderY + botY) * 0.55, cx + botW * 0.48, botY);
        ctx.quadraticCurveTo(cx, botY + 34, cx - botW * 0.48, botY);
        ctx.quadraticCurveTo(cx - botW * 0.56, (shoulderY + botY) * 0.55, cx - topW * 0.5, shoulderY + 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = darken(cfg.cape.color, 0.78);
        ctx.lineWidth = 5;
        for (const f of [-0.28, -0.1, 0.1, 0.28]) {
          ctx.beginPath();
          ctx.moveTo(cx + topW * f * 0.7, shoulderY + 46);
          ctx.quadraticCurveTo(cx + botW * f * 0.9, (shoulderY + botY) * 0.6, cx + botW * f, botY - 12);
          ctx.stroke();
        }
        if (cfg.backHorns) {
          ctx.fillStyle = cfg.hair.color;
          ctx.beginPath();
          ctx.roundRect(cx - headW * 0.5, headCy - headH * 0.49, headW, headH * 1.1, headW * 0.42);
          ctx.fill();
          this._drawLokiHorns(ctx, cx, headCy - headH * 0.42, headW, cfg.backHorns);
          ctx.restore();
          return;
        }
        if (!cfg.hood) {
          const bSkin = cfg.skinColor || "#E59D6D";
          for (const side of [-1, 1]) {
            ctx.fillStyle = bSkin;
            ctx.beginPath();
            ctx.ellipse(cx + side * headW * 0.49, headCy + headH * 0.04, headW * 0.075, headH * 0.09, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          if (cfg.hair && cfg.hair.style === "long_parted") {
            ctx.fillStyle = cfg.hair.color;
            ctx.beginPath();
            ctx.ellipse(cx, headCy - headH * 0.04, headW * 0.52, headH * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(cx - headW * 0.48, headCy - headH * 0.04, headW * 0.96, headH * (cfg.hair.backLength || 0.95) * 0.85, headW * 0.28);
            ctx.fill();
            ctx.strokeStyle = darken(cfg.hair.color, 0.78);
            ctx.lineWidth = 4;
            for (const fx of [-0.2, 0, 0.2]) {
              ctx.beginPath();
              ctx.moveTo(cx + headW * fx, headCy - headH * 0.25);
              ctx.lineTo(cx + headW * fx * 1.15, headCy + headH * 0.62);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = cfg.hair ? cfg.hair.color : bSkin;
            ctx.beginPath();
            ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          cfg.drawBackHelmet?.(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state);
          ctx.restore();
          return;
        }
        const hw = headW * 1.24;
        const hh = headH * 1.24;
        ctx.fillStyle = cfg.hood.color;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.52, shoulderY + 58);
        ctx.quadraticCurveTo(cx - hw * 0.55, headCy - hh * 0.44, cx, headCy - hh * 0.52);
        ctx.quadraticCurveTo(cx + hw * 0.55, headCy - hh * 0.44, cx + hw * 0.52, shoulderY + 58);
        ctx.quadraticCurveTo(cx, shoulderY + 86, cx - hw * 0.52, shoulderY + 58);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = darken(cfg.cape.color, 0.76);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.16, headCy - hh * 0.46);
        ctx.quadraticCurveTo(cx - hw * 0.24, headCy, cx - hw * 0.28, shoulderY + 42);
        ctx.moveTo(cx + hw * 0.16, headCy - hh * 0.46);
        ctx.quadraticCurveTo(cx + hw * 0.24, headCy, cx + hw * 0.28, shoulderY + 42);
        ctx.stroke();
        if (cfg.hood && cfg.crown) {
          this._drawCrown(ctx, cx, headCy - headH * 0.51, headW * 0.66, cfg.crown);
        }
        cfg.drawBackHelmet?.(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state);
        ctx.restore();
        return;
      }
      if (cfg.cloakWrap) {
        this._drawCloakWrap(ctx, cx, shoulderY, footY, torsoW, cfg.cloakWrap);
      } else {
        this._drawTorso(ctx, cx, shoulderY, hipY, torsoW, torsoH, cfg);
      }
      const backLeftHand = state.leftArm ? this._drawArm(ctx, -1, cx - torsoW * 0.44, shoulderY + 42, torsoH, state.leftArm, cfg) : null;
      const backRightHand = state.rightArm ? this._drawArm(ctx, 1, cx + torsoW * 0.44, shoulderY + 42, torsoH, state.rightArm, cfg) : null;
      if (state.prop && backLeftHand && backRightHand) {
        this._drawAttachedProp(ctx, state, backLeftHand, backRightHand, { cx, shoulderY, hipY, footY, headCy, headW, torsoW });
      }
      const skin = cfg.skinColor || "#E59D6D";
      if (cfg.mummyBandage || cfg.bandaged) {
        if (state.prop === "iron_mask_hot") {
          ctx.save();
          const halo = ctx.createRadialGradient(cx, headCy, headW * 0.25, cx, headCy, headW * 0.92);
          halo.addColorStop(0, "rgba(255, 210, 90, 0.92)");
          halo.addColorStop(0.55, "rgba(255, 108, 22, 0.68)");
          halo.addColorStop(1, "rgba(255, 60, 0, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, headCy, headW * 0.92, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = "#F0EDE2";
        ctx.beginPath();
        ctx.ellipse(cx, headCy, headW * 0.5, headH * 0.51, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.clip();
        ctx.strokeStyle = "#CFCAC0";
        ctx.lineWidth = 8;
        for (const [yOff, tilt] of [[-0.3, -0.1], [-0.12, 0.08], [0.06, -0.07], [0.24, 0.09], [0.4, -0.06]]) {
          ctx.beginPath();
          ctx.moveTo(cx - headW * 0.58, headCy + headH * yOff - headW * tilt);
          ctx.lineTo(cx + headW * 0.58, headCy + headH * yOff + headW * tilt);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(210,204,190,0.45)";
        ctx.fillRect(cx - headW * 0.55, headCy + headH * 0.08, headW * 1.1, headH * 0.14);
        ctx.restore();
        return;
      }
      for (const side of [-1, 1]) {
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(cx + side * headW * 0.49, headCy + headH * 0.04, headW * 0.075, headH * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = cfg.hair && cfg.hair.style !== "bald_sides" ? cfg.hair.color : skin;
      ctx.beginPath();
      ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (cfg.hair && cfg.hair.style === "bald_sides") {
        ctx.fillStyle = cfg.hair.color;
        ctx.beginPath();
        ctx.arc(cx, headCy + headH * 0.04, headW * 0.49, 0.05 * Math.PI, 0.95 * Math.PI);
        ctx.fill();
      } else if (cfg.hair && cfg.hair.style === "spiky_victor") {
        this._drawHair(ctx, cx, headCy, headW, headH, cfg.hair);
      }
      cfg.drawBackHelmet?.(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state);
    }
    _drawStandaloneVitrineMask(ctx) {
      drawDoomMaskFace(ctx, {
        cx: TEX_W * 0.5,
        cy: TEX_H * 0.52,
        headW: 780,
        headH: 920,
        expression: "vitrine",
        showEyes: false,
        maskAlpha: 1
      });
    }
    _drawCloakOnStand(ctx) {
      const cx = TEX_W * 0.5;
      const footY = TEX_H - 28;
      const shoulderY = 430;
      const headCy = 260;
      const headW = 365;
      const headH = 385;
      ctx.fillStyle = "#101E11";
      ctx.beginPath();
      ctx.moveTo(cx - 210, shoulderY);
      ctx.lineTo(cx + 210, shoulderY);
      ctx.lineTo(cx + 310, footY - 24);
      ctx.lineTo(cx - 310, footY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#B89A38";
      ctx.fillRect(cx - 14, shoulderY + 10, 28, footY - shoulderY - 30);
      ctx.fillStyle = "#C9A83F";
      roundRectPath(ctx, cx - 180, footY - 42, 360, 40, 8);
      ctx.fill();
      ctx.fillStyle = "#B09032";
      roundRectPath(ctx, cx - 125, footY - 68, 250, 30, 6);
      ctx.fill();
      ctx.fillStyle = "#2E7B3B";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 65, shoulderY - 12);
        ctx.lineTo(cx + side * 215, shoulderY - 8);
        ctx.lineTo(cx + side * 345, footY - 85);
        ctx.lineTo(cx + side * 285, footY - 18);
        ctx.lineTo(cx + side * 225, footY - 45);
        ctx.lineTo(cx + side * 155, footY - 22);
        ctx.lineTo(cx + side * 95, shoulderY + 25);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#23622E";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx + side * 140, shoulderY + 10);
        ctx.lineTo(cx + side * 255, footY - 60);
        ctx.stroke();
      }
      ctx.fillStyle = "#2F803D";
      ctx.beginPath();
      ctx.moveTo(cx - 210, shoulderY + 8);
      ctx.quadraticCurveTo(cx - 220, headCy - 210, cx, headCy - 225);
      ctx.quadraticCurveTo(cx + 220, headCy - 210, cx + 210, shoulderY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#101C10";
      ctx.beginPath();
      ctx.ellipse(cx, headCy + 28, headW * 0.42, headH * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#DCB84A";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx - 72, shoulderY + 8);
      ctx.quadraticCurveTo(cx, shoulderY + 34, cx + 72, shoulderY + 8);
      ctx.stroke();
      ctx.fillStyle = "#E6C24E";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + side * 72, shoulderY + 4, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // engine/rig/acting_presets.js
  var ARM_PRESETS = {
    relaxed: {
      leftArm: { shoulder: 0.14, elbow: -0.08, hand: "open" },
      rightArm: { shoulder: -0.14, elbow: 0.08, hand: "open" }
    },
    hands_on_hips: {
      leftArm: { shoulder: 0.56, elbow: -1.18, hand: "hip" },
      rightArm: { shoulder: -0.56, elbow: 1.18, hand: "hip" }
    },
    arms_crossed: {
      leftArm: { shoulder: 0.28, elbow: -1.45, hand: "fist" },
      rightArm: { shoulder: -0.28, elbow: 1.45, hand: "fist" }
    },
    fists_clenched: {
      leftArm: { shoulder: 0.22, elbow: -0.35, hand: "fist" },
      rightArm: { shoulder: -0.22, elbow: 0.35, hand: "fist" }
    },
    wave_right: {
      leftArm: { shoulder: 0.16, elbow: -0.12, hand: "open" },
      rightArm: { shoulder: -2.25, elbow: -0.32, hand: "wave" }
    },
    wave_left: {
      leftArm: { shoulder: 2.25, elbow: 0.32, hand: "wave" },
      rightArm: { shoulder: -0.16, elbow: 0.12, hand: "open" }
    },
    present_both: {
      leftArm: { shoulder: 1.15, elbow: -0.32, hand: "open" },
      rightArm: { shoulder: -1.15, elbow: 0.32, hand: "open" }
    },
    present_right: {
      leftArm: { shoulder: 0.18, elbow: -0.15, hand: "open" },
      rightArm: { shoulder: -1.28, elbow: 0.28, hand: "open" }
    },
    present_left: {
      leftArm: { shoulder: 1.28, elbow: -0.28, hand: "open" },
      rightArm: { shoulder: -0.18, elbow: 0.15, hand: "open" }
    },
    point_left: {
      leftArm: { shoulder: 1.62, elbow: -0.12, hand: "point" },
      rightArm: { shoulder: -0.32, elbow: 0.55, hand: "fist" }
    },
    point_right: {
      leftArm: { shoulder: 0.32, elbow: -0.55, hand: "fist" },
      rightArm: { shoulder: -1.62, elbow: 0.12, hand: "point" }
    },
    chin_think: {
      leftArm: { shoulder: 0.2, elbow: -0.22, hand: "open" },
      rightArm: { shoulder: -0.45, elbow: 1.82, hand: "beard_pinch" }
    },
    panic_up: {
      leftArm: { shoulder: 2.25, elbow: 0.28, hand: "panic" },
      rightArm: { shoulder: -2.25, elbow: -0.28, hand: "panic" }
    },
    plead_forward: {
      leftArm: { shoulder: 0.92, elbow: -0.42, hand: "open" },
      rightArm: { shoulder: -0.92, elbow: 0.42, hand: "open" }
    },
    hold_right: {
      leftArm: { shoulder: 0.18, elbow: -0.12, hand: "open" },
      rightArm: { shoulder: -0.78, elbow: 0.62, hand: "grip" }
    },
    hold_right_high: {
      leftArm: { shoulder: 0.24, elbow: -0.24, hand: "open" },
      rightArm: { shoulder: -1.25, elbow: 0.42, hand: "grip" }
    },
    hold_left: {
      leftArm: { shoulder: 0.78, elbow: -0.62, hand: "grip" },
      rightArm: { shoulder: -0.18, elbow: 0.12, hand: "open" }
    },
    hold_left_high: {
      leftArm: { shoulder: 1.25, elbow: -0.42, hand: "grip" },
      rightArm: { shoulder: -0.24, elbow: 0.24, hand: "open" }
    },
    hold_both: {
      leftArm: { shoulder: 0.48, elbow: -0.95, hand: "grip" },
      rightArm: { shoulder: -0.48, elbow: 0.95, hand: "grip" }
    },
    cast_right: {
      leftArm: { shoulder: 0.3, elbow: -0.35, hand: "open" },
      rightArm: { shoulder: -1.45, elbow: -0.25, hand: "cup_palm" }
    },
    face_cover: {
      leftArm: { shoulder: 0.62, elbow: -1.75, hand: "open" },
      rightArm: { shoulder: -0.62, elbow: 1.75, hand: "open" }
    },
    throne_rest: {
      leftArm: { shoulder: 0.72, elbow: -0.52, hand: "open" },
      rightArm: { shoulder: -0.72, elbow: 0.52, hand: "open" }
    }
  };
  function cloneArm(arm, deltaShoulder = 0, deltaElbow = 0) {
    return {
      shoulder: Number(((arm.shoulder ?? 0) + deltaShoulder).toFixed(3)),
      elbow: Number(((arm.elbow ?? 0) + deltaElbow).toFixed(3)),
      hand: arm.hand || "open"
    };
  }
  function actBeats(tCam, tRig, beats = [], extra = {}) {
    if (!beats.length) {
      throw new Error("actBeats() requires at least 1 beat definition.");
    }
    let active = beats[0];
    for (let i = 1; i < beats.length; i++) {
      if (tCam >= beats[i].at) active = beats[i];
    }
    const baseArms = typeof active.arms === "string" ? ARM_PRESETS[active.arms] || ARM_PRESETS.relaxed : active.arms || ARM_PRESETS.relaxed;
    const talkBob = active.talk ? Math.sin(tRig * 10) : 0;
    const wavePhase = active.wave ? Math.sin(tRig * 7.5) * 0.22 : 0;
    const breath = Math.sin(tRig * 3.2) * 0.035;
    const nod = active.nod ? Math.sin(tRig * 6.5) * 0.07 : active.shakeHead ? Math.sin(tRig * 13) * 0.08 : Math.sin(tRig * 2.4) * 0.025;
    let mouth = active.mouth || "neutral";
    if (active.talk && active.talkMouth && Math.sin(tRig * 9.5) > 0.15) {
      mouth = active.talkMouth;
    }
    const leftArm = active.leftArm ? cloneArm(active.leftArm, breath, 0) : cloneArm(baseArms.leftArm, (active.arms === "wave_left" ? wavePhase : breath) + talkBob * 0.04, 0);
    const rightArm = active.rightArm ? cloneArm(active.rightArm, -breath, 0) : cloneArm(baseArms.rightArm, (active.arms === "wave_right" ? wavePhase : -breath) - talkBob * 0.04, 0);
    return {
      expression: active.expression || "neutral",
      mouth,
      gazeX: active.gazeX ?? 0,
      gazeY: active.gazeY ?? 0,
      headTilt: Number(((active.headTilt ?? 0) + nod).toFixed(3)),
      leftArm,
      rightArm,
      waddle: active.waddle ?? 0,
      shiver: active.shiver ?? 0,
      squashY: active.squashY ?? (active.bounce ? 1 + Math.sin(tRig * 8) * 0.035 : 1),
      idleSway: active.idleSway ?? 0.028,
      prop: active.prop ?? extra.prop ?? null,
      propHand: active.propHand ?? extra.propHand ?? null,
      maskAlpha: active.maskAlpha ?? extra.maskAlpha,
      scarStyle: active.scarStyle ?? extra.scarStyle,
      view: active.view ?? extra.view ?? "front",
      magicGlow: active.magicGlow ?? extra.magicGlow,
      ...extra.poseOverrides
    };
  }

  // episodes/thanos-yart-test/manifest/cast.js
  var TEX_W2 = 1024;
  var TORSO_W = 335;
  var TORSO_H = 335;
  var MAX_CHEST_W = TORSO_W * 1.035;
  function finite(v, fallback = 0) {
    return Number.isFinite(v) ? v : fallback;
  }
  function oval(ctx, fill, x, y, rx, ry = rx, rot = 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
    ctx.fill();
  }
  function pathFill(ctx, fill, d) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(d));
  }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
  function drawSoftAura(ctx, cx, cy, r, stops) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    for (const [p, col] of stops) g.addColorStop(p, col);
    oval(ctx, g, cx, cy, r, r);
  }
  function traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW = TORSO_W) {
    const w = Math.min(torsoW, MAX_CHEST_W);
    const topW = w * 0.92;
    const botW = Math.min(w * 1.02, MAX_CHEST_W);
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
    ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
    ctx.lineTo(cx + botW * 0.5, hipY + 18);
    ctx.lineTo(cx - botW * 0.5, hipY + 18);
    ctx.closePath();
  }
  function drawNeckStub(ctx, cx, shoulderY, topCol, botCol, w = 78) {
    const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    roundRect(ctx, cx - w * 0.5, shoulderY - 34, w, 56, 18);
    ctx.fill();
  }
  function computeHandFK(cx, shoulderY, side, armPose) {
    const sx = cx + side * TORSO_W * 0.46;
    const sy = shoulderY + 34;
    const upperLen = TORSO_H * 0.38;
    const foreLen = TORSO_H * 0.34;
    const sAng = finite(armPose?.shoulder, side * -0.14);
    const eAng = finite(armPose?.elbow, side * 0.08);
    const elbowX = sx - Math.sin(sAng) * upperLen;
    const elbowY = sy + Math.cos(sAng) * upperLen;
    const totalAngle = sAng + eAng;
    const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
    const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
    return { sx, sy, elbowX, elbowY, handX, handY, totalAngle, side };
  }
  function undoHeadTilt(ctx, cx, shoulderY, headTilt) {
    const ht = finite(headTilt, 0);
    if (!ht) return;
    ctx.translate(cx, shoulderY - 12);
    ctx.rotate(-ht);
    ctx.translate(-cx, -(shoulderY - 12));
  }
  function drawChilledRedEyes(ctx, cx, cy, headW, headH, state, opts = {}) {
    const {
      lidColor = "#8862A8",
      lidCrease = "#51326E",
      blushColor = "rgba(222, 64, 102, 0.34)",
      scleraTop = "#FFC2CA",
      scleraBot = "#FFF2F4",
      irisColor = "#C91C30",
      irisGlow = "#FF4E60",
      pupilColor = "#3A0810",
      droop = 0.05,
      lowerRise = 0.32
    } = opts;
    const eyeCy = cy - headH * 0.04;
    const eyeRx = headW * 0.198;
    const eyeRy = eyeRx * 1.18;
    const spacing = eyeRx * 1.84;
    const leftX = cx - spacing * 0.5;
    const rightX = cx + spacing * 0.5;
    const gazeX = finite(state?.gazeX, 0);
    const gazeY = finite(state?.gazeY, 0.1);
    const maxGX = eyeRx * 0.24;
    const maxGY = eyeRy * 0.16;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, headW * 0.495, headH * 0.5, 0, 0, Math.PI * 2);
    ctx.clip();
    const maskG = ctx.createLinearGradient(cx, cy - headH * 0.5, cx, cy + headH * 0.14);
    maskG.addColorStop(0, "#8862A8");
    maskG.addColorStop(0.82, "#8862A8");
    maskG.addColorStop(1, "rgba(136, 98, 168, 0)");
    ctx.fillStyle = maskG;
    ctx.fillRect(cx - headW * 0.52, cy - headH * 0.52, headW * 1.04, headH * 0.68);
    drawSoftAura(ctx, cx - headW * 0.08, cy - headH * 0.3, headW * 0.34, [
      [0, "rgba(218, 186, 248, 0.28)"],
      [0.55, "rgba(186, 146, 224, 0.10)"],
      [1, "rgba(136, 98, 168, 0)"]
    ]);
    drawSoftAura(ctx, cx + headW * 0.28, cy - headH * 0.36, headW * 0.3, [
      [0, "rgba(255, 200, 128, 0.20)"],
      [0.6, "rgba(255, 164, 92, 0.06)"],
      [1, "rgba(255, 164, 92, 0)"]
    ]);
    ctx.restore();
    ctx.save();
    for (const [idx, ex] of [leftX, rightX].entries()) {
      const side = idx === 0 ? -1 : 1;
      oval(ctx, blushColor, ex, eyeCy + eyeRy * 0.72, eyeRx * 0.9, eyeRy * 0.34);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeCy, eyeRx, eyeRy, 0, 0, Math.PI * 2);
      const sg = ctx.createLinearGradient(ex, eyeCy - eyeRy, ex, eyeCy + eyeRy);
      sg.addColorStop(0, scleraTop);
      sg.addColorStop(0.45, scleraBot);
      sg.addColorStop(1, "#FFD2D8");
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.clip();
      const innerR = ctx.createRadialGradient(ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.14, 4, ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.14, eyeRx * 0.8);
      innerR.addColorStop(0, "rgba(232, 34, 58, 0.68)");
      innerR.addColorStop(1, "rgba(232, 34, 58, 0)");
      ctx.fillStyle = innerR;
      ctx.fillRect(ex - eyeRx, eyeCy - eyeRy, eyeRx * 2, eyeRy * 2);
      const outerR = ctx.createRadialGradient(ex + side * eyeRx * 0.72, eyeCy + eyeRy * 0.08, 4, ex + side * eyeRx * 0.72, eyeCy + eyeRy * 0.08, eyeRx * 0.78);
      outerR.addColorStop(0, "rgba(232, 34, 58, 0.62)");
      outerR.addColorStop(1, "rgba(232, 34, 58, 0)");
      ctx.fillStyle = outerR;
      ctx.fillRect(ex - eyeRx, eyeCy - eyeRy, eyeRx * 2, eyeRy * 2);
      ctx.strokeStyle = "rgba(220, 30, 54, 0.82)";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex + side * eyeRx * 0.94, eyeCy + eyeRy * 0.02);
      ctx.quadraticCurveTo(ex + side * eyeRx * 0.65, eyeCy - eyeRy * 0.04, ex + side * eyeRx * 0.48, eyeCy + eyeRy * 0.12);
      ctx.moveTo(ex + side * eyeRx * 0.9, eyeCy + eyeRy * 0.28);
      ctx.quadraticCurveTo(ex + side * eyeRx * 0.66, eyeCy + eyeRy * 0.2, ex + side * eyeRx * 0.52, eyeCy + eyeRy * 0.34);
      ctx.moveTo(ex - side * eyeRx * 0.9, eyeCy + eyeRy * 0.14);
      ctx.quadraticCurveTo(ex - side * eyeRx * 0.68, eyeCy + eyeRy * 0.06, ex - side * eyeRx * 0.54, eyeCy + eyeRy * 0.2);
      ctx.stroke();
      const ix = ex + gazeX * maxGX;
      const iy = eyeCy + eyeRy * 0.17 + gazeY * maxGY;
      const ir = eyeRx * 0.39;
      const pr = ir * 0.54;
      const ig = ctx.createRadialGradient(ix, iy - ir * 0.2, 2, ix, iy, ir);
      ig.addColorStop(0, irisGlow);
      ig.addColorStop(0.65, irisColor);
      ig.addColorStop(1, "#700C18");
      oval(ctx, ig, ix, iy, ir, ir);
      oval(ctx, pupilColor, ix, iy, pr, pr);
      oval(ctx, "#FFFFFF", ix - ir * 0.36, iy - ir * 0.28, ir * 0.34, ir * 0.24, -0.35);
      oval(ctx, "rgba(255,255,255,0.88)", ix + ir * 0.34, iy + ir * 0.3, ir * 0.14, ir * 0.12);
      const cutY = eyeCy + eyeRy * droop;
      ctx.save();
      ctx.translate(ex, cutY);
      ctx.rotate(side * -0.07);
      ctx.fillStyle = lidColor;
      ctx.fillRect(-eyeRx * 1.5, -eyeRy * 2.2, eyeRx * 3, eyeRy * 2.2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.fillRect(-eyeRx * 0.88, 2, eyeRx * 1.76, 5.5);
      ctx.strokeStyle = lidCrease;
      ctx.lineWidth = Math.max(4.5, headW * 0.014);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-eyeRx * 1.25, 0);
      ctx.quadraticCurveTo(0, 9, eyeRx * 1.25, 0);
      ctx.stroke();
      ctx.restore();
      const archY = eyeCy + eyeRy * (1 - lowerRise * 0.62);
      ctx.beginPath();
      ctx.moveTo(ex - eyeRx * 1.25, archY + eyeRy * 0.22);
      ctx.quadraticCurveTo(ex, archY - eyeRy * lowerRise * 0.48, ex + eyeRx * 1.25, archY + eyeRy * 0.22);
      ctx.lineTo(ex + eyeRx * 1.25, eyeCy + eyeRy * 1.5);
      ctx.lineTo(ex - eyeRx * 1.25, eyeCy + eyeRy * 1.5);
      ctx.closePath();
      ctx.fillStyle = lidColor;
      ctx.fill();
      ctx.strokeStyle = "rgba(214, 96, 128, 0.55)";
      ctx.lineWidth = Math.max(4.5, headW * 0.013);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - eyeRx * 0.98, archY + eyeRy * 0.14);
      ctx.quadraticCurveTo(ex, archY - eyeRy * lowerRise * 0.42, ex + eyeRx * 0.98, archY + eyeRy * 0.14);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(ex, eyeCy - eyeRy * 0.62);
      ctx.rotate(side * -0.1);
      ctx.fillStyle = "#48305E";
      roundRect(ctx, -eyeRx * 0.72, -11, eyeRx * 1.44, 21, 10);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawThanosAura(ctx, cx, headCy) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fHy = finite(headCy, 340);
    drawSoftAura(ctx, fCx, fHy + 100, 310, [
      [0, "rgba(182, 92, 255, 0.26)"],
      [0.55, "rgba(122, 48, 210, 0.10)"],
      [1, "rgba(62, 18, 120, 0)"]
    ]);
  }
  function drawThanosComplexion(ctx, cx, cy, headW, headH) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fCy = finite(cy, 340);
    const hw = finite(headW, 405);
    const hh = finite(headH, 422);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(fCx, fCy, hw * 0.495, hh * 0.5, 0, 0, Math.PI * 2);
    ctx.clip();
    drawSoftAura(ctx, fCx - hw * 0.36, fCy + hh * 0.22, hw * 0.28, [
      [0, "rgba(96, 236, 255, 0.18)"],
      [0.55, "rgba(96, 236, 255, 0.06)"],
      [1, "rgba(96, 236, 255, 0)"]
    ]);
    ctx.strokeStyle = "#48305E";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    for (let i = -3; i <= 3; i++) {
      const x = fCx + i * (hw * 0.048);
      ctx.beginPath();
      ctx.moveTo(x, fCy + hh * 0.31);
      ctx.lineTo(x + i * 2.2, fCy + hh * 0.485);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawThanosChest(ctx, cx, shoulderY) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const sy = finite(shoulderY, 526);
    const hipY = sy + TORSO_H - 22;
    ctx.save();
    drawNeckStub(ctx, fCx, sy, "#8B66A8", "#62427E", 104);
    traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
    const g = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
    g.addColorStop(0, "#273A66");
    g.addColorStop(0.55, "#192544");
    g.addColorStop(1, "#101830");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
    ctx.clip();
    pathFill(ctx, "#E5BA44", `M${fCx - 180} ${sy - 8} L${fCx - 48} ${sy + 20} L${fCx - 38} ${sy + 98} L${fCx - 175} ${sy + 72} Z`);
    pathFill(ctx, "#CA9D2E", `M${fCx + 180} ${sy - 8} L${fCx + 48} ${sy + 20} L${fCx + 38} ${sy + 98} L${fCx + 175} ${sy + 72} Z`);
    ctx.fillStyle = "#ECC454";
    roundRect(ctx, fCx - 17, sy + 20, 34, 198, 11);
    ctx.fill();
    ctx.strokeStyle = "#F7DC80";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(fCx - 128, sy + 96);
    ctx.lineTo(fCx, sy + 158);
    ctx.lineTo(fCx + 128, sy + 96);
    ctx.stroke();
    ctx.fillStyle = "#E2B53E";
    ctx.fillRect(fCx - 195, hipY - 50, 390, 44);
    ctx.fillStyle = "#192544";
    roundRect(ctx, fCx - 44, hipY - 54, 88, 52, 10);
    ctx.fill();
    oval(ctx, "#C260FF", fCx, hipY - 28, 14, 14);
    oval(ctx, "#F8D8FF", fCx - 4, hipY - 32, 5, 5);
    ctx.restore();
    ctx.restore();
  }
  function drawSixStoneGauntlet(ctx, hx, hy, angle = 0) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle * 0.42 + 0.14);
    ctx.scale(1.48, 1.48);
    drawSoftAura(ctx, 0, -4, 96, [
      [0, "rgba(255, 244, 175, 0.88)"],
      [0.42, "rgba(255, 192, 54, 0.44)"],
      [1, "rgba(255, 150, 20, 0)"]
    ]);
    const cuffG = ctx.createLinearGradient(-42, 12, 42, 66);
    cuffG.addColorStop(0, "#F2CA58");
    cuffG.addColorStop(0.5, "#C89422");
    cuffG.addColorStop(1, "#7C540C");
    ctx.fillStyle = cuffG;
    ctx.beginPath();
    ctx.moveTo(-36, 16);
    ctx.lineTo(36, 16);
    ctx.lineTo(42, 62);
    ctx.quadraticCurveTo(0, 70, -42, 62);
    ctx.closePath();
    ctx.fill();
    const gg = ctx.createLinearGradient(-46, -58, 46, 42);
    gg.addColorStop(0, "#FCE484");
    gg.addColorStop(0.48, "#DFA82C");
    gg.addColorStop(1, "#8B5E10");
    ctx.fillStyle = gg;
    roundRect(ctx, -44, -46, 88, 84, 20);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const fx = -33 + i * 22;
      ctx.fillStyle = i % 2 === 0 ? "#F9DC72" : "#E8BD46";
      roundRect(ctx, fx - 9.5, -62, 19, 28, 8);
      ctx.fill();
    }
    ctx.fillStyle = "#E6B83E";
    roundRect(ctx, -56, -8, 22, 34, 9);
    ctx.fill();
    ctx.fillStyle = "#F5D062";
    roundRect(ctx, -45, -39, 90, 24, 10);
    ctx.fill();
    ctx.strokeStyle = "#7D540E";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-38, -12);
    ctx.lineTo(38, -12);
    ctx.moveTo(-34, 24);
    ctx.lineTo(34, 24);
    ctx.stroke();
    oval(ctx, "#7A520A", 0, 6, 18.5, 18.5);
    oval(ctx, "#FFE858", 0, 6, 15.5, 15.5);
    oval(ctx, "#FFFFFF", -4, 2, 5.5, 5.5);
    const knuckles = [
      [-29, -27, "#C848FF", "#5A1288"],
      [-9.5, -27, "#2E9BFF", "#0E4288"],
      [9.5, -27, "#FF3244", "#8A0E18"],
      [29, -27, "#FF941E", "#8A4208"]
    ];
    for (const [kx, ky, col, rim] of knuckles) {
      oval(ctx, rim, kx, ky, 9.8, 9.8);
      oval(ctx, col, kx, ky, 7.8, 7.8);
      oval(ctx, "#FFFFFF", kx - 2.2, ky - 2.2, 3, 3);
    }
    oval(ctx, "#0E6830", -45, 8, 9.8, 9.8);
    oval(ctx, "#3EFF82", -45, 8, 7.8, 7.8);
    oval(ctx, "#FFFFFF", -47, 6, 2.8, 2.8);
    ctx.restore();
  }
  function drawSilkySmokePolygon(ctx, spinePts, widths, blurPx, topAlpha, midAlpha) {
    const [p0, c1, c2, p3] = spinePts;
    const N = 32;
    const leftEdge = [];
    const rightEdge = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
      const dx = 3 * u * u * (c1[0] - p0[0]) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (p3[0] - c2[0]);
      const dy = 3 * u * u * (c1[1] - p0[1]) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (p3[1] - c2[1]);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const swell = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92);
      const halfW = widths[0] * (1 - t) + widths[1] * swell;
      leftEdge.push([x + nx * halfW, y + ny * halfW]);
      rightEdge.push([x - nx * halfW, y - ny * halfW]);
    }
    ctx.save();
    if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
    const g = ctx.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
    g.addColorStop(0, `rgba(240, 252, 255, ${topAlpha})`);
    g.addColorStop(0.35, `rgba(218, 246, 255, ${midAlpha})`);
    g.addColorStop(0.76, `rgba(190, 232, 255, ${(midAlpha * 0.42).toFixed(3)})`);
    g.addColorStop(1, "rgba(180, 224, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(leftEdge[0][0], leftEdge[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(leftEdge[i][0], leftEdge[i][1]);
    for (let i = N; i >= 0; i--) ctx.lineTo(rightEdge[i][0], rightEdge[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawCyanLedYartWithSmoke(ctx, hx, hy, angle = 0, leanRight = false) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle * 0.18 - (leanRight ? 0.08 : 0.24));
    ctx.scale(1.52, 1.52);
    const bend = leanRight ? 52 : -10;
    drawSilkySmokePolygon(
      ctx,
      [
        [0, -106],
        [bend - 36, -162],
        [bend + 62, -242],
        [bend + 14, -342]
      ],
      [5, 34],
      10,
      0.48,
      0.34
    );
    drawSilkySmokePolygon(
      ctx,
      [
        [0, -106],
        [bend + 26, -158],
        [bend - 34, -226],
        [bend + 38, -310]
      ],
      [3.5, 19],
      4,
      0.66,
      0.46
    );
    drawSoftAura(ctx, 0, 32, 62, [
      [0, "rgba(210, 255, 255, 0.96)"],
      [0.42, "rgba(42, 232, 255, 0.64)"],
      [1, "rgba(18, 160, 255, 0)"]
    ]);
    const bg = ctx.createLinearGradient(-15, 0, 15, 0);
    bg.addColorStop(0, "#424C5E");
    bg.addColorStop(0.5, "#202634");
    bg.addColorStop(1, "#0E121A");
    ctx.fillStyle = bg;
    roundRect(ctx, -14, -18, 28, 68, 8);
    ctx.fill();
    ctx.fillStyle = "#4CF4FF";
    roundRect(ctx, -14, 24, 28, 11, 4);
    ctx.fill();
    ctx.fillStyle = "#F0FFFF";
    roundRect(ctx, -10, 26.5, 20, 5.5, 2.5);
    ctx.fill();
    ctx.fillStyle = "#E8BE48";
    roundRect(ctx, -15, -28, 30, 11, 3);
    ctx.fill();
    const tg = ctx.createLinearGradient(-13, -76, 13, -28);
    tg.addColorStop(0, "#FFE986");
    tg.addColorStop(0.5, "#F5B226");
    tg.addColorStop(1, "#B86E10");
    ctx.fillStyle = tg;
    roundRect(ctx, -13, -76, 26, 48, 5);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
    roundRect(ctx, -9, -71, 5.5, 38, 2.5);
    ctx.fill();
    ctx.fillStyle = "#222834";
    ctx.beginPath();
    ctx.moveTo(-13, -76);
    ctx.lineTo(13, -76);
    ctx.lineTo(8.5, -106);
    ctx.quadraticCurveTo(0, -110, -8.5, -106);
    ctx.closePath();
    ctx.fill();
    oval(ctx, "rgba(255,255,255,0.32)", -3.5, -90, 2.8, 9);
    ctx.fillStyle = "#8862A8";
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, -18, -14 + i * 11, 24, 9.5, 4.5);
      ctx.fill();
      ctx.fillStyle = "#6C4A8A";
      roundRect(ctx, -18, -7 + i * 11, 22, 2.5, 1.2);
      ctx.fill();
      ctx.fillStyle = "#8862A8";
    }
    oval(ctx, "#956FB6", 13, -6, 9.5, 13, -0.25);
    ctx.restore();
  }
  function drawThanosPostMask(ctx, cx, cy, headW, headH, state) {
    if (state?.view === "back") return;
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fCy = finite(cy, 340);
    const hw = finite(headW, 405);
    const hh = finite(headH, 422);
    drawChilledRedEyes(ctx, fCx, fCy, hw, hh, state);
    const shoulderY = fCy + hh * 0.44;
    ctx.save();
    undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
    const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);
    const leanRight = state?.cue === "smoke_center_right";
    drawCyanLedYartWithSmoke(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle, leanRight);
    ctx.restore();
  }
  function drawThanosPalm(ctx, rightHand) {
    if (!rightHand || !Number.isFinite(rightHand.handX) || !Number.isFinite(rightHand.handY)) return;
    drawSixStoneGauntlet(ctx, rightHand.handX, rightHand.handY, rightHand.totalAngle);
  }
  function drawThorAura(ctx, cx, headCy) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fHy = finite(headCy, 340);
    drawSoftAura(ctx, fCx, fHy + 175, 225, [
      [0, "rgba(92, 208, 255, 0.20)"],
      [0.55, "rgba(44, 128, 240, 0.07)"],
      [1, "rgba(24, 80, 180, 0)"]
    ]);
  }
  function drawThorComplexion(ctx, cx, cy, headW, headH, state) {
    if (state?.view === "back") return;
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fCy = finite(cy, 340);
    const hw = finite(headW, 405);
    const hh = finite(headH, 422);
    ctx.save();
    ctx.fillStyle = "#B88B44";
    ctx.beginPath();
    ctx.moveTo(fCx - hw * 0.36, fCy + hh * 0.14);
    ctx.quadraticCurveTo(fCx - hw * 0.42, fCy + hh * 0.48, fCx, fCy + hh * 0.56);
    ctx.quadraticCurveTo(fCx + hw * 0.42, fCy + hh * 0.48, fCx + hw * 0.36, fCy + hh * 0.14);
    ctx.quadraticCurveTo(fCx + hw * 0.18, fCy + hh * 0.28, fCx, fCy + hh * 0.28);
    ctx.quadraticCurveTo(fCx - hw * 0.18, fCy + hh * 0.28, fCx - hw * 0.36, fCy + hh * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fCx - hw * 0.22, fCy + hh * 0.22);
    ctx.quadraticCurveTo(fCx, fCy + hh * 0.11, fCx + hw * 0.22, fCy + hh * 0.22);
    ctx.quadraticCurveTo(fCx, fCy + hh * 0.19, fCx - hw * 0.22, fCy + hh * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8C652B";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (const ox of [-0.14, 0, 0.14]) {
      ctx.beginPath();
      ctx.moveTo(fCx + hw * ox, fCy + hh * 0.34);
      ctx.lineTo(fCx + hw * ox * 0.72, fCy + hh * 0.49);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawThorChest(ctx, cx, shoulderY) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const sy = finite(shoulderY, 526);
    const hipY = sy + TORSO_H - 22;
    ctx.save();
    drawNeckStub(ctx, fCx, sy, "#E5B492", "#C29070", 78);
    traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
    const g = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
    g.addColorStop(0, "#3A4452");
    g.addColorStop(0.55, "#262C36");
    g.addColorStop(1, "#1A1E26");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    traceTorsoPoly(ctx, fCx, sy, hipY, MAX_CHEST_W);
    ctx.clip();
    ctx.strokeStyle = "#5C3C26";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(fCx - 165, sy + 20);
    ctx.lineTo(fCx + 150, hipY - 24);
    ctx.stroke();
    const discs = [
      [fCx - 74, sy + 72],
      [fCx + 74, sy + 72],
      [fCx - 62, sy + 148],
      [fCx + 62, sy + 148],
      [fCx - 50, sy + 220],
      [fCx + 50, sy + 220]
    ];
    for (const [dx, dy] of discs) {
      oval(ctx, "#9BA6B6", dx, dy, 28, 28);
      oval(ctx, "#D4DEE8", dx - 3, dy - 3, 18, 18);
      oval(ctx, "#4A5566", dx, dy, 9, 9);
    }
    oval(ctx, "#C8A03C", fCx - 116, sy + 28, 16, 16);
    oval(ctx, "#C8A03C", fCx + 116, sy + 28, 16, 16);
    ctx.fillStyle = "#3E2A1C";
    ctx.fillRect(fCx - 190, hipY - 38, 380, 36);
    ctx.fillStyle = "#AEB8C6";
    roundRect(ctx, fCx - 30, hipY - 42, 60, 44, 8);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function drawThorHelmet(ctx, cx, cy, headW, headH) {
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fCy = finite(cy, 340);
    const hw = finite(headW, 405);
    const hh = finite(headH, 422);
    ctx.save();
    ctx.translate(fCx, fCy);
    const hg = ctx.createLinearGradient(-hw * 0.45, -hh * 0.56, hw * 0.45, hh * 0.08);
    hg.addColorStop(0, "#E4BA5E");
    hg.addColorStop(0.55, "#C89B42");
    hg.addColorStop(1, "#9E742A");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.5, hh * 0.04);
    ctx.quadraticCurveTo(-hw * 0.56, -hh * 0.44, -hw * 0.16, -hh * 0.58);
    ctx.quadraticCurveTo(0, -hh * 0.64, hw * 0.16, -hh * 0.58);
    ctx.quadraticCurveTo(hw * 0.56, -hh * 0.44, hw * 0.5, hh * 0.04);
    ctx.lineTo(hw * 0.42, -hh * 0.14);
    ctx.quadraticCurveTo(hw * 0.24, -hh * 0.34, 0, -hh * 0.32);
    ctx.quadraticCurveTo(-hw * 0.24, -hh * 0.34, -hw * 0.42, -hh * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(248, 224, 144, 0.44)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-hw * 0.24, -hh * 0.46);
    ctx.quadraticCurveTo(0, -hh * 0.57, hw * 0.24, -hh * 0.46);
    ctx.stroke();
    ctx.restore();
  }
  function drawStormbreaker(ctx, hx, hy, angle = 0, uprightInward = false) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(uprightInward ? 0.06 : -0.18);
    const sc = uprightInward ? 1.15 : 1.34;
    ctx.scale(sc, sc);
    const headShiftY = uprightInward ? -44 : 0;
    drawSoftAura(ctx, -38, -152 + headShiftY, 70, [
      [0, "rgba(218, 252, 255, 0.72)"],
      [0.52, "rgba(66, 206, 255, 0.26)"],
      [1, "rgba(28, 118, 255, 0)"]
    ]);
    const wg = ctx.createLinearGradient(-11, 0, 11, 0);
    wg.addColorStop(0, "#8A653E");
    wg.addColorStop(0.55, "#604022");
    wg.addColorStop(1, "#3D2614");
    ctx.fillStyle = wg;
    roundRect(ctx, -10.5, -172 + headShiftY, 21, 250 - headShiftY, 8);
    ctx.fill();
    const mg = ctx.createLinearGradient(-86, -206 + headShiftY, 56, -104 + headShiftY);
    mg.addColorStop(0, "#E8F2FC");
    mg.addColorStop(0.52, "#9AA8BA");
    mg.addColorStop(1, "#566374");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-8, -178 + headShiftY);
    ctx.quadraticCurveTo(-52, -204 + headShiftY, -84, -210 + headShiftY);
    ctx.quadraticCurveTo(-98, -150 + headShiftY, -78, -94 + headShiftY);
    ctx.quadraticCurveTo(-44, -108 + headShiftY, -8, -124 + headShiftY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#F8FCFF";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-82, -204 + headShiftY);
    ctx.quadraticCurveTo(-93, -150 + headShiftY, -76, -100 + headShiftY);
    ctx.stroke();
    roundRect(ctx, 8, -180 + headShiftY, 48, 56, 8);
    ctx.fill();
    ctx.fillStyle = "#6F4D2C";
    roundRect(ctx, -16, -166 + headShiftY, 32, 34, 6);
    ctx.fill();
    ctx.fillStyle = "#4A3528";
    roundRect(ctx, -20, -14, 40, 38, 12);
    ctx.fill();
    ctx.fillStyle = "#624736";
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, -17, -10 + i * 11, 28, 8.5, 4);
      ctx.fill();
    }
    oval(ctx, "#5A4132", 14, -4, 9, 12, -0.2);
    ctx.restore();
  }
  function drawThorPostMask(ctx, cx, cy, headW, headH, state) {
    if (state?.view === "back") return;
    const fCx = finite(cx, TEX_W2 * 0.5);
    const fCy = finite(cy, 340);
    const hh = finite(headH, 422);
    const shoulderY = fCy + hh * 0.44;
    ctx.save();
    undoHeadTilt(ctx, fCx, shoulderY, state?.headTilt);
    const leftHand = computeHandFK(fCx, shoulderY, -1, state?.leftArm);
    const uprightInward = state?.cue === "stormbreaker_vertical";
    drawStormbreaker(ctx, leftHand.handX, leftHand.handY, leftHand.totalAngle, uprightInward);
    ctx.restore();
  }
  var CAST = {
    thanos_chill: {
      height: 2.34,
      emissiveLift: 0.16,
      skinColor: "#8862A8",
      eyeColor: "#CC1E30",
      browColor: "#8862A8",
      torsoColor: "#192544",
      sleeveColor: "#7E599C",
      gloveColor: "#7E599C",
      pantsColor: "#192544",
      armorLegs: true,
      bootColor: "#C89C2E",
      drawAura: drawThanosAura,
      drawComplexion: drawThanosComplexion,
      drawChest: drawThanosChest,
      drawPostMask: drawThanosPostMask,
      drawPalm: drawThanosPalm
    },
    thor: {
      height: 1.94,
      emissiveLift: 0.16,
      skinColor: "#E5B492",
      eyeColor: "#4EC8FF",
      browColor: "#9E7432",
      cape: {
        color: "#B41E2B",
        backColor: "#78121D",
        frontDrapes: false,
        clasps: false
      },
      torsoColor: "#262C36",
      sleeveColor: "#2E3642",
      gloveColor: "#4A3528",
      pantsColor: "#1E222A",
      armorLegs: true,
      bootColor: "#2A2420",
      drawAura: drawThorAura,
      drawComplexion: drawThorComplexion,
      drawChest: drawThorChest,
      drawHelmet: drawThorHelmet,
      drawPostMask: drawThorPostMask
    }
  };

  // episodes/thanos-yart-test/src/thumb_compositor.js
  var TEX_W3 = 1024;
  var TEX_H2 = 1140;
  var BEATS = {
    thanos_thumb_chill: [
      {
        at: 0,
        expression: "smug",
        mouth: "smug",
        leftArm: { shoulder: 1.08, elbow: -0.62, hand: "grip" },
        rightArm: { shoulder: -1.04, elbow: 0.56, hand: "open" },
        headTilt: -0.04,
        gazeX: -0.18,
        gazeY: 0.08
      }
    ],
    thor_thumb_shock: [
      {
        at: 0,
        expression: "shocked",
        mouth: "shock_o",
        leftArm: { shoulder: 1.48, elbow: -0.16, hand: "grip" },
        rightArm: { shoulder: -1.16, elbow: 0.52, hand: "panic" },
        headTilt: 0.04,
        gazeX: 0.72,
        gazeY: 0.02
      }
    ]
  };
  var _rigs = null;
  function ensureInit() {
    if (_rigs) return;
    _rigs = {};
    for (const [id, cfg] of Object.entries(CAST)) {
      _rigs[id] = new CutoutCharacter(id, cfg);
    }
  }
  function vsub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function vdot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function vcross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function vnorm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  function buildBobCamera(camCfg, w, h) {
    const at = camCfg.at;
    const look = camCfg.look;
    const fovDeg = camCfg.fov || 40;
    const fwd = vnorm(vsub(look, at));
    const right = vnorm(vcross(fwd, [0, 0, 1]));
    const up = vcross(right, fwd);
    const f = h * 0.5 / Math.tan(fovDeg * Math.PI / 360);
    return { at, fwd, right, up, f, w, h };
  }
  function project(cam, pt) {
    const d = vsub(pt, cam.at);
    const depth = vdot(d, cam.fwd);
    if (depth <= 0.05) return null;
    const pxPerM = cam.f / depth;
    const x = cam.w * 0.5 + vdot(d, cam.right) * pxPerM;
    const y = cam.h * 0.5 - vdot(d, cam.up) * pxPerM;
    return { x, y, depth, pxPerM };
  }
  window.__PureBobCompositeFrame = async function compositeFrame({
    canvas,
    shot,
    cfg = {},
    tRel = 0,
    tGlobal = 0,
    bgImg = null,
    fgImg = null
  }) {
    ensureInit();
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = "#101424";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [x, y, r, a, rgb] of cfg.fire || []) {
      const g = ctx.createRadialGradient(x, y, 10, x, y, r);
      const c0 = rgb ? `rgba(${rgb},${a + 0.12})` : `rgba(255,204,88,${a + 0.14})`;
      const c1 = rgb ? `rgba(${rgb},${a * 0.55})` : `rgba(255,104,24,${a})`;
      g.addColorStop(0, c0);
      g.addColorStop(0.48, c1);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    let sd = cfg.seed || 77;
    const rnd = () => (sd = sd * 1664525 + 1013904223 >>> 0) / 4294967296;
    for (let i = 0; i < (cfg.emberCount ?? 32); i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.82;
      const r = 1.6 + rnd() * 3.8;
      const col = rnd() > 0.32 ? cfg.emberColorA || "#FFD966" : cfg.emberColorB || "#FF9436";
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
      g.addColorStop(0, "rgba(255,250,225,0.92)");
      g.addColorStop(0.38, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const cam = buildBobCamera(shot.camera, w, h);
    const evaluated = (shot.actors || []).map((a) => {
      const pos = a.pos || [0, 0, 0];
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, pr, prGround };
    }).filter((o) => o.pr).sort((x, y) => y.pr.depth - x.pr.depth);
    for (const { a, prGround } of evaluated) {
      if (!prGround || a.noShadow) continue;
      const realH = (CAST[a.id]?.height ?? 1.9) * (a.scale ?? 1);
      const rx = realH * 0.34 * prGround.pxPerM;
      const ry = rx * 0.28;
      ctx.save();
      const grad = ctx.createRadialGradient(prGround.x, prGround.y, rx * 0.08, prGround.x, prGround.y, rx);
      grad.addColorStop(0, "rgba(8, 8, 16, 0.48)");
      grad.addColorStop(0.6, "rgba(8, 8, 16, 0.22)");
      grad.addColorStop(1, "rgba(8, 8, 16, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(prGround.x, prGround.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const actorBounds = {};
    for (const { a, pr } of evaluated) {
      const rig = _rigs[a.id];
      if (!rig) continue;
      const baseBeat = actBeats(tRel, tGlobal, BEATS[a.beatKey] || [{ at: 0, expression: "neutral", mouth: "neutral", arms: "relaxed" }]);
      const pose = {
        ...baseBeat,
        ...a.poseOverrides || {},
        view: a.view || "front",
        blink: 0
      };
      rig.update(tGlobal, tRel, pose);
      const realH = (CAST[a.id]?.height ?? 1.9) * (a.scale ?? 1);
      const hPx = realH * pr.pxPerM;
      const wPx = hPx * (TEX_W3 / TEX_H2);
      actorBounds[a.id] = {
        x: Math.round(pr.x),
        y: Math.round(pr.y),
        wPx: Math.round(wPx),
        hPx: Math.round(hPx),
        topY: Math.round(pr.y - hPx),
        crownY: Math.round(pr.y - hPx * 0.885),
        headCenterY: Math.round(pr.y - hPx * 0.7)
      };
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate((a.rotDeg || 0) * Math.PI / 180);
      ctx.scale(a.flipX ? -1 : 1, 1);
      ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
      ctx.restore();
    }
    if (fgImg) {
      ctx.drawImage(fgImg, 0, 0, w, h);
    }
    return actorBounds;
  };
})();
