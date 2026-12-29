(() => {
  // episodes/doom-becomes-iron-man/src/three_noop_shim.js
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

  // episodes/doom-becomes-iron-man/manifest/cast.js
  var TEX_W2 = 1024;
  var TEX_H2 = 1140;
  var ADULT_HEAD_H = 422;
  var ADULT_TORSO_W = 335;
  var ADULT_TORSO_H = 335;
  function finite(v, fallback = 0) {
    return Number.isFinite(v) ? v : fallback;
  }
  function rrect(ctx, x, y, w, h, r) {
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
  function traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW = ADULT_TORSO_W) {
    const topW = torsoW * 0.92;
    const botW = torsoW * 1.06;
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, shoulderY + 12);
    ctx.quadraticCurveTo(cx, shoulderY - 12, cx + topW * 0.5, shoulderY + 12);
    ctx.lineTo(cx + botW * 0.5, hipY + 18);
    ctx.lineTo(cx - botW * 0.5, hipY + 18);
    ctx.closePath();
  }
  function drawNeckStub(ctx, cx, shoulderY, topCol, botCol, w = 72) {
    const g = ctx.createLinearGradient(cx, shoulderY - 34, cx, shoulderY + 20);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    rrect(ctx, cx - w * 0.5, shoulderY - 34, w, 56, 18);
    ctx.fill();
  }
  function eraseOuterEars(ctx, cx, cy, headW, headH, outerOffset = 0.495, rxF = 0.095, ryF = 0.125) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        cx + side * headW * outerOffset,
        cy + headH * 0.04,
        headW * rxF,
        headH * ryF,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }
  function computeHandFK(cx, shoulderY, side, armPose, isBack = false) {
    const sx = cx + side * ADULT_TORSO_W * (isBack ? 0.44 : 0.46);
    const sy = shoulderY + (isBack ? 42 : 34);
    const upperLen = ADULT_TORSO_H * 0.38;
    const foreLen = ADULT_TORSO_H * 0.34;
    const sAng = finite(armPose?.shoulder, side * -0.16);
    const eAng = finite(armPose?.elbow, side * 0.1);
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
  function hasCue(state, name) {
    const c = state?.cue;
    if (!c) return false;
    if (Array.isArray(c)) return c.some((item) => String(item).includes(name));
    return String(c).includes(name);
  }
  function drawFFCircleEmblem(ctx, cx, cy, radius = 44, opts = {}) {
    const {
      bg = "#F4F8FC",
      ring = "#17202C",
      text = "4",
      textColor = "#17202C",
      fontPx = 60
    } = opts;
    ctx.save();
    oval(ctx, "rgba(10, 16, 28, 0.24)", cx, cy + 4, radius + 3, radius + 3);
    oval(ctx, ring, cx, cy, radius + 5, radius + 5);
    oval(ctx, bg, cx, cy, radius - 2, radius - 2);
    ctx.fillStyle = textColor;
    ctx.font = `900 ${fontPx}px "Poppins", "Montserrat", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cx - 1, cy + 3);
    ctx.restore();
  }
  function drawTriArcReactor(ctx, cx, cy, radius = 48, glowAlpha = 1) {
    ctx.save();
    const rg = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, radius * 2.1);
    rg.addColorStop(0, `rgba(220, 252, 255, ${0.95 * glowAlpha})`);
    rg.addColorStop(0.32, `rgba(71, 230, 255, ${0.65 * glowAlpha})`);
    rg.addColorStop(0.7, `rgba(38, 178, 255, ${0.22 * glowAlpha})`);
    rg.addColorStop(1, "rgba(24, 130, 220, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();
    const traceTri = (sc, dy = 0) => {
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.02 * sc, cy - radius * 0.56 * sc + dy);
      ctx.lineTo(cx + radius * 1.02 * sc, cy - radius * 0.56 * sc + dy);
      ctx.lineTo(cx, cy + radius * 0.96 * sc + dy);
      ctx.closePath();
    };
    traceTri(1.16, 4);
    ctx.fillStyle = "rgba(18, 24, 34, 0.36)";
    ctx.fill();
    traceTri(1.1, 0);
    const bg = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    bg.addColorStop(0, "#A9B5C2");
    bg.addColorStop(0.5, "#606B78");
    bg.addColorStop(1, "#3D4652");
    ctx.fillStyle = bg;
    ctx.fill();
    traceTri(0.84, 2);
    ctx.fillStyle = "#102836";
    ctx.fill();
    traceTri(0.72, 2);
    ctx.fillStyle = "#47E6FF";
    ctx.fill();
    traceTri(0.46, 0);
    ctx.fillStyle = "#ECFDFF";
    ctx.fill();
    ctx.strokeStyle = "#5B6978";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius * 0.44);
    ctx.lineTo(cx, cy - radius * 0.2);
    ctx.moveTo(cx - radius * 0.56, cy + radius * 0.14);
    ctx.lineTo(cx - radius * 0.34, cy + radius * 0.04);
    ctx.moveTo(cx + radius * 0.56, cy + radius * 0.14);
    ctx.lineTo(cx + radius * 0.34, cy + radius * 0.04);
    ctx.stroke();
    ctx.restore();
  }
  function drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, opts = {}) {
    const {
      baseCol = "#33231C",
      highlightCol = "#583E30",
      templeCol = "#CFD7E2",
      back = false
    } = opts;
    ctx.save();
    ctx.translate(cx, cy);
    if (back) {
      oval(ctx, baseCol, 0, -headH * 0.04, headW * 0.505, headH * 0.515);
      oval(ctx, highlightCol, -headW * 0.14, -headH * 0.22, headW * 0.22, headH * 0.14, -0.3);
      for (const s of [-1, 1]) {
        oval(ctx, templeCol, s * headW * 0.41, headH * 0.04, headW * 0.088, headH * 0.21);
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.moveTo(-headW * 0.5, headH * 0.02);
    ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.44, -headW * 0.22, -headH * 0.6);
    ctx.quadraticCurveTo(headW * 0.1, -headH * 0.72, headW * 0.38, -headH * 0.52);
    ctx.quadraticCurveTo(headW * 0.58, -headH * 0.34, headW * 0.5, headH * 0.02);
    ctx.lineTo(headW * 0.43, -headH * 0.24);
    ctx.quadraticCurveTo(headW * 0.16, -headH * 0.4, -headW * 0.08, -headH * 0.34);
    ctx.quadraticCurveTo(-headW * 0.3, -headH * 0.38, -headW * 0.44, -headH * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = highlightCol;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-headW * 0.26, -headH * 0.47);
    ctx.quadraticCurveTo(0, -headH * 0.61, headW * 0.28, -headH * 0.44);
    ctx.moveTo(-headW * 0.14, -headH * 0.38);
    ctx.quadraticCurveTo(headW * 0.08, -headH * 0.5, headW * 0.32, -headH * 0.34);
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = templeCol;
      ctx.beginPath();
      ctx.moveTo(s * headW * 0.48, -headH * 0.01);
      ctx.quadraticCurveTo(s * headW * 0.53, -headH * 0.25, s * headW * 0.35, -headH * 0.39);
      ctx.lineTo(s * headW * 0.29, -headH * 0.29);
      ctx.quadraticCurveTo(s * headW * 0.42, -headH * 0.16, s * headW * 0.41, headH * 0.02);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  function drawGoateeSet(ctx, cx, cy, headW, headH, color = "#241916", pointed = false) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.175, cy + headH * 0.215);
    ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.145, cx, cy + headH * 0.175);
    ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.145, cx + headW * 0.175, cy + headH * 0.215);
    ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.195, cx, cy + headH * 0.205);
    ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.195, cx - headW * 0.175, cy + headH * 0.215);
    ctx.closePath();
    ctx.fill();
    if (pointed) {
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.095, cy + headH * 0.355);
      ctx.lineTo(cx + headW * 0.095, cy + headH * 0.355);
      ctx.lineTo(cx + headW * 0.04, cy + headH * 0.46);
      ctx.lineTo(cx, cy + headH * 0.515);
      ctx.lineTo(cx - headW * 0.04, cy + headH * 0.46);
      ctx.closePath();
      ctx.fill();
    } else {
      rrect(ctx, cx - headW * 0.09, cy + headH * 0.355, headW * 0.18, headH * 0.095, headW * 0.045);
      ctx.fill();
      oval(ctx, color, cx, cy + headH * 0.335, headW * 0.032, headH * 0.022);
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.165, cy + headH * 0.22);
        ctx.quadraticCurveTo(cx + s * headW * 0.145, cy + headH * 0.32, cx + s * headW * 0.085, cy + headH * 0.39);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawGoldClasps(ctx, cx, claspY, claspX = 94, color = "#E2B942") {
    ctx.save();
    ctx.strokeStyle = "rgba(8, 22, 14, 0.34)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - claspX, claspY + 6);
    ctx.quadraticCurveTo(cx, claspY + 34, cx + claspX, claspY + 6);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - claspX, claspY + 2);
    ctx.quadraticCurveTo(cx, claspY + 28, cx + claspX, claspY + 2);
    ctx.stroke();
    ctx.strokeStyle = "#FFF0A8";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(cx - claspX + 12, claspY + 2);
    ctx.quadraticCurveTo(cx, claspY + 26, cx + claspX - 12, claspY + 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const s of [-1, 1]) {
      const gx = cx + s * claspX;
      oval(ctx, "rgba(8, 20, 12, 0.30)", gx, claspY + 4, 24, 24);
      oval(ctx, color, gx, claspY, 22, 22);
      oval(ctx, "#9E7822", gx, claspY, 16, 16);
      oval(ctx, "#F0CE62", gx, claspY, 11.5, 11.5);
      oval(ctx, "#FFF7CA", gx - 4, claspY - 4, 4.5, 4.5);
    }
    ctx.restore();
  }
  function drawSilverPistol(ctx, hand, side) {
    ctx.save();
    ctx.translate(hand.handX, hand.handY);
    ctx.rotate(hand.totalAngle * 0.35 + (side < 0 ? -0.35 : 0.35));
    const dir = side < 0 ? -1 : 1;
    ctx.scale(dir, 1);
    ctx.fillStyle = "rgba(10, 10, 18, 0.25)";
    rrect(ctx, -18, -32, 112, 34, 6);
    ctx.fill();
    ctx.fillStyle = "#2A2C34";
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(6, 46);
    ctx.lineTo(-28, 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#5B6472";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(18, 2, 12, 0, Math.PI);
    ctx.stroke();
    const sg = ctx.createLinearGradient(0, -36, 0, -2);
    sg.addColorStop(0, "#F1F5F9");
    sg.addColorStop(0.55, "#CBD5E1");
    sg.addColorStop(1, "#64748B");
    ctx.fillStyle = sg;
    rrect(ctx, -20, -36, 114, 28, 5);
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(88, -30, 7, 16);
    for (const sx of [-10, -2, 6]) {
      ctx.fillRect(sx, -33, 3, 22);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-16, -34, 96, 4);
    oval(ctx, "#D49B7A", -4, -4, 16, 12, -0.2);
    oval(ctx, "#D49B7A", 4, 8, 15, 10, -0.1);
    ctx.restore();
  }
  function drawEldritchMandala(ctx, x, y, radius = 108, spin = 0) {
    ctx.save();
    ctx.translate(x, y);
    const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, radius * 1.45);
    rg.addColorStop(0, "rgba(255, 250, 200, 0.92)");
    rg.addColorStop(0.32, "rgba(255, 152, 32, 0.62)");
    rg.addColorStop(0.68, "rgba(255, 92, 16, 0.24)");
    rg.addColorStop(1, "rgba(255, 60, 0, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(spin);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#FFD058";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#FF8C1A";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const ang of [0, Math.PI * 0.25]) {
      ctx.save();
      ctx.rotate(ang);
      const s = radius * 0.56;
      ctx.strokeStyle = "#FFF0A8";
      ctx.lineWidth = 4.5;
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }
    ctx.strokeStyle = "#FFAB36";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.2, Math.sin(a) * radius * 0.2);
      ctx.lineTo(Math.cos(a) * radius * 0.8, Math.sin(a) * radius * 0.8);
      ctx.stroke();
    }
    oval(ctx, "#FFFDE0", 0, 0, radius * 0.17, radius * 0.17);
    ctx.restore();
  }
  function drawThingRockyArm(ctx, hand, side, isOpen = false) {
    const { sx, sy, elbowX, elbowY, handX, handY, totalAngle } = hand;
    ctx.save();
    const shX = sx + side * 12;
    const shY = sy + 2;
    oval(ctx, "#8E3E10", shX, shY + 6, 54, 48);
    const shG = ctx.createRadialGradient(shX - side * 12, shY - 14, 6, shX, shY, 56);
    shG.addColorStop(0, "#F2A14B");
    shG.addColorStop(0.6, "#D97828");
    shG.addColorStop(1, "#A64E15");
    oval(ctx, shG, shX, shY, 52, 46);
    ctx.strokeStyle = "#5C2A0E";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(shX - 30, shY - 12);
    ctx.lineTo(shX + 4, shY + 4);
    ctx.lineTo(shX + 32, shY - 10);
    ctx.stroke();
    const drawRockSeg = (x0, y0, x1, y1, w0, w1, cLit, cMid, cDark) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.max(1, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(ang);
      const g = ctx.createLinearGradient(0, -w1 * 0.5, 0, w1 * 0.5);
      g.addColorStop(0, cLit);
      g.addColorStop(0.55, cMid);
      g.addColorStop(1, cDark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-14, -w0 * 0.48);
      ctx.lineTo(len + 10, -w1 * 0.5);
      ctx.quadraticCurveTo(len + 26, 0, len + 10, w1 * 0.5);
      ctx.lineTo(-14, w0 * 0.48);
      ctx.quadraticCurveTo(-28, 0, -14, -w0 * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(len * 0.28, -w0 * 0.38);
      ctx.lineTo(len * 0.38, w0 * 0.06);
      ctx.lineTo(len * 0.24, w0 * 0.42);
      ctx.moveTo(len * 0.68, -w1 * 0.4);
      ctx.lineTo(len * 0.62, w1 * 0.38);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 224, 178, 0.24)";
      rrect(ctx, len * 0.14, -w0 * 0.36, len * 0.42, 13, 5);
      ctx.fill();
      ctx.restore();
    };
    drawRockSeg(sx, sy, elbowX, elbowY, 78, 86, "#EE9A48", "#D97828", "#A64E15");
    drawRockSeg(elbowX, elbowY, handX, handY, 86, 108, "#F2A14B", "#D97828", "#9D4712");
    oval(ctx, "#B85918", elbowX, elbowY, 44, 42);
    oval(ctx, "#EA913C", elbowX - side * 6, elbowY - 8, 28, 22);
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(totalAngle);
    if (side > 0) ctx.scale(-1, 1);
    if (isOpen) {
      const pg = ctx.createRadialGradient(-16, -8, 10, 0, 12, 74);
      pg.addColorStop(0, "#F2A14B");
      pg.addColorStop(0.65, "#D97828");
      pg.addColorStop(1, "#A24B14");
      ctx.fillStyle = pg;
      rrect(ctx, -56, -34, 112, 92, 26);
      ctx.fill();
      for (const [fx, fy, fw, fh, rot] of [
        [-48, 36, 26, 44, 0.12],
        [-20, 44, 27, 48, 0.04],
        [9, 44, 27, 46, -0.04],
        [36, 36, 24, 40, -0.14]
      ]) {
        ctx.save();
        ctx.translate(fx + fw * 0.5, fy);
        ctx.rotate(rot);
        ctx.fillStyle = "#D47324";
        rrect(ctx, -fw * 0.5, -8, fw, fh, 10);
        ctx.fill();
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-fw * 0.36, fh * 0.35);
        ctx.lineTo(fw * 0.36, fh * 0.35);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(54, -4);
      ctx.rotate(-0.55);
      ctx.fillStyle = "#E68934";
      rrect(ctx, -16, -12, 32, 48, 12);
      ctx.fill();
      ctx.restore();
    } else {
      const fg = ctx.createRadialGradient(-18, -14, 10, 0, 12, 78);
      fg.addColorStop(0, "#F4A652");
      fg.addColorStop(0.58, "#D97828");
      fg.addColorStop(1, "#9B4510");
      ctx.fillStyle = fg;
      rrect(ctx, -60, -40, 120, 106, 28);
      ctx.fill();
      for (const kx of [-38, -12, 14, 38]) {
        oval(ctx, "#F3A350", kx, 22, 13, 18);
      }
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      for (const lx of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.moveTo(lx, -6);
        ctx.lineTo(lx, 56);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-54, -6);
      ctx.lineTo(54, -6);
      ctx.stroke();
      ctx.fillStyle = "#E88B36";
      rrect(ctx, 18, -22, 48, 32, 12);
      ctx.fill();
      ctx.strokeStyle = "#5C2A0E";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(18, -10);
      ctx.lineTo(56, -10);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }
  function drawInfamousChromeFaceplate(ctx, cx, cy, headW, headH, state) {
    const maskAlpha = finite(state?.maskAlpha, 1);
    if (maskAlpha <= 0.01) return;
    const expr = state?.expression || "neutral";
    const gazeX = finite(state?.gazeX, 0);
    const gazeY = finite(state?.gazeY, 0);
    ctx.save();
    ctx.globalAlpha *= maskAlpha;
    const w = headW * 0.98;
    const h = headH * 0.96;
    const mcy = cy + headH * 0.01;
    const topY = mcy - h * 0.5;
    const botY = mcy + h * 0.5;
    const tracePlate = () => {
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.34, topY + h * 0.01);
      ctx.lineTo(cx - w * 0.11, topY + h * 0.05);
      ctx.lineTo(cx + w * 0.11, topY + h * 0.05);
      ctx.lineTo(cx + w * 0.34, topY + h * 0.01);
      ctx.quadraticCurveTo(cx + w * 0.52, topY + h * 0.1, cx + w * 0.49, mcy + h * 0.08);
      ctx.lineTo(cx + w * 0.39, botY - h * 0.1);
      ctx.lineTo(cx + w * 0.19, botY);
      ctx.lineTo(cx - w * 0.19, botY);
      ctx.lineTo(cx - w * 0.39, botY - h * 0.1);
      ctx.lineTo(cx - w * 0.49, mcy + h * 0.08);
      ctx.quadraticCurveTo(cx - w * 0.52, topY + h * 0.1, cx - w * 0.34, topY + h * 0.01);
      ctx.closePath();
    };
    tracePlate();
    const mg = ctx.createLinearGradient(cx - w * 0.45, topY, cx + w * 0.45, botY);
    mg.addColorStop(0, "#EDF2F7");
    mg.addColorStop(0.28, "#D4DCE4");
    mg.addColorStop(0.66, "#A6B2BF");
    mg.addColorStop(1, "#76828F");
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.save();
    tracePlate();
    ctx.clip();
    pathFill(ctx, "#8A96A3", `M${cx + w * 0.1} ${topY + h * 0.04} L${cx + w * 0.52} ${topY + h * 0.04} L${cx + w * 0.52} ${botY} L${cx + w * 0.18} ${botY} L${cx + w * 0.3} ${mcy + h * 0.06} Z`);
    pathFill(ctx, "#F8FBFF", `M${cx - w * 0.42} ${topY + h * 0.05} L${cx - w * 0.16} ${topY + h * 0.08} L${cx - w * 0.24} ${mcy - h * 0.04} L${cx - w * 0.45} ${mcy + h * 0.02} Z`);
    const fg = ctx.createLinearGradient(cx - w * 0.16, topY, cx + w * 0.16, mcy - h * 0.1);
    fg.addColorStop(0, "rgba(255,255,255,0.62)");
    fg.addColorStop(0.55, "rgba(255,255,255,0.16)");
    fg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fg;
    ctx.fillRect(cx - w * 0.18, topY, w * 0.36, h * 0.38);
    ctx.strokeStyle = "#5B6775";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.47, mcy + h * 0.04);
    ctx.lineTo(cx - w * 0.25, mcy + h * 0.1);
    ctx.lineTo(cx - w * 0.2, mcy + h * 0.38);
    ctx.moveTo(cx + w * 0.47, mcy + h * 0.04);
    ctx.lineTo(cx + w * 0.25, mcy + h * 0.1);
    ctx.lineTo(cx + w * 0.2, mcy + h * 0.38);
    ctx.moveTo(cx, topY + h * 0.06);
    ctx.lineTo(cx, mcy - h * 0.16);
    ctx.stroke();
    pathFill(ctx, "#E4ECF4", `M${cx - w * 0.06} ${mcy - h * 0.22} L${cx + w * 0.06} ${mcy - h * 0.22} L${cx + w * 0.04} ${mcy + h * 0.08} L${cx} ${mcy + h * 0.12} L${cx - w * 0.04} ${mcy + h * 0.08} Z`);
    const mw = w * 0.4;
    const my = mcy + h * 0.265;
    pathFill(ctx, "#BAC5D1", `M${cx - mw * 0.56} ${my - 14} L${cx + mw * 0.56} ${my - 14} L${cx + mw * 0.44} ${my + 44} L${cx - mw * 0.44} ${my + 44} Z`);
    ctx.fillStyle = "#2A3442";
    if (expr === "smug") {
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.46, my + 2);
      ctx.quadraticCurveTo(cx, my + 6, cx + mw * 0.48, my - 10);
      ctx.lineTo(cx + mw * 0.46, my + 2);
      ctx.quadraticCurveTo(cx, my + 16, cx - mw * 0.44, my + 10);
      ctx.closePath();
      ctx.fill();
    } else {
      rrect(ctx, cx - mw * 0.46, my - 4, mw * 0.92, 13, 4);
      ctx.fill();
    }
    ctx.fillStyle = "#6C7887";
    rrect(ctx, cx - w * 0.13, botY - h * 0.11, w * 0.26, 12, 4);
    ctx.fill();
    const eyeY = mcy - h * 0.065;
    const eyeW = w * 0.295;
    const eyeH = expr === "shock" || expr === "shocked" ? h * 0.105 : expr === "angry" || expr === "stern" ? h * 0.072 : h * 0.082;
    for (const s of [-1, 1]) {
      ctx.save();
      let tilt = s * -0.1;
      let dy = 0;
      if (expr === "angry" || expr === "stern") {
        tilt = s * -0.22;
        dy = 6;
      } else if (expr === "smug") {
        tilt = s < 0 ? 0.16 : -0.05;
        dy = s < 0 ? 8 : -8;
      } else if (expr === "sad" || expr === "worried") {
        tilt = s * 0.16;
      } else if (expr === "shock" || expr === "shocked") {
        tilt = 0;
        dy = -4;
      }
      ctx.translate(cx + s * w * 0.215, eyeY + dy);
      ctx.rotate(tilt);
      ctx.fillStyle = "#162634";
      ctx.beginPath();
      ctx.moveTo(-eyeW * 0.54, -eyeH * 0.62);
      ctx.lineTo(eyeW * 0.54, -eyeH * 0.44);
      ctx.lineTo(eyeW * 0.44, eyeH * 0.62);
      ctx.lineTo(-eyeW * 0.46, eyeH * 0.54);
      ctx.closePath();
      ctx.fill();
      const eg = ctx.createRadialGradient(gazeX * 10, gazeY * 4, 2, 0, 0, eyeW * 0.72);
      eg.addColorStop(0, "#FFFFFF");
      eg.addColorStop(0.35, "#47E6FF");
      eg.addColorStop(1, "rgba(71, 230, 255, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(0, 0, eyeW * 0.72, eyeH * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#47E6FF";
      ctx.beginPath();
      ctx.moveTo(-eyeW * 0.44, -eyeH * 0.36);
      ctx.lineTo(eyeW * 0.44, -eyeH * 0.24);
      ctx.lineTo(eyeW * 0.36, eyeH * 0.38);
      ctx.lineTo(-eyeW * 0.36, eyeH * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ECFDFF";
      rrect(ctx, -eyeW * 0.24 + gazeX * 7, -eyeH * 0.14 + gazeY * 3, eyeW * 0.48, eyeH * 0.28, 4);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }
  var CAST = {
    // 1. INFAMOUS IRON MAN (Doctor Doom in Silver-Chrome Iron Man Suit + Emerald Hooded Cape)
    infamous_doom: {
      height: 1.84,
      hasMask: true,
      scarred: false,
      emissiveLift: 0.14,
      skinColor: "#C89B7E",
      eyeColor: "#47E6FF",
      browColor: "#5B6775",
      hood: { color: "#1B6B3A", innerShadow: "#0B2414" },
      cape: {
        color: "#1B6B3A",
        backColor: "#104022",
        frontDrapes: true,
        clasps: false
        // drawn manually above reactor inside drawChest so zero overlap
      },
      torsoColor: "#C2CBD4",
      beltColor: "#8A96A3",
      buckleColor: "#47E6FF",
      sleeveColor: "#B8C2CC",
      gloveColor: "#D4DCE4",
      pantsColor: "#9BA7B4",
      armorLegs: true,
      bootColor: "#7A8694",
      drawAura(ctx, cx, headCy, state) {
        if (state?.view === "back") return;
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        if (hasCue(state, "teleport_spark")) {
          const rg = ctx.createRadialGradient(cx, shoulderY + 40, 26, cx, shoulderY + 40, 325);
          rg.addColorStop(0, "rgba(116, 255, 168, 0.44)");
          rg.addColorStop(0.55, "rgba(38, 200, 108, 0.24)");
          rg.addColorStop(1, "rgba(18, 120, 62, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, shoulderY + 40, 325, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(118, 255, 168, 0.85)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.ellipse(cx, shoulderY + 25, 290, 96, -0.18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(220, 255, 232, 0.72)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(cx, shoulderY + 45, 268, 84, 0.14, 0, Math.PI * 2);
          ctx.stroke();
        } else if (hasCue(state, "tri_beam") || hasCue(state, "repulsor_glow")) {
          const rg = ctx.createRadialGradient(cx, shoulderY + 120, 20, cx, shoulderY + 120, 325);
          rg.addColorStop(0, "rgba(160, 248, 255, 0.56)");
          rg.addColorStop(0.45, "rgba(71, 230, 255, 0.26)");
          rg.addColorStop(1, "rgba(24, 130, 220, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, shoulderY + 120, 325, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const rg = ctx.createRadialGradient(cx, shoulderY + 90, 24, cx, shoulderY + 90, 290);
          rg.addColorStop(0, "rgba(71, 230, 255, 0.16)");
          rg.addColorStop(0.6, "rgba(27, 107, 58, 0.12)");
          rg.addColorStop(1, "rgba(14, 58, 30, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, shoulderY + 90, 290, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.98);
        const cg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        cg.addColorStop(0, "#EDF2F7");
        cg.addColorStop(0.35, "#D4DCE4");
        cg.addColorStop(0.75, "#9DA9B6");
        cg.addColorStop(1, "#76828F");
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.98);
        ctx.clip();
        pathFill(ctx, "#8A96A3", `M${fCx - 160} ${sy + 14} L${fCx - 10} ${sy + 68} L${fCx - 10} ${sy + 142} L${fCx - 150} ${sy + 124} Z`);
        pathFill(ctx, "#EBF1F6", `M${fCx - 148} ${sy + 26} L${fCx - 20} ${sy + 72} L${fCx - 20} ${sy + 132} L${fCx - 140} ${sy + 116} Z`);
        pathFill(ctx, "#7E8A98", `M${fCx + 160} ${sy + 14} L${fCx + 10} ${sy + 68} L${fCx + 10} ${sy + 142} L${fCx + 150} ${sy + 124} Z`);
        pathFill(ctx, "#C7D2DC", `M${fCx + 148} ${sy + 26} L${fCx + 20} ${sy + 72} L${fCx + 20} ${sy + 132} L${fCx + 140} ${sy + 116} Z`);
        ctx.fillStyle = "#8A96A3";
        for (const ay of [190, 224]) {
          rrect(ctx, fCx - 66, sy + ay, 58, 24, 6);
          ctx.fill();
          rrect(ctx, fCx + 8, sy + ay, 58, 24, 6);
          ctx.fill();
        }
        pathFill(ctx, "rgba(255,255,255,0.40)", `M${fCx - 135} ${sy + 148} L${fCx - 85} ${sy + 148} L${fCx - 98} ${hipY - 36} L${fCx - 145} ${hipY - 36} Z`);
        const by = hipY - 38;
        ctx.fillStyle = "#697582";
        ctx.fillRect(fCx - 180, by, 360, 36);
        ctx.fillStyle = "#B8C4D0";
        rrect(ctx, fCx - 30, by - 4, 60, 44, 8);
        ctx.fill();
        ctx.fillStyle = "#47E6FF";
        rrect(ctx, fCx - 14, by + 10, 28, 16, 4);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#1B6B3A";
        ctx.beginPath();
        ctx.moveTo(fCx - 182, sy - 6);
        ctx.lineTo(fCx + 182, sy - 6);
        ctx.lineTo(fCx + 194, sy + 64);
        ctx.quadraticCurveTo(fCx + 124, sy + 42, fCx, sy + 52);
        ctx.quadraticCurveTo(fCx - 124, sy + 42, fCx - 194, sy + 64);
        ctx.closePath();
        ctx.fill();
        drawGoldClasps(ctx, fCx, sy + 40, 102, "#E4BE46");
        drawTriArcReactor(ctx, fCx, sy + 140, 44, 1);
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        drawInfamousChromeFaceplate(ctx, cx, cy, headW, headH, state);
        const shoulderY = cy + headH * 0.44;
        const sf = finite(state?.sparkFrame, 0);
        const anyCue = hasCue(state, "repulsor_glow") || hasCue(state, "tri_beam") || hasCue(state, "teleport_spark") || hasCue(state, "fork_hand") || hasCue(state, "cloche_hand") || hasCue(state, "hologram_swipe") || hasCue(state, "seated_chill");
        if (!anyCue) return;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        const lh = !state?.hideLeftArm && !state?.leftArm?.hidden ? computeHandFK(cx, shoulderY, -1, state?.leftArm) : null;
        const rh = !state?.hideRightArm && !state?.rightArm?.hidden ? computeHandFK(cx, shoulderY, 1, state?.rightArm) : null;
        if (hasCue(state, "tri_beam")) {
          const ry = shoulderY + 142;
          const glow = ctx.createRadialGradient(cx, ry, 10, cx, ry, 250);
          glow.addColorStop(0, "#FFFFFF");
          glow.addColorStop(0.28, "rgba(180, 252, 255, 0.92)");
          glow.addColorStop(0.58, "rgba(71, 230, 255, 0.48)");
          glow.addColorStop(1, "rgba(24, 160, 255, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, ry, 250, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ECFDFF";
          for (let i = 0; i < 8; i++) {
            const ang = i / 8 * Math.PI * 2 + 0.1;
            const len = i % 2 === 0 ? 225 : 145;
            ctx.save();
            ctx.translate(cx, ry);
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(len, 0);
            ctx.lineTo(0, 10);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          drawTriArcReactor(ctx, cx, ry, 52, 1);
        }
        if (hasCue(state, "repulsor_glow")) {
          for (const h of [rh, lh]) {
            if (!h) continue;
            const pulse = 0.92 + 0.08 * Math.sin(sf * 1.1);
            const ox = h.handX;
            const oy = h.handY;
            const rg = ctx.createRadialGradient(ox, oy, 4, ox, oy, 112 * pulse);
            rg.addColorStop(0, "#FFFFFF");
            rg.addColorStop(0.25, "#E0FBFF");
            rg.addColorStop(0.52, "rgba(71, 230, 255, 0.80)");
            rg.addColorStop(1, "rgba(71, 230, 255, 0)");
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(ox, oy, 112 * pulse, 0, Math.PI * 2);
            ctx.fill();
            oval(ctx, "#FFFFFF", ox, oy, 22, 22);
          }
        }
        if (hasCue(state, "teleport_spark")) {
          const spots = [
            [cx - 210, shoulderY - 30, 12],
            [cx + 225, shoulderY - 12, 14],
            [cx - 235, shoulderY + 135, 10],
            [cx + 230, shoulderY + 125, 12],
            [cx - 120, shoulderY - 140, 9],
            [cx + 150, shoulderY - 120, 11]
          ];
          for (const [sx, sy, sr] of spots) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = "#B8FFD0";
            ctx.beginPath();
            ctx.moveTo(0, -sr * 1.6);
            ctx.lineTo(sr * 0.45, -sr * 0.45);
            ctx.lineTo(sr * 1.6, 0);
            ctx.lineTo(sr * 0.45, sr * 0.45);
            ctx.lineTo(0, sr * 1.6);
            ctx.lineTo(-sr * 0.45, sr * 0.45);
            ctx.lineTo(-sr * 1.6, 0);
            ctx.lineTo(-sr * 0.45, -sr * 0.45);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          if (rh) {
            const g = ctx.createRadialGradient(rh.handX, rh.handY, 4, rh.handX, rh.handY, 96);
            g.addColorStop(0, "#FFFFFF");
            g.addColorStop(0.35, "rgba(86, 255, 148, 0.85)");
            g.addColorStop(1, "rgba(28, 190, 92, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(rh.handX, rh.handY, 96, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (hasCue(state, "fork_hand") && rh) {
          ctx.save();
          ctx.translate(rh.handX, rh.handY);
          ctx.rotate(-0.22);
          const fg = ctx.createLinearGradient(-10, -100, 10, 40);
          fg.addColorStop(0, "#FFFFFF");
          fg.addColorStop(0.55, "#CBD5E1");
          fg.addColorStop(1, "#64748B");
          ctx.fillStyle = fg;
          rrect(ctx, -6, -34, 12, 86, 6);
          ctx.fill();
          rrect(ctx, -18, -56, 36, 28, 10);
          ctx.fill();
          for (const tx of [-14, -5, 5, 14]) {
            rrect(ctx, tx - 2.6, -104, 5.2, 56, 2.5);
            ctx.fill();
          }
          oval(ctx, "#D4DCE4", 0, 6, 17, 13);
          ctx.restore();
        }
        if (hasCue(state, "cloche_hand") && rh) {
          ctx.save();
          const domeX = Math.min(TEX_W2 - 118, Math.max(rh.handX + 46, cx + headW * 0.64));
          const domeY = Math.max(cy + headH * 0.28, rh.handY - 6);
          const shiftX = domeX - rh.handX;
          if (shiftX > 18) {
            ctx.strokeStyle = "#CBD5E1";
            ctx.lineWidth = 10;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(rh.handX, rh.handY);
            ctx.quadraticCurveTo(rh.handX + shiftX * 0.45, rh.handY - 22, domeX, domeY - 2);
            ctx.stroke();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(rh.handX + 4, rh.handY - 3);
            ctx.quadraticCurveTo(rh.handX + shiftX * 0.45, rh.handY - 25, domeX - 2, domeY - 5);
            ctx.stroke();
          }
          ctx.translate(domeX, domeY);
          ctx.rotate(shiftX > 24 ? 0.14 : 0.04);
          oval(ctx, "#94A3B8", 0, 2, 17, 15);
          oval(ctx, "#F8FBFF", -4, -3, 9, 8);
          const dg = ctx.createLinearGradient(-96, 8, 96, 98);
          dg.addColorStop(0, "#FFFFFF");
          dg.addColorStop(0.28, "#DCE5EE");
          dg.addColorStop(0.62, "#8796A6");
          dg.addColorStop(0.88, "#C6D2DE");
          dg.addColorStop(1, "#F8FBFF");
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.arc(0, 92, 94, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.88)";
          ctx.beginPath();
          ctx.ellipse(-38, 44, 22, 34, 0.56, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(220,248,255,0.52)";
          ctx.beginPath();
          ctx.ellipse(26, 42, 10, 24, -0.45, 0, Math.PI * 2);
          ctx.fill();
          rrect(ctx, -106, 88, 212, 18, 8);
          ctx.fillStyle = "#7E8D9C";
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          rrect(ctx, -102, 90, 204, 6, 3);
          ctx.fill();
          ctx.save();
          ctx.translate(-52, 24);
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 18 : 4.5;
            const a = i * Math.PI / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.restore();
          oval(ctx, "#D4DCE4", rh.handX, rh.handY - 2, 19, 13);
        }
        if (hasCue(state, "hologram_swipe") && rh) {
          ctx.save();
          ctx.translate(rh.handX + 26, rh.handY - 12);
          ctx.strokeStyle = "rgba(71, 230, 255, 0.85)";
          ctx.lineWidth = 7;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(-36, 12, 92, -0.75, 0.55);
          ctx.stroke();
          ctx.strokeStyle = "rgba(220, 252, 255, 0.90)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(-36, 12, 78, -0.6, 0.45);
          ctx.stroke();
          ctx.translate(78, -46);
          ctx.rotate(0.26);
          ctx.fillStyle = "rgba(71, 230, 255, 0.30)";
          rrect(ctx, -58, -74, 116, 148, 10);
          ctx.fill();
          ctx.strokeStyle = "#8DF2FF";
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.fillStyle = "#E6FCFF";
          ctx.font = '900 20px "Poppins", Arial, sans-serif';
          ctx.textAlign = "center";
          ctx.fillText("RESUME", 0, -40);
          ctx.fillStyle = "rgba(210, 250, 255, 0.78)";
          for (const ly of [-18, 2, 22, 42]) {
            ctx.fillRect(-40, ly, 80, 6);
          }
          ctx.restore();
        }
        if (hasCue(state, "seated_chill")) {
          const hipY = shoulderY + ADULT_TORSO_H - 22;
          ctx.save();
          for (const s of [-1, 1]) {
            const kx = cx + s * 108;
            const ky = hipY + 34;
            oval(ctx, "rgba(18, 26, 36, 0.34)", kx, ky + 14, 72, 26);
            const kg = ctx.createLinearGradient(kx - 66, ky - 28, kx + 66, ky + 28);
            kg.addColorStop(0, "#EDF2F7");
            kg.addColorStop(0.5, "#B8C4D0");
            kg.addColorStop(1, "#647282");
            oval(ctx, kg, kx, ky, 68, 30);
            oval(ctx, "rgba(255, 255, 255, 0.56)", kx - s * 12, ky - 11, 34, 9, s * -0.08);
            ctx.strokeStyle = "#485463";
            ctx.lineWidth = 4.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(kx, ky + 6, 56, 0.16 * Math.PI, 0.84 * Math.PI);
            ctx.stroke();
          }
          const cg = ctx.createLinearGradient(cx - 178, hipY - 26, cx + 178, hipY + 46);
          cg.addColorStop(0, "#268249");
          cg.addColorStop(0.52, "#1B6B3A");
          cg.addColorStop(1, "#0F4022");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.moveTo(cx - 182, hipY - 12);
          ctx.quadraticCurveTo(cx - 86, hipY + 36, cx, hipY + 18);
          ctx.quadraticCurveTo(cx + 86, hipY + 36, cx + 182, hipY - 12);
          ctx.lineTo(cx + 174, hipY + 26);
          ctx.quadraticCurveTo(cx + 78, hipY + 58, cx, hipY + 38);
          ctx.quadraticCurveTo(cx - 78, hipY + 58, cx - 174, hipY + 26);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#3AA862";
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(cx - 164, hipY - 2);
          ctx.quadraticCurveTo(cx - 78, hipY + 38, cx, hipY + 22);
          ctx.quadraticCurveTo(cx + 78, hipY + 38, cx + 164, hipY - 2);
          ctx.stroke();
          ctx.restore();
          const mugX = cx - 208;
          const mugY = shoulderY + 162;
          ctx.save();
          ctx.strokeStyle = "#7D8B99";
          ctx.lineWidth = 48;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx - 150, shoulderY + 216);
          ctx.quadraticCurveTo(cx - 182, shoulderY + 222, mugX + 8, mugY + 52);
          ctx.stroke();
          ctx.strokeStyle = "#CFD9E3";
          ctx.lineWidth = 34;
          ctx.beginPath();
          ctx.moveTo(cx - 150, shoulderY + 212);
          ctx.quadraticCurveTo(cx - 182, shoulderY + 218, mugX + 8, mugY + 48);
          ctx.stroke();
          ctx.translate(mugX, mugY);
          ctx.rotate(-0.08);
          oval(ctx, "rgba(10, 16, 26, 0.30)", 4, 58, 56, 18);
          const steamShift = Math.sin(sf * 0.45) * 6;
          ctx.strokeStyle = "rgba(235, 248, 255, 0.72)";
          ctx.lineWidth = 5;
          ctx.lineCap = "round";
          for (const sx of [-18, 6, 26]) {
            ctx.beginPath();
            ctx.moveTo(sx, -56);
            ctx.quadraticCurveTo(sx - 10 + steamShift, -78, sx + 6 - steamShift * 0.5, -100);
            ctx.stroke();
          }
          ctx.strokeStyle = "#B88A24";
          ctx.lineWidth = 17;
          ctx.beginPath();
          ctx.arc(-48, 2, 27, Math.PI * 0.55, Math.PI * 1.45);
          ctx.stroke();
          ctx.strokeStyle = "#F0C84D";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(-48, 2, 27, Math.PI * 0.58, Math.PI * 1.42);
          ctx.stroke();
          const mg = ctx.createLinearGradient(-48, -50, 48, 54);
          mg.addColorStop(0, "#F8FBFF");
          mg.addColorStop(0.28, "#D4DCE4");
          mg.addColorStop(0.68, "#8A96A3");
          mg.addColorStop(1, "#E2EAF2");
          ctx.fillStyle = mg;
          rrect(ctx, -48, -50, 96, 104, 14);
          ctx.fill();
          ctx.fillStyle = "#E5B940";
          ctx.fillRect(-48, -42, 96, 10);
          ctx.fillRect(-48, 36, 96, 10);
          ctx.fillStyle = "#FFF1B0";
          ctx.fillRect(-44, -40, 46, 4);
          oval(ctx, "#D4A432", 0, -48, 48, 12);
          oval(ctx, "#3A2218", 0, -49, 41, 8.5);
          oval(ctx, "rgba(255, 255, 255, 0.45)", -14, -50, 14, 3);
          ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
          rrect(ctx, -36, -30, 14, 62, 6);
          ctx.fill();
          ctx.fillStyle = "#1E293B";
          ctx.font = '900 32px "Poppins", Arial, sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("#1", 4, -8);
          ctx.fillStyle = "#A16207";
          ctx.font = '900 21px "Poppins", Arial, sans-serif';
          ctx.fillText("BOSS", 4, 20);
          for (const [fx, fy, fw] of [[-12, 46, 20], [10, 48, 20], [31, 44, 18]]) {
            oval(ctx, "#76828F", fx, fy + 3, fw * 0.65, 11);
            oval(ctx, "#DCE5EE", fx, fy, fw * 0.6, 9.5);
          }
          oval(ctx, "#D4DCE4", -44, -10, 14, 10, -0.35);
          ctx.restore();
          const coinX = cx + 216;
          const coinY = shoulderY + 94;
          const spinScaleX = 0.62 + 0.38 * Math.abs(Math.cos(sf * 0.55));
          ctx.save();
          ctx.strokeStyle = "#707D8C";
          ctx.lineWidth = 48;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx + 150, shoulderY + 214);
          ctx.quadraticCurveTo(cx + 188, shoulderY + 206, coinX - 2, coinY + 86);
          ctx.stroke();
          ctx.strokeStyle = "#CFD9E3";
          ctx.lineWidth = 34;
          ctx.beginPath();
          ctx.moveTo(cx + 150, shoulderY + 210);
          ctx.quadraticCurveTo(cx + 188, shoulderY + 202, coinX - 2, coinY + 82);
          ctx.stroke();
          oval(ctx, "#8A96A3", coinX - 2, coinY + 84, 34, 18);
          oval(ctx, "#E4ECF4", coinX - 2, coinY + 78, 30, 14);
          for (const [fx, fy, rot] of [[-24, 68, -0.38], [-8, 62, -0.1], [10, 62, 0.14], [24, 70, 0.42]]) {
            ctx.save();
            ctx.translate(coinX + fx, coinY + fy);
            ctx.rotate(rot);
            oval(ctx, "#D4DCE4", 0, 0, 9, 17);
            oval(ctx, "#F8FBFF", -2, -5, 4, 7);
            ctx.restore();
          }
          oval(ctx, "rgba(71, 230, 255, 0.52)", coinX - 2, coinY + 74, 22, 7);
          const hg = ctx.createRadialGradient(coinX, coinY, 6, coinX, coinY, 82);
          hg.addColorStop(0, "rgba(224, 253, 255, 0.92)");
          hg.addColorStop(0.38, "rgba(71, 230, 255, 0.62)");
          hg.addColorStop(0.75, "rgba(38, 178, 255, 0.22)");
          hg.addColorStop(1, "rgba(24, 130, 220, 0)");
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(coinX, coinY, 82, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(180, 248, 255, 0.90)";
          ctx.lineWidth = 4.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(coinX, coinY, 56, -0.62, 0.62);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(coinX, coinY, 56, Math.PI - 0.62, Math.PI + 0.62);
          ctx.stroke();
          ctx.strokeStyle = "#47E6FF";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(coinX, coinY, 68, -0.4, 0.35);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(coinX, coinY, 68, Math.PI - 0.4, Math.PI + 0.35);
          ctx.stroke();
          ctx.save();
          ctx.translate(coinX, coinY);
          ctx.rotate(-0.14);
          ctx.scale(spinScaleX, 1);
          oval(ctx, "#606E7D", 5, 0, 38, 38);
          const coinG = ctx.createLinearGradient(-34, -34, 34, 34);
          coinG.addColorStop(0, "#F8FBFF");
          coinG.addColorStop(0.5, "#B2C0CE");
          coinG.addColorStop(1, "#6E7C8B");
          oval(ctx, coinG, 0, 0, 36, 36);
          oval(ctx, "#102836", 0, 0, 27, 27);
          oval(ctx, "#47E6FF", 0, 0, 22, 22);
          pathFill(ctx, "#ECFDFF", "M-16 -8 L16 -8 L0 17 Z");
          ctx.restore();
          ctx.save();
          ctx.translate(coinX - 38, coinY - 40);
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 15 : 4;
            const a = i * Math.PI / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.restore();
        }
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW = ADULT_TORSO_W) {
        ctx.save();
        const hw = headW * 1.24;
        const hh = headH * 1.24;
        for (const fx of [-138, -72, 0, 72, 138]) {
          ctx.strokeStyle = "#0B2E18";
          ctx.lineWidth = 14;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx + fx * 0.72, shoulderY + 56);
          ctx.quadraticCurveTo(cx + fx * 1.12, shoulderY + 235, cx + fx * 1.38, shoulderY + 485);
          ctx.stroke();
          ctx.strokeStyle = "#268249";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(cx + fx * 0.72 - 9, shoulderY + 62);
          ctx.quadraticCurveTo(cx + fx * 1.12 - 12, shoulderY + 235, cx + fx * 1.38 - 14, shoulderY + 482);
          ctx.stroke();
        }
        for (const s of [-1, 1]) {
          const px = cx + s * torsoW * 0.62;
          const py = shoulderY + 44;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(s * 0.34);
          oval(ctx, "rgba(6, 20, 12, 0.42)", s * -4, 12, 74, 46);
          const pg = ctx.createLinearGradient(-72, -38, 72, 42);
          pg.addColorStop(0, "#F8FBFF");
          pg.addColorStop(0.3, "#CFD9E3");
          pg.addColorStop(0.7, "#8694A3");
          pg.addColorStop(1, "#515E6C");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.ellipse(0, 0, 74, 44, 0, Math.PI * 0.88, Math.PI * 2.12);
          ctx.quadraticCurveTo(0, 42, -70, 16);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#485463";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(0, 4, 52, 27, 0, Math.PI * 1.05, Math.PI * 1.95);
          ctx.stroke();
          ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
          ctx.beginPath();
          ctx.ellipse(-16, -20, 34, 9, -0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(71, 230, 255, 0.75)";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(0, -2, 68, 38, 0, Math.PI * 1.15, Math.PI * 1.55);
          ctx.stroke();
          ctx.restore();
        }
        const gw = hw * 0.6;
        const gy = shoulderY + 46;
        pathFill(ctx, "#0B2C16", `M${cx - gw * 0.56} ${gy - 4} Q${cx} ${gy + 44} ${cx + gw * 0.56} ${gy - 4} L${cx + gw * 0.48} ${gy + 48} Q${cx} ${gy + 72} ${cx - gw * 0.48} ${gy + 48} Z`);
        const ng = ctx.createLinearGradient(cx - gw * 0.5, gy, cx + gw * 0.5, gy + 48);
        ng.addColorStop(0, "#F1F5F9");
        ng.addColorStop(0.32, "#CBD5E1");
        ng.addColorStop(0.68, "#8895A5");
        ng.addColorStop(1, "#5C6978");
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.moveTo(cx - gw * 0.5, gy + 2);
        ctx.quadraticCurveTo(cx, gy + 30, cx + gw * 0.5, gy + 2);
        ctx.lineTo(cx + gw * 0.42, gy + 42);
        ctx.quadraticCurveTo(cx, gy + 64, cx - gw * 0.42, gy + 42);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#485463";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx, gy + 16);
        ctx.lineTo(cx, gy + 54);
        ctx.stroke();
        ctx.fillStyle = "#47E6FF";
        rrect(ctx, cx - 22, gy + 28, 44, 7, 3.5);
        ctx.fill();
        for (const s of [-1, 1]) {
          oval(ctx, "#4A5666", cx + s * gw * 0.3, gy + 28, 6, 6);
          oval(ctx, "#F8FBFF", cx + s * gw * 0.3 - 1.5, gy + 26.5, 2.5, 2.5);
        }
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.5, shoulderY + 46);
        ctx.quadraticCurveTo(cx - hw * 0.53, headCy - hh * 0.43, cx, headCy - hh * 0.51);
        ctx.quadraticCurveTo(cx + hw * 0.53, headCy - hh * 0.43, cx + hw * 0.5, shoulderY + 46);
        ctx.quadraticCurveTo(cx, shoulderY + 72, cx - hw * 0.5, shoulderY + 46);
        ctx.closePath();
        ctx.clip();
        pathFill(
          ctx,
          "rgba(9, 36, 20, 0.46)",
          `M${cx + hw * 0.06} ${headCy - hh * 0.54} L${cx + hw * 0.58} ${headCy - hh * 0.54} L${cx + hw * 0.58} ${shoulderY + 84} L${cx + hw * 0.04} ${shoulderY + 84} Q${cx + hw * 0.24} ${headCy} ${cx + hw * 0.06} ${headCy - hh * 0.54} Z`
        );
        ctx.strokeStyle = "#0D371D";
        ctx.lineWidth = 18;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.19, headCy - hh * 0.4);
        ctx.quadraticCurveTo(cx - hw * 0.28, headCy + 6, cx - hw * 0.3, shoulderY + 44);
        ctx.moveTo(cx + hw * 0.19, headCy - hh * 0.4);
        ctx.quadraticCurveTo(cx + hw * 0.28, headCy + 6, cx + hw * 0.3, shoulderY + 44);
        ctx.stroke();
        ctx.strokeStyle = "#2E9254";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.13, headCy - hh * 0.38);
        ctx.quadraticCurveTo(cx - hw * 0.18, headCy + 8, cx - hw * 0.18, shoulderY + 42);
        ctx.stroke();
        ctx.strokeStyle = "#42B46E";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(cx, headCy + hh * 0.04, hw * 0.44, Math.PI * 1.12, Math.PI * 1.56);
        ctx.stroke();
        ctx.strokeStyle = "#0C311A";
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.42, shoulderY + 18);
        ctx.quadraticCurveTo(cx, shoulderY + 58, cx + hw * 0.42, shoulderY + 18);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
    },
    // 2. TONY STARK / TONY A.I. (Goatee, swept dark hair, cues: coma_gown, hologram)
    tony_ai: {
      height: 1.76,
      emissiveLift: 0.14,
      skinColor: "#E0AE88",
      eyeColor: "#4A3222",
      browColor: "#1F1714",
      torsoColor: "#252A34",
      sleeveColor: "#252A34",
      gloveColor: "#E0AE88",
      pantsColor: "#1F232C",
      bootColor: "#16181E",
      drawAura(ctx, cx, headCy, state) {
        if (!hasCue(state, "hologram")) return;
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        const hg = ctx.createRadialGradient(cx, shoulderY + 40, 28, cx, shoulderY + 40, 320);
        hg.addColorStop(0, "rgba(120, 244, 255, 0.48)");
        hg.addColorStop(0.55, "rgba(56, 208, 255, 0.22)");
        hg.addColorStop(1, "rgba(18, 128, 208, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, shoulderY + 40, 320, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#E0AE88", "#BE8D68", 68);
        traceTorsoPoly(ctx, fCx, sy, hipY);
        const sg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        sg.addColorStop(0, "#333A48");
        sg.addColorStop(0.65, "#252A34");
        sg.addColorStop(1, "#171B22");
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        ctx.clip();
        pathFill(ctx, "#3A4252", `M${fCx - 54} ${sy} L${fCx + 54} ${sy} L${fCx + 42} ${hipY + 18} L${fCx - 42} ${hipY + 18} Z`);
        const ag = ctx.createRadialGradient(fCx, sy + 112, 2, fCx, sy + 112, 42);
        ag.addColorStop(0, "#FFFFFF");
        ag.addColorStop(0.38, "#47E6FF");
        ag.addColorStop(1, "rgba(71, 230, 255, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(fCx, sy + 112, 42, 0, Math.PI * 2);
        ctx.fill();
        oval(ctx, "#D4FBFF", fCx, sy + 112, 16, 16);
        ctx.fillStyle = "#9C2C32";
        ctx.fillRect(fCx - 60, sy + 6, 8, hipY - sy + 10);
        ctx.fillRect(fCx + 52, sy + 6, 8, hipY - sy + 10);
        ctx.restore();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        drawGoateeSet(ctx, cx, cy, headW, headH, "#221814", false);
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#221814";
        ctx.beginPath();
        ctx.moveTo(-headW * 0.5, -headH * 0.02);
        ctx.quadraticCurveTo(-headW * 0.56, -headH * 0.44, -headW * 0.24, -headH * 0.59);
        ctx.lineTo(-headW * 0.06, -headH * 0.68);
        ctx.quadraticCurveTo(headW * 0.22, -headH * 0.68, headW * 0.42, -headH * 0.48);
        ctx.quadraticCurveTo(headW * 0.56, -headH * 0.3, headW * 0.5, -headH * 0.02);
        ctx.lineTo(headW * 0.42, -headH * 0.24);
        ctx.quadraticCurveTo(headW * 0.14, -headH * 0.36, -headW * 0.14, -headH * 0.3);
        ctx.quadraticCurveTo(-headW * 0.34, -headH * 0.36, -headW * 0.44, -headH * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#4A362C";
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-headW * 0.24, -headH * 0.46);
        ctx.quadraticCurveTo(headW * 0.02, -headH * 0.6, headW * 0.28, -headH * 0.42);
        ctx.stroke();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        const shoulderY = cy + headH * 0.44;
        const hipY = shoulderY + ADULT_TORSO_H - 22;
        if (hasCue(state, "coma_gown")) {
          ctx.save();
          const eyeY = cy - headH * 0.04;
          const eyeRx = headW * 0.195;
          const eyeRy = eyeRx * 1.18;
          const spacing = eyeRx * 1.84;
          const leftX = cx - spacing * 0.5;
          const rightX = cx + spacing * 0.5;
          for (const ex of [leftX, rightX]) {
            oval(ctx, "#E0AE88", ex, eyeY, eyeRx * 1.06, eyeRy * 1.06);
            ctx.strokeStyle = "#3A2218";
            ctx.lineWidth = 7;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(ex, eyeY - eyeRy * 0.05, eyeRx * 0.58, 0.18 * Math.PI, 0.82 * Math.PI);
            ctx.stroke();
          }
          ctx.fillStyle = "#1F1714";
          for (const s of [-1, 1]) {
            ctx.save();
            ctx.translate(cx + s * spacing * 0.5, eyeY - eyeRy * 1.05);
            ctx.rotate(s * 0.14);
            rrect(ctx, -eyeRx * 0.44, -8, eyeRx * 0.88, 16, 7);
            ctx.fill();
            ctx.restore();
          }
          oval(ctx, "#E0AE88", cx, cy + headH * 0.275, headW * 0.15, headH * 0.075);
          oval(ctx, "#6A3230", cx, cy + headH * 0.275, headW * 0.055, headH * 0.036);
          undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
          traceTorsoPoly(ctx, cx, shoulderY, hipY + 95, ADULT_TORSO_W * 1.06);
          const gg = ctx.createLinearGradient(cx - 170, shoulderY, cx + 170, hipY + 95);
          gg.addColorStop(0, "#A9D8F2");
          gg.addColorStop(0.55, "#88BFE0");
          gg.addColorStop(1, "#649CC2");
          ctx.fillStyle = gg;
          ctx.fill();
          ctx.save();
          traceTorsoPoly(ctx, cx, shoulderY, hipY + 95, ADULT_TORSO_W * 1.06);
          ctx.clip();
          pathFill(ctx, "#E0AE88", `M${cx - 56} ${shoulderY - 8} L${cx + 56} ${shoulderY - 8} L${cx} ${shoulderY + 56} Z`);
          ctx.strokeStyle = "#5B92B8";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx - 56, shoulderY - 4);
          ctx.lineTo(cx, shoulderY + 56);
          ctx.lineTo(cx + 56, shoulderY - 4);
          ctx.moveTo(cx - 72, shoulderY + 130);
          ctx.quadraticCurveTo(cx - 66, shoulderY + 250, cx - 86, hipY + 86);
          ctx.moveTo(cx + 72, shoulderY + 130);
          ctx.quadraticCurveTo(cx + 66, shoulderY + 250, cx + 86, hipY + 86);
          ctx.stroke();
          for (const [px, py, col] of [[cx - 52, shoulderY + 114, "#E85656"], [cx + 52, shoulderY + 118, "#4CC46E"]]) {
            oval(ctx, "#F8FAFC", px, py, 14, 14);
            oval(ctx, col, px, py, 6, 6);
          }
          ctx.restore();
          ctx.restore();
        }
        if (hasCue(state, "hologram")) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalCompositeOperation = "source-atop";
          ctx.fillStyle = "rgba(42, 206, 255, 0.56)";
          ctx.fillRect(0, 0, TEX_W2, TEX_H2);
          const flicker = 0.08 + 0.06 * Math.sin(finite(state?.sparkFrame, 0) * 1.3);
          const vg = ctx.createLinearGradient(0, 0, 0, TEX_H2);
          vg.addColorStop(0, `rgba(210, 252, 255, ${0.34 + flicker})`);
          vg.addColorStop(0.55, "rgba(71, 230, 255, 0.14)");
          vg.addColorStop(1, "rgba(18, 124, 188, 0.48)");
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, TEX_W2, TEX_H2);
          const offset = finite(state?.sparkFrame, 0) * 3 % 14;
          ctx.fillStyle = "rgba(14, 72, 112, 0.30)";
          for (let y = offset; y < TEX_H2; y += 14) {
            ctx.fillRect(0, y, TEX_W2, 4);
          }
          ctx.fillStyle = "rgba(218, 252, 255, 0.24)";
          for (let y = offset + 5; y < TEX_H2; y += 28) {
            ctx.fillRect(0, y, TEX_W2, 2.5);
          }
          ctx.restore();
        }
      }
    },
    // 3. MARIA HILL (S.H.I.E.L.D. Dark Navy Tactical Suit, Silver Eagle Badge, Dark Brunette Bob)
    maria_hill: {
      height: 1.7,
      skinColor: "#E6B494",
      eyeColor: "#3B5E78",
      browColor: "#241C1A",
      torsoColor: "#1E2B3D",
      beltColor: "#141C28",
      buckleColor: "#9BA7B4",
      sleeveColor: "#1E2B3D",
      gloveColor: "#2A3442",
      pantsColor: "#182232",
      bootColor: "#111722",
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#E6B494", "#C69274", 62);
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
        const g = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        g.addColorStop(0, "#2A3C54");
        g.addColorStop(0.55, "#1E2B3D");
        g.addColorStop(1, "#121B28");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
        ctx.clip();
        ctx.fillStyle = "#16202E";
        rrect(ctx, fCx - 66, sy - 14, 132, 34, 12);
        ctx.fill();
        ctx.strokeStyle = "#485C75";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fCx, sy + 18);
        ctx.lineTo(fCx, hipY - 34);
        ctx.stroke();
        ctx.fillStyle = "#2E3F56";
        for (const s of [-1, 1]) {
          pathFill(ctx, "#2E3F56", `M${fCx + s * 165} ${sy + 6} L${fCx + s * 76} ${sy + 14} L${fCx + s * 66} ${sy + 64} L${fCx + s * 168} ${sy + 52} Z`);
          ctx.fillStyle = "#CBD5E1";
          rrect(ctx, fCx + s * 116 - 14, sy + 20, 28, 12, 4);
          ctx.fill();
          ctx.fillStyle = "#151F2D";
          ctx.fillRect(fCx + s * 74 - 10, sy + 52, 20, hipY - sy - 80);
        }
        const by = hipY - 38;
        ctx.fillStyle = "#101722";
        ctx.fillRect(fCx - 175, by, 350, 38);
        ctx.fillStyle = "#2D394A";
        for (const px of [-114, -68, 48, 94]) {
          rrect(ctx, fCx + px, by - 4, 34, 42, 6);
          ctx.fill();
        }
        ctx.fillStyle = "#CBD5E1";
        rrect(ctx, fCx - 24, by - 4, 48, 42, 6);
        ctx.fill();
        const bx = fCx + 52;
        const bcy = sy + 108;
        oval(ctx, "#CBD5E1", bx, bcy, 28, 28);
        oval(ctx, "#1E2B3D", bx, bcy, 23, 23);
        pathFill(
          ctx,
          "#F1F5F9",
          `M${bx} ${bcy - 14} L${bx + 4} ${bcy - 6} L${bx + 18} ${bcy - 4} L${bx + 10} ${bcy + 2} L${bx + 15} ${bcy + 10} L${bx} ${bcy + 5} L${bx - 15} ${bcy + 10} L${bx - 10} ${bcy + 2} L${bx - 18} ${bcy - 4} L${bx - 4} ${bcy - 6} Z`
        );
        ctx.restore();
        ctx.restore();
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.translate(cx, cy);
        const hCol = "#261B18";
        const hLit = "#4A362E";
        ctx.fillStyle = hCol;
        ctx.beginPath();
        ctx.moveTo(-headW * 0.54, headH * 0.24);
        ctx.quadraticCurveTo(-headW * 0.59, -headH * 0.44, -headW * 0.08, -headH * 0.57);
        ctx.quadraticCurveTo(headW * 0.58, -headH * 0.54, headW * 0.55, headH * 0.14);
        ctx.lineTo(headW * 0.44, headH * 0.16);
        ctx.quadraticCurveTo(headW * 0.46, -headH * 0.24, headW * 0.16, -headH * 0.34);
        ctx.quadraticCurveTo(-headW * 0.12, -headH * 0.22, -headW * 0.4, -headH * 0.28);
        ctx.lineTo(-headW * 0.44, headH * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hLit;
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-headW * 0.3, -headH * 0.44);
        ctx.quadraticCurveTo(0, -headH * 0.54, headW * 0.26, -headH * 0.42);
        ctx.stroke();
        ctx.strokeStyle = "#485C75";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(headW * 0.46, headH * 0.08);
        ctx.quadraticCurveTo(headW * 0.38, headH * 0.24, headW * 0.24, headH * 0.27);
        ctx.stroke();
        oval(ctx, "#47E6FF", headW * 0.24, headH * 0.27, 4.5, 4.5);
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "#261B18";
        rrect(ctx, cx - headW * 0.52, headCy - headH * 0.5, headW * 1.04, headH * 0.78, headW * 0.32);
        ctx.fill();
        ctx.restore();
      }
    },
    // 4. DIABLO (Emerald & Plum High-Collared Alchemist Robe, Vial Bandolier, Pointed Goatee)
    diablo: {
      height: 1.78,
      skinColor: "#D6A17E",
      eyeColor: "#46A85C",
      browColor: "#241918",
      torsoColor: "#2A5936",
      beltColor: "#592A5E",
      buckleColor: "#D8B044",
      sleeveColor: "#2A5936",
      gloveColor: "#592A5E",
      pantsColor: "#1E3F27",
      bootColor: "#3D1D42",
      drawAura(ctx, cx, headCy, state) {
        if (state?.view === "back") return;
        const sy = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        pathFill(
          ctx,
          "#592A5E",
          `M${cx - 210} ${sy + 48} L${cx - 255} ${sy - 135} L${cx - 115} ${sy - 46} L${cx + 115} ${sy - 46} L${cx + 255} ${sy - 135} L${cx + 210} ${sy + 48} Z`
        );
        pathFill(
          ctx,
          "#2A5936",
          `M${cx - 188} ${sy + 44} L${cx - 224} ${sy - 104} L${cx - 98} ${sy - 34} L${cx + 98} ${sy - 34} L${cx + 224} ${sy - 104} L${cx + 188} ${sy + 44} Z`
        );
        ctx.strokeStyle = "#D8B044";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - 250, sy - 130);
        ctx.lineTo(cx - 115, sy - 46);
        ctx.moveTo(cx + 250, sy - 130);
        ctx.lineTo(cx + 115, sy - 46);
        ctx.stroke();
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#D6A17E", "#B88462", 64);
        traceTorsoPoly(ctx, fCx, sy, hipY);
        const rg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        rg.addColorStop(0, "#346D42");
        rg.addColorStop(0.6, "#2A5936");
        rg.addColorStop(1, "#1C3B24");
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        ctx.clip();
        pathFill(ctx, "#592A5E", `M${fCx - 76} ${sy} L${fCx + 76} ${sy} L${fCx + 52} ${hipY + 20} L${fCx - 52} ${hipY + 20} Z`);
        ctx.strokeStyle = "#D8B044";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(fCx - 76, sy + 4);
        ctx.lineTo(fCx - 52, hipY + 18);
        ctx.moveTo(fCx + 76, sy + 4);
        ctx.lineTo(fCx + 52, hipY + 18);
        ctx.stroke();
        ctx.save();
        ctx.translate(fCx, sy + 132);
        ctx.rotate(-0.62);
        ctx.fillStyle = "#3E261B";
        rrect(ctx, -220, -18, 440, 36, 8);
        ctx.fill();
        for (const vx of [-110, -55, 0, 55, 110]) {
          ctx.fillStyle = "#1E3A2A";
          rrect(ctx, vx - 12, -32, 24, 58, 9);
          ctx.fill();
          ctx.fillStyle = "#4CFF7A";
          rrect(ctx, vx - 8, -10, 16, 32, 6);
          ctx.fill();
          oval(ctx, "#DCFFE4", vx - 3, 2, 3, 11);
          ctx.fillStyle = "#B88A52";
          rrect(ctx, vx - 9, -39, 18, 11, 3);
          ctx.fill();
        }
        ctx.restore();
        const by = hipY - 38;
        ctx.fillStyle = "#481F4D";
        ctx.fillRect(fCx - 180, by, 360, 40);
        oval(ctx, "#D8B044", fCx, by + 18, 24, 24);
        oval(ctx, "#4CFF7A", fCx, by + 18, 10, 10);
        ctx.restore();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        drawGoateeSet(ctx, cx, cy, headW, headH, "#221818", true);
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#221818";
        ctx.beginPath();
        ctx.moveTo(-headW * 0.5, -headH * 0.04);
        ctx.quadraticCurveTo(-headW * 0.54, -headH * 0.5, 0, -headH * 0.58);
        ctx.quadraticCurveTo(headW * 0.54, -headH * 0.5, headW * 0.5, -headH * 0.04);
        ctx.lineTo(headW * 0.42, -headH * 0.24);
        ctx.quadraticCurveTo(headW * 0.16, -headH * 0.4, 0, -headH * 0.22);
        ctx.quadraticCurveTo(-headW * 0.16, -headH * 0.4, -headW * 0.42, -headH * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back" || !hasCue(state, "green_vial")) return;
        const shoulderY = cy + headH * 0.44;
        const rh = !state?.hideRightArm && !state?.rightArm?.hidden ? computeHandFK(cx, shoulderY, 1, state?.rightArm) : null;
        if (!rh) return;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        ctx.translate(rh.handX, rh.handY - 12);
        ctx.rotate(-0.18);
        const gg = ctx.createRadialGradient(0, -18, 6, 0, -18, 86);
        gg.addColorStop(0, "rgba(216, 255, 224, 0.90)");
        gg.addColorStop(0.45, "rgba(76, 255, 122, 0.55)");
        gg.addColorStop(1, "rgba(24, 180, 68, 0)");
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(0, -18, 86, 0, Math.PI * 2);
        ctx.fill();
        oval(ctx, "#1B442A", 0, -8, 34, 34);
        oval(ctx, "#4CFF7A", 0, -4, 28, 28);
        oval(ctx, "#C8FFD4", -8, -14, 7, 7);
        oval(ctx, "#DCFFE4", 9, -6, 5, 5);
        ctx.fillStyle = "#2E6A44";
        rrect(ctx, -11, -56, 22, 26, 5);
        ctx.fill();
        ctx.fillStyle = "#C49558";
        rrect(ctx, -10, -68, 20, 14, 4);
        ctx.fill();
        oval(ctx, "rgba(255,255,255,0.65)", -12, -14, 7, 13, 0.35);
        oval(ctx, "#592A5E", -10, 6, 17, 11, -0.2);
        oval(ctx, "#592A5E", 10, 6, 15, 10, 0.2);
        ctx.restore();
      }
    },
    // 5. THE THING (Wide Cracked Rocky Orange-Ochre Plates, Blue Trunks w/ Black Belt, Full Rocky Back)
    the_thing: {
      height: 1.94,
      skinColor: "#D97828",
      eyeColor: "#4D9EFF",
      browColor: "#632B0C",
      torsoColor: "#D97828",
      sleeveColor: "#C86A1E",
      gloveColor: "#A64E15",
      pantsColor: "#23599C",
      bootColor: "#A64E15",
      drawAura(ctx, cx, headCy, state) {
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        for (const s of [-1, 1]) {
          oval(ctx, "#A64E15", cx + s * (ADULT_TORSO_W * 0.54), shoulderY + 38, 60, 52);
          oval(ctx, "#D97828", cx + s * (ADULT_TORSO_W * 0.53), shoulderY + 34, 52, 44);
        }
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        eraseOuterEars(ctx, cx, cy, headW, headH, 0.5, 0.11, 0.14);
        ctx.save();
        const rg = ctx.createRadialGradient(cx - headW * 0.14, cy - headH * 0.18, headW * 0.06, cx, cy, headW * 0.58);
        rg.addColorStop(0, "#F09B44");
        rg.addColorStop(0.62, "#D97828");
        rg.addColorStop(1, "#A64E15");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.53, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.clip();
        const facets = [
          [-0.48, -0.44, -0.14, -0.54, 0.06, -0.3, -0.34, -0.29, "#EE9A48"],
          [0.1, -0.52, 0.48, -0.42, 0.34, -0.29, 0.04, -0.3, "#C4631D"],
          [-0.5, 0.16, -0.26, 0.12, -0.18, 0.42, -0.46, 0.38, "#B85918"],
          [0.24, 0.12, 0.5, 0.16, 0.44, 0.4, 0.18, 0.46, "#A64E15"],
          [-0.18, 0.32, 0.2, 0.32, 0.24, 0.54, -0.22, 0.54, "#E28430"]
        ];
        for (const [x1, y1, x2, y2, x3, y3, x4, y4, col] of facets) {
          pathFill(
            ctx,
            col,
            `M${cx + headW * x1} ${cy + headH * y1} L${cx + headW * x2} ${cy + headH * y2} L${cx + headW * x3} ${cy + headH * y3} L${cx + headW * x4} ${cy + headH * y4} Z`
          );
        }
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.5, cy - headH * 0.29);
        ctx.lineTo(cx + headW * 0.5, cy - headH * 0.29);
        ctx.moveTo(cx - headW * 0.04, cy - headH * 0.54);
        ctx.lineTo(cx + headW * 0.02, cy - headH * 0.29);
        ctx.moveTo(cx - headW * 0.34, cy + headH * 0.26);
        ctx.lineTo(cx - headW * 0.14, cy + headH * 0.5);
        ctx.moveTo(cx + headW * 0.32, cy + headH * 0.24);
        ctx.lineTo(cx + headW * 0.14, cy + headH * 0.5);
        ctx.stroke();
        ctx.restore();
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        pathFill(
          ctx,
          "#A64E15",
          `M${cx - headW * 0.48} ${cy - headH * 0.31} L${cx - headW * 0.32} ${cy - headH * 0.5} L${cx} ${cy - headH * 0.43} L${cx + headW * 0.32} ${cy - headH * 0.5} L${cx + headW * 0.48} ${cy - headH * 0.31} L${cx + headW * 0.34} ${cy - headH * 0.28} L${cx} ${cy - headH * 0.27} L${cx - headW * 0.34} ${cy - headH * 0.28} Z`
        );
        pathFill(
          ctx,
          "#EE9A48",
          `M${cx - headW * 0.38} ${cy - headH * 0.37} L${cx - headW * 0.22} ${cy - headH * 0.46} L${cx + headW * 0.22} ${cy - headH * 0.46} L${cx + headW * 0.38} ${cy - headH * 0.37} L${cx} ${cy - headH * 0.32} Z`
        );
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.02, cy - headH * 0.45);
        ctx.lineTo(cx + headW * 0.02, cy - headH * 0.29);
        ctx.stroke();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        if (state?.blinkState === 1) {
          const eyeY = cy - headH * 0.04;
          const eyeRx = headW * 0.195;
          const eyeRy = eyeRx * 1.18;
          const spacing = eyeRx * 1.84;
          ctx.save();
          for (const s of [-1, 1]) {
            const ex = cx + s * spacing * 0.5;
            oval(ctx, "#EE9A48", ex, eyeY + 2, eyeRx * 0.88, eyeRy * 0.58);
            ctx.strokeStyle = "#4A2008";
            ctx.lineWidth = 9;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(ex - eyeRx * 0.72, eyeY + eyeRy * 0.04);
            ctx.quadraticCurveTo(ex, eyeY + eyeRy * 0.24, ex + eyeRx * 0.72, eyeY + eyeRy * 0.04);
            ctx.stroke();
            ctx.save();
            ctx.translate(ex, eyeY - eyeRy * 0.62);
            ctx.rotate(s * (state?.expression === "angry" ? 0.2 : -0.05));
            ctx.fillStyle = "#5C2A0E";
            rrect(ctx, -eyeRx * 0.56, -11, eyeRx * 1.12, 22, 8);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
        const shoulderY = cy + headH * 0.44;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        if (!state?.hideLeftArm && !state?.leftArm?.hidden) {
          const lh = computeHandFK(cx, shoulderY, -1, state?.leftArm);
          const lOpen = state?.leftArm?.hand === "open" || state?.leftArm?.hand === "panic";
          drawThingRockyArm(ctx, lh, -1, lOpen);
        }
        if (!state?.hideRightArm && !state?.rightArm?.hidden) {
          const rh = computeHandFK(cx, shoulderY, 1, state?.rightArm);
          const rOpen = state?.rightArm?.hand === "open" || state?.rightArm?.hand === "panic";
          drawThingRockyArm(ctx, rh, 1, rOpen);
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.12);
        const g = ctx.createLinearGradient(fCx - 190, sy, fCx + 190, hipY);
        g.addColorStop(0, "#EE9944");
        g.addColorStop(0.55, "#D97828");
        g.addColorStop(1, "#A64E15");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.12);
        ctx.clip();
        const plates = [
          [-174, 14, 162, 94, "#E28332"],
          [10, 14, 162, 94, "#C7691E"],
          [-154, 120, 142, 62, "#D47524"],
          [10, 120, 142, 62, "#B85918"],
          [-142, 194, 130, 56, "#BE601C"],
          [10, 194, 130, 56, "#A64E15"]
        ];
        for (const [ox, oy, pw, ph, col] of plates) {
          ctx.fillStyle = col;
          rrect(ctx, fCx + ox, sy + oy, pw, ph, 16);
          ctx.fill();
          ctx.strokeStyle = "#5C2A0E";
          ctx.lineWidth = 6.5;
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255, 224, 180, 0.25)";
        rrect(ctx, fCx - 154, sy + 24, 96, 18, 6);
        ctx.fill();
        rrect(ctx, fCx + 28, sy + 24, 96, 18, 6);
        ctx.fill();
        ctx.fillStyle = "#23599C";
        ctx.fillRect(fCx - 210, hipY - 48, 420, 74);
        ctx.fillStyle = "#161A22";
        ctx.fillRect(fCx - 210, hipY - 54, 420, 26);
        ctx.fillStyle = "#CBD5E1";
        rrect(ctx, fCx - 28, hipY - 58, 56, 34, 6);
        ctx.fill();
        ctx.fillStyle = "#161A22";
        rrect(ctx, fCx - 14, hipY - 48, 28, 14, 3);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, torsoW = ADULT_TORSO_W, state = {}) {
        const hipY = shoulderY + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW * 1.12);
        const bg = ctx.createLinearGradient(cx - 190, shoulderY, cx + 190, hipY);
        bg.addColorStop(0, "#E48532");
        bg.addColorStop(0.6, "#C86A1E");
        bg.addColorStop(1, "#9A4712");
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, cx, shoulderY, hipY, torsoW * 1.12);
        ctx.clip();
        const backPlates = [
          [-174, 16, 160, 108, "#D97828"],
          [14, 16, 160, 108, "#BE601C"],
          [-162, 138, 148, 102, "#C4631D"],
          [14, 138, 148, 102, "#A64E15"]
        ];
        for (const [ox, oy, pw, ph, col] of backPlates) {
          ctx.fillStyle = col;
          rrect(ctx, cx + ox, shoulderY + oy, pw, ph, 16);
          ctx.fill();
          ctx.strokeStyle = "#5C2A0E";
          ctx.lineWidth = 6.5;
          ctx.stroke();
        }
        ctx.fillStyle = "#23599C";
        ctx.fillRect(cx - 210, hipY - 48, 420, 74);
        ctx.fillStyle = "#161A22";
        ctx.fillRect(cx - 210, hipY - 54, 420, 26);
        ctx.restore();
        if (!state?.hideLeftArm && !state?.leftArm?.hidden && state?.leftArm) {
          const lh = computeHandFK(cx, shoulderY, -1, state.leftArm, true);
          drawThingRockyArm(ctx, lh, -1, state.leftArm.hand === "open" || state.leftArm.hand === "panic");
        }
        if (!state?.hideRightArm && !state?.rightArm?.hidden && state?.rightArm) {
          const rh = computeHandFK(cx, shoulderY, 1, state.rightArm, true);
          drawThingRockyArm(ctx, rh, 1, state.rightArm.hand === "open" || state.rightArm.hand === "panic");
        }
        eraseOuterEars(ctx, cx, headCy, headW, headH, 0.5, 0.11, 0.14);
        oval(ctx, "#C86A1E", cx, headCy, headW * 0.54, headH * 0.52);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, headCy, headW * 0.54, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = "#5C2A0E";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.5, headCy - headH * 0.1);
        ctx.lineTo(cx + headW * 0.5, headCy - headH * 0.04);
        ctx.moveTo(cx - headW * 0.06, headCy - headH * 0.52);
        ctx.lineTo(cx + headW * 0.04, headCy + headH * 0.52);
        ctx.moveTo(cx - headW * 0.42, headCy + headH * 0.24);
        ctx.lineTo(cx + headW * 0.44, headCy + headH * 0.18);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
    },
    // 6. THE HOOD (Crimson Mystic Hooded Cloak #A61C24, Charcoal Jacket, Stubble, Twin Silver Pistols)
    the_hood: {
      height: 1.76,
      skinColor: "#D8A180",
      eyeColor: "#4A2E20",
      browColor: "#241914",
      hood: { color: "#A61C24", innerShadow: "#320A0E" },
      cape: {
        color: "#A61C24",
        backColor: "#631016",
        frontDrapes: true,
        clasps: false
      },
      torsoColor: "#2D3138",
      beltColor: "#1D1F24",
      buckleColor: "#8A94A0",
      sleeveColor: "#2D3138",
      gloveColor: "#D8A180",
      pantsColor: "#242A36",
      bootColor: "#16181C",
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        const jg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        jg.addColorStop(0, "#3A404A");
        jg.addColorStop(0.65, "#2D3138");
        jg.addColorStop(1, "#1E2228");
        ctx.fillStyle = jg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        ctx.clip();
        pathFill(ctx, "#525864", `M${fCx - 48} ${sy} L${fCx + 48} ${sy} L${fCx + 38} ${hipY + 18} L${fCx - 38} ${hipY + 18} Z`);
        ctx.strokeStyle = "#8C96A3";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fCx - 48, sy + 6);
        ctx.lineTo(fCx - 38, hipY - 34);
        ctx.moveTo(fCx + 48, sy + 6);
        ctx.lineTo(fCx + 38, hipY - 34);
        ctx.stroke();
        ctx.fillStyle = "#22262C";
        rrect(ctx, fCx - 114, sy + 114, 52, 16, 4);
        ctx.fill();
        rrect(ctx, fCx + 62, sy + 114, 52, 16, 4);
        ctx.fill();
        pathFill(ctx, "#A61C24", `M${fCx - 180} ${sy - 10} L${fCx + 180} ${sy - 10} L${fCx + 190} ${sy + 48} L${fCx + 80} ${sy + 32} L${fCx} ${sy + 48} L${fCx - 80} ${sy + 32} L${fCx - 190} ${sy + 48} Z`);
        ctx.fillStyle = "#D4A63E";
        oval(ctx, "#D4A63E", fCx, sy + 36, 15, 15);
        ctx.restore();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        oval(ctx, "rgba(44, 30, 22, 0.24)", cx, cy + headH * 0.3, headW * 0.36, headH * 0.17);
        ctx.fillStyle = "rgba(38, 24, 18, 0.42)";
        for (const [ox, oy] of [
          [-0.24, 0.28],
          [-0.16, 0.35],
          [-0.08, 0.4],
          [0, 0.42],
          [0.08, 0.4],
          [0.16, 0.35],
          [0.24, 0.28],
          [-0.18, 0.24],
          [0.18, 0.24]
        ]) {
          oval(ctx, ctx.fillStyle, cx + headW * ox, cy + headH * oy, 3.2, 3.2);
        }
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        if (state?.blinkState === 1) {
          const eyeY = cy - headH * 0.04;
          const eyeRx = headW * 0.195;
          const eyeRy = eyeRx * 1.18;
          const spacing = eyeRx * 1.84;
          ctx.save();
          for (const s of [-1, 1]) {
            const ex = cx + s * spacing * 0.5;
            oval(ctx, "#D8A180", ex, eyeY + eyeRy * 0.08, eyeRx * 0.9, eyeRy * 0.54);
            rrect(ctx, ex - eyeRx * 0.62, eyeY - eyeRy * 1.5, eyeRx * 1.24, eyeRy * 0.74, 18);
            ctx.fillStyle = "#D8A180";
            ctx.fill();
            oval(ctx, "rgba(255, 226, 200, 0.28)", ex, eyeY - eyeRy * 0.02, eyeRx * 0.54, eyeRy * 0.16);
            ctx.strokeStyle = "#2B1810";
            ctx.lineWidth = 9;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(ex - eyeRx * 0.72, eyeY + eyeRy * 0.04);
            ctx.quadraticCurveTo(ex, eyeY + eyeRy * 0.28, ex + eyeRx * 0.72, eyeY + eyeRy * 0.04);
            ctx.stroke();
            ctx.save();
            ctx.translate(ex, eyeY - eyeRy * 1.04);
            ctx.rotate(s * 0.28);
            ctx.fillStyle = "#241914";
            ctx.beginPath();
            ctx.moveTo(-eyeRx * 0.54, 4);
            ctx.quadraticCurveTo(0, -18, eyeRx * 0.54, 4);
            ctx.quadraticCurveTo(0, -2, -eyeRx * 0.54, 15);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
        if (state?.cue === "no_gun" || hasCue(state, "no_gun") || state?.arms === "face_cover") return;
        const isFaceCoverPose = Math.abs(finite(state?.leftArm?.elbow, 0)) > 1.4 && Math.abs(finite(state?.rightArm?.elbow, 0)) > 1.4;
        if (isFaceCoverPose) return;
        const lHandPose = state?.leftArm?.hand;
        const rHandPose = state?.rightArm?.hand;
        const forceBoth = hasCue(state, "pistol") || hasCue(state, "gun") || hasCue(state, "hip");
        const showL = forceBoth || lHandPose === "hip";
        const showR = forceBoth || rHandPose === "hip";
        if (!showL && !showR) return;
        const shoulderY = cy + headH * 0.44;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        if (showL && !state?.hideLeftArm && !state?.leftArm?.hidden) {
          const lh = computeHandFK(cx, shoulderY, -1, state?.leftArm);
          drawSilverPistol(ctx, lh, -1);
        }
        if (showR && !state?.hideRightArm && !state?.rightArm?.hidden) {
          const rh = computeHandFK(cx, shoulderY, 1, state?.rightArm);
          drawSilverPistol(ctx, rh, 1);
        }
        ctx.restore();
      }
    },
    // 7. THE WRECKER (Tall Green Full-Face Mask #27823B w/ Yellow Eye Cutouts, Purple/Green Armor Vest)
    wrecker: {
      height: 1.92,
      skinColor: "#27823B",
      eyeColor: "#F7D93C",
      browColor: "#144A20",
      torsoColor: "#662C85",
      beltColor: "#27823B",
      buckleColor: "#D8B044",
      sleeveColor: "#662C85",
      gloveColor: "#27823B",
      pantsColor: "#662C85",
      bootColor: "#27823B",
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.06);
        const pg = ctx.createLinearGradient(fCx - 175, sy, fCx + 175, hipY);
        pg.addColorStop(0, "#7C38A1");
        pg.addColorStop(0.6, "#662C85");
        pg.addColorStop(1, "#461C5E");
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.06);
        ctx.clip();
        pathFill(
          ctx,
          "#27823B",
          `M${fCx - 175} ${sy + 10} L${fCx - 80} ${sy + 10} L${fCx - 74} ${sy + 124} L${fCx - 102} ${hipY - 34} L${fCx + 102} ${hipY - 34} L${fCx + 74} ${sy + 124} L${fCx + 80} ${sy + 10} L${fCx + 175} ${sy + 10} L${fCx + 175} ${sy + 86} L${fCx + 122} ${sy + 96} L${fCx + 122} ${hipY - 34} L${fCx - 122} ${hipY - 34} L${fCx - 122} ${sy + 96} L${fCx - 175} ${sy + 86} Z`
        );
        ctx.fillStyle = "#195826";
        for (const ry of [136, 178, 220]) {
          rrect(ctx, fCx - 76, sy + ry, 152, 20, 6);
          ctx.fill();
        }
        for (const s of [-1, 1]) {
          oval(ctx, "#32A04A", fCx + s * 138, sy + 24, 52, 34);
        }
        const by = hipY - 38;
        ctx.fillStyle = "#1D662D";
        ctx.fillRect(fCx - 185, by, 370, 38);
        ctx.fillStyle = "#D8B044";
        rrect(ctx, fCx - 28, by - 4, 56, 46, 7);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        const expr = state?.expression || "neutral";
        ctx.save();
        const mw = headW * 0.51;
        const mh = headH * 0.55;
        const mg = ctx.createLinearGradient(cx - mw, cy - mh, cx + mw, cy + mh);
        mg.addColorStop(0, "#3AA350");
        mg.addColorStop(0.55, "#27823B");
        mg.addColorStop(1, "#175224");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(cx, cy - headH * 0.04, mw, mh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#154A20";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy - headH * 0.56);
        ctx.lineTo(cx, cy - headH * 0.16);
        ctx.stroke();
        const eyeY = cy - headH * 0.05;
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(cx + s * headW * 0.19, eyeY);
          const tilt = expr === "scared" || expr === "shock" || expr === "shocked" ? s * 0.1 : expr === "angry" ? s * -0.22 : s * -0.1;
          const openH = expr === "scared" || expr === "shock" || expr === "shocked" ? 42 : 28;
          ctx.rotate(tilt);
          ctx.fillStyle = "#102E16";
          rrect(ctx, -48, -openH * 0.5 - 5, 96, openH + 10, 12);
          ctx.fill();
          ctx.fillStyle = "#F7D93C";
          rrect(ctx, -42, -openH * 0.5, 84, openH, 10);
          ctx.fill();
          oval(ctx, "#2C2414", finite(state?.gazeX, 0) * 14, finite(state?.gazeY, 0) * 6, 8, 8);
          ctx.restore();
        }
        const my = cy + headH * 0.24;
        ctx.fillStyle = "#2A1214";
        if (expr === "shock" || expr === "shocked" || expr === "scared") {
          oval(ctx, "#2A1214", cx, my, 46, 32);
          oval(ctx, "#F8FAFC", cx, my - 16, 30, 8);
        } else {
          rrect(ctx, cx - 50, my - 12, 100, 26, 10);
          ctx.fill();
          ctx.fillStyle = "#F2EFE8";
          rrect(ctx, cx - 38, my - 8, 76, 9, 3);
          ctx.fill();
        }
        ctx.restore();
        const shoulderY = cy + headH * 0.44;
        if (hasCue(state, "surrender_wrists")) {
          const sf = finite(state?.sparkFrame, 0);
          const trembleX = sf ? (sf % 2 === 0 ? 1 : -1) * 3 : 0;
          const wx = cx + trembleX;
          const wy = shoulderY + 145;
          ctx.save();
          undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
          const hg = ctx.createRadialGradient(wx, wy, 10, wx, wy, 118);
          hg.addColorStop(0, "rgba(220, 248, 255, 0.72)");
          hg.addColorStop(0.42, "rgba(130, 196, 255, 0.34)");
          hg.addColorStop(1, "rgba(80, 130, 210, 0)");
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(wx, wy, 118, 0, Math.PI * 2);
          ctx.fill();
          for (const s of [-1, 1]) {
            ctx.strokeStyle = "#461C5E";
            ctx.lineWidth = 66;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(cx + s * 150, wy + 34);
            ctx.lineTo(wx + s * 58, wy + 12);
            ctx.stroke();
            ctx.strokeStyle = "#7C38A1";
            ctx.lineWidth = 50;
            ctx.beginPath();
            ctx.moveTo(cx + s * 148, wy + 28);
            ctx.lineTo(wx + s * 56, wy + 8);
            ctx.stroke();
            ctx.strokeStyle = "rgba(228, 190, 255, 0.32)";
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(cx + s * 136, wy + 10);
            ctx.lineTo(wx + s * 62, wy - 8);
            ctx.stroke();
          }
          for (const s of [-1, 1]) {
            const gx = wx + s * 33;
            oval(ctx, "#144A20", gx + s * 18, wy + 8, 34, 42, s * -0.14);
            const cg = ctx.createLinearGradient(gx - 30, wy - 36, gx + 30, wy + 40);
            cg.addColorStop(0, "#3FB85A");
            cg.addColorStop(0.58, "#27823B");
            cg.addColorStop(1, "#175224");
            oval(ctx, cg, gx, wy + 2, 33, 39, s * -0.1);
            for (const ky of [-18, -3, 12, 26]) {
              oval(ctx, "#32A04A", wx + s * 22, wy + ky, 15, 9.5);
            }
            oval(ctx, "rgba(205, 255, 214, 0.50)", gx + s * 8, wy - 20, 18, 8, s * 0.18);
          }
          ctx.strokeStyle = "#0F3818";
          ctx.lineWidth = 6.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(wx, wy - 34);
          ctx.lineTo(wx, wy + 38);
          ctx.stroke();
          for (const s of [-1, 1]) {
            const rx = wx + s * 34;
            ctx.save();
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.arc(rx, wy - 4, 34, Math.PI * 1.12, Math.PI * 1.92);
            ctx.stroke();
            const sg = ctx.createLinearGradient(rx - 36, wy - 42, rx + 36, wy + 8);
            sg.addColorStop(0, "#FFFFFF");
            sg.addColorStop(0.45, "#CBD5E1");
            sg.addColorStop(1, "#64748B");
            ctx.strokeStyle = sg;
            ctx.lineWidth = 8.5;
            ctx.beginPath();
            ctx.arc(rx, wy - 4, 34, Math.PI * 1.14, Math.PI * 1.9);
            ctx.stroke();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(rx, wy - 4, 35, Math.PI * 1.24, Math.PI * 1.62);
            ctx.stroke();
            ctx.restore();
          }
          oval(ctx, "#475569", wx, wy - 36, 15, 11);
          oval(ctx, "#E2E8F0", wx, wy - 37, 10, 7);
          oval(ctx, "#FFFFFF", wx - 3, wy - 39, 4, 3);
          for (const [sx, sy, sr] of [[wx - 56, wy - 38, 17], [wx + 60, wy - 34, 14]]) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const r = i % 2 === 0 ? sr : sr * 0.28;
              const a = i * Math.PI / 4;
              if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.strokeStyle = "rgba(235, 250, 255, 0.90)";
          ctx.lineWidth = 4.5;
          ctx.lineCap = "round";
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(wx + s * 78, wy, 24, s < 0 ? Math.PI * 0.68 : -Math.PI * 0.32, s < 0 ? Math.PI * 1.32 : Math.PI * 0.32);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(wx + s * 96, wy, 32, s < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, s < 0 ? Math.PI * 1.28 : Math.PI * 0.28);
            ctx.stroke();
          }
          ctx.restore();
        }
        const rh = !state?.hideRightArm && !state?.rightArm?.hidden ? computeHandFK(cx, shoulderY, 1, state?.rightArm) : null;
        if (!rh) return;
        if (hasCue(state, "crowbar")) {
          ctx.save();
          undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
          ctx.translate(rh.handX, rh.handY);
          ctx.rotate(rh.totalAngle * 0.4 - 0.55);
          const cg = ctx.createRadialGradient(0, -135, 10, 0, -135, 96);
          cg.addColorStop(0, "rgba(180, 232, 255, 0.55)");
          cg.addColorStop(1, "rgba(80, 150, 255, 0)");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(0, -135, 96, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#525D6A";
          ctx.lineWidth = 24;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(0, 72);
          ctx.lineTo(0, -132);
          ctx.arc(36, -132, 36, Math.PI, Math.PI * 1.92);
          ctx.stroke();
          ctx.strokeStyle = "#CFD8E3";
          ctx.lineWidth = 14;
          ctx.stroke();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-4, 62);
          ctx.lineTo(-4, -130);
          ctx.stroke();
          pathFill(ctx, "#8A96A3", `M58 -150 L82 -118 L70 -114 L56 -136 Z`);
          oval(ctx, "#27823B", 0, 2, 22, 16);
          ctx.restore();
        } else if (hasCue(state, "clipboard")) {
          ctx.save();
          undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
          ctx.translate(rh.handX, rh.handY - 40);
          ctx.rotate(0.08);
          ctx.fillStyle = "#6E4C2E";
          rrect(ctx, -64, -84, 128, 168, 10);
          ctx.fill();
          ctx.fillStyle = "#F7F9FC";
          rrect(ctx, -54, -70, 108, 142, 4);
          ctx.fill();
          ctx.fillStyle = "#9BA7B4";
          rrect(ctx, -26, -90, 52, 22, 6);
          ctx.fill();
          ctx.fillStyle = "#B81D24";
          ctx.font = '900 18px "Poppins", Arial, sans-serif';
          ctx.textAlign = "center";
          ctx.fillText("PLEASE", 0, -34);
          ctx.fillText("LOCK", 0, -10);
          ctx.fillText("ME UP", 0, 14);
          ctx.fillStyle = "#475569";
          ctx.fillRect(-38, 36, 76, 4);
          ctx.fillRect(-38, 52, 54, 4);
          oval(ctx, "#27823B", 46, 26, 18, 14);
          ctx.restore();
        }
      }
    },
    // 8. CYNTHIA VON DOOM (Spectral Pale-Emerald Hooded Cloak #234C38, Gold Hoops, Ethereal Glow)
    cynthia_doom: {
      height: 1.68,
      skinColor: "#C8E2D6",
      eyeColor: "#52FFAA",
      browColor: "#1B3B2B",
      hood: { color: "#234C38", innerShadow: "#0C1E15" },
      cape: {
        color: "#234C38",
        backColor: "#132E21",
        frontDrapes: true,
        clasps: false
      },
      torsoColor: "#2C5E46",
      skirtColor: "#1E4231",
      skirtTrim: "#64C896",
      sleeveColor: "#2C5E46",
      gloveColor: "#C8E2D6",
      pantsColor: "#163024",
      bootColor: "#12241C",
      drawAura(ctx, cx, headCy, state) {
        if (state?.view === "back") return;
        const sy = headCy + ADULT_HEAD_H * 0.44;
        const isGlow = hasCue(state, "spectral_glow");
        ctx.save();
        const r = isGlow ? 330 : 280;
        const g = ctx.createRadialGradient(cx, sy + 20, 20, cx, sy + 20, r);
        if (isGlow) {
          g.addColorStop(0, "rgba(182, 255, 218, 0.62)");
          g.addColorStop(0.45, "rgba(72, 232, 152, 0.34)");
          g.addColorStop(0.78, "rgba(35, 130, 88, 0.14)");
          g.addColorStop(1, "rgba(20, 76, 52, 0)");
        } else {
          g.addColorStop(0, "rgba(116, 238, 178, 0.30)");
          g.addColorStop(0.65, "rgba(42, 132, 88, 0.12)");
          g.addColorStop(1, "rgba(18, 60, 40, 0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, sy + 20, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
        const g = ctx.createLinearGradient(fCx - 150, sy, fCx + 150, hipY);
        g.addColorStop(0, "#3A785A");
        g.addColorStop(0.6, "#2C5E46");
        g.addColorStop(1, "#193A2B");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 0.96);
        ctx.clip();
        pathFill(ctx, "#3F7C5D", `M${fCx - 165} ${sy + 4} L${fCx + 165} ${sy + 4} L${fCx} ${sy + 132} Z`);
        ctx.strokeStyle = "#88E2B4";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fCx - 140, sy + 22);
        ctx.lineTo(fCx, sy + 128);
        ctx.lineTo(fCx + 140, sy + 22);
        ctx.stroke();
        ctx.strokeStyle = "#E8B93A";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(fCx - 42, sy + 10);
        ctx.quadraticCurveTo(fCx, sy + 96, fCx + 42, sy + 10);
        ctx.stroke();
        oval(ctx, "#E8B93A", fCx, sy + 72, 18, 18);
        oval(ctx, "#52FFAA", fCx, sy + 72, 8, 8);
        ctx.restore();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        for (const s of [-1, 1]) {
          const ex = cx + s * headW * 0.43;
          const ey = cy + headH * 0.16;
          ctx.strokeStyle = "#E8B93A";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(ex, ey, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#FFF0A8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ex, ey, 26, Math.PI * 1.1, Math.PI * 1.7);
          ctx.stroke();
        }
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back" || !hasCue(state, "spectral_glow")) return;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = "rgba(96, 255, 174, 0.24)";
        ctx.fillRect(0, 0, TEX_W2, TEX_H2);
        ctx.restore();
        ctx.save();
        const sy = cy + headH * 0.44;
        for (const [ox, oy, r] of [[-190, -80, 7], [202, -40, 8], [-220, 130, 6], [216, 150, 7], [0, -210, 6]]) {
          oval(ctx, "rgba(182, 255, 218, 0.88)", cx + ox, sy + oy, r, r);
        }
        ctx.restore();
      }
    },
    // 9. FAKE REED (Classic Blue FF Suit #2B6CB0, Black Collar/Belt, White Circle "4", Silver Temples)
    fake_reed: {
      height: 1.8,
      skinColor: "#DCA682",
      eyeColor: "#4A3222",
      browColor: "#33231C",
      torsoColor: "#2B6CB0",
      beltColor: "#14181F",
      buckleColor: "#9BA7B4",
      sleeveColor: "#2B6CB0",
      gloveColor: "#14181F",
      pantsColor: "#235A96",
      bootColor: "#14181F",
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#DCA682", "#BE8966", 68);
        traceTorsoPoly(ctx, fCx, sy, hipY);
        const sg = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        sg.addColorStop(0, "#387EC6");
        sg.addColorStop(0.58, "#2B6CB0");
        sg.addColorStop(1, "#1D4B7D");
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        ctx.clip();
        ctx.fillStyle = "#14181F";
        rrect(ctx, fCx - 76, sy - 16, 152, 36, 14);
        ctx.fill();
        ctx.fillRect(fCx - 180, sy + 14, 360, 14);
        oval(ctx, "rgba(220, 240, 255, 0.14)", fCx - 66, sy + 88, 56, 32, -0.18);
        oval(ctx, "rgba(220, 240, 255, 0.10)", fCx + 66, sy + 88, 56, 32, 0.18);
        const by = hipY - 38;
        ctx.fillStyle = "#14181F";
        ctx.fillRect(fCx - 185, by, 370, 36);
        ctx.fillStyle = "#9BA7B4";
        rrect(ctx, fCx - 28, by - 4, 56, 44, 7);
        ctx.fill();
        ctx.fillStyle = "#14181F";
        rrect(ctx, fCx - 14, by + 8, 28, 20, 3);
        ctx.fill();
        ctx.restore();
        drawFFCircleEmblem(ctx, fCx, sy + 124, 45, {
          bg: "#F8FBFF",
          ring: "#14181F",
          text: "4",
          textColor: "#1B4472",
          fontPx: 62
        });
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        drawGoateeSet(ctx, cx, cy, headW, headH, "#33231C", false);
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, {
          baseCol: "#3B281E",
          highlightCol: "#5E4232",
          templeCol: "#C8D0DC"
        });
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        if (!hasCue(state, "mephisto_eyes") && !hasCue(state, "yellow_eyes")) return;
        ctx.save();
        const eyeY = cy - headH * 0.04;
        const eyeRx = headW * 0.195;
        const eyeRy = eyeRx * 1.18;
        const spacing = eyeRx * 1.84;
        const maxGazeX = eyeRx * 0.32;
        const maxGazeY = eyeRy * 0.22;
        const gazeX = finite(state?.gazeX, 0);
        const gazeY = finite(state?.gazeY, 0);
        for (const s of [-1, 1]) {
          const ex = cx + s * spacing * 0.5 + gazeX * maxGazeX;
          const ey = eyeY + eyeRy * 0.06 + gazeY * maxGazeY;
          const outer = ctx.createRadialGradient(ex, ey, 14, ex, ey, 68);
          outer.addColorStop(0, "rgba(255, 228, 56, 0.95)");
          outer.addColorStop(0.45, "rgba(224, 24, 30, 0.85)");
          outer.addColorStop(0.8, "rgba(184, 16, 22, 0.42)");
          outer.addColorStop(1, "rgba(120, 8, 12, 0)");
          ctx.fillStyle = outer;
          ctx.beginPath();
          ctx.arc(ex, ey, 68, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#E01A22";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(ex, ey, 34, 0, Math.PI * 2);
          ctx.stroke();
          oval(ctx, "#FFE438", ex, ey, 28, 28);
          oval(ctx, "#FFFDE0", ex, ey, 12, 12);
        }
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        drawSweptSilverTempleHair(ctx, cx, headCy, headW, headH, {
          baseCol: "#3B281E",
          highlightCol: "#5E4232",
          templeCol: "#C8D0DC",
          back: true
        });
      }
    },
    // 10. MEPHISTO (Towering Crimson Demon #B81D24, Jagged Black Hair, Yellow Eyes, Tattered Cape, Claws)
    mephisto: {
      height: 2.04,
      emissiveLift: 0.16,
      skinColor: "#B81D24",
      eyeColor: "#FFE44D",
      browColor: "#18141A",
      cape: {
        color: "#8C1018",
        backColor: "#52080E",
        frontDrapes: true,
        clasps: false
      },
      torsoColor: "#B81D24",
      beltColor: "#1E1418",
      buckleColor: "#52080E",
      sleeveColor: "#B81D24",
      gloveColor: "#18141A",
      pantsColor: "#1A1216",
      bootColor: "#120C10",
      drawAura(ctx, cx, headCy, state) {
        if (state?.view === "back") return;
        const sy = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        const hg = ctx.createRadialGradient(cx, sy + 40, 26, cx, sy + 40, 330);
        hg.addColorStop(0, "rgba(255, 118, 28, 0.48)");
        hg.addColorStop(0.45, "rgba(184, 29, 36, 0.28)");
        hg.addColorStop(1, "rgba(82, 8, 14, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, sy + 40, 330, 0, Math.PI * 2);
        ctx.fill();
        pathFill(
          ctx,
          "#6B0C12",
          `M${cx - 210} ${sy - 20} L${cx - 335} ${sy + 140} L${cx - 265} ${sy + 210} L${cx - 315} ${sy + 340} L${cx - 220} ${sy + 430} L${cx + 220} ${sy + 430} L${cx + 315} ${sy + 340} L${cx + 265} ${sy + 210} L${cx + 335} ${sy + 140} L${cx + 210} ${sy - 20} Z`
        );
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#B81D24", "#7E1016", 78);
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.04);
        const cg = ctx.createLinearGradient(fCx - 170, sy, fCx + 170, hipY);
        cg.addColorStop(0, "#D6333A");
        cg.addColorStop(0.55, "#B81D24");
        cg.addColorStop(1, "#7A1015");
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY, ADULT_TORSO_W * 1.04);
        ctx.clip();
        oval(ctx, "#8A1218", fCx - 68, sy + 72, 62, 42);
        oval(ctx, "#8A1218", fCx + 68, sy + 72, 62, 42);
        oval(ctx, "#DE3A42", fCx - 72, sy + 64, 48, 28);
        oval(ctx, "#DE3A42", fCx + 64, sy + 64, 48, 28);
        ctx.strokeStyle = "#6E0E14";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(fCx, sy + 42);
        ctx.lineTo(fCx, hipY - 40);
        ctx.stroke();
        for (const ay of [154, 198, 238]) {
          ctx.beginPath();
          ctx.moveTo(fCx - 58, sy + ay);
          ctx.quadraticCurveTo(fCx, sy + ay + 12, fCx + 58, sy + ay);
          ctx.stroke();
        }
        pathFill(ctx, "#8C1018", `M${fCx - 180} ${sy - 14} L${fCx - 92} ${sy + 54} L${fCx - 148} ${sy + 108} L${fCx - 186} ${sy + 48} Z`);
        pathFill(ctx, "#8C1018", `M${fCx + 180} ${sy - 14} L${fCx + 92} ${sy + 54} L${fCx + 148} ${sy + 108} L${fCx + 186} ${sy + 48} Z`);
        const by = hipY - 38;
        ctx.fillStyle = "#18141A";
        ctx.fillRect(fCx - 185, by, 370, 38);
        pathFill(ctx, "#52080E", `M${fCx - 42} ${by + 6} L${fCx + 42} ${by + 6} L${fCx + 28} ${by + 74} L${fCx} ${by + 58} L${fCx - 28} ${by + 78} Z`);
        ctx.restore();
        ctx.restore();
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = "#18141A";
        ctx.beginPath();
        ctx.moveTo(-headW * 0.5, headH * 0.06);
        ctx.lineTo(-headW * 0.62, -headH * 0.24);
        ctx.lineTo(-headW * 0.48, -headH * 0.34);
        ctx.lineTo(-headW * 0.58, -headH * 0.68);
        ctx.lineTo(-headW * 0.28, -headH * 0.5);
        ctx.lineTo(-headW * 0.16, -headH * 0.78);
        ctx.lineTo(0, -headH * 0.54);
        ctx.lineTo(headW * 0.18, -headH * 0.8);
        ctx.lineTo(headW * 0.3, -headH * 0.48);
        ctx.lineTo(headW * 0.6, -headH * 0.66);
        ctx.lineTo(headW * 0.48, -headH * 0.32);
        ctx.lineTo(headW * 0.62, -headH * 0.22);
        ctx.lineTo(headW * 0.5, headH * 0.06);
        ctx.lineTo(headW * 0.42, -headH * 0.26);
        ctx.quadraticCurveTo(headW * 0.16, -headH * 0.36, 0, -headH * 0.22);
        ctx.quadraticCurveTo(-headW * 0.16, -headH * 0.36, -headW * 0.42, -headH * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back") return;
        const expr = state?.expression || "smug";
        ctx.save();
        const eyeY = cy - headH * 0.04;
        const eyeRx = headW * 0.195;
        const spacing = eyeRx * 1.84;
        for (const s of [-1, 1]) {
          const ex = cx + s * spacing * 0.5;
          oval(ctx, "#52080E", ex, eyeY, eyeRx * 0.98, eyeRx * 1.12);
          const eg = ctx.createRadialGradient(ex, eyeY, 4, ex, eyeY, 68);
          eg.addColorStop(0, "#FFFDE0");
          eg.addColorStop(0.45, "#FFE44D");
          eg.addColorStop(1, "rgba(255, 80, 12, 0)");
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(ex, eyeY, 68, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(ex, eyeY);
          ctx.rotate(s * (expr === "smug" ? -0.14 : -0.22));
          pathFill(ctx, "#FFE44D", "M-48 -6 L0 -26 L48 -6 L0 26 Z");
          oval(ctx, "#FFFDE0", 0, -2, 16, 12);
          ctx.restore();
        }
        if (expr === "smug" || expr === "happy" || expr === "angry") {
          const my = cy + headH * 0.26;
          ctx.fillStyle = "#2E060A";
          ctx.beginPath();
          ctx.moveTo(cx - 72, my - 6);
          ctx.quadraticCurveTo(cx, my + 24, cx + 72, my - 6);
          ctx.quadraticCurveTo(cx, my + 48, cx - 72, my - 6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#FFF5D6";
          for (const fx of [-42, 42]) {
            pathFill(ctx, "#FFF5D6", `M${cx + fx - 8} ${my + 6} L${cx + fx + 8} ${my + 6} L${cx + fx} ${my + 26} Z`);
          }
        }
        ctx.restore();
        const shoulderY = cy + headH * 0.44;
        const lh = !state?.hideLeftArm && !state?.leftArm?.hidden ? computeHandFK(cx, shoulderY, -1, state?.leftArm) : null;
        const rh = !state?.hideRightArm && !state?.rightArm?.hidden ? computeHandFK(cx, shoulderY, 1, state?.rightArm) : null;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        for (const h of [lh, rh]) {
          if (!h) continue;
          ctx.save();
          ctx.translate(h.handX, h.handY);
          ctx.rotate(h.totalAngle);
          ctx.fillStyle = "#18141A";
          for (const ox of [-20, -6, 8, 22]) {
            ctx.beginPath();
            ctx.moveTo(ox - 5, 10);
            ctx.quadraticCurveTo(ox + ox * 0.25, 42, ox + ox * 0.45, 62);
            ctx.quadraticCurveTo(ox + 6, 36, ox + 5, 10);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
        if (hasCue(state, "hellfire_hands")) {
          for (const h of [lh, rh]) {
            if (!h) continue;
            const x = h.handX;
            const y = h.handY;
            const fg = ctx.createRadialGradient(x, y, 8, x, y, 118);
            fg.addColorStop(0, "#FFF7B8");
            fg.addColorStop(0.32, "rgba(255, 152, 24, 0.88)");
            fg.addColorStop(0.68, "rgba(210, 28, 24, 0.46)");
            fg.addColorStop(1, "rgba(120, 8, 12, 0)");
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(x, y, 118, 0, Math.PI * 2);
            ctx.fill();
            pathFill(
              ctx,
              "#FF6E1A",
              `M${x - 42} ${y + 10} L${x - 36} ${y - 48} L${x - 16} ${y - 24} L${x} ${y - 84} L${x + 18} ${y - 28} L${x + 40} ${y - 52} L${x + 42} ${y + 10} Z`
            );
            pathFill(
              ctx,
              "#FFE468",
              `M${x - 24} ${y + 6} L${x - 18} ${y - 26} L${x} ${y - 56} L${x + 18} ${y - 22} L${x + 24} ${y + 6} Z`
            );
          }
        }
        if (hasCue(state, "reed_mask_prop")) {
          const rx = 125;
          const ry = 138;
          const anchorX = rh ? rh.handX : cx + 290;
          const anchorY = rh ? rh.handY : shoulderY + 120;
          const mx = Math.min(TEX_W2 - 154, Math.max(cx + 215, anchorX - 48));
          const my = Math.min(shoulderY + 54, Math.max(cy + 145, anchorY - 125));
          ctx.save();
          ctx.strokeStyle = "rgba(255, 92, 24, 0.72)";
          ctx.lineWidth = 14;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(anchorX, anchorY);
          ctx.quadraticCurveTo(anchorX + 26, (anchorY + my + ry * 0.55) * 0.5, mx, my + ry * 0.65);
          ctx.stroke();
          ctx.strokeStyle = "#FFD66E";
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.translate(mx, my);
          ctx.rotate(0.1);
          const mg = ctx.createRadialGradient(0, 0, rx * 0.62, 0, 0, ry * 1.38);
          mg.addColorStop(0, "rgba(255, 138, 42, 0.72)");
          mg.addColorStop(0.62, "rgba(224, 42, 24, 0.42)");
          mg.addColorStop(1, "rgba(184, 29, 36, 0)");
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(0, 0, ry * 1.38, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FF5A1A";
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx + 4, ry + 4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#FFC15E";
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx + 2, ry + 2, 0, 0, Math.PI * 2);
          ctx.stroke();
          pathFill(ctx, "#2B6CB0", `M${-rx * 0.78} ${ry * 0.66} L${rx * 0.78} ${ry * 0.66} L${rx * 0.62} ${ry * 1.12} L${-rx * 0.62} ${ry * 1.12} Z`);
          pathFill(ctx, "#14181F", `M${-rx * 0.6} ${ry * 0.66} L${rx * 0.6} ${ry * 0.66} L${rx * 0.5} ${ry * 0.84} L${-rx * 0.5} ${ry * 0.84} Z`);
          drawFFCircleEmblem(ctx, 0, ry * 1, 21, {
            bg: "#F8FBFF",
            ring: "#14181F",
            text: "4",
            textColor: "#1B4472",
            fontPx: 29
          });
          const fg = ctx.createRadialGradient(-30, -28, 16, 0, 0, ry * 1.05);
          fg.addColorStop(0, "#F0BE9C");
          fg.addColorStop(0.65, "#DCA682");
          fg.addColorStop(1, "#B47A5A");
          oval(ctx, fg, 0, 0, rx, ry);
          pathFill(ctx, "#3B281E", `M${-rx * 0.96} ${-ry * 0.24} Q${-rx * 1.04} ${-ry * 1.12} 0 ${-ry * 1.16} Q${rx * 1.04} ${-ry * 1.12} ${rx * 0.96} ${-ry * 0.24} L${rx * 0.78} ${-ry * 0.58} Q0 ${-ry * 0.88} ${-rx * 0.78} ${-ry * 0.58} Z`);
          ctx.strokeStyle = "#6B4C3B";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-rx * 0.52, -ry * 0.86);
          ctx.quadraticCurveTo(0, -ry * 1.06, rx * 0.52, -ry * 0.86);
          ctx.stroke();
          pathFill(ctx, "#EAF0F7", `M${-rx * 0.96} ${-ry * 0.22} Q${-rx * 1.02} ${-ry * 0.62} ${-rx * 0.68} ${-ry * 0.84} L${-rx * 0.54} ${-ry * 0.66} Q${-rx * 0.8} ${-ry * 0.46} ${-rx * 0.78} ${-ry * 0.16} Z`);
          pathFill(ctx, "#EAF0F7", `M${rx * 0.96} ${-ry * 0.22} Q${rx * 1.02} ${-ry * 0.62} ${rx * 0.68} ${-ry * 0.84} L${rx * 0.54} ${-ry * 0.66} Q${rx * 0.8} ${-ry * 0.46} ${rx * 0.78} ${-ry * 0.16} Z`);
          oval(ctx, "#260E12", -rx * 0.36, -ry * 0.14, 28, 24);
          oval(ctx, "#260E12", rx * 0.36, -ry * 0.14, 28, 24);
          oval(ctx, "rgba(255, 118, 36, 0.42)", -rx * 0.36, -ry * 0.14, 15, 12);
          oval(ctx, "rgba(255, 118, 36, 0.42)", rx * 0.36, -ry * 0.14, 15, 12);
          ctx.strokeStyle = "#4A231E";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(-36, ry * 0.34);
          ctx.quadraticCurveTo(0, ry * 0.44, 36, ry * 0.34);
          ctx.stroke();
          drawGoateeSet(ctx, 0, -6, rx * 2, ry * 1.85, "#33231C", false);
          for (const [fx, fy, fr] of [[-28, -ry * 1.06, -0.2], [0, -ry * 1.12, 0], [28, -ry * 1.04, 0.22]]) {
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(fr);
            oval(ctx, "#18141A", 0, 0, 18, 24);
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.restore();
      }
    },
    // 11. DOCTOR STRANGE (Scarlet Cloak of Levitation #B82328, Gold Trim, Navy Tunic, Eye of Agamotto, Eldritch Shields)
    doctor_strange: {
      height: 1.82,
      skinColor: "#E0AE8A",
      eyeColor: "#466E88",
      browColor: "#241916",
      cape: {
        color: "#B82328",
        backColor: "#6E1216",
        frontDrapes: true,
        clasps: false
      },
      torsoColor: "#1E345A",
      beltColor: "#D9AF3E",
      buckleColor: "#E8C148",
      sleeveColor: "#1E345A",
      gloveColor: "#E0AE8A",
      pantsColor: "#16243E",
      bootColor: "#141820",
      drawAura(ctx, cx, headCy, state) {
        if (state?.view === "back") return;
        const sy = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        const ag = ctx.createRadialGradient(cx, sy + 40, 26, cx, sy + 40, 315);
        ag.addColorStop(0, "rgba(255, 178, 56, 0.30)");
        ag.addColorStop(0.55, "rgba(184, 35, 40, 0.16)");
        ag.addColorStop(1, "rgba(80, 14, 18, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.arc(cx, sy + 40, 315, 0, Math.PI * 2);
        ctx.fill();
        pathFill(
          ctx,
          "#B82328",
          `M${cx - 196} ${sy + 52} L${cx - 266} ${sy - 208} Q${cx - 170} ${sy - 148} ${cx - 102} ${sy - 40} L${cx + 102} ${sy - 40} Q${cx + 170} ${sy - 148} ${cx + 266} ${sy - 208} L${cx + 196} ${sy + 52} Z`
        );
        pathFill(
          ctx,
          "#7D1418",
          `M${cx - 170} ${sy + 48} L${cx - 222} ${sy - 150} Q${cx - 148} ${sy - 104} ${cx - 88} ${sy - 24} L${cx + 88} ${sy - 24} Q${cx + 148} ${sy - 104} ${cx + 222} ${sy - 150} L${cx + 170} ${sy + 48} Z`
        );
        ctx.strokeStyle = "#E6BD45";
        ctx.lineWidth = 8;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 262, sy - 202);
        ctx.quadraticCurveTo(cx - 170, sy - 144, cx - 100, sy - 38);
        ctx.moveTo(cx + 262, sy - 202);
        ctx.quadraticCurveTo(cx + 170, sy - 144, cx + 100, sy - 38);
        ctx.stroke();
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        const fCx = finite(cx, TEX_W2 * 0.5);
        const sy = finite(shoulderY, 526);
        const hipY = sy + ADULT_TORSO_H - 22;
        ctx.save();
        drawNeckStub(ctx, fCx, sy, "#E0AE8A", "#BE8D6A", 66);
        traceTorsoPoly(ctx, fCx, sy, hipY);
        const ng = ctx.createLinearGradient(fCx - 160, sy, fCx + 160, hipY);
        ng.addColorStop(0, "#2A477A");
        ng.addColorStop(0.6, "#1E345A");
        ng.addColorStop(1, "#12213B");
        ctx.fillStyle = ng;
        ctx.fill();
        ctx.save();
        traceTorsoPoly(ctx, fCx, sy, hipY);
        ctx.clip();
        ctx.strokeStyle = "#3E629C";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(fCx - 110, sy + 16);
        ctx.lineTo(fCx + 96, hipY - 36);
        ctx.stroke();
        pathFill(ctx, "#B82328", `M${fCx - 176} ${sy - 10} L${fCx - 72} ${sy + 52} L${fCx - 134} ${sy + 96} L${fCx - 180} ${sy + 48} Z`);
        pathFill(ctx, "#B82328", `M${fCx + 176} ${sy - 10} L${fCx + 72} ${sy + 52} L${fCx + 134} ${sy + 96} L${fCx + 180} ${sy + 48} Z`);
        const by = hipY - 44;
        ctx.fillStyle = "#C99628";
        ctx.fillRect(fCx - 185, by, 370, 48);
        ctx.fillStyle = "#E8C148";
        ctx.fillRect(fCx - 185, by + 10, 370, 14);
        ctx.fillStyle = "#9C721A";
        rrect(ctx, fCx - 30, by - 4, 60, 56, 8);
        ctx.fill();
        ctx.strokeStyle = "#E8C148";
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(fCx - 54, sy + 10);
        ctx.quadraticCurveTo(fCx, sy + 96, fCx + 54, sy + 10);
        ctx.stroke();
        const ey = sy + 98;
        oval(ctx, "rgba(10, 16, 28, 0.30)", fCx, ey + 4, 34, 24);
        oval(ctx, "#E8C148", fCx, ey, 32, 22);
        oval(ctx, "#9E781E", fCx, ey, 24, 16);
        const tg = ctx.createRadialGradient(fCx, ey, 2, fCx, ey, 22);
        tg.addColorStop(0, "#EAFFF4");
        tg.addColorStop(0.45, "#3AFF9C");
        tg.addColorStop(1, "#0F7A46");
        oval(ctx, tg, fCx, ey, 16, 11);
        ctx.restore();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        drawGoateeSet(ctx, cx, cy, headW, headH, "#221816", true);
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        drawSweptSilverTempleHair(ctx, cx, cy, headW, headH, {
          baseCol: "#221816",
          highlightCol: "#4A3832",
          templeCol: "#DDE4EE"
        });
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        if (state?.view === "back" || !hasCue(state, "eldritch_shields")) return;
        const shoulderY = cy + headH * 0.44;
        const spin = finite(state?.sparkFrame, 0) * 0.22;
        const lh = !state?.hideLeftArm && !state?.leftArm?.hidden ? computeHandFK(cx, shoulderY, -1, state?.leftArm) : null;
        const rh = !state?.hideRightArm && !state?.rightArm?.hidden ? computeHandFK(cx, shoulderY, 1, state?.rightArm) : null;
        ctx.save();
        undoHeadTilt(ctx, cx, shoulderY, state?.headTilt);
        if (lh) drawEldritchMandala(ctx, lh.handX, lh.handY, 102, spin);
        if (rh) drawEldritchMandala(ctx, rh.handX, rh.handY, 102, -spin);
        ctx.restore();
      }
    }
  };

  // episodes/doom-becomes-iron-man/src/vfx_2d.js
  function rand(i) {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }
  function rrect2(ctx, x, y, w, h, r) {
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
  function drawVectorStar(ctx, cx, cy, outerR, innerR, rot = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = rot + i * Math.PI / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  function hexToRgb(hex) {
    const clean = (hex || "#47E6FF").replace("#", "");
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    const n = parseInt(clean.slice(0, 6), 16);
    if (Number.isNaN(n)) return [71, 230, 255];
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }
  function drawRepulsorBeam(ctx, x0, y0, x1, y1, color = "#47E6FF", width = 34, tRel = 0) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ang = Math.atan2(dy, dx);
    const pulse = 0.92 + 0.16 * Math.sin(tRel * 46);
    const w = width * pulse;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = rgba(color, 0.22);
    ctx.lineWidth = w * 2.35;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = rgba(color, 0.58);
    ctx.lineWidth = w * 1.18;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = rgba(color, 0.85);
    ctx.lineWidth = Math.max(3, w * 0.22);
    ctx.beginPath();
    const steps = Math.max(8, Math.round(len / 36));
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wave = Math.sin(u * 14 - tRel * 38) * w * 0.36 * Math.sin(u * Math.PI);
      const px = x0 + dx * u + nx * wave;
      const py = y0 + dy * u + ny * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(4, w * 0.42);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    const mg = ctx.createRadialGradient(x0, y0, 2, x0, y0, w * 1.85);
    mg.addColorStop(0, "rgba(255,255,255,0.98)");
    mg.addColorStop(0.32, rgba(color, 0.78));
    mg.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(x0, y0, w * 1.85, 0, Math.PI * 2);
    ctx.fill();
    const ig = ctx.createRadialGradient(x1, y1, 4, x1, y1, w * 2.8);
    ig.addColorStop(0, "rgba(255,255,255,0.98)");
    ig.addColorStop(0.28, rgba(color, 0.85));
    ig.addColorStop(0.65, rgba(color, 0.25));
    ig.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(x1, y1, w * 2.8, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const a = ang + Math.PI + (rand(i * 3 + 1) - 0.5) * 2.3 + Math.sin(tRel * 19 + i) * 0.14;
      const r0 = w * 0.35;
      const r1 = r0 + w * (1.1 + rand(i + 41) * 2.2) * (0.65 + 0.35 * ((tRel * 8 + rand(i + 7)) % 1));
      ctx.strokeStyle = i % 3 === 0 ? "#FFFFFF" : rgba(color, 0.95);
      ctx.lineWidth = 3 + i % 3 * 2;
      ctx.beginPath();
      ctx.moveTo(x1 + Math.cos(a) * r0, y1 + Math.sin(a) * r0);
      ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawTriBeam(ctx, x0, y0, x1, y1, tRel = 0) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const ang = Math.atan2(dy, dx);
    const pulse = 0.92 + 0.18 * Math.sin(tRel * 52);
    ctx.save();
    ctx.lineCap = "round";
    const palmOffset = 74 * pulse;
    const mergeX = x0 + ux * Math.min(len * 0.42, 220);
    const mergeY = y0 + uy * Math.min(len * 0.42, 220);
    for (const side of [-1, 1]) {
      const px = x0 - ux * 18 + nx * side * palmOffset;
      const py = y0 - uy * 18 + ny * side * palmOffset;
      const cpx = (px + mergeX) * 0.5 + nx * side * 34;
      const cpy = (py + mergeY) * 0.5 + ny * side * 34;
      ctx.strokeStyle = "rgba(71, 230, 255, 0.34)";
      ctx.lineWidth = 46 * pulse;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(186, 246, 255, 0.85)";
      ctx.lineWidth = 18 * pulse;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
      ctx.stroke();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 7 * pulse;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(cpx, cpy, mergeX, mergeY);
      ctx.stroke();
      const pg = ctx.createRadialGradient(px, py, 2, px, py, 44 * pulse);
      pg.addColorStop(0, "rgba(255,255,255,0.98)");
      pg.addColorStop(0.4, "rgba(71,230,255,0.75)");
      pg.addColorStop(1, "rgba(71,230,255,0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 44 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
    ctx.lineWidth = 176 * pulse;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "rgba(125, 242, 255, 0.56)";
    ctx.lineWidth = 104 * pulse;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 46 * pulse;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    for (let s = -1; s <= 1; s += 2) {
      ctx.strokeStyle = "rgba(224, 251, 255, 0.85)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      const steps = 22;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const amp = (28 + 38 * u) * s * pulse;
        const wave = Math.sin(u * 12 - tRel * 32) * amp;
        const px = x0 + dx * u + nx * wave;
        const py = y0 + dy * u + ny * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const u = (tRel * 1.9 + i * 0.25) % 1;
      const rx = x0 + dx * u;
      const ry = y0 + dy * u;
      const rad = 52 + u * 68;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(ang);
      ctx.strokeStyle = `rgba(224, 252, 255, ${(0.92 * (1 - u * 0.55)).toFixed(3)})`;
      ctx.lineWidth = Math.max(4, 14 * (1 - u * 0.5));
      ctx.beginPath();
      ctx.ellipse(0, 0, rad * 0.28, rad, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const eg = ctx.createRadialGradient(x0, y0, 6, x0, y0, 120 * pulse);
    eg.addColorStop(0, "rgba(255,255,255,1)");
    eg.addColorStop(0.38, "rgba(71,230,255,0.85)");
    eg.addColorStop(1, "rgba(71,230,255,0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(x0, y0, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();
    const ig = ctx.createRadialGradient(x1, y1, 10, x1, y1, 190 * pulse);
    ig.addColorStop(0, "rgba(255,255,255,1)");
    ig.addColorStop(0.28, "rgba(186,246,255,0.92)");
    ig.addColorStop(0.6, "rgba(56,189,248,0.48)");
    ig.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(x1, y1, 190 * pulse, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + Math.sin(tRel * 15 + i) * 0.1;
      const r0 = 36;
      const r1 = 96 + rand(i + 23) * 140 * pulse;
      ctx.strokeStyle = i % 2 === 0 ? "#FFFFFF" : "#7DF2FF";
      ctx.lineWidth = 4 + i % 4 * 2;
      ctx.beginPath();
      ctx.moveTo(x1 + Math.cos(a) * r0, y1 + Math.sin(a) * r0);
      ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawTeleportRing(ctx, w, h, lt = 0, opts = {}) {
    const { intensity = 1, hollowCenter = false } = opts;
    if (intensity <= 0.01) return;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.44;
    ctx.save();
    const bg = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR * 1.05);
    bg.addColorStop(0, hollowCenter ? "rgba(16,185,129,0.06)" : `rgba(110,231,183,${0.62 * intensity})`);
    bg.addColorStop(0.45, `rgba(16,185,129,${0.48 * intensity})`);
    bg.addColorStop(0.75, `rgba(6,182,212,${0.26 * intensity})`);
    bg.addColorStop(1, "rgba(6,78,59,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.05, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const startA = lt * (i % 2 === 0 ? 4.2 : -3.4) + i * Math.PI / 3;
      const sweep = Math.PI * (0.45 + 0.22 * rand(i + 8));
      const r = maxR * (0.56 + i % 3 * 0.14);
      ctx.strokeStyle = i % 2 === 0 ? `rgba(52,211,153,${0.92 * intensity})` : `rgba(71,230,255,${0.86 * intensity})`;
      ctx.lineWidth = Math.max(4, w * (0.022 + i % 2 * 0.01));
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA, startA + sweep);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lt * 2.2);
    ctx.strokeStyle = `rgba(167,243,208,${0.88 * intensity})`;
    ctx.lineWidth = Math.max(3, w * 0.01);
    ctx.beginPath();
    ctx.arc(0, 0, maxR * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const px = Math.cos(a) * maxR * 0.68;
      const py = Math.sin(a) * maxR * 0.68;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${0.9 * intensity})` : `rgba(71,230,255,${0.9 * intensity})`;
      ctx.fillRect(-w * 0.012, -w * 0.012, w * 0.024, w * 0.024);
      ctx.restore();
    }
    ctx.restore();
    for (let i = 0; i < 14; i++) {
      const a = rand(i + 51) * Math.PI * 2 + lt * 1.9;
      const d = maxR * (0.3 + (lt * 0.7 + rand(i + 17)) % 0.68);
      const sx = cx + Math.cos(a) * d;
      const sy = cy + Math.sin(a) * d;
      const sz = Math.max(4, w * (0.012 + i % 3 * 8e-3));
      ctx.fillStyle = i % 2 === 0 ? `rgba(209,250,229,${0.92 * intensity})` : `rgba(125,242,255,${0.88 * intensity})`;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawGreenVialBurst(ctx, w, h, lt = 0) {
    const cx = w * 0.5;
    const cy = h * 0.52;
    const p = clamp01(lt / 1.15);
    const fade = Math.max(0, 1 - p * 0.78);
    ctx.save();
    if (p < 0.55) {
      const fp = 1 - p / 0.55;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.38);
      cg.addColorStop(0, `rgba(236,253,245,${0.92 * fp})`);
      cg.addColorStop(0.45, `rgba(74,222,128,${0.66 * fp})`);
      cg.addColorStop(1, "rgba(22,163,74,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const a = rand(i + 13) * Math.PI * 2;
      const dist = w * (0.06 + p * (0.2 + 0.16 * rand(i + 44)));
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist * 0.85 - p * h * 0.12;
      const r = w * (0.11 + 0.08 * rand(i + 29)) * (0.65 + 0.65 * p);
      const gg = ctx.createRadialGradient(px, py, r * 0.08, px, py, r);
      gg.addColorStop(0, `rgba(134,239,172,${0.48 * fade})`);
      gg.addColorStop(0.55, `rgba(34,197,94,${0.38 * fade})`);
      gg.addColorStop(1, "rgba(20,83,45,0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + (rand(i + 5) - 0.5) * 0.25;
      const dist = w * (0.08 + p * (0.28 + rand(i + 77) * 0.22));
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist + p * p * h * 0.16;
      const sz = w * (0.028 + rand(i + 19) * 0.03);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a + lt * (6 + i % 5));
      ctx.fillStyle = `rgba(167,243,208,${0.86 * fade})`;
      ctx.beginPath();
      ctx.moveTo(-sz, -sz * 0.35);
      ctx.lineTo(sz * 0.9, 0);
      ctx.lineTo(-sz * 0.2, sz * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.92 * fade})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawEkgPanel(ctx, w, h, tRel = 0) {
    ctx.save();
    rrect2(ctx, 8, 8, w - 16, h - 16, Math.min(w, h) * 0.09);
    ctx.fillStyle = "rgba(8, 22, 38, 0.86)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#47E6FF";
    ctx.stroke();
    ctx.save();
    rrect2(ctx, 14, 14, w - 28, h - 28, Math.min(w, h) * 0.07);
    ctx.clip();
    ctx.strokeStyle = "rgba(71, 230, 255, 0.16)";
    ctx.lineWidth = 1.5;
    const gs = Math.max(24, Math.round(w / 14));
    for (let gx = 14; gx < w; gx += gs) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 14; gy < h; gy += gs) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(22, 78, 99, 0.55)";
    ctx.fillRect(0, 0, w, h * 0.28);
    const blink = Math.sin(tRel * 6) > -0.25;
    ctx.fillStyle = blink ? "#EF4444" : "#7F1D1D";
    ctx.beginPath();
    ctx.arc(w * 0.09, h * 0.145, h * 0.052, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E0F9FF";
    ctx.font = `900 ${Math.round(h * 0.145)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("STARK: COMA", w * 0.15, h * 0.15);
    ctx.fillStyle = "#67E8F9";
    ctx.font = `800 ${Math.round(h * 0.105)}px "Poppins", sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("48 BPM", w * 0.93, h * 0.15);
    const midY = h * 0.62;
    const amp = h * 0.22;
    const xStart = w * 0.05;
    const xEnd = w * 0.95;
    const span = xEnd - xStart;
    const phase = tRel * 0.85 % 1;
    const waveY = (u) => {
      const cyc = u * 2 % 1;
      if (cyc > 0.14 && cyc < 0.24) return midY - amp * 0.2 * Math.sin((cyc - 0.14) / 0.1 * Math.PI);
      if (cyc >= 0.34 && cyc < 0.39) return midY + amp * 0.28 * ((cyc - 0.34) / 0.05);
      if (cyc >= 0.39 && cyc < 0.45) return midY + amp * 0.28 - amp * 1.48 * ((cyc - 0.39) / 0.06);
      if (cyc >= 0.45 && cyc < 0.51) return midY - amp * 1.2 + amp * 1.72 * ((cyc - 0.45) / 0.06);
      if (cyc >= 0.51 && cyc < 0.56) return midY + amp * 0.52 * (1 - (cyc - 0.51) / 0.05);
      if (cyc > 0.64 && cyc < 0.78) return midY - amp * 0.34 * Math.sin((cyc - 0.64) / 0.14 * Math.PI);
      return midY;
    };
    ctx.strokeStyle = "rgba(71, 230, 255, 0.24)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const px = xStart + span * u;
      const py = waveY(u);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    const trailLen = 0.42;
    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      let d = phase - u;
      if (d < 0) d += 1;
      if (d <= trailLen) {
        const px = xStart + span * u;
        const py = waveY(u);
        if (!started || i > 0 && phase - (i - 1) / 140 < 0) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();
    const dotX = xStart + span * phase;
    const dotY = waveY(phase);
    const dg = ctx.createRadialGradient(dotX, dotY, 2, dotX, dotY, 22);
    dg.addColorStop(0, "#FFFFFF");
    dg.addColorStop(0.45, "rgba(71, 230, 255, 0.85)");
    dg.addColorStop(1, "rgba(71, 230, 255, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(186, 230, 253, 0.78)";
    ctx.font = `800 ${Math.round(h * 0.085)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("STATUS: SLEEPING", w * 0.07, h * 0.88);
    ctx.restore();
    ctx.restore();
  }
  function drawBadgeFlip(ctx, w, h, p = 0, fromText = "IRON MAN: STARK", toText = "IRON MAN: DOOM") {
    const u = clamp01(p);
    const flipU = clamp01((u - 0.25) / 0.35);
    const angle = flipU * Math.PI;
    const scaleX = Math.max(0.06, Math.abs(Math.cos(angle)));
    const isBack = flipU >= 0.5;
    const pop = u < 0.16 ? 0.7 + 0.3 * (u / 0.16) : 1;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(scaleX * pop, pop);
    const cw = w * 0.9;
    const ch = h * 0.76;
    ctx.shadowColor = isBack ? "rgba(52, 211, 153, 0.85)" : "rgba(71, 230, 255, 0.78)";
    ctx.shadowBlur = 24;
    rrect2(ctx, -cw * 0.5, -ch * 0.5, cw, ch, ch * 0.12);
    ctx.fillStyle = isBack ? "rgba(6, 44, 34, 0.94)" : "rgba(15, 33, 58, 0.94)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 7;
    ctx.strokeStyle = isBack ? "#34D399" : "#47E6FF";
    ctx.stroke();
    ctx.save();
    rrect2(ctx, -cw * 0.5, -ch * 0.5, cw, ch, ch * 0.12);
    ctx.clip();
    ctx.fillStyle = isBack ? "#10B981" : "#2563EB";
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch * 0.26);
    ctx.fillStyle = isBack ? "#052E16" : "#FFFFFF";
    ctx.font = `900 ${Math.round(ch * 0.12)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isBack ? "ADMIN OVERRIDE" : "STARK ID // MK-PRIME", 0, -ch * 0.37);
    ctx.fillStyle = isBack ? "rgba(71, 230, 255, 0.22)" : "rgba(250, 204, 21, 0.18)";
    ctx.beginPath();
    ctx.moveTo(0, ch * 0.28);
    ctx.lineTo(-ch * 0.18, -ch * 0.08);
    ctx.lineTo(ch * 0.18, -ch * 0.08);
    ctx.closePath();
    ctx.fill();
    const txt = isBack ? toText : fromText;
    let fsz = Math.round(ch * 0.21);
    ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
    while (ctx.measureText(txt).width > cw * 0.86 && fsz > 18) {
      fsz -= 2;
      ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(txt, 0, ch * 0.08);
    ctx.fillStyle = isBack ? "rgba(16, 185, 129, 0.92)" : "rgba(220, 38, 38, 0.88)";
    rrect2(ctx, -cw * 0.28, ch * 0.24, cw * 0.56, ch * 0.16, ch * 0.08);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.round(ch * 0.09)}px "Poppins", sans-serif`;
    ctx.fillText(isBack ? "ACTIVE" : "ON LEAVE (COMA)", 0, ch * 0.322);
    const gx = -cw * 0.8 + flipU * cw * 1.6;
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.beginPath();
    ctx.moveTo(gx - 30, -ch * 0.6);
    ctx.lineTo(gx + 34, -ch * 0.6);
    ctx.lineTo(gx - 22, ch * 0.6);
    ctx.lineTo(gx - 86, ch * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (u >= 0.58) {
      const ckP = clamp01((u - 0.58) / 0.16);
      const ckScale = 1.45 - 0.45 * ckP;
      ctx.save();
      ctx.translate(cw * 0.42, -ch * 0.42);
      ctx.scale(ckScale, ckScale);
      ctx.fillStyle = "#16A34A";
      ctx.beginPath();
      ctx.arc(0, 0, ch * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(5, ch * 0.048);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-ch * 0.08, ch * 0.01);
      ctx.lineTo(-ch * 0.015, ch * 0.075);
      ctx.lineTo(ch * 0.09, -ch * 0.065);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawResumeToss(ctx, w, h, p = 0) {
    const u = clamp01(p);
    const holdEnd = 0.28;
    const sw = Math.min(w, h) * 0.29;
    const sh = sw * 1.24;
    let tx, ty, rot;
    if (u <= holdEnd) {
      const hu = u / holdEnd;
      tx = w * 0.8;
      ty = h * (0.44 - hu * 0.01);
      rot = (-6 + hu * 22) * Math.PI / 180;
    } else {
      const su = (u - holdEnd) / (1 - holdEnd);
      const accel = Math.pow(su, 1.85);
      tx = w * (0.8 + accel * 0.38);
      ty = h * (0.43 - accel * 0.19 - Math.sin(su * Math.PI) * 0.03);
      rot = (16 + accel * 48) * Math.PI / 180;
    }
    const popScale = 0.9 + 0.1 * clamp01(u / 0.08);
    const fade = u < 0.9 ? 1 : clamp01(1 - (u - 0.9) / 0.1);
    ctx.save();
    if (u > 0.22) {
      const trailFade = clamp01((u - 0.22) / 0.12) * fade;
      const x0 = w * 0.72;
      const y0 = h * 0.44;
      const cpx = (x0 + tx) * 0.5;
      const cpy = Math.min(y0, ty) - 34;
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.28 * trailFade).toFixed(3)})`;
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cpx, cpy, tx, ty);
      ctx.stroke();
      ctx.strokeStyle = `rgba(125, 242, 255, ${(0.72 * trailFade).toFixed(3)})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cpx, cpy, tx, ty);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.9 * trailFade).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cpx, cpy, tx, ty);
      ctx.stroke();
    }
    ctx.globalAlpha = fade;
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.scale(popScale, popScale);
    ctx.shadowColor = "rgba(71, 230, 255, 0.85)";
    ctx.shadowBlur = 22;
    rrect2(ctx, -sw * 0.5, -sh * 0.5, sw, sh, 16);
    ctx.fillStyle = "rgba(244, 251, 255, 0.98)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = "#0F172A";
    rrect2(ctx, -sw * 0.5 + 4, -sh * 0.5 + 4, sw - 8, sh * 0.22, 12);
    ctx.fill();
    ctx.fillRect(-sw * 0.5 + 4, -sh * 0.5 + sh * 0.14, sw - 8, sh * 0.08);
    ctx.fillStyle = "#67E8F9";
    ctx.font = `900 ${Math.round(sw * 0.205)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RESUME", 0, -sh * 0.382);
    ctx.fillStyle = "#94A3B8";
    rrect2(ctx, -sw * 0.38, -sh * 0.2, sw * 0.26, sw * 0.26, 8);
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.fillRect(-sw * 0.04, -sh * 0.17, sw * 0.42, 10);
    ctx.fillRect(-sw * 0.04, -sh * 0.08, sw * 0.32, 10);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#475569" : "#94A3B8";
      ctx.fillRect(-sw * 0.38, sh * (0.09 + i * 0.095), sw * (i === 3 ? 0.54 : 0.76), 10);
    }
    ctx.rotate(-0.18);
    ctx.fillStyle = "rgba(254, 242, 242, 0.94)";
    rrect2(ctx, -sw * 0.43, -sh * 0.125, sw * 0.86, sh * 0.26, 10);
    ctx.fill();
    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = "#DC2626";
    ctx.font = `900 ${Math.round(sw * 0.255)}px "Poppins", sans-serif`;
    ctx.fillText("NOPE", 0, sh * 0.01);
    ctx.restore();
  }
  function drawConsoleOverride(ctx, w, h, tRel = 0) {
    const padX = Math.max(20, w * 0.045);
    const padY = Math.max(18, h * 0.085);
    const cw = w - padX * 2;
    const ch = h - padY * 2;
    const rad = Math.min(cw, ch) * 0.09;
    ctx.save();
    ctx.shadowColor = "rgba(71, 230, 255, 0.72)";
    ctx.shadowBlur = 22;
    rrect2(ctx, padX, padY, cw, ch, rad);
    ctx.fillStyle = "rgba(6, 18, 36, 0.92)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#47E6FF";
    ctx.stroke();
    ctx.save();
    rrect2(ctx, padX + 3, padY + 3, cw - 6, ch - 6, Math.max(4, rad - 3));
    ctx.clip();
    ctx.strokeStyle = "rgba(71, 230, 255, 0.14)";
    ctx.lineWidth = 1.5;
    const gs = Math.max(26, Math.round(cw / 16));
    for (let gx = padX; gx < padX + cw; gx += gs) {
      ctx.beginPath();
      ctx.moveTo(gx, padY);
      ctx.lineTo(gx, padY + ch);
      ctx.stroke();
    }
    for (let gy = padY; gy < padY + ch; gy += gs) {
      ctx.beginPath();
      ctx.moveTo(padX, gy);
      ctx.lineTo(padX + cw, gy);
      ctx.stroke();
    }
    const hh = ch * 0.27;
    const hGrad = ctx.createLinearGradient(padX, padY, padX + cw, padY + hh);
    hGrad.addColorStop(0, "#059669");
    hGrad.addColorStop(0.55, "#10B981");
    hGrad.addColorStop(1, "#34D399");
    ctx.fillStyle = hGrad;
    ctx.fillRect(padX, padY, cw, hh);
    ctx.fillStyle = "rgba(167, 243, 208, 0.85)";
    ctx.fillRect(padX, padY + hh - 3, cw, 3);
    const pulse = 0.72 + 0.28 * Math.sin(tRel * 9);
    ctx.fillStyle = `rgba(236, 253, 245, ${pulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(padX + cw * 0.065, padY + hh * 0.5, hh * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#022C22";
    ctx.font = `900 ${Math.round(hh * 0.5)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("ADMIN OVERRIDE", padX + cw * 0.115, padY + hh * 0.52);
    ctx.fillStyle = "#67E8F9";
    ctx.font = `800 ${Math.round(ch * 0.105)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("> STARK OS // ACCESS GRANTED", padX + cw * 0.065, padY + ch * 0.44);
    const heroY = padY + ch * 0.68;
    const heroText = "IRON MAN: DOOM";
    let fsz = Math.round(ch * 0.245);
    ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
    const maxHeroW = cw * 0.78;
    while (ctx.measureText(heroText).width > maxHeroW && fsz > 20) {
      fsz -= 2;
      ctx.font = `900 ${fsz}px "Poppins", sans-serif`;
    }
    const tw = ctx.measureText(heroText).width;
    const tx = padX + cw * 0.065;
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(heroText, tx, heroY);
    if (Math.floor(tRel * 4.2) % 2 === 0) {
      ctx.fillStyle = "#34D399";
      const curW = Math.max(10, Math.round(fsz * 0.34));
      const curH = Math.round(fsz * 0.86);
      ctx.fillRect(tx + tw + 10, heroY - curH * 0.52, curW, curH);
    }
    const sheen = tRel * 0.55 % 1.6 - 0.3;
    const sx = padX + sheen * cw;
    ctx.fillStyle = "rgba(186, 246, 255, 0.11)";
    ctx.beginPath();
    ctx.moveTo(sx - 28, padY);
    ctx.lineTo(sx + 38, padY);
    ctx.lineTo(sx - 18, padY + ch);
    ctx.lineTo(sx - 84, padY + ch);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const br = Math.min(cw, ch) * 0.145;
    const bx = padX + cw - br * 0.82;
    const by = padY + br * 0.72;
    ctx.save();
    ctx.shadowColor = "rgba(16, 185, 129, 0.85)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(4, br * 0.14);
    ctx.strokeStyle = "#ECFDF5";
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(5, br * 0.24);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - br * 0.4, by + br * 0.04);
    ctx.lineTo(bx - br * 0.08, by + br * 0.36);
    ctx.lineTo(bx + br * 0.46, by - br * 0.3);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  function drawRedAshDissolve(ctx, w, h, p = 0) {
    const u = clamp01(p);
    const easeOut = 1 - (1 - u) * (1 - u);
    const fade = u < 0.72 ? 1 : clamp01(1 - (u - 0.72) / 0.28);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.48;
    ctx.save();
    const flare = Math.sin(clamp01(u / 0.85) * Math.PI);
    if (flare > 0.01) {
      const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, maxR * (0.65 + u * 0.42));
      cg.addColorStop(0, `rgba(255, 237, 213, ${(0.72 * flare).toFixed(3)})`);
      cg.addColorStop(0.32, `rgba(239, 68, 68, ${(0.62 * flare).toFixed(3)})`);
      cg.addColorStop(0.68, `rgba(153, 27, 27, ${(0.3 * flare).toFixed(3)})`);
      cg.addColorStop(1, "rgba(127, 29, 29, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * (0.65 + u * 0.42), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const startA = i / 8 * Math.PI * 2 + u * (i % 2 === 0 ? 3.2 : -2.6);
      const sweep = 0.75 + rand(i + 12) * 0.55;
      const r = maxR * (0.14 + easeOut * (0.48 + rand(i + 37) * 0.28));
      const liftY = -u * h * (0.05 + rand(i + 53) * 0.14);
      ctx.strokeStyle = i % 3 === 0 ? `rgba(251, 146, 60, ${(0.82 * fade).toFixed(3)})` : `rgba(220, 38, 38, ${(0.86 * fade).toFixed(3)})`;
      ctx.lineWidth = Math.max(4, w * (0.022 + i % 2 * 0.014) * (1 - u * 0.55));
      ctx.beginPath();
      ctx.arc(cx, cy + liftY, r, startA, startA + sweep);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = rand(i * 3 + 7) * Math.PI * 2 + u * 0.9 * (i % 2 === 0 ? 1 : -1);
      const dist = maxR * (0.06 + easeOut * (0.34 + rand(i + 29) * 0.62));
      const fx = cx + Math.cos(a) * dist + Math.sin(u * 10 + i) * 14;
      const fy = cy + Math.sin(a) * dist * 0.9 - u * h * (0.1 + rand(i + 61) * 0.22);
      const sz = w * (0.018 + rand(i + 41) * 0.028) * (1 - u * 0.35);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(a + u * (4 + i % 5 * 1.4));
      ctx.globalAlpha = fade * (0.72 + 0.28 * rand(i + 83));
      ctx.fillStyle = i % 3 === 0 ? "#450A0A" : "#1C1917";
      ctx.beginPath();
      ctx.moveTo(-sz, -sz * 0.45);
      ctx.lineTo(sz * 0.72, -sz * 0.62);
      ctx.lineTo(sz * 0.95, sz * 0.38);
      ctx.lineTo(-sz * 0.35, sz * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? "#FB923C" : "#EF4444";
      ctx.lineWidth = Math.max(2, sz * 0.22);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 20; i++) {
      const a = rand(i * 5 + 19) * Math.PI * 2;
      const dist = maxR * (0.08 + easeOut * (0.28 + rand(i + 71) * 0.64));
      const ex = cx + Math.cos(a) * dist + Math.sin(u * 14 + i * 1.7) * 12;
      const ey = cy + Math.sin(a) * dist * 0.75 - u * h * (0.18 + rand(i + 93) * 0.26);
      const er = Math.max(3, w * (8e-3 + rand(i + 17) * 0.012) * (1 - u * 0.25));
      const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, er * 2.4);
      const hot = i % 3 === 0;
      eg.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
      eg.addColorStop(0.35, hot ? `rgba(253, 224, 71, ${(0.92 * fade).toFixed(3)})` : `rgba(251, 146, 60, ${(0.92 * fade).toFixed(3)})`);
      eg.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawChalkboardCard(ctx, w, h, tRel = 0) {
    const threatP = clamp01(tRel / 1.45);
    const pulse = 0.92 + 0.08 * Math.sin(tRel * 16);
    ctx.save();
    rrect2(ctx, 0, 0, w, h, 20);
    ctx.fillStyle = "#5C3D28";
    ctx.fill();
    rrect2(ctx, 18, 18, w - 36, h - 36, 10);
    ctx.fillStyle = "#1E3A2F";
    ctx.fill();
    const sg = ctx.createRadialGradient(w * 0.45, h * 0.46, 20, w * 0.45, h * 0.46, w * 0.55);
    sg.addColorStop(0, "rgba(255,255,255,0.08)");
    sg.addColorStop(1, "rgba(0,0,0,0.18)");
    ctx.fillStyle = sg;
    ctx.fillRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = `900 ${Math.round(h * 0.115)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DOOM = HERO?", w * 0.5, h * 0.14);
    ctx.strokeStyle = "rgba(248, 250, 252, 0.72)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.21);
    ctx.lineTo(w * 0.86, h * 0.205);
    ctx.stroke();
    const sx = w * 0.5;
    const sy = h * 0.47;
    const sr = Math.min(w, h) * 0.17;
    ctx.strokeStyle = "#6EE7B7";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx - sr * 1.15, sy + sr * 1.1);
    ctx.quadraticCurveTo(sx - sr * 1.05, sy - sr * 0.95, sx, sy - sr * 1.18);
    ctx.quadraticCurveTo(sx + sr * 1.05, sy - sr * 0.95, sx + sr * 1.15, sy + sr * 1.1);
    ctx.stroke();
    ctx.strokeStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(sx - sr * 1.08, sy + sr * 1.02);
    ctx.lineTo(sx - sr * 0.52, sy + sr * 0.55);
    ctx.lineTo(sx + sr * 0.52, sy + sr * 0.55);
    ctx.lineTo(sx + sr * 1.08, sy + sr * 1.02);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy - sr * 0.1, sr * 0.56, sr * 0.66, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#67E8F9";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(sx - sr * 0.34, sy - sr * 0.18);
    ctx.lineTo(sx - sr * 0.09, sy - sr * 0.12);
    ctx.moveTo(sx + sr * 0.34, sy - sr * 0.18);
    ctx.lineTo(sx + sr * 0.09, sy - sr * 0.12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - sr * 0.22, sy + sr * 0.72);
    ctx.lineTo(sx + sr * 0.22, sy + sr * 0.72);
    ctx.lineTo(sx, sy + sr * 1.04);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#F87171";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(sx, sy + sr * 0.04, sr * 1.56, sr * 1.38, -0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx + 6, sy + sr * 0.06, sr * 1.66, sr * 1.32, 0.06, 0.2, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = "#FCA5A5";
    ctx.font = `900 ${Math.round(h * 0.072)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(`THREAT: ${Math.round(threatP * 100)}%`, w * 0.1, h * 0.76);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    rrect2(ctx, w * 0.1, h * 0.81, w * 0.8, h * 0.095, 14);
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 4;
    ctx.stroke();
    const barW = Math.max(16, (w * 0.8 - 12) * threatP * pulse);
    const bg = ctx.createLinearGradient(w * 0.1, 0, w * 0.9, 0);
    bg.addColorStop(0, "#FACC15");
    bg.addColorStop(0.55, "#F97316");
    bg.addColorStop(1, "#DC2626");
    ctx.fillStyle = bg;
    rrect2(ctx, w * 0.1 + 6, h * 0.81 + 6, Math.min(w * 0.8 - 12, barW), h * 0.095 - 12, 10);
    ctx.fill();
    ctx.restore();
  }
  function drawVoluntaryJailCard(ctx, w, h, p = 0) {
    const u = clamp01(p);
    let slamScale = 1;
    let slamDy = 0;
    if (u < 0.25) {
      const bp = u / 0.25;
      if (bp < 0.6) {
        const q = bp / 0.6;
        const easeOut = 1 - (1 - q) * (1 - q);
        slamScale = 1.24 - 0.28 * easeOut;
        slamDy = -h * 0.045 * (1 - easeOut);
      } else {
        const q = (bp - 0.6) / 0.4;
        const settle = q * q * (3 - 2 * q);
        slamScale = 0.96 + 0.04 * settle;
      }
    }
    const fitScale = 0.8;
    ctx.save();
    if (u > 0.06 && u < 0.42) {
      const dp = clamp01((u - 0.06) / 0.36);
      const easeD = 1 - (1 - dp) * (1 - dp);
      const puffAlpha = (1 - dp) * 0.85;
      const baseY = h * 0.84;
      ctx.save();
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const px = w * 0.5 + side * w * (0.28 + easeD * (0.12 + i * 0.032) + i % 2 * 0.02);
          const py = baseY - easeD * h * (0.015 + i * 0.02) + i % 2 * 6;
          const r = Math.min(w, h) * (0.032 + (3 - i) * 8e-3) * (0.72 + easeD * 0.55);
          ctx.fillStyle = `rgba(226, 232, 240, ${(puffAlpha * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py + 3, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 255, 255, ${puffAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, r * 0.92, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.translate(w * 0.5, h * 0.5 + slamDy);
    ctx.scale(slamScale * fitScale, slamScale * fitScale);
    ctx.translate(-w * 0.5, -h * 0.5);
    rrect2(ctx, w * 0.04, h * 0.08, w * 0.92, h * 0.88, 22);
    ctx.fillStyle = "#5B4636";
    ctx.fill();
    ctx.strokeStyle = "#3E2F23";
    ctx.lineWidth = 6;
    ctx.stroke();
    rrect2(ctx, w * 0.09, h * 0.14, w * 0.82, h * 0.76, 10);
    ctx.fillStyle = "#F8F4EC";
    ctx.fill();
    ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const ly = h * (0.36 + i * 0.082);
      ctx.beginPath();
      ctx.moveTo(w * 0.14, ly);
      ctx.lineTo(w * 0.86, ly);
      ctx.stroke();
    }
    rrect2(ctx, w * 0.3, h * 0.03, w * 0.4, h * 0.14, 14);
    ctx.fillStyle = "#94A3B8";
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    rrect2(ctx, w * 0.35, h * 0.055, w * 0.3, h * 0.075, 10);
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.font = `900 ${Math.round(h * 0.068)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S.H.I.E.L.D. INTAKE", w * 0.5, h * 0.26);
    ctx.fillStyle = "#0F172A";
    ctx.font = `900 ${Math.round(h * 0.095)}px "Poppins", sans-serif`;
    ctx.fillText("PLEASE LOCK", w * 0.5, h * 0.43);
    ctx.fillText("ME UP", w * 0.5, h * 0.54);
    ctx.fillStyle = "#475569";
    ctx.font = `800 ${Math.round(h * 0.044)}px "Poppins", sans-serif`;
    ctx.fillText("SAFE FROM DOOM", w * 0.5, h * 0.8);
    if (u > 0.18) {
      const sp = clamp01((u - 0.18) / 0.18);
      const sc = 1.55 - 0.55 * (1 - (1 - sp) * (1 - sp));
      ctx.save();
      ctx.translate(w * 0.5, h * 0.67);
      ctx.rotate(-0.15);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.min(1, sp * 1.4);
      ctx.fillStyle = "rgba(185, 28, 28, 0.14)";
      rrect2(ctx, -w * 0.34, -h * 0.08, w * 0.68, h * 0.16, 10);
      ctx.fill();
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = "#DC2626";
      ctx.font = `900 ${Math.round(h * 0.084)}px "Poppins", sans-serif`;
      ctx.fillText("VOLUNTARY", 0, 2);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawDeniedStamp(ctx, w, h, p = 0) {
    const u = clamp01(p);
    ctx.save();
    rrect2(ctx, w * 0.08, h * 0.06, w * 0.38, h * 0.14, 14);
    ctx.fillStyle = "#334155";
    ctx.fill();
    rrect2(ctx, w * 0.05, h * 0.13, w * 0.9, h * 0.8, 18);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 5;
    ctx.stroke();
    rrect2(ctx, w * 0.1, h * 0.19, w * 0.8, h * 0.68, 10);
    ctx.fillStyle = "#F1F5F9";
    ctx.fill();
    ctx.fillStyle = "#0F172A";
    ctx.font = `800 ${Math.round(h * 0.048)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("S.H.I.E.L.D. FILE // #616", w * 0.14, h * 0.27);
    ctx.font = `900 ${Math.round(h * 0.095)}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DOOM", w * 0.5, h * 0.42);
    ctx.fillText("REFORMED?", w * 0.5, h * 0.53);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.26, h * 0.66, 34, 34);
    ctx.strokeRect(w * 0.56, h * 0.66, 34, 34);
    ctx.fillStyle = "#334155";
    ctx.font = `800 ${Math.round(h * 0.052)}px "Poppins", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("YES", w * 0.26 + 44, h * 0.66 + 18);
    ctx.fillText("NO", w * 0.56 + 44, h * 0.66 + 18);
    if (u > 0.12) {
      const sp = clamp01((u - 0.12) / 0.18);
      const slam = 1.9 - 0.9 * (1 - (1 - sp) * (1 - sp));
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      ctx.rotate(-0.18);
      ctx.scale(slam, slam);
      ctx.globalAlpha = Math.min(1, sp * 1.6);
      ctx.fillStyle = "rgba(185, 28, 28, 0.92)";
      rrect2(ctx, -w * 0.39, -h * 0.145, w * 0.78, h * 0.29, 14);
      ctx.fill();
      ctx.strokeStyle = "#FEF2F2";
      ctx.lineWidth = 8;
      rrect2(ctx, -w * 0.365, -h * 0.12, w * 0.73, h * 0.24, 10);
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.round(h * 0.165)}px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DENIED", 0, 4);
      ctx.restore();
    }
    ctx.restore();
  }
  function projectPointForLasers(cam, pt) {
    if (!pt) return { x: cam.w * 0.5, y: cam.h * 0.48 };
    if (Array.isArray(pt) && pt.length === 3) {
      const dx = pt[0] - cam.at[0];
      const dy = pt[1] - cam.at[1];
      const dz = pt[2] - cam.at[2];
      const cz = dx * cam.fwd[0] + dy * cam.fwd[1] + dz * cam.fwd[2];
      if (cz <= 0.08) return null;
      const cx = dx * cam.right[0] + dy * cam.right[1] + dz * cam.right[2];
      const cy = dx * cam.up[0] + dy * cam.up[1] + dz * cam.up[2];
      return {
        x: cam.w * 0.5 + cx / cz * cam.f,
        y: cam.h * 0.5 - cy / cz * cam.f
      };
    }
    if (Array.isArray(pt) && pt.length === 2) {
      return {
        x: pt[0] <= 1.5 ? pt[0] * cam.w : pt[0],
        y: pt[1] <= 1.5 ? pt[1] * cam.h : pt[1]
      };
    }
    return { x: pt.x ?? cam.w * 0.5, y: pt.y ?? cam.h * 0.48 };
  }
  function drawCellLasers(ctx, cam, targetPt, tRel = 0, opts = {}) {
    const tp = projectPointForLasers(cam, targetPt);
    if (!tp) return;
    const w = cam.w;
    const h = cam.h;
    const jx = Math.sin(tRel * 9) * 1.8;
    const jy = Math.cos(tRel * 7.5) * 1.6;
    const cx = tp.x + jx;
    const cy = tp.y + jy;
    const triDots = [
      [cx, cy - 20],
      [cx - 18, cy + 12],
      [cx + 18, cy + 12]
    ];
    const beams = [
      [w * 0.04, 0, triDots[1]],
      [w * 0.31, 0, triDots[0]],
      [w * 0.69, 0, triDots[0]],
      [w * 0.96, 0, triDots[2]]
    ];
    ctx.save();
    ctx.lineCap = "round";
    for (const [ox, oy, [tx, ty]] of beams) {
      ctx.strokeStyle = "rgba(255, 24, 48, 0.55)";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 45, 65, 0.95)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 225, 230, 0.98)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    const pulse = 1 + 0.09 * Math.sin(tRel * 14);
    const ringR = 44 * pulse;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tRel * 0.9);
    ctx.setLineDash([14, 9]);
    ctx.strokeStyle = "rgba(255, 24, 48, 0.52)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 45, 65, 0.96)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const rIn = ringR - 11;
      const rOut = ringR + 15;
      const x0 = cx + Math.cos(a) * rIn;
      const y0 = cy + Math.sin(a) * rIn;
      const x1 = cx + Math.cos(a) * rOut;
      const y1 = cy + Math.sin(a) * rOut;
      ctx.strokeStyle = "rgba(255, 24, 48, 0.55)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 225, 230, 0.98)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 45, 65, 0.78)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(triDots[0][0], triDots[0][1]);
    ctx.lineTo(triDots[1][0], triDots[1][1]);
    ctx.lineTo(triDots[2][0], triDots[2][1]);
    ctx.closePath();
    ctx.stroke();
    for (const [dx, dy] of triDots) {
      const dg = ctx.createRadialGradient(dx, dy, 2, dx, dy, 26);
      dg.addColorStop(0, "rgba(255, 255, 255, 1)");
      dg.addColorStop(0.28, "rgba(255, 45, 65, 0.96)");
      dg.addColorStop(0.6, "rgba(255, 24, 48, 0.45)");
      dg.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF2D41";
      ctx.beginPath();
      ctx.arc(dx, dy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFE6EC";
      ctx.beginPath();
      ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (opts?.securityHud) {
      const inset = 36;
      const arm = 58;
      const corners = [
        [inset, inset, 1, 1],
        [w - inset, inset, -1, 1],
        [inset, h - inset, 1, -1],
        [w - inset, h - inset, -1, -1]
      ];
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      for (const [bx2, by2, sx, sy] of corners) {
        ctx.strokeStyle = "rgba(8, 10, 16, 0.65)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(bx2 + sx * arm, by2);
        ctx.lineTo(bx2, by2);
        ctx.lineTo(bx2, by2 + sy * arm);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bx2 + sx * arm, by2);
        ctx.lineTo(bx2, by2);
        ctx.lineTo(bx2, by2 + sy * arm);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 45, 65, 0.90)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bx2 + sx * 22, by2 + sy * 8);
        ctx.lineTo(bx2 + sx * 8, by2 + sy * 8);
        ctx.lineTo(bx2 + sx * 8, by2 + sy * 22);
        ctx.stroke();
      }
      const bx = 58;
      const by = 130;
      const bh = 52;
      ctx.font = `900 28px "Poppins", sans-serif`;
      const label = "REC   CELL 04";
      const tw = ctx.measureText(label).width;
      const bw = tw + 68;
      rrect2(ctx, bx, by - bh * 0.5, bw, bh, 12);
      ctx.fillStyle = "rgba(10, 14, 22, 0.78)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const recOn = Math.sin(tRel * 10) > -0.25;
      const dotX = bx + 26;
      if (recOn) {
        const rg = ctx.createRadialGradient(dotX, by, 2, dotX, by, 16);
        rg.addColorStop(0, "rgba(255, 45, 65, 0.95)");
        rg.addColorStop(1, "rgba(255, 24, 48, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(dotX, by, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = recOn ? "#FF283C" : "#7F1D1D";
      ctx.beginPath();
      ctx.arc(dotX, by, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx + 48, by + 1);
    }
    ctx.restore();
  }
  function drawSpectralMist(ctx, w, h, tRel = 0) {
    ctx.save();
    const floorG = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.92);
    floorG.addColorStop(0, "rgba(16, 185, 129, 0)");
    floorG.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
    floorG.addColorStop(1, "rgba(16, 185, 129, 0.30)");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, h * 0.5, w, h * 0.42);
    for (let i = 0; i < 10; i++) {
      const px = ((rand(i + 3) * w + tRel * (26 + i % 4 * 14) * (i % 2 === 0 ? 1 : -1)) % (w + 260) + (w + 260)) % (w + 260) - 130;
      const py = h * (0.56 + i % 4 * 0.085) + Math.sin(tRel * 2.1 + i) * 26;
      const rx = w * (0.18 + rand(i + 21) * 0.14);
      const ry = rx * 0.38;
      ctx.save();
      ctx.translate(px, py);
      const mg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      mg.addColorStop(0, "rgba(167, 243, 208, 0.30)");
      mg.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
      mg.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.scale(1, ry / rx);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 14; i++) {
      const life = (tRel * 0.25 + rand(i + 61)) % 1;
      const mx = w * (0.1 + rand(i + 9) * 0.8) + Math.sin(tRel * 2.4 + i) * 28;
      const my = h * (0.82 - life * 0.56);
      const r = 4 + i % 4 * 2.5;
      ctx.fillStyle = `rgba(167, 243, 208, ${(0.58 * (1 - life)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawHellfireEmbers(ctx, w, h, tRel = 0, intensity = 1) {
    const k = Math.max(0, Math.min(2, intensity));
    if (k <= 0.01) return;
    ctx.save();
    const hg = ctx.createLinearGradient(0, h, 0, h * 0.42);
    hg.addColorStop(0, `rgba(185, 28, 28, ${(0.34 * k).toFixed(3)})`);
    hg.addColorStop(0.45, `rgba(234, 88, 12, ${(0.14 * k).toFixed(3)})`);
    hg.addColorStop(1, "rgba(185, 28, 28, 0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);
    const count = Math.round(28 * Math.min(1.5, k));
    for (let i = 0; i < count; i++) {
      const speed = 0.28 + rand(i + 15) * 0.42;
      const life = (tRel * speed + rand(i + 47)) % 1;
      const x = w * rand(i + 3) + Math.sin(tRel * 3.8 + i * 1.7) * 42;
      const y = h * (1.02 - life * 1.08);
      const sz = 4 + rand(i + 81) * 7;
      const alpha = Math.min(1, k) * (1 - life * 0.72) * 0.92;
      const col = i % 3 === 0 ? `rgba(253,224,71,${alpha})` : i % 2 === 0 ? `rgba(251,146,60,${alpha})` : `rgba(239,68,68,${alpha})`;
      ctx.strokeStyle = col;
      ctx.lineWidth = sz * 0.65;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y + 18 + sz * 1.4);
      ctx.lineTo(x + Math.sin(tRel * 4 + i) * 6, y);
      ctx.stroke();
      ctx.fillStyle = i % 3 === 0 ? `rgba(255,255,255,${alpha})` : col;
      ctx.beginPath();
      ctx.arc(x, y, sz * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawEldritchBeam(ctx, x0, y0, x1, y1, tRel = 0) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const ang = Math.atan2(dy, dx);
    const drawMandala = (mx, my, rad, spin, alpha = 1) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(spin);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = Math.max(3, rad * 0.09);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = Math.max(2, rad * 0.055);
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      const side = rad * 1.02;
      for (const rot of [0, Math.PI / 4]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.strokeRect(-side * 0.5, -side * 0.5, side, side);
        ctx.restore();
      }
      ctx.restore();
    };
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(234, 88, 12, 0.30)";
    ctx.lineWidth = 64;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "rgba(251, 146, 60, 0.78)";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 6;
    ctx.beginPath();
    const steps = Math.max(10, Math.round(len / 34));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wave = Math.sin(u * 14 - tRel * 28) * 18 * Math.sin(u * Math.PI);
      const px = x0 + dx * u + nx * wave;
      const py = y0 + dy * u + ny * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = "#FFF7ED";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const u = (tRel * 1.45 + i / 6) % 1;
      const rx = x0 + dx * u + nx * Math.sin(u * 9 + i) * 10;
      const ry = y0 + dy * u + ny * Math.sin(u * 9 + i) * 10;
      const sz = 16 + i % 2 * 8;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(ang + tRel * 6 + i);
      ctx.strokeStyle = i % 2 === 0 ? "#FDE047" : "#FB923C";
      ctx.lineWidth = 4;
      ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    }
    drawMandala(x0, y0, 62, tRel * 2.8, 0.96);
    drawMandala(x1, y1, 84, -tRel * 3.4, 0.92);
    const ig = ctx.createRadialGradient(x1, y1, 4, x1, y1, 96);
    ig.addColorStop(0, "rgba(255,247,237,0.95)");
    ig.addColorStop(0.42, "rgba(251,146,60,0.72)");
    ig.addColorStop(1, "rgba(234,88,12,0)");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(x1, y1, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawEmployeePlaque(ctx, w, h, p = 0) {
    const u = clamp01(p);
    const pop = u < 0.25 ? 0.65 + 0.35 * (1 - (1 - u / 0.25) * (1 - u / 0.25)) : 1;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(pop, pop);
    const pw = w * 0.93;
    const ph = h * 0.84;
    ctx.shadowColor = "rgba(52, 211, 153, 0.65)";
    ctx.shadowBlur = 12;
    rrect2(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 22);
    const goldG = ctx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
    goldG.addColorStop(0, "#FDE047");
    goldG.addColorStop(0.5, "#CA8A04");
    goldG.addColorStop(1, "#FACC15");
    ctx.fillStyle = goldG;
    ctx.fill();
    ctx.shadowBlur = 0;
    rrect2(ctx, -pw * 0.465, -ph * 0.44, pw * 0.93, ph * 0.88, 16);
    const emG = ctx.createLinearGradient(0, -ph * 0.44, 0, ph * 0.44);
    emG.addColorStop(0, "#065F46");
    emG.addColorStop(0.5, "#047857");
    emG.addColorStop(1, "#022C22");
    ctx.fillStyle = emG;
    ctx.fill();
    for (const [sx2, r] of [[-pw * 0.17, ph * 0.056], [0, ph * 0.072], [pw * 0.17, ph * 0.056]]) {
      ctx.fillStyle = "#FFE46B";
      drawVectorStar(ctx, sx2, -ph * 0.3, r, r * 0.44);
      ctx.strokeStyle = "#0A1410";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    const headerText = "EMPLOYEE OF THE MONTH";
    let hfs = Math.round(ph * 0.155);
    ctx.font = `900 ${hfs}px "Poppins", sans-serif`;
    while (ctx.measureText(headerText).width > pw * 0.87 && hfs > 18) {
      hfs -= 1;
      ctx.font = `900 ${hfs}px "Poppins", sans-serif`;
    }
    const hw = ctx.measureText(headerText).width;
    ctx.fillStyle = "rgba(10, 20, 16, 0.72)";
    rrect2(ctx, -hw * 0.5 - 16, -ph * 0.08 - hfs * 0.62, hw + 32, hfs * 1.24, 10);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0A1410";
    ctx.lineWidth = 7;
    ctx.strokeText(headerText, 0, -ph * 0.08);
    ctx.fillStyle = "#FFE46B";
    ctx.fillText(headerText, 0, -ph * 0.08);
    let dfs = Math.round(ph * 0.31);
    ctx.font = `900 ${dfs}px "Poppins", sans-serif`;
    while (ctx.measureText("DOOM").width > pw * 0.54 && dfs > 24) {
      dfs -= 2;
      ctx.font = `900 ${dfs}px "Poppins", sans-serif`;
    }
    ctx.strokeStyle = "#0A1410";
    ctx.lineWidth = 8;
    ctx.strokeText("DOOM", 0, ph * 0.22);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("DOOM", 0, ph * 0.22);
    for (const sx2 of [-pw * 0.34, pw * 0.34]) {
      ctx.fillStyle = "#FFE46B";
      drawVectorStar(ctx, sx2, ph * 0.21, ph * 0.082, ph * 0.036);
      ctx.strokeStyle = "#0A1410";
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    const sheen = u * 1.4 % 1.4 - 0.2;
    const sx = -pw * 0.5 + sheen * pw;
    ctx.save();
    rrect2(ctx, -pw * 0.465, -ph * 0.44, pw * 0.93, ph * 0.88, 16);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.moveTo(sx - 24, -ph * 0.5);
    ctx.lineTo(sx + 34, -ph * 0.5);
    ctx.lineTo(sx - 18, ph * 0.5);
    ctx.lineTo(sx - 76, ph * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(pw * 0.43, -ph * 0.35);
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.arc(0, 0, ph * 0.115, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(4, ph * 0.036);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-ph * 0.052, ph * 8e-3);
    ctx.lineTo(-ph * 8e-3, ph * 0.05);
    ctx.lineTo(ph * 0.06, -ph * 0.044);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // episodes/doom-becomes-iron-man/manifest/narration.json
  var narration_default = {
    language: "en",
    duration: 62.917,
    segments: [
      {
        start: 0,
        end: 5.86,
        text: "Are you kidding me? Tony Stark is stuck in a coma, so Dr. Doom builds his own Iron Man suit and straight up steals the nigga's job.",
        words: [
          {
            word: "Are",
            start: 0,
            end: 0.1,
            score: 0.369
          },
          {
            word: "you",
            start: 0.1,
            end: 0.24,
            score: 0.992
          },
          {
            word: "kidding",
            start: 0.24,
            end: 0.4,
            score: 0.984
          },
          {
            word: "me?",
            start: 0.4,
            end: 0.72,
            score: 0.99
          },
          {
            word: "Tony",
            start: 0.98,
            end: 1.08,
            score: 0.969
          },
          {
            word: "Stark",
            start: 1.08,
            end: 1.3,
            score: 0.974
          },
          {
            word: "is",
            start: 1.3,
            end: 1.46,
            score: 0.99
          },
          {
            word: "stuck",
            start: 1.46,
            end: 1.6,
            score: 0.992
          },
          {
            word: "in",
            start: 1.6,
            end: 1.78,
            score: 0.992
          },
          {
            word: "a",
            start: 1.78,
            end: 1.84,
            score: 0.972
          },
          {
            word: "coma,",
            start: 1.84,
            end: 2.06,
            score: 0.682
          },
          {
            word: "so",
            start: 2.36,
            end: 2.46,
            score: 0.891
          },
          {
            word: "Dr.",
            start: 2.46,
            end: 2.76,
            score: 0.412
          },
          {
            word: "Doom",
            start: 2.92,
            end: 2.92,
            score: 0.932
          },
          {
            word: "builds",
            start: 2.92,
            end: 3.14,
            score: 0.93
          },
          {
            word: "his",
            start: 3.14,
            end: 3.32,
            score: 0.996
          },
          {
            word: "own",
            start: 3.32,
            end: 3.58,
            score: 0.994
          },
          {
            word: "Iron",
            start: 3.58,
            end: 3.86,
            score: 0.861
          },
          {
            word: "Man",
            start: 3.86,
            end: 4.06,
            score: 0.91
          },
          {
            word: "suit",
            start: 4.06,
            end: 4.28,
            score: 0.973
          },
          {
            word: "and",
            start: 4.28,
            end: 4.46,
            score: 0.802
          },
          {
            word: "straight",
            start: 4.46,
            end: 4.64,
            score: 0.992
          },
          {
            word: "up",
            start: 4.64,
            end: 4.76,
            score: 0.789
          },
          {
            word: "steals",
            start: 4.76,
            end: 5.1,
            score: 0.996
          },
          {
            word: "the",
            start: 5.1,
            end: 5.34,
            score: 0.987
          },
          {
            word: "nigga's",
            start: 5.34,
            end: 5.62,
            score: 0.867
          },
          {
            word: "job.",
            start: 5.62,
            end: 5.86,
            score: 0.997
          }
        ]
      },
      {
        start: 6.3,
        end: 10.98,
        text: "Day one on the clock, he rescues Maria Hill from Diablo, flies right into Tony's lab, and tells his AI,",
        words: [
          {
            word: "Day",
            start: 6.3,
            end: 6.4,
            score: 0.976
          },
          {
            word: "one",
            start: 6.4,
            end: 6.56,
            score: 0.732
          },
          {
            word: "on",
            start: 6.56,
            end: 6.66,
            score: 0.985
          },
          {
            word: "the",
            start: 6.66,
            end: 6.88,
            score: 0.996
          },
          {
            word: "clock,",
            start: 6.88,
            end: 6.94,
            score: 0.999
          },
          {
            word: "he",
            start: 7.16,
            end: 7.2,
            score: 0.987
          },
          {
            word: "rescues",
            start: 7.2,
            end: 7.48,
            score: 0.999
          },
          {
            word: "Maria",
            start: 7.48,
            end: 7.76,
            score: 0.957
          },
          {
            word: "Hill",
            start: 7.76,
            end: 7.96,
            score: 0.968
          },
          {
            word: "from",
            start: 7.96,
            end: 8.12,
            score: 0.989
          },
          {
            word: "Diablo,",
            start: 8.12,
            end: 8.46,
            score: 0.923
          },
          {
            word: "flies",
            start: 8.68,
            end: 8.86,
            score: 0.991
          },
          {
            word: "right",
            start: 8.86,
            end: 9.18,
            score: 0.976
          },
          {
            word: "into",
            start: 9.18,
            end: 9.36,
            score: 0.941
          },
          {
            word: "Tony's",
            start: 9.36,
            end: 9.7,
            score: 0.994
          },
          {
            word: "lab,",
            start: 9.7,
            end: 9.8,
            score: 0.468
          },
          {
            word: "and",
            start: 9.92,
            end: 9.98,
            score: 0.991
          },
          {
            word: "tells",
            start: 9.98,
            end: 10.18,
            score: 0.996
          },
          {
            word: "his",
            start: 10.18,
            end: 10.38,
            score: 0.983
          },
          {
            word: "AI,",
            start: 10.38,
            end: 10.98,
            score: 0.532
          }
        ]
      },
      {
        start: 10.98,
        end: 13.64,
        text: "I'm Iron Man now. Bro didn't even turn in a resume.",
        words: [
          {
            word: "I'm",
            start: 10.98,
            end: 11.34,
            score: 0.464
          },
          {
            word: "Iron",
            start: 11.34,
            end: 11.58,
            score: 0.986
          },
          {
            word: "Man",
            start: 11.58,
            end: 11.82,
            score: 0.993
          },
          {
            word: "now.",
            start: 11.82,
            end: 12.12,
            score: 0.961
          },
          {
            word: "Bro",
            start: 12.52,
            end: 12.58,
            score: 0.373
          },
          {
            word: "didn't",
            start: 12.58,
            end: 12.76,
            score: 0.987
          },
          {
            word: "even",
            start: 12.76,
            end: 12.96,
            score: 0.99
          },
          {
            word: "turn",
            start: 12.96,
            end: 13.08,
            score: 0.996
          },
          {
            word: "in",
            start: 13.08,
            end: 13.2,
            score: 0.863
          },
          {
            word: "a",
            start: 13.2,
            end: 13.36,
            score: 0.551
          },
          {
            word: "resume.",
            start: 13.36,
            end: 13.64,
            score: 0.877
          }
        ]
      },
      {
        start: 14.26,
        end: 18.64,
        text: "S.H.I.E.L.D. loses their minds and sends the Thing to arrest him, and my goat just teleports away mid-punch.",
        words: [
          {
            word: "S.H.I.E.L.D.",
            start: 14.26,
            end: 14.48,
            score: 0.98
          },
          {
            word: "loses",
            start: 14.48,
            end: 14.7,
            score: 0.432
          },
          {
            word: "their",
            start: 14.7,
            end: 14.96,
            score: 0.98
          },
          {
            word: "minds",
            start: 14.96,
            end: 15.24,
            score: 0.99
          },
          {
            word: "and",
            start: 15.24,
            end: 15.48,
            score: 0.912
          },
          {
            word: "sends",
            start: 15.48,
            end: 15.62,
            score: 0.974
          },
          {
            word: "the",
            start: 15.62,
            end: 15.8,
            score: 0.901
          },
          {
            word: "Thing",
            start: 15.8,
            end: 15.92,
            score: 0.8
          },
          {
            word: "to",
            start: 15.92,
            end: 16.12,
            score: 0.994
          },
          {
            word: "arrest",
            start: 16.12,
            end: 16.34,
            score: 0.996
          },
          {
            word: "him,",
            start: 16.34,
            end: 16.5,
            score: 0.941
          },
          {
            word: "and",
            start: 16.6,
            end: 16.78,
            score: 0.985
          },
          {
            word: "my",
            start: 16.78,
            end: 16.94,
            score: 0.981
          },
          {
            word: "goat",
            start: 16.94,
            end: 17.1,
            score: 0.958
          },
          {
            word: "just",
            start: 17.1,
            end: 17.3,
            score: 0.985
          },
          {
            word: "teleports",
            start: 17.3,
            end: 17.76,
            score: 0.991
          },
          {
            word: "away",
            start: 17.76,
            end: 18.04,
            score: 0.996
          },
          {
            word: "mid-punch.",
            start: 18.04,
            end: 18.64,
            score: 0.946
          }
        ]
      },
      {
        start: 19.36,
        end: 22.44,
        text: "Meanwhile, a whole bar full of supervillains calls an emergency meeting,",
        words: [
          {
            word: "Meanwhile,",
            start: 19.36,
            end: 19.6,
            score: 0.988
          },
          {
            word: "a",
            start: 19.92,
            end: 20.02,
            score: 0.994
          },
          {
            word: "whole",
            start: 20.02,
            end: 20.2,
            score: 0.996
          },
          {
            word: "bar",
            start: 20.2,
            end: 20.52,
            score: 0.995
          },
          {
            word: "full",
            start: 20.52,
            end: 20.68,
            score: 0.891
          },
          {
            word: "of",
            start: 20.68,
            end: 20.82,
            score: 0.998
          },
          {
            word: "supervillains",
            start: 20.82,
            end: 21.24,
            score: 0.799
          },
          {
            word: "calls",
            start: 21.24,
            end: 21.4,
            score: 0.956
          },
          {
            word: "an",
            start: 21.4,
            end: 21.54,
            score: 0.976
          },
          {
            word: "emergency",
            start: 21.54,
            end: 21.94,
            score: 0.984
          },
          {
            word: "meeting,",
            start: 21.94,
            end: 22.44,
            score: 0.999
          }
        ]
      },
      {
        start: 22.7,
        end: 24.9,
        text: "panicking that Doom turning hero means they are all finished.",
        words: [
          {
            word: "panicking",
            start: 22.7,
            end: 22.98,
            score: 0.99
          },
          {
            word: "that",
            start: 22.98,
            end: 23.2,
            score: 0.97
          },
          {
            word: "Doom",
            start: 23.2,
            end: 23.38,
            score: 0.767
          },
          {
            word: "turning",
            start: 23.38,
            end: 23.76,
            score: 0.828
          },
          {
            word: "hero",
            start: 23.76,
            end: 23.92,
            score: 0.934
          },
          {
            word: "means",
            start: 23.92,
            end: 24.16,
            score: 0.991
          },
          {
            word: "they",
            start: 24.16,
            end: 24.34,
            score: 0.984
          },
          {
            word: "are",
            start: 24.34,
            end: 24.46,
            score: 0.89
          },
          {
            word: "all",
            start: 24.46,
            end: 24.62,
            score: 0.988
          },
          {
            word: "finished.",
            start: 24.62,
            end: 24.9,
            score: 0.996
          }
        ]
      },
      {
        start: 24.9,
        end: 30.88,
        text: "So these idiots vote to jump him together, and Doom crashes straight through the roof and folds the entire room in seconds.",
        words: [
          {
            word: "So",
            start: 24.9,
            end: 25.52,
            score: 0.46
          },
          {
            word: "these",
            start: 25.52,
            end: 25.72,
            score: 0.91
          },
          {
            word: "idiots",
            start: 25.72,
            end: 26.06,
            score: 0.962
          },
          {
            word: "vote",
            start: 26.06,
            end: 26.38,
            score: 0.697
          },
          {
            word: "to",
            start: 26.38,
            end: 26.56,
            score: 0.994
          },
          {
            word: "jump",
            start: 26.56,
            end: 26.76,
            score: 0.98
          },
          {
            word: "him",
            start: 26.76,
            end: 26.9,
            score: 0.855
          },
          {
            word: "together,",
            start: 26.9,
            end: 27.2,
            score: 0.978
          },
          {
            word: "and",
            start: 27.52,
            end: 27.64,
            score: 0.895
          },
          {
            word: "Doom",
            start: 27.64,
            end: 27.82,
            score: 0.952
          },
          {
            word: "crashes",
            start: 27.82,
            end: 28.16,
            score: 0.989
          },
          {
            word: "straight",
            start: 28.16,
            end: 28.58,
            score: 0.956
          },
          {
            word: "through",
            start: 28.58,
            end: 28.78,
            score: 0.946
          },
          {
            word: "the",
            start: 28.78,
            end: 28.88,
            score: 0.99
          },
          {
            word: "roof",
            start: 28.88,
            end: 29.02,
            score: 0.996
          },
          {
            word: "and",
            start: 29.02,
            end: 29.24,
            score: 0.811
          },
          {
            word: "folds",
            start: 29.24,
            end: 29.44,
            score: 0.67
          },
          {
            word: "the",
            start: 29.44,
            end: 29.66,
            score: 0.979
          },
          {
            word: "entire",
            start: 29.66,
            end: 30.06,
            score: 0.957
          },
          {
            word: "room",
            start: 30.06,
            end: 30.34,
            score: 0.999
          },
          {
            word: "in",
            start: 30.34,
            end: 30.56,
            score: 0.984
          },
          {
            word: "seconds.",
            start: 30.56,
            end: 30.88,
            score: 0.994
          }
        ]
      },
      {
        start: 31.3,
        end: 34.2,
        text: "The Wrecker literally turns himself into S.H.I.E.L.D. just to hide from him.",
        words: [
          {
            word: "The",
            start: 31.3,
            end: 31.42,
            score: 0.987
          },
          {
            word: "Wrecker",
            start: 31.42,
            end: 31.74,
            score: 0.769
          },
          {
            word: "literally",
            start: 31.74,
            end: 32.14,
            score: 0.884
          },
          {
            word: "turns",
            start: 32.14,
            end: 32.54,
            score: 0.989
          },
          {
            word: "himself",
            start: 32.54,
            end: 32.84,
            score: 0.985
          },
          {
            word: "into",
            start: 32.84,
            end: 33.04,
            score: 0.891
          },
          {
            word: "S.H.I.E.L.D.",
            start: 33.04,
            end: 33.36,
            score: 0.337
          },
          {
            word: "just",
            start: 33.38,
            end: 33.46,
            score: 0.726
          },
          {
            word: "to",
            start: 33.46,
            end: 33.64,
            score: 0.998
          },
          {
            word: "hide",
            start: 33.64,
            end: 33.8,
            score: 0.999
          },
          {
            word: "from",
            start: 33.8,
            end: 34.02,
            score: 0.991
          },
          {
            word: "him.",
            start: 34.02,
            end: 34.2,
            score: 0.995
          }
        ]
      },
      {
        start: 34.64,
        end: 39.8,
        text: "Then this sweet angel breaks into Ben Grimm's apartment, sets a neat little dinner table, and politely apologizes for the punching.",
        words: [
          {
            word: "Then",
            start: 34.64,
            end: 34.78,
            score: 0.973
          },
          {
            word: "this",
            start: 34.78,
            end: 34.92,
            score: 0.917
          },
          {
            word: "sweet",
            start: 34.92,
            end: 35.22,
            score: 0.958
          },
          {
            word: "angel",
            start: 35.22,
            end: 35.5,
            score: 0.99
          },
          {
            word: "breaks",
            start: 35.5,
            end: 35.76,
            score: 0.988
          },
          {
            word: "into",
            start: 35.76,
            end: 36.02,
            score: 0.935
          },
          {
            word: "Ben",
            start: 36.02,
            end: 36.18,
            score: 0.465
          },
          {
            word: "Grimm's",
            start: 36.18,
            end: 36.44,
            score: 0.731
          },
          {
            word: "apartment,",
            start: 36.44,
            end: 36.7,
            score: 0.989
          },
          {
            word: "sets",
            start: 36.92,
            end: 37.12,
            score: 0.993
          },
          {
            word: "a",
            start: 37.12,
            end: 37.3,
            score: 0.993
          },
          {
            word: "neat",
            start: 37.3,
            end: 37.44,
            score: 0.991
          },
          {
            word: "little",
            start: 37.44,
            end: 37.62,
            score: 0.969
          },
          {
            word: "dinner",
            start: 37.62,
            end: 37.78,
            score: 0.992
          },
          {
            word: "table,",
            start: 37.78,
            end: 38.02,
            score: 0.995
          },
          {
            word: "and",
            start: 38.12,
            end: 38.24,
            score: 0.996
          },
          {
            word: "politely",
            start: 38.24,
            end: 38.58,
            score: 0.994
          },
          {
            word: "apologizes",
            start: 38.58,
            end: 39.2,
            score: 0.994
          },
          {
            word: "for",
            start: 39.2,
            end: 39.4,
            score: 0.998
          },
          {
            word: "the",
            start: 39.4,
            end: 39.54,
            score: 0.991
          },
          {
            word: "punching.",
            start: 39.54,
            end: 39.8,
            score: 0.98
          }
        ]
      },
      {
        start: 40.4,
        end: 41.5,
        text: "And still nobody buys it.",
        words: [
          {
            word: "And",
            start: 40.4,
            end: 40.54,
            score: 0.951
          },
          {
            word: "still",
            start: 40.54,
            end: 40.8,
            score: 0.96
          },
          {
            word: "nobody",
            start: 40.8,
            end: 41.02,
            score: 0.946
          },
          {
            word: "buys",
            start: 41.02,
            end: 41.28,
            score: 0.998
          },
          {
            word: "it.",
            start: 41.28,
            end: 41.5,
            score: 0.998
          }
        ]
      },
      {
        start: 41.94,
        end: 47.32,
        text: "S.H.I.E.L.D. agents try to kill him in his cell. His dead mom walks back in and Reed Fraudchards tells Ben to finish him off.",
        words: [
          {
            word: "S.H.I.E.L.D.",
            start: 41.94,
            end: 42.26,
            score: 0.972
          },
          {
            word: "agents",
            start: 42.3,
            end: 42.42,
            score: 0.86
          },
          {
            word: "try",
            start: 42.42,
            end: 42.62,
            score: 0.947
          },
          {
            word: "to",
            start: 42.62,
            end: 42.74,
            score: 0.989
          },
          {
            word: "kill",
            start: 42.74,
            end: 42.9,
            score: 0.995
          },
          {
            word: "him",
            start: 42.9,
            end: 42.98,
            score: 0.994
          },
          {
            word: "in",
            start: 42.98,
            end: 43.04,
            score: 0.988
          },
          {
            word: "his",
            start: 43.04,
            end: 43.22,
            score: 0.98
          },
          {
            word: "cell.",
            start: 43.22,
            end: 43.42,
            score: 0.999
          },
          {
            word: "His",
            start: 43.66,
            end: 43.8,
            score: 0.992
          },
          {
            word: "dead",
            start: 43.8,
            end: 44,
            score: 0.968
          },
          {
            word: "mom",
            start: 44,
            end: 44.18,
            score: 0.901
          },
          {
            word: "walks",
            start: 44.18,
            end: 44.5,
            score: 0.996
          },
          {
            word: "back",
            start: 44.5,
            end: 44.74,
            score: 0.997
          },
          {
            word: "in",
            start: 44.74,
            end: 44.98,
            score: 0.985
          },
          {
            word: "and",
            start: 44.98,
            end: 45.18,
            score: 0.916
          },
          {
            word: "Reed",
            start: 45.18,
            end: 45.32,
            score: 0.662
          },
          {
            word: "Fraudchards",
            start: 45.32,
            end: 45.96,
            score: 0.596
          },
          {
            word: "tells",
            start: 46.04,
            end: 46.34,
            score: 0.98
          },
          {
            word: "Ben",
            start: 46.34,
            end: 46.58,
            score: 0.996
          },
          {
            word: "to",
            start: 46.58,
            end: 46.74,
            score: 0.998
          },
          {
            word: "finish",
            start: 46.74,
            end: 46.92,
            score: 0.996
          },
          {
            word: "him",
            start: 46.92,
            end: 47.08,
            score: 0.991
          },
          {
            word: "off.",
            start: 47.08,
            end: 47.32,
            score: 0.996
          }
        ]
      },
      {
        start: 47.56,
        end: 50.88,
        text: "Except it was never his mom, and it was never Reed. It was Mephisto.",
        words: [
          {
            word: "Except",
            start: 47.56,
            end: 47.8,
            score: 0.987
          },
          {
            word: "it",
            start: 47.8,
            end: 47.96,
            score: 0.975
          },
          {
            word: "was",
            start: 47.96,
            end: 48.04,
            score: 0.995
          },
          {
            word: "never",
            start: 48.04,
            end: 48.3,
            score: 0.987
          },
          {
            word: "his",
            start: 48.3,
            end: 48.48,
            score: 0.994
          },
          {
            word: "mom,",
            start: 48.48,
            end: 48.66,
            score: 0.968
          },
          {
            word: "and",
            start: 48.86,
            end: 48.96,
            score: 0.982
          },
          {
            word: "it",
            start: 48.96,
            end: 49.02,
            score: 0.993
          },
          {
            word: "was",
            start: 49.02,
            end: 49.12,
            score: 0.995
          },
          {
            word: "never",
            start: 49.12,
            end: 49.36,
            score: 0.978
          },
          {
            word: "Reed.",
            start: 49.36,
            end: 49.62,
            score: 0.994
          },
          {
            word: "It",
            start: 49.9,
            end: 50.04,
            score: 0.988
          },
          {
            word: "was",
            start: 50.04,
            end: 50.22,
            score: 0.998
          },
          {
            word: "Mephisto.",
            start: 50.22,
            end: 50.88,
            score: 0.979
          }
        ]
      },
      {
        start: 51.16,
        end: 54.52,
        text: "The devil wore Reed's face the whole time just to drag Doom back to being evil.",
        words: [
          {
            word: "The",
            start: 51.16,
            end: 51.38,
            score: 0.996
          },
          {
            word: "devil",
            start: 51.38,
            end: 51.62,
            score: 0.618
          },
          {
            word: "wore",
            start: 51.62,
            end: 51.94,
            score: 0.988
          },
          {
            word: "Reed's",
            start: 51.94,
            end: 52.24,
            score: 0.994
          },
          {
            word: "face",
            start: 52.24,
            end: 52.34,
            score: 0.999
          },
          {
            word: "the",
            start: 52.34,
            end: 52.52,
            score: 0.989
          },
          {
            word: "whole",
            start: 52.52,
            end: 52.66,
            score: 0.998
          },
          {
            word: "time",
            start: 52.66,
            end: 52.88,
            score: 0.998
          },
          {
            word: "just",
            start: 52.88,
            end: 53.16,
            score: 0.737
          },
          {
            word: "to",
            start: 53.16,
            end: 53.32,
            score: 0.996
          },
          {
            word: "drag",
            start: 53.32,
            end: 53.58,
            score: 0.999
          },
          {
            word: "Doom",
            start: 53.58,
            end: 53.76,
            score: 0.924
          },
          {
            word: "back",
            start: 53.76,
            end: 53.96,
            score: 0.993
          },
          {
            word: "to",
            start: 53.96,
            end: 54.08,
            score: 0.995
          },
          {
            word: "being",
            start: 54.08,
            end: 54.24,
            score: 0.998
          },
          {
            word: "evil.",
            start: 54.24,
            end: 54.52,
            score: 0.99
          }
        ]
      },
      {
        start: 54.52,
        end: 58.66,
        text: "So Doom teams up with Dr. Strange and blasts Satan straight back to hell on Tony's shift.",
        words: [
          {
            word: "So",
            start: 54.52,
            end: 55.12,
            score: 0.794
          },
          {
            word: "Doom",
            start: 55.12,
            end: 55.32,
            score: 0.829
          },
          {
            word: "teams",
            start: 55.32,
            end: 55.52,
            score: 0.837
          },
          {
            word: "up",
            start: 55.52,
            end: 55.66,
            score: 0.994
          },
          {
            word: "with",
            start: 55.66,
            end: 55.78,
            score: 0.993
          },
          {
            word: "Dr.",
            start: 55.78,
            end: 55.96,
            score: 0.399
          },
          {
            word: "Strange",
            start: 56.1,
            end: 56.22,
            score: 0.977
          },
          {
            word: "and",
            start: 56.22,
            end: 56.44,
            score: 0.877
          },
          {
            word: "blasts",
            start: 56.44,
            end: 56.72,
            score: 0.893
          },
          {
            word: "Satan",
            start: 56.72,
            end: 56.96,
            score: 0.965
          },
          {
            word: "straight",
            start: 56.96,
            end: 57.32,
            score: 0.936
          },
          {
            word: "back",
            start: 57.32,
            end: 57.52,
            score: 0.988
          },
          {
            word: "to",
            start: 57.52,
            end: 57.66,
            score: 0.987
          },
          {
            word: "hell",
            start: 57.66,
            end: 57.78,
            score: 0.622
          },
          {
            word: "on",
            start: 57.78,
            end: 58.02,
            score: 0.971
          },
          {
            word: "Tony's",
            start: 58.02,
            end: 58.52,
            score: 0.974
          },
          {
            word: "shift.",
            start: 58.52,
            end: 58.66,
            score: 0.974
          }
        ]
      },
      {
        start: 59.36,
        end: 62.44,
        text: "Tony Stank slept through 12 issues, and my goat still did his job better.",
        words: [
          {
            word: "Tony",
            start: 59.36,
            end: 59.72,
            score: 0.746
          },
          {
            word: "Stank",
            start: 59.72,
            end: 59.88,
            score: 0.831
          },
          {
            word: "slept",
            start: 59.88,
            end: 60.06,
            score: 0.375
          },
          {
            word: "through",
            start: 60.06,
            end: 60.26,
            score: 0.983
          },
          {
            word: "12",
            start: 60.26,
            end: 60.52,
            score: 0.801
          },
          {
            word: "issues,",
            start: 60.52,
            end: 60.82,
            score: 0.997
          },
          {
            word: "and",
            start: 61.14,
            end: 61.16,
            score: 0.976
          },
          {
            word: "my",
            start: 61.16,
            end: 61.32,
            score: 0.996
          },
          {
            word: "goat",
            start: 61.32,
            end: 61.52,
            score: 0.908
          },
          {
            word: "still",
            start: 61.52,
            end: 61.82,
            score: 0.991
          },
          {
            word: "did",
            start: 61.82,
            end: 61.96,
            score: 0.995
          },
          {
            word: "his",
            start: 61.96,
            end: 62.1,
            score: 0.98
          },
          {
            word: "job",
            start: 62.1,
            end: 62.24,
            score: 0.999
          },
          {
            word: "better.",
            start: 62.24,
            end: 62.44,
            score: 0.996
          }
        ]
      }
    ],
    word_segments: [
      {
        word: "Are",
        start: 0,
        end: 0.1,
        score: 0.369
      },
      {
        word: "you",
        start: 0.1,
        end: 0.24,
        score: 0.992
      },
      {
        word: "kidding",
        start: 0.24,
        end: 0.4,
        score: 0.984
      },
      {
        word: "me?",
        start: 0.4,
        end: 0.72,
        score: 0.99
      },
      {
        word: "Tony",
        start: 0.98,
        end: 1.08,
        score: 0.969
      },
      {
        word: "Stark",
        start: 1.08,
        end: 1.3,
        score: 0.974
      },
      {
        word: "is",
        start: 1.3,
        end: 1.46,
        score: 0.99
      },
      {
        word: "stuck",
        start: 1.46,
        end: 1.6,
        score: 0.992
      },
      {
        word: "in",
        start: 1.6,
        end: 1.78,
        score: 0.992
      },
      {
        word: "a",
        start: 1.78,
        end: 1.84,
        score: 0.972
      },
      {
        word: "coma,",
        start: 1.84,
        end: 2.06,
        score: 0.682
      },
      {
        word: "so",
        start: 2.36,
        end: 2.46,
        score: 0.891
      },
      {
        word: "Dr.",
        start: 2.46,
        end: 2.76,
        score: 0.412
      },
      {
        word: "Doom",
        start: 2.92,
        end: 2.92,
        score: 0.932
      },
      {
        word: "builds",
        start: 2.92,
        end: 3.14,
        score: 0.93
      },
      {
        word: "his",
        start: 3.14,
        end: 3.32,
        score: 0.996
      },
      {
        word: "own",
        start: 3.32,
        end: 3.58,
        score: 0.994
      },
      {
        word: "Iron",
        start: 3.58,
        end: 3.86,
        score: 0.861
      },
      {
        word: "Man",
        start: 3.86,
        end: 4.06,
        score: 0.91
      },
      {
        word: "suit",
        start: 4.06,
        end: 4.28,
        score: 0.973
      },
      {
        word: "and",
        start: 4.28,
        end: 4.46,
        score: 0.802
      },
      {
        word: "straight",
        start: 4.46,
        end: 4.64,
        score: 0.992
      },
      {
        word: "up",
        start: 4.64,
        end: 4.76,
        score: 0.789
      },
      {
        word: "steals",
        start: 4.76,
        end: 5.1,
        score: 0.996
      },
      {
        word: "the",
        start: 5.1,
        end: 5.34,
        score: 0.987
      },
      {
        word: "nigga's",
        start: 5.34,
        end: 5.62,
        score: 0.867
      },
      {
        word: "job.",
        start: 5.62,
        end: 5.86,
        score: 0.997
      },
      {
        word: "Day",
        start: 6.3,
        end: 6.4,
        score: 0.976
      },
      {
        word: "one",
        start: 6.4,
        end: 6.56,
        score: 0.732
      },
      {
        word: "on",
        start: 6.56,
        end: 6.66,
        score: 0.985
      },
      {
        word: "the",
        start: 6.66,
        end: 6.88,
        score: 0.996
      },
      {
        word: "clock,",
        start: 6.88,
        end: 6.94,
        score: 0.999
      },
      {
        word: "he",
        start: 7.16,
        end: 7.2,
        score: 0.987
      },
      {
        word: "rescues",
        start: 7.2,
        end: 7.48,
        score: 0.999
      },
      {
        word: "Maria",
        start: 7.48,
        end: 7.76,
        score: 0.957
      },
      {
        word: "Hill",
        start: 7.76,
        end: 7.96,
        score: 0.968
      },
      {
        word: "from",
        start: 7.96,
        end: 8.12,
        score: 0.989
      },
      {
        word: "Diablo,",
        start: 8.12,
        end: 8.46,
        score: 0.923
      },
      {
        word: "flies",
        start: 8.68,
        end: 8.86,
        score: 0.991
      },
      {
        word: "right",
        start: 8.86,
        end: 9.18,
        score: 0.976
      },
      {
        word: "into",
        start: 9.18,
        end: 9.36,
        score: 0.941
      },
      {
        word: "Tony's",
        start: 9.36,
        end: 9.7,
        score: 0.994
      },
      {
        word: "lab,",
        start: 9.7,
        end: 9.8,
        score: 0.468
      },
      {
        word: "and",
        start: 9.92,
        end: 9.98,
        score: 0.991
      },
      {
        word: "tells",
        start: 9.98,
        end: 10.18,
        score: 0.996
      },
      {
        word: "his",
        start: 10.18,
        end: 10.38,
        score: 0.983
      },
      {
        word: "AI,",
        start: 10.38,
        end: 10.98,
        score: 0.532
      },
      {
        word: "I'm",
        start: 10.98,
        end: 11.34,
        score: 0.464
      },
      {
        word: "Iron",
        start: 11.34,
        end: 11.58,
        score: 0.986
      },
      {
        word: "Man",
        start: 11.58,
        end: 11.82,
        score: 0.993
      },
      {
        word: "now.",
        start: 11.82,
        end: 12.12,
        score: 0.961
      },
      {
        word: "Bro",
        start: 12.52,
        end: 12.58,
        score: 0.373
      },
      {
        word: "didn't",
        start: 12.58,
        end: 12.76,
        score: 0.987
      },
      {
        word: "even",
        start: 12.76,
        end: 12.96,
        score: 0.99
      },
      {
        word: "turn",
        start: 12.96,
        end: 13.08,
        score: 0.996
      },
      {
        word: "in",
        start: 13.08,
        end: 13.2,
        score: 0.863
      },
      {
        word: "a",
        start: 13.2,
        end: 13.36,
        score: 0.551
      },
      {
        word: "resume.",
        start: 13.36,
        end: 13.64,
        score: 0.877
      },
      {
        word: "S.H.I.E.L.D.",
        start: 14.26,
        end: 14.48,
        score: 0.98
      },
      {
        word: "loses",
        start: 14.48,
        end: 14.7,
        score: 0.432
      },
      {
        word: "their",
        start: 14.7,
        end: 14.96,
        score: 0.98
      },
      {
        word: "minds",
        start: 14.96,
        end: 15.24,
        score: 0.99
      },
      {
        word: "and",
        start: 15.24,
        end: 15.48,
        score: 0.912
      },
      {
        word: "sends",
        start: 15.48,
        end: 15.62,
        score: 0.974
      },
      {
        word: "the",
        start: 15.62,
        end: 15.8,
        score: 0.901
      },
      {
        word: "Thing",
        start: 15.8,
        end: 15.92,
        score: 0.8
      },
      {
        word: "to",
        start: 15.92,
        end: 16.12,
        score: 0.994
      },
      {
        word: "arrest",
        start: 16.12,
        end: 16.34,
        score: 0.996
      },
      {
        word: "him,",
        start: 16.34,
        end: 16.5,
        score: 0.941
      },
      {
        word: "and",
        start: 16.6,
        end: 16.78,
        score: 0.985
      },
      {
        word: "my",
        start: 16.78,
        end: 16.94,
        score: 0.981
      },
      {
        word: "goat",
        start: 16.94,
        end: 17.1,
        score: 0.958
      },
      {
        word: "just",
        start: 17.1,
        end: 17.3,
        score: 0.985
      },
      {
        word: "teleports",
        start: 17.3,
        end: 17.76,
        score: 0.991
      },
      {
        word: "away",
        start: 17.76,
        end: 18.04,
        score: 0.996
      },
      {
        word: "mid-punch.",
        start: 18.04,
        end: 18.64,
        score: 0.946
      },
      {
        word: "Meanwhile,",
        start: 19.36,
        end: 19.6,
        score: 0.988
      },
      {
        word: "a",
        start: 19.92,
        end: 20.02,
        score: 0.994
      },
      {
        word: "whole",
        start: 20.02,
        end: 20.2,
        score: 0.996
      },
      {
        word: "bar",
        start: 20.2,
        end: 20.52,
        score: 0.995
      },
      {
        word: "full",
        start: 20.52,
        end: 20.68,
        score: 0.891
      },
      {
        word: "of",
        start: 20.68,
        end: 20.82,
        score: 0.998
      },
      {
        word: "supervillains",
        start: 20.82,
        end: 21.24,
        score: 0.799
      },
      {
        word: "calls",
        start: 21.24,
        end: 21.4,
        score: 0.956
      },
      {
        word: "an",
        start: 21.4,
        end: 21.54,
        score: 0.976
      },
      {
        word: "emergency",
        start: 21.54,
        end: 21.94,
        score: 0.984
      },
      {
        word: "meeting,",
        start: 21.94,
        end: 22.44,
        score: 0.999
      },
      {
        word: "panicking",
        start: 22.7,
        end: 22.98,
        score: 0.99
      },
      {
        word: "that",
        start: 22.98,
        end: 23.2,
        score: 0.97
      },
      {
        word: "Doom",
        start: 23.2,
        end: 23.38,
        score: 0.767
      },
      {
        word: "turning",
        start: 23.38,
        end: 23.76,
        score: 0.828
      },
      {
        word: "hero",
        start: 23.76,
        end: 23.92,
        score: 0.934
      },
      {
        word: "means",
        start: 23.92,
        end: 24.16,
        score: 0.991
      },
      {
        word: "they",
        start: 24.16,
        end: 24.34,
        score: 0.984
      },
      {
        word: "are",
        start: 24.34,
        end: 24.46,
        score: 0.89
      },
      {
        word: "all",
        start: 24.46,
        end: 24.62,
        score: 0.988
      },
      {
        word: "finished.",
        start: 24.62,
        end: 24.9,
        score: 0.996
      },
      {
        word: "So",
        start: 24.9,
        end: 25.52,
        score: 0.46
      },
      {
        word: "these",
        start: 25.52,
        end: 25.72,
        score: 0.91
      },
      {
        word: "idiots",
        start: 25.72,
        end: 26.06,
        score: 0.962
      },
      {
        word: "vote",
        start: 26.06,
        end: 26.38,
        score: 0.697
      },
      {
        word: "to",
        start: 26.38,
        end: 26.56,
        score: 0.994
      },
      {
        word: "jump",
        start: 26.56,
        end: 26.76,
        score: 0.98
      },
      {
        word: "him",
        start: 26.76,
        end: 26.9,
        score: 0.855
      },
      {
        word: "together,",
        start: 26.9,
        end: 27.2,
        score: 0.978
      },
      {
        word: "and",
        start: 27.52,
        end: 27.64,
        score: 0.895
      },
      {
        word: "Doom",
        start: 27.64,
        end: 27.82,
        score: 0.952
      },
      {
        word: "crashes",
        start: 27.82,
        end: 28.16,
        score: 0.989
      },
      {
        word: "straight",
        start: 28.16,
        end: 28.58,
        score: 0.956
      },
      {
        word: "through",
        start: 28.58,
        end: 28.78,
        score: 0.946
      },
      {
        word: "the",
        start: 28.78,
        end: 28.88,
        score: 0.99
      },
      {
        word: "roof",
        start: 28.88,
        end: 29.02,
        score: 0.996
      },
      {
        word: "and",
        start: 29.02,
        end: 29.24,
        score: 0.811
      },
      {
        word: "folds",
        start: 29.24,
        end: 29.44,
        score: 0.67
      },
      {
        word: "the",
        start: 29.44,
        end: 29.66,
        score: 0.979
      },
      {
        word: "entire",
        start: 29.66,
        end: 30.06,
        score: 0.957
      },
      {
        word: "room",
        start: 30.06,
        end: 30.34,
        score: 0.999
      },
      {
        word: "in",
        start: 30.34,
        end: 30.56,
        score: 0.984
      },
      {
        word: "seconds.",
        start: 30.56,
        end: 30.88,
        score: 0.994
      },
      {
        word: "The",
        start: 31.3,
        end: 31.42,
        score: 0.987
      },
      {
        word: "Wrecker",
        start: 31.42,
        end: 31.74,
        score: 0.769
      },
      {
        word: "literally",
        start: 31.74,
        end: 32.14,
        score: 0.884
      },
      {
        word: "turns",
        start: 32.14,
        end: 32.54,
        score: 0.989
      },
      {
        word: "himself",
        start: 32.54,
        end: 32.84,
        score: 0.985
      },
      {
        word: "into",
        start: 32.84,
        end: 33.04,
        score: 0.891
      },
      {
        word: "S.H.I.E.L.D.",
        start: 33.04,
        end: 33.36,
        score: 0.337
      },
      {
        word: "just",
        start: 33.38,
        end: 33.46,
        score: 0.726
      },
      {
        word: "to",
        start: 33.46,
        end: 33.64,
        score: 0.998
      },
      {
        word: "hide",
        start: 33.64,
        end: 33.8,
        score: 0.999
      },
      {
        word: "from",
        start: 33.8,
        end: 34.02,
        score: 0.991
      },
      {
        word: "him.",
        start: 34.02,
        end: 34.2,
        score: 0.995
      },
      {
        word: "Then",
        start: 34.64,
        end: 34.78,
        score: 0.973
      },
      {
        word: "this",
        start: 34.78,
        end: 34.92,
        score: 0.917
      },
      {
        word: "sweet",
        start: 34.92,
        end: 35.22,
        score: 0.958
      },
      {
        word: "angel",
        start: 35.22,
        end: 35.5,
        score: 0.99
      },
      {
        word: "breaks",
        start: 35.5,
        end: 35.76,
        score: 0.988
      },
      {
        word: "into",
        start: 35.76,
        end: 36.02,
        score: 0.935
      },
      {
        word: "Ben",
        start: 36.02,
        end: 36.18,
        score: 0.465
      },
      {
        word: "Grimm's",
        start: 36.18,
        end: 36.44,
        score: 0.731
      },
      {
        word: "apartment,",
        start: 36.44,
        end: 36.7,
        score: 0.989
      },
      {
        word: "sets",
        start: 36.92,
        end: 37.12,
        score: 0.993
      },
      {
        word: "a",
        start: 37.12,
        end: 37.3,
        score: 0.993
      },
      {
        word: "neat",
        start: 37.3,
        end: 37.44,
        score: 0.991
      },
      {
        word: "little",
        start: 37.44,
        end: 37.62,
        score: 0.969
      },
      {
        word: "dinner",
        start: 37.62,
        end: 37.78,
        score: 0.992
      },
      {
        word: "table,",
        start: 37.78,
        end: 38.02,
        score: 0.995
      },
      {
        word: "and",
        start: 38.12,
        end: 38.24,
        score: 0.996
      },
      {
        word: "politely",
        start: 38.24,
        end: 38.58,
        score: 0.994
      },
      {
        word: "apologizes",
        start: 38.58,
        end: 39.2,
        score: 0.994
      },
      {
        word: "for",
        start: 39.2,
        end: 39.4,
        score: 0.998
      },
      {
        word: "the",
        start: 39.4,
        end: 39.54,
        score: 0.991
      },
      {
        word: "punching.",
        start: 39.54,
        end: 39.8,
        score: 0.98
      },
      {
        word: "And",
        start: 40.4,
        end: 40.54,
        score: 0.951
      },
      {
        word: "still",
        start: 40.54,
        end: 40.8,
        score: 0.96
      },
      {
        word: "nobody",
        start: 40.8,
        end: 41.02,
        score: 0.946
      },
      {
        word: "buys",
        start: 41.02,
        end: 41.28,
        score: 0.998
      },
      {
        word: "it.",
        start: 41.28,
        end: 41.5,
        score: 0.998
      },
      {
        word: "S.H.I.E.L.D.",
        start: 41.94,
        end: 42.26,
        score: 0.972
      },
      {
        word: "agents",
        start: 42.3,
        end: 42.42,
        score: 0.86
      },
      {
        word: "try",
        start: 42.42,
        end: 42.62,
        score: 0.947
      },
      {
        word: "to",
        start: 42.62,
        end: 42.74,
        score: 0.989
      },
      {
        word: "kill",
        start: 42.74,
        end: 42.9,
        score: 0.995
      },
      {
        word: "him",
        start: 42.9,
        end: 42.98,
        score: 0.994
      },
      {
        word: "in",
        start: 42.98,
        end: 43.04,
        score: 0.988
      },
      {
        word: "his",
        start: 43.04,
        end: 43.22,
        score: 0.98
      },
      {
        word: "cell.",
        start: 43.22,
        end: 43.42,
        score: 0.999
      },
      {
        word: "His",
        start: 43.66,
        end: 43.8,
        score: 0.992
      },
      {
        word: "dead",
        start: 43.8,
        end: 44,
        score: 0.968
      },
      {
        word: "mom",
        start: 44,
        end: 44.18,
        score: 0.901
      },
      {
        word: "walks",
        start: 44.18,
        end: 44.5,
        score: 0.996
      },
      {
        word: "back",
        start: 44.5,
        end: 44.74,
        score: 0.997
      },
      {
        word: "in",
        start: 44.74,
        end: 44.98,
        score: 0.985
      },
      {
        word: "and",
        start: 44.98,
        end: 45.18,
        score: 0.916
      },
      {
        word: "Reed",
        start: 45.18,
        end: 45.32,
        score: 0.662
      },
      {
        word: "Fraudchards",
        start: 45.32,
        end: 45.96,
        score: 0.596
      },
      {
        word: "tells",
        start: 46.04,
        end: 46.34,
        score: 0.98
      },
      {
        word: "Ben",
        start: 46.34,
        end: 46.58,
        score: 0.996
      },
      {
        word: "to",
        start: 46.58,
        end: 46.74,
        score: 0.998
      },
      {
        word: "finish",
        start: 46.74,
        end: 46.92,
        score: 0.996
      },
      {
        word: "him",
        start: 46.92,
        end: 47.08,
        score: 0.991
      },
      {
        word: "off.",
        start: 47.08,
        end: 47.32,
        score: 0.996
      },
      {
        word: "Except",
        start: 47.56,
        end: 47.8,
        score: 0.987
      },
      {
        word: "it",
        start: 47.8,
        end: 47.96,
        score: 0.975
      },
      {
        word: "was",
        start: 47.96,
        end: 48.04,
        score: 0.995
      },
      {
        word: "never",
        start: 48.04,
        end: 48.3,
        score: 0.987
      },
      {
        word: "his",
        start: 48.3,
        end: 48.48,
        score: 0.994
      },
      {
        word: "mom,",
        start: 48.48,
        end: 48.66,
        score: 0.968
      },
      {
        word: "and",
        start: 48.86,
        end: 48.96,
        score: 0.982
      },
      {
        word: "it",
        start: 48.96,
        end: 49.02,
        score: 0.993
      },
      {
        word: "was",
        start: 49.02,
        end: 49.12,
        score: 0.995
      },
      {
        word: "never",
        start: 49.12,
        end: 49.36,
        score: 0.978
      },
      {
        word: "Reed.",
        start: 49.36,
        end: 49.62,
        score: 0.994
      },
      {
        word: "It",
        start: 49.9,
        end: 50.04,
        score: 0.988
      },
      {
        word: "was",
        start: 50.04,
        end: 50.22,
        score: 0.998
      },
      {
        word: "Mephisto.",
        start: 50.22,
        end: 50.88,
        score: 0.979
      },
      {
        word: "The",
        start: 51.16,
        end: 51.38,
        score: 0.996
      },
      {
        word: "devil",
        start: 51.38,
        end: 51.62,
        score: 0.618
      },
      {
        word: "wore",
        start: 51.62,
        end: 51.94,
        score: 0.988
      },
      {
        word: "Reed's",
        start: 51.94,
        end: 52.24,
        score: 0.994
      },
      {
        word: "face",
        start: 52.24,
        end: 52.34,
        score: 0.999
      },
      {
        word: "the",
        start: 52.34,
        end: 52.52,
        score: 0.989
      },
      {
        word: "whole",
        start: 52.52,
        end: 52.66,
        score: 0.998
      },
      {
        word: "time",
        start: 52.66,
        end: 52.88,
        score: 0.998
      },
      {
        word: "just",
        start: 52.88,
        end: 53.16,
        score: 0.737
      },
      {
        word: "to",
        start: 53.16,
        end: 53.32,
        score: 0.996
      },
      {
        word: "drag",
        start: 53.32,
        end: 53.58,
        score: 0.999
      },
      {
        word: "Doom",
        start: 53.58,
        end: 53.76,
        score: 0.924
      },
      {
        word: "back",
        start: 53.76,
        end: 53.96,
        score: 0.993
      },
      {
        word: "to",
        start: 53.96,
        end: 54.08,
        score: 0.995
      },
      {
        word: "being",
        start: 54.08,
        end: 54.24,
        score: 0.998
      },
      {
        word: "evil.",
        start: 54.24,
        end: 54.52,
        score: 0.99
      },
      {
        word: "So",
        start: 54.52,
        end: 55.12,
        score: 0.794
      },
      {
        word: "Doom",
        start: 55.12,
        end: 55.32,
        score: 0.829
      },
      {
        word: "teams",
        start: 55.32,
        end: 55.52,
        score: 0.837
      },
      {
        word: "up",
        start: 55.52,
        end: 55.66,
        score: 0.994
      },
      {
        word: "with",
        start: 55.66,
        end: 55.78,
        score: 0.993
      },
      {
        word: "Dr.",
        start: 55.78,
        end: 55.96,
        score: 0.399
      },
      {
        word: "Strange",
        start: 56.1,
        end: 56.22,
        score: 0.977
      },
      {
        word: "and",
        start: 56.22,
        end: 56.44,
        score: 0.877
      },
      {
        word: "blasts",
        start: 56.44,
        end: 56.72,
        score: 0.893
      },
      {
        word: "Satan",
        start: 56.72,
        end: 56.96,
        score: 0.965
      },
      {
        word: "straight",
        start: 56.96,
        end: 57.32,
        score: 0.936
      },
      {
        word: "back",
        start: 57.32,
        end: 57.52,
        score: 0.988
      },
      {
        word: "to",
        start: 57.52,
        end: 57.66,
        score: 0.987
      },
      {
        word: "hell",
        start: 57.66,
        end: 57.78,
        score: 0.622
      },
      {
        word: "on",
        start: 57.78,
        end: 58.02,
        score: 0.971
      },
      {
        word: "Tony's",
        start: 58.02,
        end: 58.52,
        score: 0.974
      },
      {
        word: "shift.",
        start: 58.52,
        end: 58.66,
        score: 0.974
      },
      {
        word: "Tony",
        start: 59.36,
        end: 59.72,
        score: 0.746
      },
      {
        word: "Stank",
        start: 59.72,
        end: 59.88,
        score: 0.831
      },
      {
        word: "slept",
        start: 59.88,
        end: 60.06,
        score: 0.375
      },
      {
        word: "through",
        start: 60.06,
        end: 60.26,
        score: 0.983
      },
      {
        word: "12",
        start: 60.26,
        end: 60.52,
        score: 0.801
      },
      {
        word: "issues,",
        start: 60.52,
        end: 60.82,
        score: 0.997
      },
      {
        word: "and",
        start: 61.14,
        end: 61.16,
        score: 0.976
      },
      {
        word: "my",
        start: 61.16,
        end: 61.32,
        score: 0.996
      },
      {
        word: "goat",
        start: 61.32,
        end: 61.52,
        score: 0.908
      },
      {
        word: "still",
        start: 61.52,
        end: 61.82,
        score: 0.991
      },
      {
        word: "did",
        start: 61.82,
        end: 61.96,
        score: 0.995
      },
      {
        word: "his",
        start: 61.96,
        end: 62.1,
        score: 0.98
      },
      {
        word: "job",
        start: 62.1,
        end: 62.24,
        score: 0.999
      },
      {
        word: "better.",
        start: 62.24,
        end: 62.44,
        score: 0.996
      }
    ],
    words: [
      {
        word: "Are",
        start: 0,
        end: 0.1,
        score: 0.369
      },
      {
        word: "you",
        start: 0.1,
        end: 0.24,
        score: 0.992
      },
      {
        word: "kidding",
        start: 0.24,
        end: 0.4,
        score: 0.984
      },
      {
        word: "me?",
        start: 0.4,
        end: 0.72,
        score: 0.99
      },
      {
        word: "Tony",
        start: 0.98,
        end: 1.08,
        score: 0.969
      },
      {
        word: "Stark",
        start: 1.08,
        end: 1.3,
        score: 0.974
      },
      {
        word: "is",
        start: 1.3,
        end: 1.46,
        score: 0.99
      },
      {
        word: "stuck",
        start: 1.46,
        end: 1.6,
        score: 0.992
      },
      {
        word: "in",
        start: 1.6,
        end: 1.78,
        score: 0.992
      },
      {
        word: "a",
        start: 1.78,
        end: 1.84,
        score: 0.972
      },
      {
        word: "coma,",
        start: 1.84,
        end: 2.06,
        score: 0.682
      },
      {
        word: "so",
        start: 2.36,
        end: 2.46,
        score: 0.891
      },
      {
        word: "Dr.",
        start: 2.46,
        end: 2.76,
        score: 0.412
      },
      {
        word: "Doom",
        start: 2.92,
        end: 2.92,
        score: 0.932
      },
      {
        word: "builds",
        start: 2.92,
        end: 3.14,
        score: 0.93
      },
      {
        word: "his",
        start: 3.14,
        end: 3.32,
        score: 0.996
      },
      {
        word: "own",
        start: 3.32,
        end: 3.58,
        score: 0.994
      },
      {
        word: "Iron",
        start: 3.58,
        end: 3.86,
        score: 0.861
      },
      {
        word: "Man",
        start: 3.86,
        end: 4.06,
        score: 0.91
      },
      {
        word: "suit",
        start: 4.06,
        end: 4.28,
        score: 0.973
      },
      {
        word: "and",
        start: 4.28,
        end: 4.46,
        score: 0.802
      },
      {
        word: "straight",
        start: 4.46,
        end: 4.64,
        score: 0.992
      },
      {
        word: "up",
        start: 4.64,
        end: 4.76,
        score: 0.789
      },
      {
        word: "steals",
        start: 4.76,
        end: 5.1,
        score: 0.996
      },
      {
        word: "the",
        start: 5.1,
        end: 5.34,
        score: 0.987
      },
      {
        word: "nigga's",
        start: 5.34,
        end: 5.62,
        score: 0.867
      },
      {
        word: "job.",
        start: 5.62,
        end: 5.86,
        score: 0.997
      },
      {
        word: "Day",
        start: 6.3,
        end: 6.4,
        score: 0.976
      },
      {
        word: "one",
        start: 6.4,
        end: 6.56,
        score: 0.732
      },
      {
        word: "on",
        start: 6.56,
        end: 6.66,
        score: 0.985
      },
      {
        word: "the",
        start: 6.66,
        end: 6.88,
        score: 0.996
      },
      {
        word: "clock,",
        start: 6.88,
        end: 6.94,
        score: 0.999
      },
      {
        word: "he",
        start: 7.16,
        end: 7.2,
        score: 0.987
      },
      {
        word: "rescues",
        start: 7.2,
        end: 7.48,
        score: 0.999
      },
      {
        word: "Maria",
        start: 7.48,
        end: 7.76,
        score: 0.957
      },
      {
        word: "Hill",
        start: 7.76,
        end: 7.96,
        score: 0.968
      },
      {
        word: "from",
        start: 7.96,
        end: 8.12,
        score: 0.989
      },
      {
        word: "Diablo,",
        start: 8.12,
        end: 8.46,
        score: 0.923
      },
      {
        word: "flies",
        start: 8.68,
        end: 8.86,
        score: 0.991
      },
      {
        word: "right",
        start: 8.86,
        end: 9.18,
        score: 0.976
      },
      {
        word: "into",
        start: 9.18,
        end: 9.36,
        score: 0.941
      },
      {
        word: "Tony's",
        start: 9.36,
        end: 9.7,
        score: 0.994
      },
      {
        word: "lab,",
        start: 9.7,
        end: 9.8,
        score: 0.468
      },
      {
        word: "and",
        start: 9.92,
        end: 9.98,
        score: 0.991
      },
      {
        word: "tells",
        start: 9.98,
        end: 10.18,
        score: 0.996
      },
      {
        word: "his",
        start: 10.18,
        end: 10.38,
        score: 0.983
      },
      {
        word: "AI,",
        start: 10.38,
        end: 10.98,
        score: 0.532
      },
      {
        word: "I'm",
        start: 10.98,
        end: 11.34,
        score: 0.464
      },
      {
        word: "Iron",
        start: 11.34,
        end: 11.58,
        score: 0.986
      },
      {
        word: "Man",
        start: 11.58,
        end: 11.82,
        score: 0.993
      },
      {
        word: "now.",
        start: 11.82,
        end: 12.12,
        score: 0.961
      },
      {
        word: "Bro",
        start: 12.52,
        end: 12.58,
        score: 0.373
      },
      {
        word: "didn't",
        start: 12.58,
        end: 12.76,
        score: 0.987
      },
      {
        word: "even",
        start: 12.76,
        end: 12.96,
        score: 0.99
      },
      {
        word: "turn",
        start: 12.96,
        end: 13.08,
        score: 0.996
      },
      {
        word: "in",
        start: 13.08,
        end: 13.2,
        score: 0.863
      },
      {
        word: "a",
        start: 13.2,
        end: 13.36,
        score: 0.551
      },
      {
        word: "resume.",
        start: 13.36,
        end: 13.64,
        score: 0.877
      },
      {
        word: "S.H.I.E.L.D.",
        start: 14.26,
        end: 14.48,
        score: 0.98
      },
      {
        word: "loses",
        start: 14.48,
        end: 14.7,
        score: 0.432
      },
      {
        word: "their",
        start: 14.7,
        end: 14.96,
        score: 0.98
      },
      {
        word: "minds",
        start: 14.96,
        end: 15.24,
        score: 0.99
      },
      {
        word: "and",
        start: 15.24,
        end: 15.48,
        score: 0.912
      },
      {
        word: "sends",
        start: 15.48,
        end: 15.62,
        score: 0.974
      },
      {
        word: "the",
        start: 15.62,
        end: 15.8,
        score: 0.901
      },
      {
        word: "Thing",
        start: 15.8,
        end: 15.92,
        score: 0.8
      },
      {
        word: "to",
        start: 15.92,
        end: 16.12,
        score: 0.994
      },
      {
        word: "arrest",
        start: 16.12,
        end: 16.34,
        score: 0.996
      },
      {
        word: "him,",
        start: 16.34,
        end: 16.5,
        score: 0.941
      },
      {
        word: "and",
        start: 16.6,
        end: 16.78,
        score: 0.985
      },
      {
        word: "my",
        start: 16.78,
        end: 16.94,
        score: 0.981
      },
      {
        word: "goat",
        start: 16.94,
        end: 17.1,
        score: 0.958
      },
      {
        word: "just",
        start: 17.1,
        end: 17.3,
        score: 0.985
      },
      {
        word: "teleports",
        start: 17.3,
        end: 17.76,
        score: 0.991
      },
      {
        word: "away",
        start: 17.76,
        end: 18.04,
        score: 0.996
      },
      {
        word: "mid-punch.",
        start: 18.04,
        end: 18.64,
        score: 0.946
      },
      {
        word: "Meanwhile,",
        start: 19.36,
        end: 19.6,
        score: 0.988
      },
      {
        word: "a",
        start: 19.92,
        end: 20.02,
        score: 0.994
      },
      {
        word: "whole",
        start: 20.02,
        end: 20.2,
        score: 0.996
      },
      {
        word: "bar",
        start: 20.2,
        end: 20.52,
        score: 0.995
      },
      {
        word: "full",
        start: 20.52,
        end: 20.68,
        score: 0.891
      },
      {
        word: "of",
        start: 20.68,
        end: 20.82,
        score: 0.998
      },
      {
        word: "supervillains",
        start: 20.82,
        end: 21.24,
        score: 0.799
      },
      {
        word: "calls",
        start: 21.24,
        end: 21.4,
        score: 0.956
      },
      {
        word: "an",
        start: 21.4,
        end: 21.54,
        score: 0.976
      },
      {
        word: "emergency",
        start: 21.54,
        end: 21.94,
        score: 0.984
      },
      {
        word: "meeting,",
        start: 21.94,
        end: 22.44,
        score: 0.999
      },
      {
        word: "panicking",
        start: 22.7,
        end: 22.98,
        score: 0.99
      },
      {
        word: "that",
        start: 22.98,
        end: 23.2,
        score: 0.97
      },
      {
        word: "Doom",
        start: 23.2,
        end: 23.38,
        score: 0.767
      },
      {
        word: "turning",
        start: 23.38,
        end: 23.76,
        score: 0.828
      },
      {
        word: "hero",
        start: 23.76,
        end: 23.92,
        score: 0.934
      },
      {
        word: "means",
        start: 23.92,
        end: 24.16,
        score: 0.991
      },
      {
        word: "they",
        start: 24.16,
        end: 24.34,
        score: 0.984
      },
      {
        word: "are",
        start: 24.34,
        end: 24.46,
        score: 0.89
      },
      {
        word: "all",
        start: 24.46,
        end: 24.62,
        score: 0.988
      },
      {
        word: "finished.",
        start: 24.62,
        end: 24.9,
        score: 0.996
      },
      {
        word: "So",
        start: 24.9,
        end: 25.52,
        score: 0.46
      },
      {
        word: "these",
        start: 25.52,
        end: 25.72,
        score: 0.91
      },
      {
        word: "idiots",
        start: 25.72,
        end: 26.06,
        score: 0.962
      },
      {
        word: "vote",
        start: 26.06,
        end: 26.38,
        score: 0.697
      },
      {
        word: "to",
        start: 26.38,
        end: 26.56,
        score: 0.994
      },
      {
        word: "jump",
        start: 26.56,
        end: 26.76,
        score: 0.98
      },
      {
        word: "him",
        start: 26.76,
        end: 26.9,
        score: 0.855
      },
      {
        word: "together,",
        start: 26.9,
        end: 27.2,
        score: 0.978
      },
      {
        word: "and",
        start: 27.52,
        end: 27.64,
        score: 0.895
      },
      {
        word: "Doom",
        start: 27.64,
        end: 27.82,
        score: 0.952
      },
      {
        word: "crashes",
        start: 27.82,
        end: 28.16,
        score: 0.989
      },
      {
        word: "straight",
        start: 28.16,
        end: 28.58,
        score: 0.956
      },
      {
        word: "through",
        start: 28.58,
        end: 28.78,
        score: 0.946
      },
      {
        word: "the",
        start: 28.78,
        end: 28.88,
        score: 0.99
      },
      {
        word: "roof",
        start: 28.88,
        end: 29.02,
        score: 0.996
      },
      {
        word: "and",
        start: 29.02,
        end: 29.24,
        score: 0.811
      },
      {
        word: "folds",
        start: 29.24,
        end: 29.44,
        score: 0.67
      },
      {
        word: "the",
        start: 29.44,
        end: 29.66,
        score: 0.979
      },
      {
        word: "entire",
        start: 29.66,
        end: 30.06,
        score: 0.957
      },
      {
        word: "room",
        start: 30.06,
        end: 30.34,
        score: 0.999
      },
      {
        word: "in",
        start: 30.34,
        end: 30.56,
        score: 0.984
      },
      {
        word: "seconds.",
        start: 30.56,
        end: 30.88,
        score: 0.994
      },
      {
        word: "The",
        start: 31.3,
        end: 31.42,
        score: 0.987
      },
      {
        word: "Wrecker",
        start: 31.42,
        end: 31.74,
        score: 0.769
      },
      {
        word: "literally",
        start: 31.74,
        end: 32.14,
        score: 0.884
      },
      {
        word: "turns",
        start: 32.14,
        end: 32.54,
        score: 0.989
      },
      {
        word: "himself",
        start: 32.54,
        end: 32.84,
        score: 0.985
      },
      {
        word: "into",
        start: 32.84,
        end: 33.04,
        score: 0.891
      },
      {
        word: "S.H.I.E.L.D.",
        start: 33.04,
        end: 33.36,
        score: 0.337
      },
      {
        word: "just",
        start: 33.38,
        end: 33.46,
        score: 0.726
      },
      {
        word: "to",
        start: 33.46,
        end: 33.64,
        score: 0.998
      },
      {
        word: "hide",
        start: 33.64,
        end: 33.8,
        score: 0.999
      },
      {
        word: "from",
        start: 33.8,
        end: 34.02,
        score: 0.991
      },
      {
        word: "him.",
        start: 34.02,
        end: 34.2,
        score: 0.995
      },
      {
        word: "Then",
        start: 34.64,
        end: 34.78,
        score: 0.973
      },
      {
        word: "this",
        start: 34.78,
        end: 34.92,
        score: 0.917
      },
      {
        word: "sweet",
        start: 34.92,
        end: 35.22,
        score: 0.958
      },
      {
        word: "angel",
        start: 35.22,
        end: 35.5,
        score: 0.99
      },
      {
        word: "breaks",
        start: 35.5,
        end: 35.76,
        score: 0.988
      },
      {
        word: "into",
        start: 35.76,
        end: 36.02,
        score: 0.935
      },
      {
        word: "Ben",
        start: 36.02,
        end: 36.18,
        score: 0.465
      },
      {
        word: "Grimm's",
        start: 36.18,
        end: 36.44,
        score: 0.731
      },
      {
        word: "apartment,",
        start: 36.44,
        end: 36.7,
        score: 0.989
      },
      {
        word: "sets",
        start: 36.92,
        end: 37.12,
        score: 0.993
      },
      {
        word: "a",
        start: 37.12,
        end: 37.3,
        score: 0.993
      },
      {
        word: "neat",
        start: 37.3,
        end: 37.44,
        score: 0.991
      },
      {
        word: "little",
        start: 37.44,
        end: 37.62,
        score: 0.969
      },
      {
        word: "dinner",
        start: 37.62,
        end: 37.78,
        score: 0.992
      },
      {
        word: "table,",
        start: 37.78,
        end: 38.02,
        score: 0.995
      },
      {
        word: "and",
        start: 38.12,
        end: 38.24,
        score: 0.996
      },
      {
        word: "politely",
        start: 38.24,
        end: 38.58,
        score: 0.994
      },
      {
        word: "apologizes",
        start: 38.58,
        end: 39.2,
        score: 0.994
      },
      {
        word: "for",
        start: 39.2,
        end: 39.4,
        score: 0.998
      },
      {
        word: "the",
        start: 39.4,
        end: 39.54,
        score: 0.991
      },
      {
        word: "punching.",
        start: 39.54,
        end: 39.8,
        score: 0.98
      },
      {
        word: "And",
        start: 40.4,
        end: 40.54,
        score: 0.951
      },
      {
        word: "still",
        start: 40.54,
        end: 40.8,
        score: 0.96
      },
      {
        word: "nobody",
        start: 40.8,
        end: 41.02,
        score: 0.946
      },
      {
        word: "buys",
        start: 41.02,
        end: 41.28,
        score: 0.998
      },
      {
        word: "it.",
        start: 41.28,
        end: 41.5,
        score: 0.998
      },
      {
        word: "S.H.I.E.L.D.",
        start: 41.94,
        end: 42.26,
        score: 0.972
      },
      {
        word: "agents",
        start: 42.3,
        end: 42.42,
        score: 0.86
      },
      {
        word: "try",
        start: 42.42,
        end: 42.62,
        score: 0.947
      },
      {
        word: "to",
        start: 42.62,
        end: 42.74,
        score: 0.989
      },
      {
        word: "kill",
        start: 42.74,
        end: 42.9,
        score: 0.995
      },
      {
        word: "him",
        start: 42.9,
        end: 42.98,
        score: 0.994
      },
      {
        word: "in",
        start: 42.98,
        end: 43.04,
        score: 0.988
      },
      {
        word: "his",
        start: 43.04,
        end: 43.22,
        score: 0.98
      },
      {
        word: "cell.",
        start: 43.22,
        end: 43.42,
        score: 0.999
      },
      {
        word: "His",
        start: 43.66,
        end: 43.8,
        score: 0.992
      },
      {
        word: "dead",
        start: 43.8,
        end: 44,
        score: 0.968
      },
      {
        word: "mom",
        start: 44,
        end: 44.18,
        score: 0.901
      },
      {
        word: "walks",
        start: 44.18,
        end: 44.5,
        score: 0.996
      },
      {
        word: "back",
        start: 44.5,
        end: 44.74,
        score: 0.997
      },
      {
        word: "in",
        start: 44.74,
        end: 44.98,
        score: 0.985
      },
      {
        word: "and",
        start: 44.98,
        end: 45.18,
        score: 0.916
      },
      {
        word: "Reed",
        start: 45.18,
        end: 45.32,
        score: 0.662
      },
      {
        word: "Fraudchards",
        start: 45.32,
        end: 45.96,
        score: 0.596
      },
      {
        word: "tells",
        start: 46.04,
        end: 46.34,
        score: 0.98
      },
      {
        word: "Ben",
        start: 46.34,
        end: 46.58,
        score: 0.996
      },
      {
        word: "to",
        start: 46.58,
        end: 46.74,
        score: 0.998
      },
      {
        word: "finish",
        start: 46.74,
        end: 46.92,
        score: 0.996
      },
      {
        word: "him",
        start: 46.92,
        end: 47.08,
        score: 0.991
      },
      {
        word: "off.",
        start: 47.08,
        end: 47.32,
        score: 0.996
      },
      {
        word: "Except",
        start: 47.56,
        end: 47.8,
        score: 0.987
      },
      {
        word: "it",
        start: 47.8,
        end: 47.96,
        score: 0.975
      },
      {
        word: "was",
        start: 47.96,
        end: 48.04,
        score: 0.995
      },
      {
        word: "never",
        start: 48.04,
        end: 48.3,
        score: 0.987
      },
      {
        word: "his",
        start: 48.3,
        end: 48.48,
        score: 0.994
      },
      {
        word: "mom,",
        start: 48.48,
        end: 48.66,
        score: 0.968
      },
      {
        word: "and",
        start: 48.86,
        end: 48.96,
        score: 0.982
      },
      {
        word: "it",
        start: 48.96,
        end: 49.02,
        score: 0.993
      },
      {
        word: "was",
        start: 49.02,
        end: 49.12,
        score: 0.995
      },
      {
        word: "never",
        start: 49.12,
        end: 49.36,
        score: 0.978
      },
      {
        word: "Reed.",
        start: 49.36,
        end: 49.62,
        score: 0.994
      },
      {
        word: "It",
        start: 49.9,
        end: 50.04,
        score: 0.988
      },
      {
        word: "was",
        start: 50.04,
        end: 50.22,
        score: 0.998
      },
      {
        word: "Mephisto.",
        start: 50.22,
        end: 50.88,
        score: 0.979
      },
      {
        word: "The",
        start: 51.16,
        end: 51.38,
        score: 0.996
      },
      {
        word: "devil",
        start: 51.38,
        end: 51.62,
        score: 0.618
      },
      {
        word: "wore",
        start: 51.62,
        end: 51.94,
        score: 0.988
      },
      {
        word: "Reed's",
        start: 51.94,
        end: 52.24,
        score: 0.994
      },
      {
        word: "face",
        start: 52.24,
        end: 52.34,
        score: 0.999
      },
      {
        word: "the",
        start: 52.34,
        end: 52.52,
        score: 0.989
      },
      {
        word: "whole",
        start: 52.52,
        end: 52.66,
        score: 0.998
      },
      {
        word: "time",
        start: 52.66,
        end: 52.88,
        score: 0.998
      },
      {
        word: "just",
        start: 52.88,
        end: 53.16,
        score: 0.737
      },
      {
        word: "to",
        start: 53.16,
        end: 53.32,
        score: 0.996
      },
      {
        word: "drag",
        start: 53.32,
        end: 53.58,
        score: 0.999
      },
      {
        word: "Doom",
        start: 53.58,
        end: 53.76,
        score: 0.924
      },
      {
        word: "back",
        start: 53.76,
        end: 53.96,
        score: 0.993
      },
      {
        word: "to",
        start: 53.96,
        end: 54.08,
        score: 0.995
      },
      {
        word: "being",
        start: 54.08,
        end: 54.24,
        score: 0.998
      },
      {
        word: "evil.",
        start: 54.24,
        end: 54.52,
        score: 0.99
      },
      {
        word: "So",
        start: 54.52,
        end: 55.12,
        score: 0.794
      },
      {
        word: "Doom",
        start: 55.12,
        end: 55.32,
        score: 0.829
      },
      {
        word: "teams",
        start: 55.32,
        end: 55.52,
        score: 0.837
      },
      {
        word: "up",
        start: 55.52,
        end: 55.66,
        score: 0.994
      },
      {
        word: "with",
        start: 55.66,
        end: 55.78,
        score: 0.993
      },
      {
        word: "Dr.",
        start: 55.78,
        end: 55.96,
        score: 0.399
      },
      {
        word: "Strange",
        start: 56.1,
        end: 56.22,
        score: 0.977
      },
      {
        word: "and",
        start: 56.22,
        end: 56.44,
        score: 0.877
      },
      {
        word: "blasts",
        start: 56.44,
        end: 56.72,
        score: 0.893
      },
      {
        word: "Satan",
        start: 56.72,
        end: 56.96,
        score: 0.965
      },
      {
        word: "straight",
        start: 56.96,
        end: 57.32,
        score: 0.936
      },
      {
        word: "back",
        start: 57.32,
        end: 57.52,
        score: 0.988
      },
      {
        word: "to",
        start: 57.52,
        end: 57.66,
        score: 0.987
      },
      {
        word: "hell",
        start: 57.66,
        end: 57.78,
        score: 0.622
      },
      {
        word: "on",
        start: 57.78,
        end: 58.02,
        score: 0.971
      },
      {
        word: "Tony's",
        start: 58.02,
        end: 58.52,
        score: 0.974
      },
      {
        word: "shift.",
        start: 58.52,
        end: 58.66,
        score: 0.974
      },
      {
        word: "Tony",
        start: 59.36,
        end: 59.72,
        score: 0.746
      },
      {
        word: "Stank",
        start: 59.72,
        end: 59.88,
        score: 0.831
      },
      {
        word: "slept",
        start: 59.88,
        end: 60.06,
        score: 0.375
      },
      {
        word: "through",
        start: 60.06,
        end: 60.26,
        score: 0.983
      },
      {
        word: "12",
        start: 60.26,
        end: 60.52,
        score: 0.801
      },
      {
        word: "issues,",
        start: 60.52,
        end: 60.82,
        score: 0.997
      },
      {
        word: "and",
        start: 61.14,
        end: 61.16,
        score: 0.976
      },
      {
        word: "my",
        start: 61.16,
        end: 61.32,
        score: 0.996
      },
      {
        word: "goat",
        start: 61.32,
        end: 61.52,
        score: 0.908
      },
      {
        word: "still",
        start: 61.52,
        end: 61.82,
        score: 0.991
      },
      {
        word: "did",
        start: 61.82,
        end: 61.96,
        score: 0.995
      },
      {
        word: "his",
        start: 61.96,
        end: 62.1,
        score: 0.98
      },
      {
        word: "job",
        start: 62.1,
        end: 62.24,
        score: 0.999
      },
      {
        word: "better.",
        start: 62.24,
        end: 62.44,
        score: 0.996
      }
    ]
  };

  // episodes/doom-becomes-iron-man/src/captions.js
  var GLUE_PAIRS = /* @__PURE__ */ new Set([
    "doctor|doom",
    "dr.|doom",
    "dr|doom",
    "iron|man",
    "tony|stark",
    "tony|stank",
    "maria|hill",
    "the|thing",
    "my|goat",
    "ben|grimm's",
    "reed|fraudchards",
    "doctor|strange",
    "dr.|strange",
    "dr|strange",
    "tony's|shift",
    "day|one",
    "12|issues"
  ]);
  function normalizeToken(text, keepDot = false) {
    const low = (text || "").toLowerCase().trim();
    return keepDot ? low.replace(/[,!?"]/g, "") : low.replace(/[.,!?"]/g, "");
  }
  function isGluedPair(prevWord, curWord) {
    const pKeep = normalizeToken(prevWord, true);
    const pStrip = normalizeToken(prevWord, false);
    const cStrip = normalizeToken(curWord, false);
    return GLUE_PAIRS.has(`${pKeep}|${cStrip}`) || GLUE_PAIRS.has(`${pStrip}|${cStrip}`);
  }
  function buildChunks(words, maxWords = 3, maxChars = 19) {
    const chunks = [];
    let cur = [];
    let curChars = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const clean = (w && typeof w.word === "string" ? w.word : "").trim();
      if (!clean) continue;
      const prevText = cur.length ? cur[cur.length - 1].word : "";
      const glued = cur.length > 0 && isGluedPair(prevText, clean);
      const gap = cur.length ? (w.start ?? 0) - (cur[cur.length - 1].end ?? cur[cur.length - 1].start ?? 0) : 0;
      const endedPunct = cur.length > 0 && /[.!?]$/.test((prevText || "").trim());
      if (cur.length && !glued && (endedPunct || gap > 0.36 || cur.length >= maxWords || curChars + 1 + clean.length > maxChars)) {
        chunks.push({ words: cur, start: cur[0].start ?? 0, end: cur[cur.length - 1].end ?? cur[cur.length - 1].start ?? 0 });
        cur = [];
        curChars = 0;
      }
      cur.push({ ...w, word: clean });
      curChars += (cur.length > 1 ? 1 : 0) + clean.length;
    }
    if (cur.length) {
      chunks.push({ words: cur, start: cur[0].start ?? 0, end: cur[cur.length - 1].end ?? cur[cur.length - 1].start ?? 0 });
    }
    return chunks;
  }
  var RAW_WORDS = narration_default.words || narration_default.word_segments || [];
  var CHUNKS = buildChunks(RAW_WORDS, 3, 19);
  function drawCaptions(canvas, t, width = 1080, height = 1920) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    let chunk = null;
    for (let i = 0; i < CHUNKS.length; i++) {
      const c = CHUNKS[i];
      const nextStart = i + 1 < CHUNKS.length ? CHUNKS[i + 1].start : c.end + 0.65;
      const holdEnd = Math.min(nextStart - 0.02, c.end + 0.3);
      if (t >= c.start - 0.04 && t <= holdEnd) {
        chunk = c;
        break;
      }
    }
    if (!chunk) return;
    const maxW = width * 0.86;
    let fontSize = Math.round(height * 0.036);
    if (fontSize > 70) fontSize = 70;
    const minFont = 44;
    const texts = chunk.words.map((w) => w.word);
    let totalW = 0;
    let spaceW = 16;
    while (fontSize >= minFont) {
      ctx.font = `900 ${fontSize}px "Poppins", "Montserrat", sans-serif`;
      spaceW = Math.round(fontSize * 0.28);
      totalW = texts.reduce((acc, s) => acc + ctx.measureText(s).width, 0) + spaceW * Math.max(0, texts.length - 1);
      if (totalW <= maxW) break;
      fontSize -= 2;
    }
    const y = height * 0.755;
    let x = (width - totalW) * 0.5;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    for (let i = 0; i < chunk.words.length; i++) {
      const w = chunk.words[i];
      const start = w.start ?? 0;
      const end = w.end ?? start;
      const active = t >= start - 0.02 && t <= end + 0.08;
      const ww = ctx.measureText(w.word).width;
      ctx.save();
      const cx = x + ww * 0.5;
      ctx.translate(cx, y);
      if (active) {
        const p = Math.min(1, Math.max(0, (t - start) / 0.08));
        const sc = 1 + 0.08 * (1 - Math.abs(p * 2 - 1));
        ctx.scale(sc, sc);
      }
      ctx.lineWidth = Math.max(10, Math.round(fontSize * 0.24));
      ctx.strokeStyle = "#090B12";
      ctx.strokeText(w.word, -ww * 0.5, 0);
      ctx.fillStyle = active ? "#FFE066" : "#FFFFFF";
      ctx.fillText(w.word, -ww * 0.5, 0);
      ctx.restore();
      x += ww + spaceW;
    }
  }

  // episodes/doom-becomes-iron-man/src/pure_bob_compositor.js
  var TEX_W3 = 1024;
  var TEX_H3 = 1140;
  var BEATS = {
    // --- Tony Stark / Stark A.I. ---
    tony_sleep: [
      { at: 0, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0, idleSway: 0.01 },
      { at: 1.4, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0, idleSway: 0.012 }
    ],
    tony_ai_shock: [
      { at: 0, expression: "curious", mouth: "o_small", arms: "present_both", gazeX: -0.25 },
      { at: 1.3, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.22, gazeX: -0.2 },
      { at: 2.6, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.18, gazeX: -0.15 }
    ],
    // --- Infamous Iron Man (Doctor Doom) ---
    doom_size_up: [
      { at: 0, expression: "cold", mouth: "neutral", arms: "hands_on_hips", headTilt: -0.05, gazeX: -0.65 },
      { at: 0.85, expression: "smug", mouth: "smug", arms: "point_left", headTilt: 0.06, gazeX: -0.75 },
      { at: 1.65, expression: "smug", mouth: "smug", arms: "present_both", headTilt: 0, gazeX: -0.5 }
    ],
    doom_suit_hero: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0 },
      { at: 1.5, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0 },
      { at: 2.7, expression: "smug", mouth: "smug", arms: "cast_right", gazeX: 0.05 }
    ],
    doom_blast_diablo: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "cast_right", gazeX: 0.35 },
      { at: 1.25, expression: "smug", mouth: "smug", arms: "hands_on_hips", gazeX: 0.25 }
    ],
    doom_ots_point: [
      { at: 0, expression: "cold", mouth: "neutral", arms: "point_right", gazeX: 0.2 },
      { at: 1.8, expression: "smug", mouth: "smug", arms: "hands_on_hips", gazeX: 0.15, nod: true }
    ],
    doom_deadpan_swipe: [
      { at: 0, expression: "bored", mouth: "neutral", arms: "hold_right", gazeX: 0 },
      { at: 0.4, expression: "smug", mouth: "smug", arms: "wave_right", gazeX: 0.15 },
      { at: 1.2, expression: "smug", mouth: "smug", arms: "relaxed", gazeX: 0.1 }
    ],
    doom_calm_teleport: [
      { at: 0, expression: "bored", mouth: "neutral", arms: "relaxed", gazeX: -0.25 },
      { at: 1.2, expression: "smug", mouth: "smug", arms: "cast_right", gazeX: -0.15 }
    ],
    doom_roof_smash: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0 },
      { at: 1.15, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0 }
    ],
    doom_polite_eat: [
      { at: 0, expression: "happy_closed", mouth: "smile", arms: "hold_right", gazeX: -0.2 },
      { at: 1.15, expression: "smug", mouth: "smug", arms: "wave_right", gazeX: -0.35, wave: true }
    ],
    doom_cloche_bow: [
      { at: 0, expression: "happy_closed", mouth: "smile", arms: "hold_left_high", gazeX: -0.25 },
      { at: 1.55, expression: "happy_closed", mouth: "smile", arms: "hold_left", headTilt: 0.12, gazeX: -0.15 }
    ],
    doom_cell_chill: [
      { at: 0, expression: "cold", mouth: "neutral", arms: "arms_crossed", gazeX: 0 },
      { at: 0.95, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0 }
    ],
    doom_shocked_mom: [
      { at: 0, expression: "curious", mouth: "neutral", arms: "relaxed", gazeX: -0.35 },
      { at: 0.72, expression: "shocked", mouth: "o_small", arms: "panic_up", shiver: 0.14, gazeX: -0.35 }
    ],
    doom_ots_defiant: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0.25 },
      { at: 1.6, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.08, gazeX: 0.25 }
    ],
    doom_teamup_charge: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "cast_right", gazeX: 0.2 },
      { at: 0.85, expression: "smug", mouth: "smug", arms: "present_both", gazeX: 0.1 }
    ],
    doom_tribeam_fire: [
      { at: 0, expression: "angry", mouth: "shout", arms: "cast_right", shiver: 0.12, gazeX: 0.35 },
      { at: 1.35, expression: "stern", mouth: "gritted", arms: "present_both", shiver: 0.08, gazeX: 0.3 }
    ],
    doom_kicker_chair: [
      { at: 0, expression: "smug", mouth: "smug", arms: "arms_crossed", headTilt: -0.04, gazeX: -0.25 },
      { at: 1.4, expression: "happy_closed", mouth: "smile", arms: "hold_right", headTilt: -0.08, gazeX: -0.15 },
      { at: 2.7, expression: "smug", mouth: "smug", arms: "hands_on_hips", headTilt: -0.05, gazeX: -0.1, nod: true }
    ],
    // --- Maria Hill ---
    maria_rescued: [
      { at: 0, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.14, gazeX: 0.35 },
      { at: 1.2, expression: "curious", mouth: "frown", arms: "plead_forward", gazeX: 0.25 }
    ],
    maria_deadpan_desk: [
      { at: 0, expression: "bored", mouth: "neutral", arms: "hands_on_hips", gazeX: -0.25 },
      { at: 1.6, expression: "annoyed", mouth: "frown", arms: "present_right", gazeX: -0.2 }
    ],
    maria_deny: [
      { at: 0, expression: "cold", mouth: "frown", arms: "arms_crossed", gazeX: 0.1 },
      { at: 0.85, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", shakeHead: true }
    ],
    // --- Diablo ---
    diablo_blasted: [
      { at: 0, expression: "angry", mouth: "shout", arms: "hold_right_high", gazeX: -0.35 },
      { at: 0.85, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.24 }
    ],
    // --- Ben Grimm (The Thing) ---
    thing_charge_punch: [
      { at: 0, expression: "angry", mouth: "shout", arms: "fists_clenched", headTilt: -0.08, gazeX: 0.4 },
      {
        at: 1.15,
        expression: "angry",
        mouth: "gritted",
        leftArm: { shoulder: 0.45, elbow: 0.95, hand: "fist" },
        rightArm: { shoulder: -1.42, elbow: -0.78, hand: "fist" },
        headTilt: 0.06,
        shiver: 0.14,
        gazeX: 0.45
      }
    ],
    thing_whiff_confused: [
      { at: 0, expression: "angry", mouth: "gritted", arms: "point_right", gazeX: 0.35 },
      { at: 1.35, expression: "shocked", mouth: "o_small", arms: "present_both", gazeX: 0 }
    ],
    thing_door_freeze: [
      { at: 0, expression: "neutral", mouth: "neutral", arms: "relaxed", gazeX: 0.3 },
      { at: 0.85, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.14, gazeX: 0.4 }
    ],
    thing_ots_disbelief: [
      { at: 0, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", gazeX: 0.25 },
      { at: 1.5, expression: "bored", mouth: "frown", arms: "hands_on_hips", gazeX: 0.15 }
    ],
    thing_deny: [
      { at: 0, expression: "annoyed", mouth: "frown", arms: "arms_crossed", gazeX: -0.1 },
      { at: 0.85, expression: "angry", mouth: "gritted", arms: "fists_clenched", shakeHead: true }
    ],
    thing_convinced_rage: [
      { at: 0, expression: "worried", mouth: "frown", arms: "relaxed", gazeX: -0.3 },
      { at: 1.15, expression: "angry", mouth: "gritted", arms: "fists_clenched", shiver: 0.14, gazeX: -0.2 }
    ],
    // --- The Hood ---
    hood_brief_panic: [
      { at: 0, expression: "worried", mouth: "frown", arms: "point_right", gazeX: 0.25 },
      { at: 1.6, expression: "scared", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.18 }
    ],
    hood_meltdown: [
      { at: 0, expression: "scared", mouth: "wavy_nervous", arms: "face_cover", shiver: 0.22 },
      // Explicit open hands at panic_up angles so cast.js never triggers silver pistols on hand === "panic"
      {
        at: 1.1,
        expression: "shocked",
        mouth: "shout",
        leftArm: { shoulder: 2.25, elbow: 0.28, hand: "open" },
        rightArm: { shoulder: -2.25, elbow: -0.28, hand: "open" },
        shiver: 0.28
      }
    ],
    hood_vote_look_up: [
      { at: 0, expression: "angry", mouth: "grin_teeth", arms: "fists_clenched", gazeX: 0.2 },
      { at: 1.25, expression: "curious", mouth: "o_small", arms: "relaxed", gazeY: -0.85 }
    ],
    hood_blasted: [
      { at: 0, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.28 },
      { at: 1.4, expression: "scared", mouth: "sad_deep", arms: "panic_up", shiver: 0.18 }
    ],
    // --- The Wrecker ---
    wrecker_shiver_bar: [
      { at: 0, expression: "worried", mouth: "frown", arms: "hold_right", shiver: 0.12, gazeX: -0.2 },
      { at: 1.6, expression: "scared", mouth: "wavy_nervous", arms: "hold_right", shiver: 0.24, gazeY: -0.55 }
    ],
    wrecker_vote_look_up: [
      { at: 0, expression: "angry", mouth: "shout", arms: "hold_right_high", gazeX: -0.15 },
      { at: 1.25, expression: "shocked", mouth: "shock_o", arms: "panic_up", gazeY: -0.9, shiver: 0.2 }
    ],
    wrecker_surrender: [
      { at: 0, expression: "scared", mouth: "wavy_nervous", arms: "plead_forward", shiver: 0.18, gazeX: 0.3 },
      { at: 1.1, expression: "sad", mouth: "sad_deep", arms: "plead_forward", shiver: 0.22, gazeX: 0.35 }
    ],
    // --- Cynthia von Doom (Illusion) ---
    cynthia_appear: [
      { at: 0, expression: "sad", mouth: "neutral", arms: "plead_forward", gazeX: 0.3 },
      { at: 0.72, expression: "cold", mouth: "smile", arms: "plead_forward", gazeX: 0.35 }
    ],
    // --- Fake Reed Richards ---
    reed_whisper_smirk: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "point_right", gazeX: 0.35 },
      { at: 1.15, expression: "smug", mouth: "smug", arms: "fists_clenched", gazeX: 0.1 }
    ],
    reed_glitch_evil: [
      { at: 0, expression: "cold", mouth: "neutral", arms: "fists_clenched", gazeX: 0 },
      { at: 0.9, expression: "smug", mouth: "grin_teeth", arms: "present_both", shiver: 0.1, gazeX: 0 }
    ],
    // --- Mephisto ---
    mephisto_reveal: [
      { at: 0, expression: "smug", mouth: "grin_teeth", arms: "present_both", gazeX: 0 },
      { at: 0.65, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.14, gazeX: 0 }
    ],
    mephisto_dangle_mask: [
      { at: 0, expression: "smug", mouth: "grin_teeth", arms: "hold_right_high", gazeX: -0.3 },
      { at: 1.5, expression: "happy", mouth: "open_happy", arms: "point_left", gazeX: -0.35 }
    ],
    mephisto_vaporized: [
      { at: 0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.28, gazeX: -0.35 },
      { at: 1.1, expression: "scared", mouth: "shock_o", arms: "panic_up", shiver: 0.32, gazeX: -0.3 }
    ],
    // --- Doctor Strange ---
    strange_eldritch: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "present_both", gazeX: -0.2 },
      { at: 0.8, expression: "angry", mouth: "gritted", arms: "cast_right", gazeX: 0.25 }
    ]
  };
  function easeVal(x, kind = "smooth") {
    x = Math.max(0, Math.min(1, x));
    if (kind === "linear") return x;
    if (kind === "hold") return x < 1 ? 0 : 1;
    if (kind === "in") return x * x;
    if (kind === "out") return 1 - (1 - x) * (1 - x);
    if (kind === "bounce") {
      if (x < 1 / 2.75) return 7.5625 * x * x;
      if (x < 2 / 2.75) {
        x -= 1.5 / 2.75;
        return 7.5625 * x * x + 0.75;
      }
      if (x < 2.5 / 2.75) {
        x -= 2.25 / 2.75;
        return 7.5625 * x * x + 0.9375;
      }
      x -= 2.625 / 2.75;
      return 7.5625 * x * x + 0.984375;
    }
    return x * x * (3 - 2 * x);
  }
  function lerpAny(a, b, u) {
    if (Array.isArray(a)) return a.map((av, i) => av + (b[i] - av) * u);
    return a + (b - a) * u;
  }
  function evalKeys(t, keys, defaultEase = "smooth") {
    if (!keys || keys.length === 0) return null;
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const span = Math.max(1e-6, t1 - t0);
        const u = easeVal((t - t0) / span, e || defaultEase);
        return lerpAny(v0, v1, u);
      }
    }
    return keys[keys.length - 1][1];
  }
  function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  function getBobCamera(shot, tRel, w, h) {
    const ck = shot.camKeys;
    const atKeys = ck.map((k) => [k[0], k[1], k[4]]);
    const lkKeys = ck.map((k) => [k[0], k[2], k[4]]);
    const fvKeys = ck.map((k) => [k[0], k[3], k[4]]);
    let at = evalKeys(tRel, atKeys);
    let look = evalKeys(tRel, lkKeys);
    const fov = evalKeys(tRel, fvKeys);
    for (const sh of shot.shakes || []) {
      const t0 = sh.at;
      const dur = sh.dur ?? 0.3;
      if (tRel >= t0 && tRel <= t0 + dur) {
        const env = 1 - (tRel - t0) / dur;
        const amp = sh.amp ?? 0.1;
        const dt = tRel - t0;
        const sx = amp * env * Math.sin(dt * 37 + 0);
        const sy = amp * 0.45 * env * Math.sin(dt * 29 + 1.3);
        const sz = amp * env * Math.sin(dt * 43 + 2.7);
        at = [at[0] + sx, at[1] + sy, at[2] + sz];
        look = [look[0] + sx * 0.6, look[1], look[2] + sz * 0.6];
      }
    }
    const fwd = norm(sub(look, at));
    const worldUp = [0, 0, 1];
    const right = norm(cross(fwd, worldUp));
    const up = cross(right, fwd);
    const f = h * 0.5 / Math.tan(fov * Math.PI / 360);
    return { at, look, fov, fwd, right, up, f, w, h };
  }
  function project(cam, pt) {
    const d = sub(pt, cam.at);
    const cz = dot(d, cam.fwd);
    if (cz <= 0.08) return null;
    const cx = dot(d, cam.right);
    const cy = dot(d, cam.up);
    return {
      x: cam.w * 0.5 + cx / cz * cam.f,
      y: cam.h * 0.5 - cy / cz * cam.f,
      depth: cz,
      pxPerM: cam.f / cz
    };
  }
  function resolveScreenPt(cam, ref, actorScreens, fallbackX, fallbackY, yFrac = 0.5, xFrac = 0) {
    if (typeof ref === "string" && actorScreens[ref]) {
      const a = actorScreens[ref];
      return { x: a.x + a.hPx * xFrac, y: a.y - a.hPx * yFrac };
    }
    if (Array.isArray(ref) && ref.length === 3) {
      return project(cam, ref);
    }
    if (Array.isArray(ref) && ref.length === 2) {
      return {
        x: ref[0] <= 1.5 ? ref[0] * cam.w : ref[0],
        y: ref[1] <= 1.5 ? ref[1] * cam.h : ref[1]
      };
    }
    if (ref && typeof ref === "object" && typeof ref.x === "number" && typeof ref.y === "number") {
      return ref;
    }
    return { x: fallbackX, y: fallbackY };
  }
  function resolveCardRect(cam, item, defWFrac, defHFrac, defCxFrac = 0.5, defCyFrac = 0.28) {
    if (Array.isArray(item.rect) && item.rect.length === 4) {
      const [rx, ry, rw, rh] = item.rect;
      const isNorm = rw <= 1.5 && rh <= 1.5;
      return isNorm ? { x: rx * cam.w, y: ry * cam.h, w: rw * cam.w, h: rh * cam.h } : { x: rx, y: ry, w: rw, h: rh };
    }
    if (Array.isArray(item.screenPos) && item.screenPos.length === 2) {
      const cx = item.screenPos[0] <= 1.5 ? item.screenPos[0] * cam.w : item.screenPos[0];
      const cy = item.screenPos[1] <= 1.5 ? item.screenPos[1] * cam.h : item.screenPos[1];
      const cw2 = cam.w * (item.wFrac ?? defWFrac);
      const ch2 = cam.h * (item.hFrac ?? defHFrac);
      return { x: cx - cw2 * 0.5, y: cy - ch2 * 0.5, w: cw2, h: ch2 };
    }
    if (item.pos) {
      const pr = project(cam, item.pos);
      if (pr) {
        const cw2 = (item.widthM ?? item.scale ?? 1.65) * pr.pxPerM;
        const ch2 = cw2 * (defHFrac * cam.h) / (defWFrac * cam.w);
        return { x: pr.x - cw2 * 0.5, y: pr.y - ch2 * 0.5, w: cw2, h: ch2 };
      }
      return null;
    }
    const cw = cam.w * (item.wFrac ?? defWFrac);
    const ch = cam.h * (item.hFrac ?? defHFrac);
    return { x: cam.w * defCxFrac - cw * 0.5, y: cam.h * defCyFrac - ch * 0.5, w: cw, h: ch };
  }
  function padCardRect(rect, factor) {
    if (!rect) return null;
    const dw = rect.w * (factor - 1);
    const dh = rect.h * (factor - 1);
    return { x: rect.x - dw * 0.5, y: rect.y - dh * 0.5, w: rect.w + dw, h: rect.h + dh };
  }
  function drawOffscreenCard(ctx, rect, cw, ch, drawFn) {
    if (!rect) return;
    const sc = _scratchCanvas;
    sc.width = cw;
    sc.height = ch;
    const sctx = sc.getContext("2d");
    sctx.clearRect(0, 0, cw, ch);
    drawFn(sctx, cw, ch);
    ctx.drawImage(sc, rect.x, rect.y, rect.w, rect.h);
  }
  var _rigs = null;
  var _narration = null;
  var _scratchCanvas = null;
  function ensureInit() {
    if (_rigs) return;
    _rigs = {};
    for (const [id, cfg] of Object.entries(CAST)) {
      _rigs[id] = new CutoutCharacter(id, cfg);
    }
    _scratchCanvas = document.createElement("canvas");
    _scratchCanvas.width = 768;
    _scratchCanvas.height = 768;
  }
  function drawVfxItem(ctx, cam, item, tRel, actorScreens) {
    const t0 = item.at ?? 0;
    const dur = item.dur ?? 1;
    if (tRel < t0 || tRel > t0 + dur) return;
    const lt = tRel - t0;
    const p = lt / Math.max(1e-6, dur);
    switch (item.type) {
      case "flash": {
        const alpha = Math.max(0, 1 - p) * (item.maxAlpha ?? 0.72);
        ctx.save();
        ctx.fillStyle = item.color || "#FFFFFF";
        ctx.globalAlpha = alpha;
        ctx.fillRect(0, 0, cam.w, cam.h);
        ctx.restore();
        return;
      }
      case "speedlines": {
        ctx.save();
        const cx = cam.w * 0.5;
        const cy = cam.h * 0.48;
        ctx.strokeStyle = item.color || "rgba(255,255,255,0.42)";
        ctx.lineCap = "round";
        for (let i = 0; i < 28; i++) {
          const ang = i / 28 * Math.PI * 2 + Math.sin(tRel * 18 + i * 3.1) * 0.08;
          const r0 = cam.w * (0.34 + 0.14 * ((i * 17 + Math.floor(tRel * 24)) % 5) / 5);
          const r1 = cam.h * 0.78;
          ctx.lineWidth = 3 + i % 4 * 2.5;
          ctx.globalAlpha = (0.3 + 0.5 * ((i * 7 + Math.floor(tRel * 16)) % 3) / 3) * (1 - p * 0.35);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
          ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      case "impact_ring": {
        const pr = project(cam, item.pos || [0, 0, 1]);
        if (!pr) return;
        const rad = (item.radius ?? 1.5) * pr.pxPerM * easeVal(p, "out");
        ctx.save();
        ctx.strokeStyle = item.color || "#47E6FF";
        ctx.lineWidth = Math.max(2, 22 * (1 - p));
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }
      case "repulsor_beam": {
        const src = resolveScreenPt(
          cam,
          item.from ?? item.fromActor ?? item.fromPos,
          actorScreens,
          cam.w * 0.42,
          cam.h * 0.48,
          0.52,
          0.16
        );
        const dst = resolveScreenPt(
          cam,
          item.to ?? item.toActor ?? item.toPos,
          actorScreens,
          cam.w * 0.76,
          cam.h * 0.46,
          0.48,
          0
        );
        if (!src || !dst) return;
        drawRepulsorBeam(ctx, src.x, src.y, dst.x, dst.y, item.color || "#47E6FF", item.width ?? 34, tRel);
        return;
      }
      case "tri_beam": {
        const src = resolveScreenPt(
          cam,
          item.from ?? item.fromActor ?? item.fromPos,
          actorScreens,
          cam.w * 0.28,
          cam.h * 0.48,
          0.5,
          0.05
        );
        const dst = resolveScreenPt(
          cam,
          item.to ?? item.toActor ?? item.toPos,
          actorScreens,
          cam.w * 0.76,
          cam.h * 0.46,
          0.48,
          0
        );
        if (!src || !dst) return;
        drawTriBeam(ctx, src.x, src.y, dst.x, dst.y, tRel);
        return;
      }
      case "eldritch_beam": {
        const src = resolveScreenPt(
          cam,
          item.from ?? item.fromActor ?? item.fromPos,
          actorScreens,
          cam.w * 0.26,
          cam.h * 0.42,
          0.54,
          0.18
        );
        const dst = resolveScreenPt(
          cam,
          item.to ?? item.toActor ?? item.toPos,
          actorScreens,
          cam.w * 0.76,
          cam.h * 0.46,
          0.48,
          0
        );
        if (!src || !dst) return;
        drawEldritchBeam(ctx, src.x, src.y, dst.x, dst.y, tRel);
        return;
      }
      case "teleport_ring": {
        const pr = item.pos ? project(cam, item.pos) : null;
        const cx = pr ? pr.x : cam.w * 0.5;
        const cy = pr ? pr.y : cam.h * 0.48;
        const sz = pr ? (item.scale ?? 2.3) * pr.pxPerM : cam.w * (item.scaleFrac ?? 0.62);
        const sc = _scratchCanvas;
        sc.width = 512;
        sc.height = 512;
        const sctx = sc.getContext("2d");
        sctx.clearRect(0, 0, 512, 512);
        drawTeleportRing(sctx, 512, 512, lt, {
          intensity: Math.max(0.18, 1 - p * 0.65),
          hollowCenter: Boolean(item.hollow)
        });
        ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
        return;
      }
      case "green_vial_burst": {
        const pr = item.pos ? project(cam, item.pos) : null;
        const cx = pr ? pr.x : cam.w * 0.72;
        const cy = pr ? pr.y : cam.h * 0.5;
        const sz = pr ? (item.scale ?? 2.5) * pr.pxPerM : cam.w * 0.58;
        const sc = _scratchCanvas;
        sc.width = 512;
        sc.height = 512;
        const sctx = sc.getContext("2d");
        sctx.clearRect(0, 0, 512, 512);
        drawGreenVialBurst(sctx, 512, 512, lt);
        ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
        return;
      }
      case "ekg_panel": {
        const rect = resolveCardRect(cam, item, 0.46, 0.145, 0.29, 0.17);
        drawOffscreenCard(ctx, rect, 560, 290, (c, cw, ch) => drawEkgPanel(c, cw, ch, tRel));
        return;
      }
      case "badge_flip": {
        const rect = resolveCardRect(cam, item, 0.68, 0.22, 0.5, 0.24);
        drawOffscreenCard(
          ctx,
          rect,
          640,
          380,
          (c, cw, ch) => drawBadgeFlip(c, cw, ch, p, item.fromText || "IRON MAN: STARK", item.toText || "IRON MAN: DOOM")
        );
        return;
      }
      case "resume_toss": {
        drawResumeToss(ctx, cam.w, cam.h, p);
        return;
      }
      case "console_override": {
        const rect = resolveCardRect(cam, item, 0.76, 0.21, 0.5, 0.24);
        drawOffscreenCard(ctx, rect, 760, 380, (c, cw, ch) => drawConsoleOverride(c, cw, ch, lt));
        return;
      }
      case "red_ash_dissolve": {
        const pr = item.pos ? project(cam, item.pos) : null;
        const cx = pr ? pr.x : Array.isArray(item.screenPos) && item.screenPos.length === 2 ? item.screenPos[0] <= 1.5 ? item.screenPos[0] * cam.w : item.screenPos[0] : cam.w * 0.34;
        const cy = pr ? pr.y : Array.isArray(item.screenPos) && item.screenPos.length === 2 ? item.screenPos[1] <= 1.5 ? item.screenPos[1] * cam.h : item.screenPos[1] : cam.h * 0.48;
        const sz = pr ? (item.scale ?? 2.4) * pr.pxPerM : cam.w * (item.scaleFrac ?? 0.62);
        const sc = _scratchCanvas;
        sc.width = 512;
        sc.height = 512;
        const sctx = sc.getContext("2d");
        sctx.clearRect(0, 0, 512, 512);
        drawRedAshDissolve(sctx, 512, 512, p);
        ctx.drawImage(sc, cx - sz * 0.5, cy - sz * 0.5, sz, sz);
        return;
      }
      case "chalkboard_card": {
        const rect = resolveCardRect(cam, item, 0.72, 0.3, 0.5, 0.26);
        drawOffscreenCard(ctx, rect, 720, 520, (c, cw, ch) => drawChalkboardCard(c, cw, ch, lt));
        return;
      }
      case "voluntary_jail_card": {
        const rect = padCardRect(resolveCardRect(cam, item, 0.48, 0.27, 0.5, 0.25), 1.25);
        drawOffscreenCard(ctx, rect, 520, 620, (c, cw, ch) => drawVoluntaryJailCard(c, cw, ch, p));
        return;
      }
      case "denied_stamp": {
        const rect = resolveCardRect(cam, item, 0.72, 0.28, 0.5, 0.28);
        drawOffscreenCard(ctx, rect, 680, 460, (c, cw, ch) => drawDeniedStamp(c, cw, ch, p));
        return;
      }
      case "cell_lasers": {
        let targetPt = item.targetPt ?? item.target ?? item.pos;
        if (!targetPt && item.targetActor && actorScreens[item.targetActor]) {
          const a = actorScreens[item.targetActor];
          targetPt = { x: a.x, y: a.y - a.hPx * 0.52 };
        }
        drawCellLasers(ctx, cam, targetPt || [0, 0, 1], tRel, { securityHud: item.securityHud });
        return;
      }
      case "spectral_mist": {
        drawSpectralMist(ctx, cam.w, cam.h, tRel);
        return;
      }
      case "hellfire_embers": {
        drawHellfireEmbers(ctx, cam.w, cam.h, tRel, item.intensity ?? 1);
        return;
      }
      case "employee_plaque": {
        const rect = resolveCardRect(cam, item, 0.68, 0.19, 0.5, 0.2);
        drawOffscreenCard(ctx, rect, 680, 320, (c, cw, ch) => drawEmployeePlaque(c, cw, ch, p));
        return;
      }
      case "reed_to_mephisto_dissolve": {
        const peak = Math.sin(p * Math.PI);
        const pr = item.pos ? project(cam, item.pos) : null;
        const cx = pr ? pr.x : cam.w * 0.5;
        const cy = pr ? pr.y - pr.pxPerM * 0.9 : cam.h * 0.48;
        ctx.save();
        const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, cam.w * (0.48 + peak * 0.18));
        rg.addColorStop(0, `rgba(255, 237, 160, ${(0.52 * peak).toFixed(3)})`);
        rg.addColorStop(0.35, `rgba(239, 68, 68, ${(0.48 * peak).toFixed(3)})`);
        rg.addColorStop(0.75, `rgba(127, 29, 29, ${(0.22 * peak).toFixed(3)})`);
        rg.addColorStop(1, "rgba(127, 29, 29, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, cam.w * (0.48 + peak * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawHellfireEmbers(ctx, cam.w, cam.h, tRel, 0.9 + peak * 0.8);
        return;
      }
      default:
        return;
    }
  }
  function drawCallout(ctx, cam, ov, tRel, actorScreens) {
    const t0 = ov.appearAt ?? 0;
    if (tRel < t0) return;
    if (ov.disappearAt !== void 0 && tRel > ov.disappearAt) return;
    const a = actorScreens[ov.targetActor];
    if (!a) return;
    const p = Math.max(0, Math.min(1, (tRel - t0) / 0.1));
    const pop = 1.24 - 0.24 * easeVal(p, "out");
    const outAlpha = ov.disappearAt !== void 0 ? Math.max(0, Math.min(1, (ov.disappearAt - tRel) / 0.15)) : 1;
    const text = String(ov.text || "").toLowerCase();
    const headY = a.y - a.hPx * 0.94;
    const labelY = Math.max(158, headY - 148) + (ov.offsetY ?? 0);
    let lx = a.x;
    if (ov.placement === "upper_left") lx = Math.max(210, Math.min(cam.w * 0.44, a.x - 75));
    else if (ov.placement === "upper_right") lx = Math.min(cam.w - 210, Math.max(cam.w * 0.56, a.x + 75));
    else lx = Math.max(210, Math.min(cam.w - 210, a.x));
    lx += ov.offsetX ?? 0;
    const endX = a.x;
    const endY = headY - 10;
    const startX = lx;
    const startY = labelY + 18;
    const curveSide = startX <= endX ? 1 : -1;
    const cpX = (startX + endX) * 0.5 + curveSide * 48;
    const cpY = (startY + endY) * 0.5 - 24;
    const tanX = endX - cpX;
    const tanY = endY - cpY;
    const ang = Math.atan2(tanY, tanX);
    ctx.save();
    ctx.globalAlpha = p * outAlpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(9, 11, 18, 0.85)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(endX - Math.cos(ang - 0.56) * 24, endY - Math.sin(ang - 0.56) * 24);
    ctx.lineTo(endX, endY);
    ctx.lineTo(endX - Math.cos(ang + 0.56) * 24, endY - Math.sin(ang + 0.56) * 24);
    ctx.stroke();
    ctx.translate(lx, labelY);
    ctx.scale(pop, pop);
    ctx.font = `900 ${ov.fontSize ?? 56}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.strokeStyle = "#090B12";
    ctx.lineWidth = 15;
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 10;
    ctx.strokeText(text, 0, 0);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function getDissolveState(shot, tRel) {
    const item = (shot.vfx || []).find((v) => v.type === "reed_to_mephisto_dissolve");
    if (!item) return null;
    const t0 = item.at ?? 0;
    const dur = item.dur ?? 0.9;
    const dp = Math.max(0, Math.min(1, (tRel - t0) / Math.max(1e-6, dur)));
    return {
      item,
      active: tRel >= t0 && tRel <= t0 + dur,
      before: tRel < t0,
      after: tRel > t0 + dur,
      reedAlpha: tRel < t0 ? 1 : tRel > t0 + dur ? 0 : Math.max(0, 1 - easeVal(dp * 1.15, "smooth")),
      mephistoAlpha: tRel < t0 ? 0 : tRel > t0 + dur ? 1 : Math.min(1, easeVal(Math.max(0, (dp - 0.08) / 0.84), "out")),
      dp
    };
  }
  function isBackVfx(v) {
    return v.type === "teleport_ring" && (v.hollow || v.layer === "back") || v.type === "spectral_mist" && v.layer !== "front" || v.type === "hellfire_embers" && v.layer === "back" || v.type === "green_vial_burst" && v.layer === "back" || v.type === "impact_ring" && v.layer === "back" || v.type === "red_ash_dissolve" && v.layer === "back";
  }
  window.__PureBobSetNarration = (narr) => {
    _narration = narr;
  };
  window.__PureBobCompositeFrame = async function compositeFrame({
    canvas,
    shot,
    tRel,
    tGlobal,
    bgImg = null,
    fgImg = null,
    drawCaptionsFlag = true
  }) {
    ensureInit();
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = "#181a24";
      ctx.fillRect(0, 0, w, h);
    }
    const cam = getBobCamera(shot, tRel, w, h);
    const dissolve = getDissolveState(shot, tRel);
    const actorScreens = {};
    const backVfx = (shot.vfx || []).filter(isBackVfx);
    const frontVfx = (shot.vfx || []).filter((v) => !isBackVfx(v));
    for (const v of backVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);
    const rawActors = [...shot.actors || []];
    if (dissolve && !rawActors.some((a) => a.id === "fake_reed") && dissolve.reedAlpha > 0.01) {
      const meph = rawActors.find((a) => a.id === "mephisto");
      const basePos = dissolve.item.pos || (meph ? evalKeys(tRel, meph.posKeys) : [0, 0, 0]);
      rawActors.push({
        id: "fake_reed",
        posKeys: [[0, basePos]],
        beatKey: "reed_glitch_evil",
        scale: dissolve.item.reedScale ?? 1,
        view: "front",
        flipX: false,
        _syntheticDissolveReed: true
      });
    }
    const evaluated = rawActors.map((a) => {
      const basePos = evalKeys(tRel, a.posKeys) || [0, 0, 0];
      const bob = a.bobAmp ? Math.sin(tRel * (a.bobFreq ?? 3.2) * Math.PI) * a.bobAmp : 0;
      let alpha = a.alphaKeys ? evalKeys(tRel, a.alphaKeys) : a.alpha ?? 1;
      let riseZ = 0;
      if (dissolve) {
        if (a.id === "fake_reed") {
          alpha *= dissolve.reedAlpha;
        } else if (a.id === "mephisto") {
          alpha *= dissolve.mephistoAlpha;
          riseZ = -(1 - dissolve.mephistoAlpha) * 0.22;
        }
      }
      const pos = [basePos[0], basePos[1], basePos[2] + bob + riseZ];
      const scPair = a.scaleKeys ? evalKeys(tRel, a.scaleKeys) : [1, 1];
      const rotDeg = (a.rotKeys ? evalKeys(tRel, a.rotKeys) : 0) + (a.swayDeg ? Math.sin(tRel * 2.7 + basePos[0] * 2) * a.swayDeg : 0);
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, scPair, rotDeg, pr, prGround, alpha: Math.max(0, Math.min(1, alpha)) };
    }).filter((o) => o.pr && o.alpha > 5e-3).sort((x, y) => {
      if (Math.abs(y.pr.depth - x.pr.depth) < 0.01 && dissolve) {
        if (x.a.id === "fake_reed") return -1;
        if (y.a.id === "fake_reed") return 1;
      }
      return y.pr.depth - x.pr.depth;
    });
    for (const { a, pos, scPair, rotDeg, prGround, alpha } of evaluated) {
      if (!prGround || a.noShadow) continue;
      const hAbove = Math.max(0, pos[2]);
      if (hAbove > 2.2) continue;
      const fade = Math.max(0.06, 1 - hAbove * 0.45) * alpha;
      const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1);
      const rad = rotDeg * Math.PI / 180;
      const shiftX = Math.sin(rad) * realH * 0.46 * prGround.pxPerM;
      const stretch = 1 + Math.abs(Math.sin(rad)) * 1.15;
      const rx = realH * 0.34 * scPair[0] * prGround.pxPerM * (1 + hAbove * 0.22) * stretch;
      const ry = rx * 0.28 / Math.sqrt(stretch);
      const sx = prGround.x + shiftX;
      const sy = prGround.y;
      ctx.save();
      const grad = ctx.createRadialGradient(sx, sy, rx * 0.08, sx, sy, rx);
      grad.addColorStop(0, `rgba(10, 10, 18, ${(0.42 * fade).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(10, 10, 18, ${(0.18 * fade).toFixed(3)})`);
      grad.addColorStop(1, "rgba(10, 10, 18, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const behindFg = evaluated.filter((o) => !o.a.overFg);
    const overFg = evaluated.filter((o) => o.a.overFg);
    const drawActorList = (list) => {
      for (const { a, scPair, rotDeg, pr, alpha } of list) {
        const rig = _rigs[a.id];
        if (!rig) continue;
        const beatPose = actBeats(tRel, tGlobal, BEATS[a.beatKey] || []);
        const pose = {
          ...beatPose,
          view: a.view || "front",
          ...a.cue && (a.cueAt === void 0 || tRel >= a.cueAt) ? { cue: a.cue } : {},
          ...a.prop ? { prop: a.prop } : {},
          ...a.propHand ? { propHand: a.propHand } : {},
          ...a.maskAlpha !== void 0 ? { maskAlpha: a.maskAlpha } : {},
          ...a.scarStyle !== void 0 ? { scarStyle: a.scarStyle } : {},
          ...a.magicGlow !== void 0 ? { magicGlow: a.magicGlow } : {},
          ...a.blink !== void 0 ? { blink: a.blink } : {}
        };
        rig.update(tGlobal, tRel, pose);
        const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1);
        const hPx = realH * pr.pxPerM;
        const wPx = hPx * (TEX_W3 / TEX_H3);
        const shv = pose.shiver ? Math.sin(tRel * 68) * pose.shiver * 22 : 0;
        actorScreens[a.id] = {
          x: pr.x,
          y: pr.y,
          hPx: hPx * scPair[1],
          wPx: wPx * scPair[0],
          rotRad: rotDeg * Math.PI / 180
        };
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(pr.x + shv, pr.y);
        ctx.rotate(rotDeg * Math.PI / 180);
        ctx.scale((a.flipX ? -1 : 1) * scPair[0], scPair[1]);
        ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
        ctx.restore();
      }
    };
    drawActorList(behindFg);
    if (fgImg) {
      ctx.drawImage(fgImg, 0, 0, w, h);
    }
    drawActorList(overFg);
    for (const v of frontVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);
    for (const ov of shot.overlays || []) {
      if (ov.type === "callout") {
        drawCallout(ctx, cam, ov, tRel, actorScreens);
      } else if (ov.type === "voluntary_jail_card" && tRel >= (ov.appearAt ?? 0)) {
        if (ov.disappearAt === void 0 || tRel <= ov.disappearAt) {
          const p = Math.max(0, Math.min(1, (tRel - (ov.appearAt ?? 0)) / (ov.dur ?? 1.4)));
          const rect = padCardRect(resolveCardRect(cam, ov, 0.48, 0.27, 0.5, 0.17), 1.25);
          drawOffscreenCard(ctx, rect, 520, 620, (c, cw, ch) => drawVoluntaryJailCard(c, cw, ch, p));
        }
      }
    }
    if (drawCaptionsFlag) {
      if (!window.__PureBobCapCanvas) {
        const cc2 = document.createElement("canvas");
        cc2.width = w;
        cc2.height = h;
        window.__PureBobCapCanvas = cc2;
      }
      const cc = window.__PureBobCapCanvas;
      if (cc.width !== w || cc.height !== h) {
        cc.width = w;
        cc.height = h;
      }
      drawCaptions(cc, tGlobal, w, h);
      ctx.drawImage(cc, 0, 0);
    }
  };
})();
