(() => {
  // episodes/nightcrawler-plothole/src/three_noop_shim.js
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

  // episodes/nightcrawler-plothole/manifest/cast.js
  var ADULT_HEAD_H = 422;
  var ADULT_TORSO_W = 335;
  var ADULT_TORSO_H = 335;
  function shadeHex(hex, factor = 0.8) {
    const c = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, Math.max(0, Math.round((c >> 16 & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round((c >> 8 & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((c & 255) * factor)));
    return `rgb(${r},${g},${b})`;
  }
  function rrect(ctx, x, y, w, h, r) {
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
  function computeHandFK(cx, shoulderY, side, armPose) {
    const sx = cx + side * ADULT_TORSO_W * 0.46;
    const sy = shoulderY + 34;
    const upperLen = ADULT_TORSO_H * 0.38;
    const foreLen = ADULT_TORSO_H * 0.34;
    const sAng = armPose?.shoulder ?? side * -0.16;
    const eAng = armPose?.elbow ?? side * 0.1;
    const elbowX = sx - Math.sin(sAng) * upperLen;
    const elbowY = sy + Math.cos(sAng) * upperLen;
    const totalAngle = sAng + eAng;
    const handX = elbowX - Math.sin(totalAngle) * (foreLen + 14);
    const handY = elbowY + Math.cos(totalAngle) * (foreLen + 14);
    return { sx, sy, elbowX, elbowY, handX, handY, totalAngle, side };
  }
  function undoHeadTilt(ctx, cx, shoulderY, headTilt) {
    if (!headTilt) return;
    ctx.translate(cx, shoulderY - 12);
    ctx.rotate(-headTilt);
    ctx.translate(-cx, -(shoulderY - 12));
  }
  function drawTallyGroup(ctx, x, y, scale = 1, angle = 0, color = "rgba(224,234,248,0.88)", lineWidth = 3.2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (const dx of [-12, -4, 4, 12]) {
      ctx.moveTo(dx, -11);
      ctx.lineTo(dx + 1, 11);
    }
    ctx.moveTo(-16, 8);
    ctx.lineTo(16, -8);
    ctx.stroke();
    ctx.restore();
  }
  function drawElfEars(ctx, cx, cy, headW, headH, skinColor, isBack = false) {
    ctx.save();
    const darkInner = shadeHex(skinColor, 0.72);
    const midShade = shadeHex(skinColor, 0.88);
    for (const side of [-1, 1]) {
      ctx.fillStyle = isBack ? midShade : skinColor;
      ctx.beginPath();
      ctx.moveTo(cx + side * headW * 0.42, cy - headH * 0.05);
      ctx.quadraticCurveTo(cx + side * headW * 0.56, cy - headH * 0.11, cx + side * headW * 0.69, cy - headH * 0.15);
      ctx.quadraticCurveTo(cx + side * headW * 0.62, cy + headH * 0.04, cx + side * headW * 0.52, cy + headH * 0.13);
      ctx.lineTo(cx + side * headW * 0.42, cy + headH * 0.12);
      ctx.closePath();
      ctx.fill();
      if (!isBack) {
        ctx.fillStyle = darkInner;
        ctx.beginPath();
        ctx.moveTo(cx + side * headW * 0.49, cy - headH * 0.02);
        ctx.quadraticCurveTo(cx + side * headW * 0.58, cy - headH * 0.06, cx + side * headW * 0.63, cy - headH * 0.09);
        ctx.quadraticCurveTo(cx + side * headW * 0.58, cy + headH * 0.03, cx + side * headW * 0.51, cy + headH * 0.06);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawNightcrawlerSweptHair(ctx, cx, cy, headW, headH, isBack = false) {
    ctx.save();
    const base = "#282E47";
    const dark = "#1B1F33";
    const silver = "#AEB8CA";
    const silverSoft = "#7B869E";
    if (isBack) {
      ctx.fillStyle = base;
      ctx.beginPath();
      ctx.ellipse(cx, cy - headH * 0.04, headW * 0.5, headH * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.44, cy + headH * 0.16);
      ctx.quadraticCurveTo(cx - headW * 0.24, cy + headH * 0.52, cx, cy + headH * 0.44);
      ctx.quadraticCurveTo(cx + headW * 0.26, cy + headH * 0.52, cx + headW * 0.44, cy + headH * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = silverSoft;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.36, cy - headH * 0.18);
        ctx.quadraticCurveTo(cx + s * headW * 0.28, cy + headH * 0.04, cx + s * headW * 0.34, cy + headH * 0.22);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.46, cy - headH * 0.14);
    ctx.lineTo(cx - headW * 0.52, cy - headH * 0.34);
    ctx.quadraticCurveTo(cx - headW * 0.46, cy - headH * 0.5, cx - headW * 0.3, cy - headH * 0.55);
    ctx.quadraticCurveTo(cx - headW * 0.12, cy - headH * 0.68, cx + headW * 0.06, cy - headH * 0.59);
    ctx.quadraticCurveTo(cx + headW * 0.24, cy - headH * 0.69, cx + headW * 0.42, cy - headH * 0.5);
    ctx.lineTo(cx + headW * 0.52, cy - headH * 0.33);
    ctx.lineTo(cx + headW * 0.46, cy - headH * 0.14);
    ctx.quadraticCurveTo(cx + headW * 0.34, cy - headH * 0.35, cx + headW * 0.06, cy - headH * 0.32);
    ctx.quadraticCurveTo(cx - headW * 0.16, cy - headH * 0.42, cx - headW * 0.34, cy - headH * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.22, cy - headH * 0.46);
    ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.58, cx + headW * 0.16, cy - headH * 0.45);
    ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.51, cx - headW * 0.22, cy - headH * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = silver;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.46, cy - headH * 0.16);
      ctx.quadraticCurveTo(cx + s * headW * 0.49, cy - headH * 0.28, cx + s * headW * 0.39, cy - headH * 0.39);
      ctx.quadraticCurveTo(cx + s * headW * 0.42, cy - headH * 0.25, cx + s * headW * 0.41, cy - headH * 0.18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = silverSoft;
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.24, cy - headH * 0.47);
    ctx.quadraticCurveTo(cx - headW * 0.06, cy - headH * 0.57, cx + headW * 0.08, cy - headH * 0.52);
    ctx.quadraticCurveTo(cx - headW * 0.05, cy - headH * 0.52, cx - headW * 0.24, cy - headH * 0.47);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawAdamantiumClaws(ctx, hand) {
    ctx.save();
    ctx.translate(hand.handX, hand.handY);
    ctx.rotate(hand.totalAngle);
    ctx.fillStyle = "#1E2430";
    for (const ox of [-15, 0, 15]) {
      ctx.beginPath();
      ctx.ellipse(ox, 18, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const ox of [-15, 0, 15]) {
      const len = ox === 0 ? 154 : 138;
      const sway = ox * 0.25;
      const bGrad = ctx.createLinearGradient(ox - 5, 16, ox + 5, 16 + len);
      bGrad.addColorStop(0, "#94A3B8");
      bGrad.addColorStop(0.55, "#E2E8F0");
      bGrad.addColorStop(1, "#FFFFFF");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(ox - 5, 18);
      ctx.quadraticCurveTo(ox + sway - 4.5, 18 + len * 0.55, ox + sway * 1.4, 18 + len);
      ctx.quadraticCurveTo(ox + sway + 4.5, 18 + len * 0.55, ox + 5, 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ox - 1.2, 22);
      ctx.quadraticCurveTo(ox + sway - 1, 18 + len * 0.52, ox + sway * 1.35, 18 + len - 6);
      ctx.stroke();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + 2.8, 22);
      ctx.quadraticCurveTo(ox + sway + 2.6, 18 + len * 0.52, ox + sway * 1.35, 18 + len - 8);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawBamfSmoke(ctx, cx, shoulderY, headCy, fade = false) {
    ctx.save();
    const alphaMul = fade ? 0.56 : 1;
    const halo = ctx.createRadialGradient(cx, shoulderY - 30, 16, cx, shoulderY - 30, 310);
    halo.addColorStop(0, `rgba(91, 33, 182, ${0.42 * alphaMul})`);
    halo.addColorStop(0.42, `rgba(76, 29, 149, ${0.28 * alphaMul})`);
    halo.addColorStop(0.78, `rgba(59, 7, 100, ${0.12 * alphaMul})`);
    halo.addColorStop(1, "rgba(46, 16, 101, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, shoulderY - 30, 310, 0, Math.PI * 2);
    ctx.fill();
    const puffs = [
      [-165, headCy + 45, 138, "rgba(88,28,135,0.34)"],
      [172, headCy + 28, 132, "rgba(107,33,168,0.30)"],
      [-190, shoulderY + 125, 148, "rgba(67,20,126,0.38)"],
      [188, shoulderY + 138, 142, "rgba(76,29,149,0.36)"],
      [-110, shoulderY + 235, 128, "rgba(91,33,182,0.28)"],
      [118, shoulderY + 225, 132, "rgba(109,40,217,0.28)"],
      [0, headCy - 115, 124, "rgba(124,58,237,0.22)"]
    ];
    for (const [dx, py, r, col] of puffs) {
      const pg = ctx.createRadialGradient(cx + dx, py, r * 0.08, cx + dx, py, r);
      pg.addColorStop(0, col);
      pg.addColorStop(0.55, col.replace(/[\d.]+\)$/, "0.14)"));
      pg.addColorStop(1, "rgba(76,29,149,0)");
      ctx.globalAlpha = alphaMul;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cx + dx, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!fade) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = "#C4B5FD";
      for (const [dx, dy, sr] of [[-205, -135, 4.5], [212, -108, 4], [-232, 70, 5], [228, 42, 4.5], [-118, -238, 3.8], [132, -226, 3.8]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, shoulderY + dy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawSpiderWebGrid(ctx, cx, cy, rx, ry, silver = "#CFD8E3", shadow = "rgba(90,14,18,0.52)") {
    const spokes = 14;
    ctx.save();
    ctx.lineCap = "round";
    for (const pass of [
      { offY: 2.2, color: shadow, lw: 4.4 },
      { offY: 0, color: silver, lw: 3.1 }
    ]) {
      ctx.strokeStyle = pass.color;
      ctx.lineWidth = pass.lw;
      for (let i = 0; i < spokes; i++) {
        const a = i / spokes * Math.PI * 2 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14 + pass.offY);
        ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + pass.offY);
        ctx.stroke();
      }
      for (const frac of [0.22, 0.42, 0.62, 0.82]) {
        ctx.beginPath();
        for (let i = 0; i <= spokes; i++) {
          const a0 = i / spokes * Math.PI * 2 - Math.PI * 0.5;
          const a1 = (i + 1) / spokes * Math.PI * 2 - Math.PI * 0.5;
          const am = (a0 + a1) * 0.5;
          const px = cx + Math.cos(a0) * rx * frac;
          const py = cy + Math.sin(a0) * ry * frac + pass.offY;
          const cpx = cx + Math.cos(am) * rx * (frac * 0.9);
          const cpy = cy + Math.sin(am) * ry * (frac * 0.9) + pass.offY;
          const nx = cx + Math.cos(a1) * rx * frac;
          const ny = cy + Math.sin(a1) * ry * frac + pass.offY;
          if (i === 0) ctx.moveTo(px, py);
          if (i < spokes) ctx.quadraticCurveTo(cpx, cpy, nx, ny);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawRaimiSpiderEmblem(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    for (const pass of [
      { ox: 0, oy: 2, fill: "#64748B", stroke: "#64748B", sw: 2.5 },
      { ox: 0, oy: 0, fill: "#181B22", stroke: "#181B22", sw: 1.5 }
    ]) {
      ctx.fillStyle = pass.fill;
      ctx.strokeStyle = pass.stroke;
      ctx.lineCap = "round";
      ctx.lineJoin = "miter";
      ctx.beginPath();
      ctx.moveTo(pass.ox, -28 + pass.oy);
      ctx.lineTo(pass.ox + 10, -14 + pass.oy);
      ctx.lineTo(pass.ox + 7, -2 + pass.oy);
      ctx.lineTo(pass.ox + 14, 16 + pass.oy);
      ctx.lineTo(pass.ox, 44 + pass.oy);
      ctx.lineTo(pass.ox - 14, 16 + pass.oy);
      ctx.lineTo(pass.ox - 7, -2 + pass.oy);
      ctx.lineTo(pass.ox - 10, -14 + pass.oy);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 6.4 + pass.sw;
      const upperLegs = [
        [[8, -14], [30, -34], [24, -64]],
        [[9, -8], [46, -24], [54, -56]]
      ];
      const lowerLegs = [
        [[9, -1], [48, 8], [62, 46]],
        [[10, 6], [34, 24], [34, 62]]
      ];
      for (const s of [-1, 1]) {
        for (const pts of [...upperLegs, ...lowerLegs]) {
          ctx.beginPath();
          ctx.moveTo(s * pts[0][0] + pass.ox, pts[0][1] + pass.oy);
          ctx.lineTo(s * pts[1][0] + pass.ox, pts[1][1] + pass.oy);
          ctx.lineTo(s * pts[2][0] + pass.ox, pts[2][1] + pass.oy);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(180,196,216,0.45)";
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  var CAST = {
    nightcrawler: {
      height: 1.75,
      skinColor: "#2D448E",
      eyeColor: "#F6D43D",
      browColor: "#1E2238",
      hair: { style: "swept", color: "#282E47" },
      torsoColor: "#1E212E",
      beltColor: "#8A1F28",
      buckleColor: "#C9A652",
      sleeveColor: "#1E212E",
      pantsColor: "#181B26",
      bootColor: "#11131A",
      emissiveLift: 0.03,
      drawAura(ctx, cx, headCy, state) {
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        const hipY = shoulderY + ADULT_TORSO_H - 22;
        const isLimp = state.cue === "limp_tail" || state.expression === "sleep";
        if (state.cue === "bamf" || state.cue === "bamf_smoke" || state.cue === "bamf_fade") {
          drawBamfSmoke(ctx, cx, shoulderY, headCy, state.cue === "bamf_fade");
        }
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        if (isLimp) {
          ctx.strokeStyle = "#1D2C61";
          ctx.lineWidth = 28;
          ctx.beginPath();
          ctx.moveTo(cx + 36, hipY - 12);
          ctx.bezierCurveTo(cx + 140, hipY + 18, cx + 198, hipY + 120, cx + 236, hipY + 188);
          ctx.stroke();
          ctx.strokeStyle = "#2D448E";
          ctx.lineWidth = 20;
          ctx.stroke();
          ctx.fillStyle = "#2D448E";
          ctx.beginPath();
          ctx.moveTo(cx + 228, hipY + 178);
          ctx.lineTo(cx + 278, hipY + 178);
          ctx.lineTo(cx + 272, hipY + 216);
          ctx.lineTo(cx + 234, hipY + 202);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.strokeStyle = "#1D2C61";
          ctx.lineWidth = 30;
          ctx.beginPath();
          ctx.moveTo(cx + 30, hipY - 18);
          ctx.bezierCurveTo(cx + 195, hipY + 8, cx + 268, hipY - 140, cx + 208, hipY - 295);
          ctx.bezierCurveTo(cx + 184, hipY - 350, cx + 248, hipY - 388, cx + 286, hipY - 344);
          ctx.stroke();
          ctx.strokeStyle = "#2D448E";
          ctx.lineWidth = 22;
          ctx.stroke();
          ctx.strokeStyle = "#4865BF";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(cx + 62, hipY - 18);
          ctx.bezierCurveTo(cx + 190, hipY - 20, cx + 252, hipY - 145, cx + 204, hipY - 292);
          ctx.stroke();
          ctx.save();
          ctx.translate(cx + 288, hipY - 340);
          ctx.rotate(1.18);
          ctx.fillStyle = "#2D448E";
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.quadraticCurveTo(28, -4, 18, 22);
          ctx.quadraticCurveTo(6, 12, 0, 26);
          ctx.quadraticCurveTo(-6, 12, -18, 22);
          ctx.quadraticCurveTo(-28, -4, 0, -34);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#1D2C61";
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.lineTo(10, 12);
          ctx.lineTo(0, 20);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        const topW = ADULT_TORSO_W * 0.92;
        ctx.fillStyle = "#1E212E";
        rrect(ctx, cx - 58, shoulderY - 2, 116, 210, 14);
        ctx.fill();
        ctx.fillStyle = "#E8EEF5";
        rrect(ctx, cx - 30, shoulderY - 6, 60, 24, 6);
        ctx.fill();
        ctx.fillStyle = "#1E212E";
        ctx.fillRect(cx - 26, shoulderY + 12, 52, 10);
        ctx.shadowColor = "rgba(10,12,20,0.22)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = "#A31C2A";
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.48, shoulderY + 14);
        ctx.lineTo(cx - topW * 0.16, shoulderY + 12);
        ctx.lineTo(cx, shoulderY + 150);
        ctx.lineTo(cx + topW * 0.16, shoulderY + 12);
        ctx.lineTo(cx + topW * 0.48, shoulderY + 14);
        ctx.lineTo(cx + topW * 0.48, shoulderY + 74);
        ctx.lineTo(cx, shoulderY + 266);
        ctx.lineTo(cx - topW * 0.48, shoulderY + 74);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#CF2E3E";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.42, shoulderY + 28);
        ctx.lineTo(cx, shoulderY + 236);
        ctx.lineTo(cx + topW * 0.42, shoulderY + 28);
        ctx.stroke();
        ctx.strokeStyle = "#6F111B";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 152);
        ctx.lineTo(cx, shoulderY + 264);
        ctx.stroke();
        ctx.fillStyle = "#334155";
        rrect(ctx, cx - 80, shoulderY + 106, 48, 34, 6);
        ctx.fill();
        ctx.fillStyle = "#64748B";
        ctx.fillRect(cx - 72, shoulderY + 114, 32, 6);
        ctx.fillStyle = "#94A3B8";
        ctx.fillRect(cx - 72, shoulderY + 126, 20, 4);
        ctx.fillStyle = "#A31C2A";
        rrect(ctx, cx - topW * 0.46, shoulderY + 18, 28, 12, 4);
        ctx.fill();
        rrect(ctx, cx + topW * 0.46 - 28, shoulderY + 18, 28, 12, 4);
        ctx.fill();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH, state) {
        drawElfEars(ctx, cx, cy, headW, headH, "#2D448E", false);
        ctx.save();
        ctx.fillStyle = "rgba(176,188,208,0.68)";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.42, cy - headH * 0.16);
          ctx.quadraticCurveTo(cx + s * headW * 0.48, cy - headH * 0.04, cx + s * headW * 0.43, cy + headH * 0.12);
          ctx.lineTo(cx + s * headW * 0.39, cy + headH * 0.04);
          ctx.closePath();
          ctx.fill();
        }
        if (state.cue === "tattoos_max") {
          const spots = [
            // Forehead rows
            [-0.24, -0.34, 0.85, -0.06],
            [-0.08, -0.37, 0.85, 0.04],
            [0.08, -0.37, 0.85, -0.03],
            [0.24, -0.34, 0.85, 0.07],
            [-0.31, -0.24, 0.78, -0.1],
            [-0.15, -0.27, 0.8, 0.02],
            [0.01, -0.28, 0.8, -0.04],
            [0.17, -0.27, 0.8, 0.05],
            [0.32, -0.24, 0.78, 0.1],
            // Temple flanks (clear of cream sclera)
            [-0.4, -0.1, 0.72, -0.18],
            [-0.41, 0.02, 0.72, -0.08],
            [0.4, -0.1, 0.72, 0.16],
            [0.41, 0.02, 0.72, 0.09],
            // Full cheeks
            [-0.34, 0.16, 0.84, -0.08],
            [-0.18, 0.18, 0.84, 0.05],
            [0.18, 0.18, 0.84, -0.05],
            [0.34, 0.16, 0.84, 0.09],
            [-0.29, 0.29, 0.82, -0.05],
            [-0.19, 0.34, 0.78, 0.08],
            [0.19, 0.34, 0.78, -0.07],
            [0.29, 0.29, 0.82, 0.05],
            // Chin row
            [-0.09, 0.4, 0.78, -0.03],
            [0.08, 0.4, 0.78, 0.04],
            [0, 0.46, 0.68, 0.02]
          ];
          for (const [ox, oy, sc, ang] of spots) {
            drawTallyGroup(ctx, cx + headW * ox, cy + headH * oy, sc, ang, "rgba(235,243,255,0.92)");
          }
        } else {
          ctx.strokeStyle = "rgba(218, 228, 248, 0.72)";
          ctx.lineWidth = 2.8;
          ctx.lineCap = "round";
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + s * headW * 0.28, cy + headH * 0.16);
            ctx.lineTo(cx + s * headW * 0.3, cy + headH * 0.25);
            ctx.moveTo(cx + s * headW * 0.33, cy + headH * 0.15);
            ctx.lineTo(cx + s * headW * 0.35, cy + headH * 0.23);
            ctx.moveTo(cx + s * headW * 0.25, cy + headH * 0.22);
            ctx.lineTo(cx + s * headW * 0.38, cy + headH * 0.19);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - headH * 0.33);
          ctx.lineTo(cx - 9, cy - headH * 0.27);
          ctx.moveTo(cx + 10, cy - headH * 0.33);
          ctx.lineTo(cx + 9, cy - headH * 0.27);
          ctx.stroke();
        }
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        const shoulderY = cy + headH * 0.44;
        drawNightcrawlerSweptHair(ctx, cx, cy, headW, headH, false);
        if (state.cue === "tattoos_max") {
          drawTallyGroup(ctx, cx - headW * 0.18, cy - headH * 0.32, 0.72, -0.06, "rgba(241,245,255,0.95)");
          drawTallyGroup(ctx, cx + headW * 0.18, cy - headH * 0.32, 0.72, 0.06, "rgba(241,245,255,0.95)");
          drawTallyGroup(ctx, cx, cy - headH * 0.33, 0.76, 0.01, "rgba(241,245,255,0.95)");
          drawTallyGroup(ctx, cx - headW * 0.41, cy + headH * 0.06, 0.65, -0.14, "rgba(235,243,255,0.92)");
          drawTallyGroup(ctx, cx + headW * 0.41, cy + headH * 0.06, 0.65, 0.14, "rgba(235,243,255,0.92)");
        }
        if (state.cue === "angel") {
          ctx.save();
          const hy = cy - headH * 0.68;
          const glow = ctx.createRadialGradient(cx, hy, 18, cx, hy, 200);
          glow.addColorStop(0, "rgba(245, 158, 11, 0.44)");
          glow.addColorStop(0.5, "rgba(217, 119, 6, 0.20)");
          glow.addColorStop(1, "rgba(180, 83, 9, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.ellipse(cx, hy, 200, 78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(146, 64, 14, 0.72)";
          ctx.lineWidth = 22;
          ctx.beginPath();
          ctx.ellipse(cx, hy + 1, headW * 0.37, 21, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.ellipse(cx, hy, headW * 0.37, 20, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#FBBF24";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(cx, hy - 2, headW * 0.37, 19, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (state.cue === "shrapnel" || state.cue === "sin_arm") {
          ctx.save();
          undoHeadTilt(ctx, cx, shoulderY, state.headTilt);
          if (state.cue === "shrapnel") {
            const sx = cx - 54;
            const sy = shoulderY + 124;
            ctx.fillStyle = "#5E0E14";
            ctx.beginPath();
            ctx.moveTo(sx - 24, sy - 6);
            ctx.lineTo(sx - 10, sy - 16);
            ctx.lineTo(sx + 14, sy - 12);
            ctx.lineTo(sx + 25, sy + 4);
            ctx.lineTo(sx + 12, sy + 18);
            ctx.lineTo(sx - 14, sy + 15);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#991B1B";
            ctx.beginPath();
            ctx.ellipse(sx + 1, sy + 1, 18, 9.5, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0F172A";
            ctx.beginPath();
            ctx.ellipse(sx - 1, sy, 14, 6.5, -0.32, 0, Math.PI * 2);
            ctx.fill();
            const sg = ctx.createLinearGradient(sx - 80, sy - 56, sx + 10, sy + 6);
            sg.addColorStop(0, "#FFFFFF");
            sg.addColorStop(0.45, "#CBD5E1");
            sg.addColorStop(1, "#64748B");
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(sx - 2, sy + 3);
            ctx.lineTo(sx - 82, sy - 54);
            ctx.lineTo(sx - 28, sy - 44);
            ctx.lineTo(sx + 13, sy - 5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#1E293B";
            ctx.beginPath();
            ctx.moveTo(sx - 2, sy + 3);
            ctx.lineTo(sx - 82, sy - 54);
            ctx.lineTo(sx - 34, sy + 1);
            ctx.lineTo(sx - 4, sy + 10);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#F8FAFC";
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(sx - 78, sy - 51);
            ctx.lineTo(sx + 1, sy - 1);
            ctx.stroke();
          }
          if (state.cue === "sin_arm" && !state.hideRightArm && !state.rightArm?.hidden) {
            const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
            ctx.save();
            ctx.translate(rh.elbowX, rh.elbowY);
            ctx.rotate(rh.totalAngle);
            const aGrad = ctx.createLinearGradient(-25, 0, 25, 0);
            aGrad.addColorStop(0, "#3552A8");
            aGrad.addColorStop(0.7, "#2D448E");
            aGrad.addColorStop(1, "#1E2E66");
            ctx.fillStyle = aGrad;
            rrect(ctx, -24.5, 16, 49, 98, 12);
            ctx.fill();
            ctx.fillStyle = "#131620";
            rrect(ctx, -26, 6, 52, 16, 6);
            ctx.fill();
            drawTallyGroup(ctx, 0, 42, 0.9, -0.05, "#111A3D", 7.2);
            drawTallyGroup(ctx, 0, 40, 0.9, -0.05, "#F8FAFC", 4.8);
            drawTallyGroup(ctx, 0, 74, 0.92, 0.06, "#111A3D", 7.2);
            drawTallyGroup(ctx, 0, 72, 0.92, 0.06, "#FFFFFF", 4.8);
            drawTallyGroup(ctx, 0, 102, 0.78, -0.03, "#111A3D", 6.2);
            drawTallyGroup(ctx, 0, 100, 0.78, -0.03, "#E2E8F0", 4);
            ctx.restore();
          }
          ctx.restore();
        }
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY) {
        ctx.save();
        ctx.fillStyle = "#1E212E";
        rrect(ctx, cx - 56, shoulderY - 2, 112, 210, 12);
        ctx.fill();
        ctx.restore();
        drawElfEars(ctx, cx, headCy, headW, headH, "#2D448E", true);
        drawNightcrawlerSweptHair(ctx, cx, headCy, headW, headH, true);
      }
    },
    cyclops: {
      height: 1.83,
      skinColor: "#D89570",
      eyeColor: "#D92626",
      browColor: "#4A2E1E",
      hair: { style: "short", color: "#5C3A26" },
      torsoColor: "#1E3A6D",
      beltColor: "#D9A929",
      buckleColor: "#E5B93B",
      sleeveColor: "#1E3A6D",
      pantsColor: "#192F59",
      bootColor: "#D9A929",
      gloveColor: "#D9A929",
      emissiveLift: 0.03,
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        const topW = ADULT_TORSO_W * 0.92;
        const botW = ADULT_TORSO_W * 1.06;
        ctx.fillStyle = "#1E3A6D";
        rrect(ctx, cx - 60, shoulderY - 2, 120, 220, 14);
        ctx.fill();
        ctx.fillStyle = "#172E58";
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.38, shoulderY + 110);
        ctx.quadraticCurveTo(cx, shoulderY + 128, cx + topW * 0.38, shoulderY + 110);
        ctx.lineTo(cx + topW * 0.32, shoulderY + 146);
        ctx.quadraticCurveTo(cx, shoulderY + 158, cx - topW * 0.32, shoulderY + 146);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#D9A929";
        rrect(ctx, cx - 44, shoulderY - 4, 88, 22, 10);
        ctx.fill();
        ctx.fillStyle = "#1E3A6D";
        rrect(ctx, cx - 34, shoulderY + 10, 68, 12, 5);
        ctx.fill();
        ctx.shadowColor = "rgba(10,14,28,0.22)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        const drawStrap = (x0, y0, x1, y1) => {
          ctx.strokeStyle = "#A97D16";
          ctx.lineWidth = 42;
          ctx.lineCap = "butt";
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.strokeStyle = "#E5B93B";
          ctx.lineWidth = 30;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        };
        drawStrap(cx - topW * 0.36, shoulderY + 10, cx + botW * 0.34, shoulderY + 266);
        drawStrap(cx + topW * 0.36, shoulderY + 10, cx - botW * 0.34, shoulderY + 266);
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#B91C1C";
        rrect(ctx, cx - 96, shoulderY + 190, 26, 36, 5);
        ctx.fill();
        rrect(ctx, cx + 70, shoulderY + 190, 26, 36, 5);
        ctx.fill();
        const ey = shoulderY + 124;
        ctx.shadowColor = "rgba(10,14,28,0.28)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = "#E5B93B";
        ctx.beginPath();
        ctx.arc(cx, ey, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#B91C1C";
        ctx.beginPath();
        ctx.arc(cx, ey, 35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#F5D042";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 21, ey - 21);
        ctx.lineTo(cx + 21, ey + 21);
        ctx.moveTo(cx + 21, ey - 21);
        ctx.lineTo(cx - 21, ey + 21);
        ctx.stroke();
        const by = shoulderY + 294;
        ctx.fillStyle = "#B91C1C";
        ctx.beginPath();
        ctx.arc(cx, by, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#F5D042";
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(cx - 12, by - 12);
        ctx.lineTo(cx + 12, by + 12);
        ctx.moveTo(cx + 12, by - 12);
        ctx.lineTo(cx - 12, by + 12);
        ctx.stroke();
        ctx.restore();
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        const vy = cy - headH * 0.04;
        const vw = headW * 1.03;
        const vh = 104;
        ctx.fillStyle = "#D89570";
        rrect(ctx, cx - headW * 0.39, cy + 28, headW * 0.78, 56, 20);
        ctx.fill();
        ctx.shadowColor = "rgba(18, 12, 22, 0.30)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 6;
        const hGrad = ctx.createLinearGradient(cx, vy - vh * 0.5, cx, vy + vh * 0.5);
        hGrad.addColorStop(0, "#CBD5E1");
        hGrad.addColorStop(0.28, "#8FA1B8");
        hGrad.addColorStop(0.75, "#5A6B82");
        hGrad.addColorStop(1, "#3B4759");
        ctx.fillStyle = hGrad;
        rrect(ctx, cx - vw * 0.5, vy - vh * 0.5, vw, vh, 26);
        ctx.fill();
        ctx.shadowColor = "transparent";
        for (const s of [-1, 1]) {
          ctx.fillStyle = "#475569";
          rrect(ctx, cx + s * vw * 0.45 - 16, vy - vh * 0.4, 32, vh * 0.8, 10);
          ctx.fill();
          ctx.fillStyle = "#D9A929";
          ctx.beginPath();
          ctx.arc(cx + s * vw * 0.46, vy, 11, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
        rrect(ctx, cx - vw * 0.4, vy - vh * 0.43, vw * 0.8, 10, 5);
        ctx.fill();
        const sw = vw * 0.82;
        const sh = 46;
        ctx.fillStyle = "#3D0812";
        rrect(ctx, cx - sw * 0.5, vy - sh * 0.5, sw, sh, 12);
        ctx.fill();
        const lGrad = ctx.createLinearGradient(cx, vy - sh * 0.36, cx, vy + sh * 0.36);
        lGrad.addColorStop(0, "#FF6B7B");
        lGrad.addColorStop(0.42, "#FF2E43");
        lGrad.addColorStop(0.75, "#D11127");
        lGrad.addColorStop(1, "#FF4A5C");
        ctx.fillStyle = lGrad;
        rrect(ctx, cx - sw * 0.46, vy - sh * 0.34, sw * 0.92, sh * 0.68, 8);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 214, 220, 0.78)";
        rrect(ctx, cx - sw * 0.42, vy - 5, sw * 0.84, 8, 4);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(cx - sw * 0.28, vy - 6, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "#64748B";
        rrect(ctx, cx - headW * 0.51, headCy - headH * 0.14, headW * 1.02, 46, 12);
        ctx.fill();
        ctx.fillStyle = "#3B4759";
        ctx.fillRect(cx - headW * 0.49, headCy - headH * 0.14 + 32, headW * 0.98, 10);
        ctx.restore();
      }
    },
    wolverine: {
      height: 1.68,
      skinColor: "#D99C79",
      eyeColor: "#2C1F1A",
      browColor: "#1A1B20",
      hair: { style: "spiky", color: "#1A1B20" },
      torsoColor: "#EAB308",
      beltColor: "#B91C1C",
      buckleColor: "#EAB308",
      sleeveColor: "#1D4ED8",
      pantsColor: "#EAB308",
      bootColor: "#1D4ED8",
      gloveColor: "#1D4ED8",
      emissiveLift: 0.03,
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        const topW = ADULT_TORSO_W * 0.92;
        const botW = ADULT_TORSO_W * 1.06;
        ctx.fillStyle = "#EAB308";
        rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
        ctx.fill();
        ctx.fillStyle = "#1D4ED8";
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.4, shoulderY + 4);
        ctx.lineTo(cx + topW * 0.4, shoulderY + 4);
        ctx.lineTo(cx + 42, shoulderY + 34);
        ctx.lineTo(cx - 42, shoulderY + 34);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#CA8A04";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 34);
        ctx.lineTo(cx, shoulderY + 266);
        ctx.stroke();
        ctx.fillStyle = "#171920";
        for (const s of [-1, 1]) {
          const stripes = [
            [74, 102, 118, 92],
            [130, 158, 174, 146],
            [186, 214, 226, 200]
          ];
          for (const [oyOuter, oyInner, oyBot, reachX] of stripes) {
            ctx.beginPath();
            ctx.moveTo(cx + s * (topW * 0.48), shoulderY + oyOuter);
            ctx.lineTo(cx + s * (botW * 0.48 - reachX * 0.85), shoulderY + oyInner);
            ctx.lineTo(cx + s * (botW * 0.48 - reachX * 0.55), shoulderY + oyBot);
            ctx.lineTo(cx + s * (botW * 0.49), shoulderY + oyOuter + 30);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.shadowColor = "rgba(15,18,32,0.28)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
        for (const s of [-1, 1]) {
          ctx.fillStyle = "#1D4ED8";
          ctx.beginPath();
          ctx.ellipse(cx + s * 150, shoulderY + 22, 62, 42, s * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.fillStyle = "#1E3A8A";
          ctx.beginPath();
          ctx.ellipse(cx + s * 154, shoulderY + 42, 54, 18, s * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#60A5FA";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(cx + s * 144, shoulderY + 18, 36, s < 0 ? Math.PI * 0.95 : -0.35, s < 0 ? Math.PI * 1.5 : 0.35);
          ctx.stroke();
          ctx.shadowColor = "rgba(15,18,32,0.28)";
        }
        ctx.shadowColor = "transparent";
        const by = shoulderY + 294;
        ctx.fillStyle = "#171920";
        ctx.beginPath();
        ctx.arc(cx, by, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#B91C1C";
        ctx.beginPath();
        ctx.arc(cx, by, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#EAB308";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 10, by - 10);
        ctx.lineTo(cx + 10, by + 10);
        ctx.moveTo(cx + 10, by - 10);
        ctx.lineTo(cx - 10, by + 10);
        ctx.stroke();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "rgba(42, 32, 28, 0.16)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + headH * 0.3, headW * 0.38, headH * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1A1B20";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.45, cy - headH * 0.18);
          ctx.quadraticCurveTo(cx + s * headW * 0.56, cy + headH * 0.1, cx + s * headW * 0.48, cy + headH * 0.34);
          ctx.lineTo(cx + s * headW * 0.25, cy + headH * 0.44);
          ctx.lineTo(cx + s * headW * 0.31, cy + headH * 0.24);
          ctx.quadraticCurveTo(cx + s * headW * 0.34, cy + headH * 0.04, cx + s * headW * 0.36, cy - headH * 0.16);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx + s * headW * 0.46, cy + headH * 0.1);
          ctx.lineTo(cx + s * headW * 0.58, cy + headH * 0.04);
          ctx.lineTo(cx + s * headW * 0.52, cy + headH * 0.22);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        const shoulderY = cy + headH * 0.44;
        const expr = state.expression || "neutral";
        if (state.cue === "unmasked") {
          ctx.save();
          ctx.fillStyle = "#1A1B20";
          ctx.beginPath();
          ctx.moveTo(cx - headW * 0.46, cy - headH * 0.14);
          ctx.lineTo(cx - headW * 0.65, cy - headH * 0.38);
          ctx.lineTo(cx - headW * 0.48, cy - headH * 0.44);
          ctx.lineTo(cx - headW * 0.54, cy - headH * 0.66);
          ctx.lineTo(cx - headW * 0.26, cy - headH * 0.52);
          ctx.lineTo(cx - headW * 0.1, cy - headH * 0.62);
          ctx.lineTo(cx, cy - headH * 0.46);
          ctx.lineTo(cx + headW * 0.12, cy - headH * 0.62);
          ctx.lineTo(cx + headW * 0.28, cy - headH * 0.52);
          ctx.lineTo(cx + headW * 0.54, cy - headH * 0.66);
          ctx.lineTo(cx + headW * 0.48, cy - headH * 0.44);
          ctx.lineTo(cx + headW * 0.65, cy - headH * 0.38);
          ctx.lineTo(cx + headW * 0.46, cy - headH * 0.14);
          ctx.quadraticCurveTo(cx, cy - headH * 0.42, cx - headW * 0.46, cy - headH * 0.14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = "#D99C79";
          rrect(ctx, cx - headW * 0.34, cy + 20, headW * 0.68, 66, 20);
          ctx.fill();
          ctx.shadowColor = "rgba(18, 14, 24, 0.26)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          const cGrad = ctx.createLinearGradient(cx - headW * 0.4, cy - headH * 0.5, cx + headW * 0.4, cy + headH * 0.12);
          cGrad.addColorStop(0, "#FACC15");
          cGrad.addColorStop(0.65, "#EAB308");
          cGrad.addColorStop(1, "#CA8A04");
          ctx.fillStyle = cGrad;
          ctx.beginPath();
          ctx.moveTo(cx - headW * 0.52, cy + headH * 0.08);
          ctx.quadraticCurveTo(cx - headW * 0.54, cy - headH * 0.54, cx, cy - headH * 0.56);
          ctx.quadraticCurveTo(cx + headW * 0.54, cy - headH * 0.54, cx + headW * 0.52, cy + headH * 0.08);
          ctx.lineTo(cx + headW * 0.34, cy + headH * 0.06);
          ctx.quadraticCurveTo(cx + headW * 0.22, cy + headH * 0.02, cx, cy + headH * 0.14);
          ctx.quadraticCurveTo(cx - headW * 0.22, cy + headH * 0.02, cx - headW * 0.34, cy + headH * 0.06);
          ctx.closePath();
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.fillStyle = "#15171E";
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + s * headW * 0.11, cy - headH * 0.01);
            ctx.lineTo(cx + s * headW * 0.34, cy + headH * 0.08);
            ctx.quadraticCurveTo(cx + s * headW * 0.56, cy - headH * 0.06, cx + s * headW * 0.69, cy - headH * 0.72);
            ctx.quadraticCurveTo(cx + s * headW * 0.44, cy - headH * 0.44, cx + s * headW * 0.26, cy - headH * 0.22);
            ctx.quadraticCurveTo(cx + s * headW * 0.14, cy - headH * 0.14, cx + s * headW * 0.11, cy - headH * 0.01);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#33394A";
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(cx + s * headW * 0.43, cy - headH * 0.1);
            ctx.quadraticCurveTo(cx + s * headW * 0.54, cy - headH * 0.38, cx + s * headW * 0.62, cy - headH * 0.58);
            ctx.stroke();
          }
          const eyeY = cy - headH * 0.06;
          const eyeClosed = state.blinkState === 1 || expr === "sleep";
          const isShock = expr === "shock" || expr === "shocked" || expr === "scared";
          const isBored = expr === "bored" || expr === "cold";
          const isSad = expr === "sad" || expr === "worried";
          const isHappy = expr === "happy" || expr === "happy_closed";
          for (const s of [-1, 1]) {
            const ex = cx + s * headW * 0.24 + (state.gazeX || 0) * 6;
            const ey = eyeY + (state.gazeY || 0) * 4;
            ctx.save();
            ctx.translate(ex, ey);
            ctx.fillStyle = "#F8FAFC";
            if (eyeClosed) {
              ctx.fillRect(-30, -3, 60, 7);
            } else if (isHappy) {
              ctx.beginPath();
              ctx.moveTo(-s * 24, 10);
              ctx.quadraticCurveTo(0, -24, s * 30, 6);
              ctx.quadraticCurveTo(0, -6, -s * 24, 10);
              ctx.closePath();
              ctx.fill();
            } else {
              const topOut = isShock ? -38 : isBored ? -8 : isSad ? -10 : -26;
              const topIn = isShock ? -26 : isBored ? -6 : isSad ? -26 : -10;
              const botY = isShock ? 20 : isBored ? 12 : 14;
              ctx.beginPath();
              ctx.moveTo(-s * 30, topIn);
              ctx.lineTo(s * 36, topOut);
              ctx.quadraticCurveTo(s * 26, botY, -s * 28, botY);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
          ctx.restore();
        }
        if (state.cue === "claws") {
          ctx.save();
          undoHeadTilt(ctx, cx, shoulderY, state.headTilt);
          if (!state.hideLeftArm && !state.leftArm?.hidden) {
            drawAdamantiumClaws(ctx, computeHandFK(cx, shoulderY, -1, state.leftArm));
          }
          if (!state.hideRightArm && !state.rightArm?.hidden) {
            drawAdamantiumClaws(ctx, computeHandFK(cx, shoulderY, 1, state.rightArm));
          }
          ctx.restore();
        }
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH, shoulderY, _torsoW, state) {
        ctx.save();
        ctx.fillStyle = "#EAB308";
        rrect(ctx, cx - 58, shoulderY - 2, 116, 210, 12);
        ctx.fill();
        if (state.cue === "unmasked") {
          ctx.fillStyle = "#1A1B20";
          ctx.beginPath();
          ctx.ellipse(cx, headCy, headW * 0.5, headH * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#EAB308";
          ctx.beginPath();
          ctx.ellipse(cx, headCy - headH * 0.02, headW * 0.57, headH * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#15171E";
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + s * headW * 0.36, headCy + headH * 0.08);
            ctx.quadraticCurveTo(cx + s * headW * 0.58, headCy - headH * 0.08, cx + s * headW * 0.69, headCy - headH * 0.72);
            ctx.quadraticCurveTo(cx + s * headW * 0.44, headCy - headH * 0.44, cx + s * headW * 0.28, headCy - headH * 0.14);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }
    },
    deadpool: {
      height: 1.82,
      skinColor: "#C11F2A",
      eyeColor: "#FFFFFF",
      browColor: "#16181F",
      hair: { style: "bald", color: "#C11F2A" },
      torsoColor: "#B91C1C",
      beltColor: "#24262E",
      buckleColor: "#DC2626",
      sleeveColor: "#B91C1C",
      pantsColor: "#1E2028",
      bootColor: "#1A1C22",
      gloveColor: "#1E2028",
      emissiveLift: 0.03,
      drawAura(ctx, cx, headCy) {
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        ctx.save();
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(cx, shoulderY + 12);
          ctx.rotate(s * 0.68);
          ctx.fillStyle = "#1E222B";
          rrect(ctx, -13, -245, 26, 460, 7);
          ctx.fill();
          ctx.fillStyle = "#CBD5E1";
          ctx.fillRect(-10, -270, 20, 25);
          ctx.fillStyle = "#F8FAFC";
          ctx.fillRect(-8, -270, 7, 25);
          ctx.fillStyle = "#94A3B8";
          rrect(ctx, -36, -284, 72, 16, 7);
          ctx.fill();
          ctx.fillStyle = "#262933";
          rrect(ctx, -12, -438, 24, 154, 6);
          ctx.fill();
          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 4.5;
          for (let wy = -426; wy <= -298; wy += 24) {
            ctx.beginPath();
            ctx.moveTo(-11, wy);
            ctx.lineTo(11, wy + 12);
            ctx.moveTo(11, wy);
            ctx.lineTo(-11, wy + 12);
            ctx.stroke();
          }
          ctx.fillStyle = "#F1F5F9";
          rrect(ctx, -15, -450, 30, 15, 5);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        const topW = ADULT_TORSO_W * 0.92;
        const botW = ADULT_TORSO_W * 1.06;
        ctx.fillStyle = "#B91C1C";
        rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
        ctx.fill();
        ctx.fillStyle = "#1E2028";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * (topW * 0.28), shoulderY + 12);
          ctx.lineTo(cx + s * (topW * 0.5), shoulderY + 14);
          ctx.lineTo(cx + s * (botW * 0.5), shoulderY + 270);
          ctx.lineTo(cx + s * (botW * 0.28), shoulderY + 270);
          ctx.quadraticCurveTo(cx + s * (topW * 0.22), shoulderY + 145, cx + s * (topW * 0.28), shoulderY + 12);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#333846";
          ctx.lineWidth = 3.5;
          for (const ry of [88, 138, 188]) {
            ctx.beginPath();
            ctx.moveTo(cx + s * 100, shoulderY + ry);
            ctx.lineTo(cx + s * 150, shoulderY + ry - 8);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "#1C1F26";
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(cx + s * 58, shoulderY + 142);
          ctx.rotate(s * -0.1);
          rrect(ctx, -18, -142, 36, 286, 6);
          ctx.fill();
          ctx.restore();
        }
        rrect(ctx, cx - 72, shoulderY + 96, 144, 24, 6);
        ctx.fill();
        ctx.fillStyle = "#64748B";
        rrect(ctx, cx - 18, shoulderY + 92, 36, 32, 6);
        ctx.fill();
        ctx.fillStyle = "#1E2028";
        rrect(ctx, cx - 10, shoulderY + 100, 20, 16, 3);
        ctx.fill();
        const by = shoulderY + 294;
        for (const px of [-130, -78, 50, 102]) {
          ctx.fillStyle = "#2F3440";
          rrect(ctx, cx + px, by - 22, 34, 42, 6);
          ctx.fill();
          ctx.strokeStyle = "#16181F";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx + px + 3, by - 6);
          ctx.lineTo(cx + px + 31, by - 6);
          ctx.stroke();
        }
        ctx.fillStyle = "#14161C";
        ctx.beginPath();
        ctx.arc(cx, by, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.arc(cx, by, 23, Math.PI * 0.56, Math.PI * 1.44);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, by, 23, -Math.PI * 0.44, Math.PI * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath();
        ctx.ellipse(cx - 11, by - 2, 6, 3.5, 0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + 11, by - 2, 6, 3.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        const grad = ctx.createRadialGradient(cx - headW * 0.1, cy - headH * 0.15, 24, cx, cy, headW * 0.54);
        grad.addColorStop(0, "#D42A36");
        grad.addColorStop(1, "#9B151F");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        const expr = state.expression || "neutral";
        const closed = state.blinkState === 1 || expr === "sleep";
        ctx.save();
        const fGrad = ctx.createRadialGradient(
          cx - headW * 0.14,
          cy - headH * 0.18,
          headW * 0.08,
          cx + headW * 0.04,
          cy + headH * 0.06,
          headW * 0.62
        );
        fGrad.addColorStop(0, "#D12632");
        fGrad.addColorStop(0.68, "#C11F2A");
        fGrad.addColorStop(1, "#8D121B");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#9D1620";
        ctx.beginPath();
        ctx.moveTo(cx - 26, cy - headH * 0.48);
        ctx.quadraticCurveTo(cx, cy - headH * 0.56, cx + 26, cy - headH * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(100,12,18,0.28)";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy - headH * 0.46);
        ctx.lineTo(cx, cy - headH * 0.24);
        ctx.stroke();
        if (state.mouth === "shout" || state.mouth === "shock_o" || state.mouth === "open_happy") {
          ctx.fillStyle = "rgba(110, 14, 22, 0.34)";
          ctx.beginPath();
          ctx.ellipse(cx, cy + headH * 0.26, 38, state.mouth === "shout" ? 26 : 18, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (state.mouth === "smile" || state.mouth === "smug") {
          ctx.strokeStyle = "rgba(110, 14, 22, 0.30)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(cx, cy + headH * 0.22, 42, 0.2 * Math.PI, 0.8 * Math.PI);
          ctx.stroke();
        }
        const gx = (state.gazeX || 0) * 10;
        const gy = (state.gazeY || 0) * 7;
        const patchTilts = {
          neutral: [0, 0],
          angry: [0.22, -0.22],
          stern: [0.18, -0.18],
          annoyed: [0.18, -0.04],
          sad: [-0.22, 0.22],
          worried: [-0.18, 0.18],
          smug: [-0.08, 0.16],
          curious: [-0.14, 0.08],
          happy: [0, 0],
          happy_closed: [0, 0],
          shock: [0, 0],
          shocked: [0, 0],
          scared: [0, 0],
          bored: [0, 0],
          cold: [0, 0],
          sleep: [0, 0]
        };
        const [tL, tR] = patchTilts[expr] || [0, 0];
        for (const s of [-1, 1]) {
          const px = cx + s * headW * 0.21;
          const py = cy - headH * 0.03;
          const tilt = s < 0 ? tL : tR;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(tilt);
          ctx.fillStyle = "#16181F";
          ctx.beginPath();
          ctx.moveTo(0, -headH * 0.22);
          ctx.bezierCurveTo(s * headW * 0.18, -headH * 0.22, s * headW * 0.22, headH * 0.04, s * headW * 0.12, headH * 0.2);
          ctx.quadraticCurveTo(0, headH * 0.26, -s * headW * 0.1, headH * 0.15);
          ctx.bezierCurveTo(-s * headW * 0.16, 0, -s * headW * 0.14, -headH * 0.2, 0, -headH * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.translate(gx * 0.65, gy * 0.65);
          ctx.fillStyle = "#FFFFFF";
          if (closed) {
            rrect(ctx, -38, -5, 76, 10, 5);
            ctx.fill();
          } else if (expr === "happy" || expr === "happy_closed") {
            ctx.beginPath();
            ctx.moveTo(-40, 12);
            ctx.quadraticCurveTo(0, -40, 40, 12);
            ctx.quadraticCurveTo(0, -10, -40, 12);
            ctx.closePath();
            ctx.fill();
          } else if (expr === "shock" || expr === "shocked" || expr === "scared") {
            ctx.beginPath();
            ctx.ellipse(0, -2, 36, 48, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (expr === "smug" && s > 0) {
            ctx.beginPath();
            ctx.moveTo(-38, -6);
            ctx.quadraticCurveTo(0, -22, 42, -16);
            ctx.quadraticCurveTo(22, 18, -32, 14);
            ctx.closePath();
            ctx.fill();
          } else if (expr === "smug" && s < 0) {
            ctx.beginPath();
            ctx.ellipse(0, -8, 36, 36, -0.08, 0, Math.PI * 2);
            ctx.fill();
          } else if (expr === "bored" || expr === "cold") {
            ctx.beginPath();
            ctx.moveTo(-38, -6);
            ctx.lineTo(38, -6);
            ctx.quadraticCurveTo(28, 22, 0, 22);
            ctx.quadraticCurveTo(-28, 22, -38, -6);
            ctx.closePath();
            ctx.fill();
          } else if (expr === "annoyed" && s < 0) {
            ctx.beginPath();
            ctx.moveTo(-36, -10);
            ctx.lineTo(40, 2);
            ctx.quadraticCurveTo(20, 22, -28, 18);
            ctx.closePath();
            ctx.fill();
          } else if (expr === "curious" && s < 0) {
            ctx.beginPath();
            ctx.ellipse(0, -6, 35, 42, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (expr === "angry" || expr === "stern") {
            ctx.beginPath();
            ctx.moveTo(-s * 34, 4);
            ctx.lineTo(s * 42, -26);
            ctx.quadraticCurveTo(s * 24, 22, -s * 28, 18);
            ctx.closePath();
            ctx.fill();
          } else if (expr === "sad" || expr === "worried") {
            ctx.beginPath();
            ctx.moveTo(-s * 32, -22);
            ctx.lineTo(s * 38, 6);
            ctx.quadraticCurveTo(s * 14, 24, -s * 28, 16);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(-s * 34, -8);
            ctx.quadraticCurveTo(0, -32, s * 42, -18);
            ctx.quadraticCurveTo(s * 26, 24, -s * 24, 20);
            ctx.quadraticCurveTo(-s * 42, 6, -s * 34, -8);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "#B91C1C";
        ctx.beginPath();
        ctx.ellipse(cx, headCy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8D121B";
        ctx.beginPath();
        ctx.moveTo(cx - 26, headCy + headH * 0.34);
        ctx.lineTo(cx, headCy + headH * 0.58);
        ctx.lineTo(cx + 26, headCy + headH * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },
    spiderman_tobey: {
      height: 1.76,
      skinColor: "#C22929",
      eyeColor: "#F8FAFC",
      browColor: "#64748B",
      hair: { style: "bald", color: "#C22929" },
      torsoColor: "#C22929",
      beltColor: "#C22929",
      sleeveColor: "#C22929",
      pantsColor: "#1E3A8A",
      bootColor: "#C22929",
      gloveColor: "#C22929",
      emissiveLift: 0.03,
      drawAura(ctx, cx, headCy, state) {
        if (state.cue !== "web_shot") return;
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
        const lh = computeHandFK(cx, shoulderY, -1, state.leftArm);
        ctx.save();
        ctx.lineCap = "round";
        const streams = [
          [rh.handX, rh.handY, Math.min(972, rh.handX + 205), Math.max(90, rh.handY - 190)],
          [lh.handX, lh.handY, Math.max(52, lh.handX - 205), Math.max(90, lh.handY - 165)]
        ];
        for (const [x0, y0, x1, y1] of streams) {
          const cpx = (x0 + x1) * 0.5;
          const cpy = (y0 + y1) * 0.5 - 32;
          ctx.strokeStyle = "rgba(148,163,184,0.60)";
          ctx.lineWidth = 17;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(cpx, cpy, x1, y1);
          ctx.stroke();
          ctx.strokeStyle = "#F8FAFC";
          ctx.lineWidth = 8.5;
          ctx.stroke();
          ctx.strokeStyle = "#CBD5E1";
          ctx.lineWidth = 3;
          for (let i = 1; i <= 6; i++) {
            const t = i / 7;
            const inv = 1 - t;
            const px = inv * inv * x0 + 2 * inv * t * cpx + t * t * x1;
            const py = inv * inv * y0 + 2 * inv * t * cpy + t * t * y1;
            ctx.beginPath();
            ctx.moveTo(px - 10, py - 11);
            ctx.lineTo(px + 10, py + 11);
            ctx.stroke();
          }
          ctx.strokeStyle = "#F8FAFC";
          ctx.lineWidth = 4.5;
          for (const [dx, dy] of [[-24, -18], [22, -20], [28, 12], [-20, 22], [0, -30]]) {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x1 + dx, y1 + dy);
            ctx.stroke();
          }
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        const topW = ADULT_TORSO_W * 0.92;
        const botW = ADULT_TORSO_W * 1.06;
        ctx.fillStyle = "#C22929";
        rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
        ctx.fill();
        ctx.fillStyle = "#1E3A8A";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * (topW * 0.34), shoulderY + 14);
          ctx.lineTo(cx + s * (topW * 0.51), shoulderY + 16);
          ctx.lineTo(cx + s * (botW * 0.51), shoulderY + 286);
          ctx.lineTo(cx + s * (botW * 0.2), shoulderY + 286);
          ctx.quadraticCurveTo(cx + s * (topW * 0.28), shoulderY + 145, cx + s * (topW * 0.34), shoulderY + 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.34, shoulderY + 6);
        ctx.lineTo(cx + topW * 0.34, shoulderY + 6);
        ctx.quadraticCurveTo(cx + topW * 0.28, shoulderY + 145, cx + botW * 0.2, shoulderY + 292);
        ctx.lineTo(cx, shoulderY + 320);
        ctx.lineTo(cx - botW * 0.2, shoulderY + 292);
        ctx.quadraticCurveTo(cx - topW * 0.28, shoulderY + 145, cx - topW * 0.34, shoulderY + 6);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = "rgba(92,16,20,0.45)";
        ctx.lineWidth = 4.2;
        for (const ry of [38, 86, 134, 182, 230, 278]) {
          ctx.beginPath();
          ctx.moveTo(cx - 170, shoulderY + ry + 10);
          ctx.quadraticCurveTo(cx, shoulderY + ry - 12, cx + 170, shoulderY + ry + 10);
          ctx.stroke();
        }
        for (const rx of [-90, -54, -22, 0, 22, 54, 90]) {
          ctx.beginPath();
          ctx.moveTo(cx + rx, shoulderY);
          ctx.quadraticCurveTo(cx + rx * 0.55, shoulderY + 170, cx + rx * 0.42, shoulderY + 325);
          ctx.stroke();
        }
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 2.8;
        for (const ry of [36, 84, 132, 180, 228, 276]) {
          ctx.beginPath();
          ctx.moveTo(cx - 170, shoulderY + ry + 10);
          ctx.quadraticCurveTo(cx, shoulderY + ry - 12, cx + 170, shoulderY + ry + 10);
          ctx.stroke();
        }
        for (const rx of [-90, -54, -22, 0, 22, 54, 90]) {
          ctx.beginPath();
          ctx.moveTo(cx + rx, shoulderY);
          ctx.quadraticCurveTo(cx + rx * 0.55, shoulderY + 170, cx + rx * 0.42, shoulderY + 325);
          ctx.stroke();
        }
        ctx.restore();
        drawRaimiSpiderEmblem(ctx, cx, shoulderY + 116);
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        const grad = ctx.createRadialGradient(cx - headW * 0.1, cy - headH * 0.14, 24, cx, cy, headW * 0.54);
        grad.addColorStop(0, "#D43333");
        grad.addColorStop(1, "#9E1B1B");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      drawPostMask(ctx, cx, cy, headW, headH, state) {
        const expr = state.expression || "neutral";
        const closed = state.blinkState === 1 || expr === "sleep";
        ctx.save();
        const fGrad = ctx.createRadialGradient(
          cx - headW * 0.14,
          cy - headH * 0.18,
          headW * 0.08,
          cx + headW * 0.04,
          cy + headH * 0.06,
          headW * 0.62
        );
        fGrad.addColorStop(0, "#D63636");
        fGrad.addColorStop(0.68, "#C22929");
        fGrad.addColorStop(1, "#921919");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.clip();
        drawSpiderWebGrid(ctx, cx, cy - headH * 0.02, headW * 0.56, headH * 0.56);
        ctx.restore();
        const isAngry = expr === "angry" || expr === "stern" || expr === "annoyed";
        const isShock = expr === "shock" || expr === "shocked" || expr === "scared";
        const isSmug = expr === "smug" || expr === "bored" || expr === "cold";
        const isSad = expr === "sad" || expr === "worried";
        const squintY = closed ? 0.18 : isSmug ? 0.78 : isShock ? 1.12 : expr === "happy" || expr === "happy_closed" ? 0.72 : 1;
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(cx + s * headW * 0.21, cy - headH * 0.02);
          const tilt = isAngry ? s * -0.14 : isSad ? s * 0.12 : 0;
          ctx.rotate(tilt);
          ctx.scale(1, squintY);
          const rGrad = ctx.createLinearGradient(0, -68, 0, 44);
          rGrad.addColorStop(0, "#E2E8F0");
          rGrad.addColorStop(0.5, "#94A3B8");
          rGrad.addColorStop(1, "#64748B");
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.moveTo(-s * 68, -2);
          ctx.quadraticCurveTo(s * 6, -42, s * 86, -80);
          ctx.quadraticCurveTo(s * 90, -10, s * 56, 40);
          ctx.quadraticCurveTo(-s * 8, 52, -s * 68, -2);
          ctx.closePath();
          ctx.fill();
          const wGrad = ctx.createLinearGradient(0, -56, 0, 34);
          wGrad.addColorStop(0, "#FFFFFF");
          wGrad.addColorStop(0.75, "#F8FAFC");
          wGrad.addColorStop(1, "#CBD5E1");
          ctx.fillStyle = wGrad;
          ctx.beginPath();
          ctx.moveTo(-s * 48, 0);
          ctx.quadraticCurveTo(s * 12, -32, s * 68, -58);
          ctx.quadraticCurveTo(s * 70, -6, s * 44, 28);
          ctx.quadraticCurveTo(-s * 4, 36, -s * 48, 0);
          ctx.closePath();
          ctx.fill();
          if (!closed) {
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.beginPath();
            ctx.ellipse(s * 16, -18, 12, 5, s * -0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "#C22929";
        ctx.beginPath();
        ctx.ellipse(cx, headCy, headW * 0.51, headH * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.clip();
        drawSpiderWebGrid(ctx, cx, headCy, headW * 0.56, headH * 0.56);
        ctx.restore();
        ctx.restore();
      }
    },
    magneto: {
      height: 1.85,
      skinColor: "#D2A17E",
      eyeColor: "#4B5563",
      browColor: "#E2E8F0",
      hair: { style: "short", color: "#E5E7EB" },
      cape: { color: "#6B1A4A", backColor: "#3D0E2B", frontDrapes: true, clasps: true, claspColor: "#9B6BB8" },
      torsoColor: "#8C1D35",
      beltColor: "#4E2A6E",
      buckleColor: "#A879CC",
      sleeveColor: "#7E1B30",
      pantsColor: "#5C1426",
      bootColor: "#3D2258",
      gloveColor: "#4E2A6E",
      emissiveLift: 0.03,
      drawAura(ctx, cx, headCy, state) {
        if (state.cue !== "mag_power") return;
        const shoulderY = headCy + ADULT_HEAD_H * 0.44;
        const cy = shoulderY + 18;
        ctx.save();
        const glow = ctx.createRadialGradient(cx, cy, 32, cx, cy, 330);
        glow.addColorStop(0, "rgba(217, 70, 239, 0.44)");
        glow.addColorStop(0.5, "rgba(168, 85, 247, 0.28)");
        glow.addColorStop(0.85, "rgba(107, 33, 168, 0.10)");
        glow.addColorStop(1, "rgba(88, 28, 135, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 330, 0, Math.PI * 2);
        ctx.fill();
        for (const [rx, ry, rot, col, lw] of [
          [365, 132, -0.24, "rgba(240,171,252,0.90)", 9],
          [330, 118, 0.24, "rgba(192,132,252,0.82)", 7.5],
          [385, 172, 0.04, "rgba(217,70,239,0.62)", 5.5]
        ]) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = "#CBD5E1";
        for (const [dx, dy, s, rot] of [
          [-315, -90, 12, 0.4],
          [322, -72, 14, -0.5],
          [-348, 42, 10, 0.9],
          [344, 58, 11, -0.8],
          [-228, -190, 9, 0.3],
          [242, -176, 10, -0.4]
        ]) {
          ctx.save();
          ctx.translate(cx + dx, cy + dy);
          ctx.rotate(rot);
          rrect(ctx, -s, -s * 0.45, s * 2, s * 0.9, 2);
          ctx.fill();
          ctx.restore();
        }
        if (!state.hideLeftArm && !state.leftArm?.hidden) {
          const lh = computeHandFK(cx, shoulderY, -1, state.leftArm);
          const lg = ctx.createRadialGradient(lh.handX, lh.handY, 6, lh.handX, lh.handY, 76);
          lg.addColorStop(0, "rgba(255,255,255,0.92)");
          lg.addColorStop(0.45, "rgba(217,70,239,0.62)");
          lg.addColorStop(1, "rgba(168,85,247,0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lh.handX, lh.handY, 76, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!state.hideRightArm && !state.rightArm?.hidden) {
          const rh = computeHandFK(cx, shoulderY, 1, state.rightArm);
          const rg = ctx.createRadialGradient(rh.handX, rh.handY, 6, rh.handX, rh.handY, 76);
          rg.addColorStop(0, "rgba(255,255,255,0.92)");
          rg.addColorStop(0.45, "rgba(217,70,239,0.62)");
          rg.addColorStop(1, "rgba(168,85,247,0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(rh.handX, rh.handY, 76, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
      drawChest(ctx, cx, shoulderY) {
        ctx.save();
        ctx.fillStyle = "#8C1D35";
        rrect(ctx, cx - 64, shoulderY - 2, 128, 224, 14);
        ctx.fill();
        const pGrad = ctx.createLinearGradient(cx, shoulderY + 86, cx, shoulderY + 256);
        pGrad.addColorStop(0, "#A82442");
        pGrad.addColorStop(0.65, "#7E1B30");
        pGrad.addColorStop(1, "#5E1223");
        ctx.fillStyle = pGrad;
        rrect(ctx, cx - 96, shoulderY + 88, 192, 168, 20);
        ctx.fill();
        ctx.strokeStyle = "#521020";
        ctx.lineWidth = 4;
        for (const ry of [136, 182, 226]) {
          ctx.beginPath();
          ctx.moveTo(cx - 84, shoulderY + ry);
          ctx.quadraticCurveTo(cx, shoulderY + ry + 14, cx + 84, shoulderY + ry);
          ctx.stroke();
        }
        ctx.fillStyle = "#9B6BB8";
        ctx.beginPath();
        ctx.moveTo(cx, shoulderY + 82);
        ctx.lineTo(cx + 22, shoulderY + 114);
        ctx.lineTo(cx, shoulderY + 132);
        ctx.lineTo(cx - 22, shoulderY + 114);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
      drawComplexion(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.strokeStyle = "rgba(150, 110, 86, 0.34)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.22, cy - headH * 0.27);
        ctx.quadraticCurveTo(cx, cy - headH * 0.29, cx + headW * 0.22, cy - headH * 0.27);
        ctx.moveTo(cx - headW * 0.16, cy - headH * 0.22);
        ctx.quadraticCurveTo(cx, cy - headH * 0.23, cx + headW * 0.16, cy - headH * 0.22);
        ctx.stroke();
        ctx.fillStyle = "rgba(218, 222, 230, 0.85)";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.44, cy + headH * 0.08);
        ctx.quadraticCurveTo(cx - headW * 0.24, cy + headH * 0.24, cx, cy + headH * 0.24);
        ctx.quadraticCurveTo(cx + headW * 0.24, cy + headH * 0.24, cx + headW * 0.44, cy + headH * 0.08);
        ctx.quadraticCurveTo(cx + headW * 0.46, cy + headH * 0.48, cx, cy + headH * 0.51);
        ctx.quadraticCurveTo(cx - headW * 0.46, cy + headH * 0.48, cx - headW * 0.44, cy + headH * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#F1F5F9";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.18, cy + headH * 0.23);
        ctx.quadraticCurveTo(cx, cy + headH * 0.16, cx + headW * 0.18, cy + headH * 0.23);
        ctx.quadraticCurveTo(cx, cy + headH * 0.2, cx - headW * 0.18, cy + headH * 0.23);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(156,163,175,0.45)";
        for (const ox of [-0.14, -0.05, 0.05, 0.14]) {
          ctx.beginPath();
          ctx.arc(cx + headW * ox, cy + headH * 0.39, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
      drawHelmet(ctx, cx, cy, headW, headH) {
        ctx.save();
        ctx.shadowColor = "rgba(22, 10, 32, 0.30)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        const hGrad = ctx.createLinearGradient(cx - headW * 0.46, cy - headH * 0.56, cx + headW * 0.46, cy + headH * 0.3);
        hGrad.addColorStop(0, "#8E3B82");
        hGrad.addColorStop(0.5, "#6B2158");
        hGrad.addColorStop(1, "#451238");
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.arc(cx, cy - headH * 0.08, headW * 0.56, Math.PI * 1, Math.PI * 2);
        ctx.lineTo(cx + headW * 0.55, cy + headH * 0.28);
        ctx.quadraticCurveTo(cx + headW * 0.42, cy + headH * 0.36, cx + headW * 0.37, cy + headH * 0.24);
        ctx.quadraticCurveTo(cx + headW * 0.39, cy - headH * 0.18, cx + headW * 0.22, cy - headH * 0.24);
        ctx.quadraticCurveTo(cx + headW * 0.08, cy - headH * 0.24, cx, cy - headH * 0.1);
        ctx.quadraticCurveTo(cx - headW * 0.08, cy - headH * 0.24, cx - headW * 0.22, cy - headH * 0.24);
        ctx.quadraticCurveTo(cx - headW * 0.39, cy - headH * 0.18, cx - headW * 0.37, cy + headH * 0.24);
        ctx.quadraticCurveTo(cx - headW * 0.42, cy + headH * 0.36, cx - headW * 0.55, cy + headH * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#C084FC";
        ctx.lineWidth = 8.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - headW * 0.4, cy + headH * 0.24);
        ctx.quadraticCurveTo(cx - headW * 0.4, cy - headH * 0.19, cx - headW * 0.22, cy - headH * 0.25);
        ctx.quadraticCurveTo(cx - headW * 0.08, cy - headH * 0.25, cx, cy - headH * 0.11);
        ctx.quadraticCurveTo(cx + headW * 0.08, cy - headH * 0.25, cx + headW * 0.22, cy - headH * 0.25);
        ctx.quadraticCurveTo(cx + headW * 0.4, cy - headH * 0.19, cx + headW * 0.4, cy + headH * 0.24);
        ctx.stroke();
        ctx.fillStyle = "#A879CC";
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy - headH * 0.62);
        ctx.lineTo(cx + 14, cy - headH * 0.62);
        ctx.lineTo(cx + 8, cy - headH * 0.14);
        ctx.lineTo(cx, cy - headH * 0.08);
        ctx.lineTo(cx - 8, cy - headH * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(243, 232, 255, 0.45)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx - 14, cy - headH * 0.14, headW * 0.42, Math.PI * 1.16, Math.PI * 1.42);
        ctx.stroke();
        ctx.restore();
      },
      drawBackHelmet(ctx, cx, headCy, headW, headH) {
        ctx.save();
        ctx.fillStyle = "#6B2158";
        ctx.beginPath();
        ctx.ellipse(cx, headCy - headH * 0.04, headW * 0.59, headH * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#451238";
        rrect(ctx, cx - headW * 0.56, headCy + headH * 0.2, headW * 1.12, 48, 14);
        ctx.fill();
        ctx.fillStyle = "#A879CC";
        rrect(ctx, cx - 12, headCy - headH * 0.58, 24, headH * 0.82, 8);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // episodes/nightcrawler-plothole/src/silhouette_props.js
  var TEX_W2 = 512;
  var TEX_H2 = 570;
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
  function drawSeatedSilhouetteArm(ctx, side, sx, sy, torsoH, shoulderAng, elbowAng, fill, thumbsUp = false) {
    const upperLen = torsoH * 0.38;
    const foreLen = torsoH * 0.34;
    const armW = 29;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(shoulderAng);
    ctx.fillStyle = fill;
    rrect2(ctx, -armW * 0.48, -armW * 0.36, armW * 0.96, upperLen + armW * 0.36, armW * 0.46);
    ctx.fill();
    ctx.translate(0, upperLen);
    ctx.rotate(elbowAng);
    rrect2(ctx, -armW * 0.42, -armW * 0.32, armW * 0.84, foreLen + armW * 0.32, armW * 0.4);
    ctx.fill();
    ctx.translate(0, foreLen + 7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    if (thumbsUp) {
      ctx.beginPath();
      ctx.ellipse(side * 6, -15, 6.5, 13, side * -0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawPassengerSilhouette(ctx, opts = {}) {
    const {
      archetype = "generic",
      pose = "neutral",
      // "neutral" | "polite_thumbs_up" | "look_window" | "slumped" | "wave_awkward"
      tint = "#1C2232",
      rimColor = "#3B4761",
      eyeColor = "#9CA9BF",
      showEyes = true,
      flipX = false
    } = opts;
    const w = ctx.canvas?.width ?? TEX_W2;
    const h = ctx.canvas?.height ?? TEX_H2;
    const scale = w / TEX_W2;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.scale(scale, scale);
    if (flipX) {
      ctx.translate(TEX_W2, 0);
      ctx.scale(-1, 1);
    }
    const isHulk = archetype === "hulk_big";
    const cx = TEX_W2 * 0.5;
    const footY = TEX_H2 - 13;
    const headW = isHulk ? 214 : 202;
    const headH = isHulk ? 216 : 211;
    const legH = isHulk ? 98 : 93;
    const torsoH = isHulk ? 178 : 168;
    const torsoW = isHulk ? 204 : 168;
    const hipY = footY - legH;
    const shoulderY = hipY - torsoH + 11;
    const headCy = shoulderY - headH * 0.44 + (pose === "slumped" ? 12 : 0);
    const headTilt = pose === "look_window" ? -0.14 : pose === "slumped" ? 0.16 : pose === "wave_awkward" ? 0.06 : 0;
    ctx.fillStyle = tint;
    if (archetype === "thor_cape") {
      ctx.beginPath();
      ctx.moveTo(cx - torsoW * 0.62, shoulderY - 4);
      ctx.lineTo(cx + torsoW * 0.62, shoulderY - 4);
      ctx.quadraticCurveTo(cx + torsoW * 0.92, hipY, cx + torsoW * 0.88, footY - 36);
      ctx.lineTo(cx - torsoW * 0.88, footY - 36);
      ctx.quadraticCurveTo(cx - torsoW * 0.92, hipY, cx - torsoW * 0.62, shoulderY - 4);
      ctx.closePath();
      ctx.fill();
    } else if (archetype === "cap_shield") {
      ctx.beginPath();
      ctx.arc(cx - 52, shoulderY + 46, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx - 52, shoulderY + 46, 52, Math.PI * 0.72, Math.PI * 1.56);
      ctx.stroke();
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx - 52, shoulderY + 46, 36, Math.PI * 0.85, Math.PI * 1.42);
      ctx.stroke();
    } else if (archetype === "hawkeye_bow") {
      ctx.save();
      ctx.translate(cx + 52, shoulderY + 14);
      ctx.rotate(0.45);
      rrect2(ctx, -14, -72, 28, 96, 6);
      ctx.fill();
      for (const fx of [-8, 0, 8]) {
        ctx.fillStyle = rimColor;
        ctx.fillRect(fx - 2, -92, 4, 22);
      }
      ctx.restore();
    }
    const legW = torsoW * 0.33;
    for (const s of [-1, 1]) {
      const hipX = cx + s * torsoW * 0.2;
      const kneeX = cx + s * torsoW * 0.3;
      const kneeY = hipY + 27;
      const shinW = legW * 0.94;
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.moveTo(hipX - legW * 0.45, hipY - 9);
      ctx.lineTo(hipX + legW * 0.45, hipY - 9);
      ctx.lineTo(kneeX + shinW * 0.54, kneeY + 4);
      ctx.lineTo(kneeX - shinW * 0.54, kneeY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(kneeX, kneeY, shinW * 0.56, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      rrect2(ctx, kneeX - shinW * 0.48, kneeY + 3, shinW * 0.96, footY - kneeY - 11, 8);
      ctx.fill();
      const bw = shinW * 1.3;
      ctx.beginPath();
      ctx.moveTo(kneeX - bw * 0.5, footY);
      ctx.quadraticCurveTo(kneeX - bw * 0.48, footY - 26, kneeX + s * 4, footY - 25);
      ctx.quadraticCurveTo(kneeX + bw * 0.54, footY - 22, kneeX + bw * 0.52, footY);
      ctx.closePath();
      ctx.fill();
    }
    const tGrad = ctx.createLinearGradient(cx - torsoW * 0.5, shoulderY, cx + torsoW * 0.5, hipY);
    tGrad.addColorStop(0, rimColor);
    tGrad.addColorStop(0.24, tint);
    tGrad.addColorStop(1, tint);
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.moveTo(cx - torsoW * 0.46, shoulderY + 6);
    ctx.quadraticCurveTo(cx, shoulderY - 6, cx + torsoW * 0.46, shoulderY + 6);
    ctx.lineTo(cx + torsoW * 0.53, hipY + 8);
    ctx.lineTo(cx - torsoW * 0.53, hipY + 8);
    ctx.closePath();
    ctx.fill();
    let lSh = 0.22, lEl = -0.18, lThumb = false;
    let rSh = -0.22, rEl = 0.18, rThumb = false;
    if (pose === "polite_thumbs_up") {
      lSh = 0.22;
      lEl = -0.45;
      rSh = -1.22;
      rEl = -0.35;
      rThumb = true;
    } else if (pose === "wave_awkward") {
      lSh = 0.2;
      lEl = -0.15;
      rSh = -2.05;
      rEl = -0.25;
    } else if (pose === "slumped") {
      lSh = 0.12;
      lEl = -0.05;
      rSh = -0.12;
      rEl = 0.05;
    } else if (pose === "look_window") {
      lSh = 0.3;
      lEl = -0.95;
      rSh = -0.28;
      rEl = 0.85;
    }
    drawSeatedSilhouetteArm(ctx, -1, cx - torsoW * 0.46, shoulderY + 17, torsoH, lSh, lEl, tint, lThumb);
    drawSeatedSilhouetteArm(ctx, 1, cx + torsoW * 0.46, shoulderY + 17, torsoH, rSh, rEl, tint, rThumb);
    ctx.save();
    ctx.translate(cx, shoulderY - 6);
    ctx.rotate(headTilt);
    ctx.translate(-cx, -(shoulderY - 6));
    const hGrad = ctx.createRadialGradient(cx - headW * 0.26, headCy - headH * 0.24, 10, cx + headW * 0.06, headCy + headH * 0.08, headW * 0.62);
    hGrad.addColorStop(0, rimColor);
    hGrad.addColorStop(0.45, tint);
    hGrad.addColorStop(1, tint);
    ctx.fillStyle = hGrad;
    if (archetype === "iron_helm") {
      rrect2(ctx, cx - headW * 0.44, headCy - headH * 0.47, headW * 0.88, headH * 0.94, headW * 0.26);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = tint;
    if (archetype === "cap_shield") {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.45, headCy - headH * 0.16);
        ctx.lineTo(cx + s * headW * 0.58, headCy - headH * 0.28);
        ctx.lineTo(cx + s * headW * 0.49, headCy - headH * 0.04);
        ctx.closePath();
        ctx.fill();
      }
    } else if (archetype === "thor_cape") {
      rrect2(ctx, cx - headW * 0.52, headCy - headH * 0.1, headW * 1.04, headH * 0.72, 26);
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * headW * 0.44, headCy - headH * 0.12);
        ctx.lineTo(cx + s * headW * 0.64, headCy - headH * 0.36);
        ctx.lineTo(cx + s * headW * 0.49, headCy - headH * 0.02);
        ctx.closePath();
        ctx.fill();
      }
    } else if (archetype === "widow_bob") {
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.54, headCy + headH * 0.44);
      ctx.quadraticCurveTo(cx - headW * 0.58, headCy - headH * 0.44, cx, headCy - headH * 0.52);
      ctx.quadraticCurveTo(cx + headW * 0.58, headCy - headH * 0.44, cx + headW * 0.54, headCy + headH * 0.44);
      ctx.closePath();
      ctx.fill();
    } else if (archetype === "hawkeye_bow" || archetype === "hulk_big") {
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.44, headCy - headH * 0.28);
      ctx.lineTo(cx - headW * 0.26, headCy - headH * 0.56);
      ctx.lineTo(cx - headW * 0.06, headCy - headH * 0.44);
      ctx.lineTo(cx + headW * 0.12, headCy - headH * 0.58);
      ctx.lineTo(cx + headW * 0.3, headCy - headH * 0.45);
      ctx.lineTo(cx + headW * 0.44, headCy - headH * 0.26);
      ctx.closePath();
      ctx.fill();
    }
    if (showEyes) {
      const gx = pose === "look_window" ? -18 : pose === "polite_thumbs_up" ? 8 : 0;
      const gy = pose === "slumped" ? 8 : 0;
      if (archetype === "iron_helm") {
        ctx.fillStyle = "#67E8F9";
        for (const s of [-1, 1]) {
          rrect2(ctx, cx + s * 34 + gx * 0.5 - 16, headCy - 12 + gy, 32, 10, 4);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = eyeColor;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + s * 34 + gx, headCy - 10 + gy, 11, pose === "slumped" ? 6 : 13, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    ctx.restore();
  }

  // episodes/nightcrawler-plothole/src/vfx_2d.js
  function rand(i) {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function drawBamfSmoke2(c, w, h, t, { intensity = 1, color = "#5b21b6", hollowCenter = false } = {}) {
    c.clearRect(0, 0, w, h);
    if (intensity <= 0.01) return;
    const cx = w * 0.5, cy = h * 0.5;
    c.save();
    const bg = c.createRadialGradient(cx, cy, w * 0.02, cx, cy, w * 0.46);
    bg.addColorStop(0, hollowCenter ? "rgba(91, 33, 182, 0.05)" : `rgba(124, 58, 237, ${0.58 * intensity})`);
    bg.addColorStop(0.45, `rgba(76, 29, 149, ${0.52 * intensity})`);
    bg.addColorStop(0.78, `rgba(46, 16, 101, ${0.28 * intensity})`);
    bg.addColorStop(1, "rgba(24, 10, 48, 0)");
    c.fillStyle = bg;
    c.beginPath();
    c.arc(cx, cy, w * 0.46, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + t * 0.45;
      const dist = w * ((hollowCenter ? 0.19 : 0.1) + 0.14 * rand(i) + 0.04 * Math.sin(t * 3.8 + i));
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist * 0.85;
      const r = w * (0.12 + 0.075 * rand(i + 31)) * (0.75 + 0.25 * intensity);
      const g = c.createRadialGradient(px - r * 0.18, py - r * 0.18, r * 0.06, px, py, r);
      g.addColorStop(0, `rgba(167, 139, 250, ${0.42 * intensity})`);
      g.addColorStop(0.55, `rgba(91, 33, 182, ${0.38 * intensity})`);
      g.addColorStop(1, "rgba(38, 14, 72, 0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py, r, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = `rgba(216, 180, 254, ${0.72 * intensity})`;
    for (let i = 0; i < 10; i++) {
      const a = rand(i + 90) * Math.PI * 2 + t * 1.1;
      const d = w * (0.18 + (t * 0.35 + rand(i + 12)) % 0.28);
      const sx = cx + Math.cos(a) * d;
      const sy = cy + Math.sin(a) * d;
      c.beginPath();
      c.arc(sx, sy, 3 + i % 4, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  function drawPlanetaryBlast(c, w, h, t, { progress = 0.5, sparkOnly = false } = {}) {
    c.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5;
    const p = Math.max(0.05, Math.min(1, progress));
    if (!sparkOnly) {
      const coreR = w * (0.1 + 0.22 * Math.sin(p * Math.PI));
      const cg = c.createRadialGradient(cx, cy, 4, cx, cy, coreR);
      cg.addColorStop(0, "rgba(255,236,170,0.92)");
      cg.addColorStop(0.35, "rgba(255,154,50,0.78)");
      cg.addColorStop(0.75, "rgba(220,58,24,0.36)");
      cg.addColorStop(1, "rgba(180,30,12,0)");
      c.fillStyle = cg;
      c.beginPath();
      c.arc(cx, cy, coreR, 0, Math.PI * 2);
      c.fill();
    } else {
      const coreR = w * 0.32;
      const cg = c.createRadialGradient(cx, cy, 4, cx, cy, coreR);
      cg.addColorStop(0, "rgba(125,211,252,0.55)");
      cg.addColorStop(0.45, "rgba(251,146,60,0.35)");
      cg.addColorStop(1, "rgba(251,146,60,0)");
      c.fillStyle = cg;
      c.beginPath();
      c.arc(cx, cy, coreR, 0, Math.PI * 2);
      c.fill();
    }
    const rx = w * (0.18 + 0.28 * p);
    const ry = rx * 0.36;
    c.strokeStyle = sparkOnly ? `rgba(125, 211, 252, ${0.9 - p * 0.35})` : `rgba(255, 214, 128, ${0.95 - p * 0.45})`;
    c.lineWidth = Math.max(4, (sparkOnly ? 14 : 24) * (1 - p * 0.45));
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, -0.22, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = `rgba(255, 118, 42, ${0.85 - p * 0.35})`;
    c.lineWidth = Math.max(3, 12 * (1 - p * 0.4));
    c.beginPath();
    c.ellipse(cx, cy, rx * 1.14, ry * 1.14, -0.22, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2 + 0.15;
      const r0 = w * (sparkOnly ? 0.12 : 0.08 + 0.06 * rand(i));
      const r1 = r0 + w * (0.14 + 0.22 * rand(i + 44)) * p;
      c.strokeStyle = i % 3 === 0 ? "rgba(186,230,253,0.95)" : i % 2 === 0 ? "rgba(255,232,160,0.9)" : "rgba(255,130,50,0.85)";
      c.lineWidth = sparkOnly ? 5 + i % 4 : 4 + i % 5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      c.stroke();
    }
  }
  function drawShuttleSmoke(c, w, h, t) {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const phase = (t * 0.45 + i * 0.13) % 1;
      const px = w * (0.45 + 0.16 * Math.sin(i * 2.1 + t * 0.8));
      const py = h * (0.85 - phase * 0.72);
      const r = w * (0.09 + phase * 0.16);
      const a = 0.62 * (1 - phase * 0.7);
      const g = c.createRadialGradient(px, py, r * 0.1, px, py, r);
      g.addColorStop(0, `rgba(90, 92, 102, ${a})`);
      g.addColorStop(0.55, `rgba(52, 54, 62, ${a * 0.7})`);
      g.addColorStop(1, "rgba(32, 34, 42, 0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py, r, 0, Math.PI * 2);
      c.fill();
    }
  }
  function drawX2RangeMap(c, w, h, t) {
    const u = Math.min(1, Math.max(0, t / 2.2));
    c.fillStyle = "#162d4c";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(148, 200, 255, 0.18)";
    c.lineWidth = 2;
    for (let x = 0; x < w; x += 64) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 0; y < h; y += 64) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.fillStyle = "#f8fafc";
    c.font = `900 ${Math.round(h * 0.062)}px "Poppins", sans-serif`;
    c.textAlign = "center";
    c.fillText("X2 TELEPORT RULES", w * 0.5, h * 0.11);
    c.fillStyle = "#7dd3fc";
    c.font = `800 ${Math.round(h * 0.032)}px "Poppins", sans-serif`;
    c.fillText("LINE OF SIGHT \u2022 NO BLIND JUMPS", w * 0.5, h * 0.165);
    const ex = w * 0.21, ey = h * 0.54;
    c.fillStyle = "rgba(52, 211, 153, 0.24)";
    c.beginPath();
    c.arc(ex, ey, w * 0.115, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#34d399";
    c.lineWidth = 8;
    c.setLineDash([14, 10]);
    c.beginPath();
    c.arc(ex, ey, w * 0.115, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#3b82f6";
    c.beginPath();
    c.arc(ex, ey, w * 0.052, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.font = `900 ${Math.round(h * 0.036)}px "Poppins", sans-serif`;
    c.fillText("2 MILES", ex, ey - w * 0.215);
    c.fillText("MAX", ex, ey - w * 0.155);
    const tx = w * 0.77, ty = h * 0.355;
    c.fillStyle = "#dc2626";
    c.beginPath();
    c.arc(tx, ty, w * 0.088, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fde68a";
    c.font = `900 ${Math.round(h * 0.034)}px "Poppins", sans-serif`;
    c.fillText("TOBEY'S", tx, ty - w * 0.16);
    c.fillText("EARTH", tx, ty - w * 0.11);
    const prog = Math.min(1, u * 1.4);
    const ax = ex + (tx - ex) * prog;
    const ay = ey + (ty - ey) * prog;
    c.strokeStyle = "#f87171";
    c.lineWidth = 10;
    c.setLineDash([18, 14]);
    c.beginPath();
    c.moveTo(ex, ey);
    c.lineTo(ax, ay);
    c.stroke();
    c.setLineDash([]);
    if (u > 0.25) {
      const sp = Math.min(1, (u - 0.25) * 5);
      c.save();
      c.translate(w * 0.59, h * 0.53);
      c.rotate(-0.14);
      c.scale(1.4 - 0.4 * sp, 1.4 - 0.4 * sp);
      c.fillStyle = "rgba(185, 28, 28, 0.97)";
      c.fillRect(-w * 0.34, -h * 0.068, w * 0.68, h * 0.136);
      c.strokeStyle = "#fef2f2";
      c.lineWidth = 7;
      c.strokeRect(-w * 0.32, -h * 0.056, w * 0.64, h * 0.112);
      c.fillStyle = "#ffffff";
      c.font = `900 ${Math.round(h * 0.039)}px "Poppins", sans-serif`;
      c.textBaseline = "middle";
      c.fillText("WRONG UNIVERSE", 0, 2);
      c.restore();
    }
    c.fillStyle = "#0f172a";
    c.fillRect(w * 0.06, h * 0.67, w * 0.88, h * 0.095);
    c.fillStyle = "#fca5a5";
    c.font = `900 ${Math.round(h * 0.033)}px "Poppins", sans-serif`;
    c.fillText("BLIND JUMP = STUCK IN BRICK WALL", w * 0.5, h * 0.728);
  }
  function drawHrChecklist(c, w, h, t, { showStamps = false, showWinners = false } = {}) {
    c.fillStyle = "#f4ede0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(92, 74, 52, 0.14)";
    c.lineWidth = 2;
    for (let y = h * 0.18; y < h * 0.92; y += h * 0.08) {
      c.beginPath();
      c.moveTo(w * 0.05, y);
      c.lineTo(w * 0.95, y);
      c.stroke();
    }
    c.fillStyle = "#1f2937";
    c.fillRect(0, 0, w, h * 0.15);
    c.fillStyle = "#facc15";
    c.font = `900 ${Math.round(h * 0.054)}px "Poppins", sans-serif`;
    c.textAlign = "center";
    c.fillText("X-MEN HR CHECKLIST", w * 0.5, h * 0.095);
    const cols = [
      { name: "KURT", color: "#2d448e", x: w * 0.445, ok: false },
      { name: "LOGAN", color: "#ca8a04", x: w * 0.665, ok: true },
      { name: "WADE", color: "#b91c1c", x: w * 0.875, ok: true }
    ];
    cols.forEach((col, cIdx) => {
      const appear = showStamps ? 1 : Math.min(1, Math.max(0, (t - cIdx * 0.18) * 5));
      if (appear <= 0) return;
      c.save();
      c.globalAlpha = appear;
      c.translate(col.x, h * 0.262);
      const pop = showStamps ? 1 : 0.72 + 0.28 * appear;
      c.scale(pop, pop);
      c.fillStyle = col.color;
      c.beginPath();
      c.roundRect(-w * 0.092, -h * 0.077, w * 0.184, h * 0.154, 16);
      c.fill();
      c.fillStyle = "#f8fafc";
      c.font = `900 ${Math.round(h * 0.029)}px "Poppins", sans-serif`;
      c.fillText(col.name, 0, h * 0.056);
      c.fillStyle = "#f5efe4";
      c.beginPath();
      c.ellipse(-18, -h * 0.02, 15, 18, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(18, -h * 0.02, 15, 18, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = col.name === "KURT" ? "#facc15" : "#18181b";
      c.beginPath();
      c.arc(-16, -h * 0.017, 7, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(16, -h * 0.017, 7, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
    const rows = [
      { label: "SURVIVES\nBOMB?", y: h * 0.45, revealAt: showStamps ? 0 : 0.7, stampAt: 0.2 },
      { label: "OKAY W/\nGENOCIDE?", y: h * 0.62, revealAt: showStamps ? 0 : 1.45, stampAt: 1.78 }
    ];
    rows.forEach((row) => {
      const rowP = showStamps ? 1 : Math.min(1, Math.max(0, (t - row.revealAt) * 4.5));
      if (rowP <= 0) return;
      c.save();
      c.globalAlpha = rowP;
      c.translate((1 - rowP) * -45, 0);
      c.textAlign = "left";
      c.fillStyle = "#1f2937";
      const lines = row.label.split("\n");
      c.font = `900 ${Math.round(h * 0.03)}px "Poppins", sans-serif`;
      c.fillText(lines[0], w * 0.04, row.y - 14);
      c.fillText(lines[1], w * 0.04, row.y + 20);
      c.textAlign = "center";
      cols.forEach((col, cIdx) => {
        const bx = col.x, by = row.y;
        c.fillStyle = "#ffffff";
        c.strokeStyle = "#475569";
        c.lineWidth = 4;
        c.beginPath();
        c.roundRect(bx - 38, by - 38, 76, 76, 12);
        c.fill();
        c.stroke();
        const stampDelay = showStamps ? row.stampAt + cIdx * 0.14 : 99;
        if (t >= stampDelay) {
          const sp = Math.min(1, (t - stampDelay) * 6.5);
          c.save();
          c.translate(bx, by);
          c.scale(1.3 - 0.3 * sp, 1.3 - 0.3 * sp);
          c.lineCap = "round";
          c.lineJoin = "round";
          if (!col.ok) {
            c.strokeStyle = "#dc2626";
            c.lineWidth = 13;
            c.beginPath();
            c.moveTo(-24, -24);
            c.lineTo(24, 24);
            c.stroke();
            c.beginPath();
            c.moveTo(24, -24);
            c.lineTo(-24, 24);
            c.stroke();
          } else {
            c.strokeStyle = "#16a34a";
            c.lineWidth = 13;
            c.beginPath();
            c.moveTo(-24, 2);
            c.lineTo(-6, 22);
            c.lineTo(28, -22);
            c.stroke();
          }
          c.restore();
        }
      });
      c.restore();
    });
    if (showStamps && t >= 2.02) {
      const sp = Math.min(1, (t - 2.02) * 6.5);
      c.save();
      c.translate(w * 0.495, h * 0.535);
      c.rotate(-0.18);
      c.scale(1.3 - 0.3 * sp, 1.3 - 0.3 * sp);
      c.fillStyle = "rgba(185, 28, 28, 0.97)";
      c.fillRect(-124, -32, 248, 64);
      c.strokeStyle = "#fef2f2";
      c.lineWidth = 5;
      c.strokeRect(-117, -26, 234, 52);
      c.fillStyle = "#ffffff";
      c.font = `900 ${Math.round(h * 0.028)}px "Poppins", sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("TOO NICE", 0, 2);
      c.restore();
    }
  }
  function drawUberReceipt(c, w, h, t) {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#0b0f19";
    c.fillRect(0, 0, w, h * 0.16);
    c.fillStyle = "#facc15";
    c.font = `900 ${Math.round(h * 0.064)}px "Poppins", sans-serif`;
    c.textAlign = "center";
    c.fillText("X-JET UBER", w * 0.5, h * 0.105);
    c.fillStyle = "#111827";
    c.font = `900 ${Math.round(h * 0.042)}px "Poppins", sans-serif`;
    c.fillText("DRIVER: KURT W.", w * 0.5, h * 0.24);
    const drawStar = (cx, cy, outerR, innerR) => {
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const ang = -Math.PI / 2 + k * Math.PI / 5;
        const r = k % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (k === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    };
    const stars = Math.min(5, Math.floor(t * 7) + 1);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i < stars ? "#eab308" : "#cbd5e1";
      drawStar(w * (0.22 + i * 0.14), h * 0.318, h * 0.036, h * 0.0155);
    }
    c.strokeStyle = "#cbd5e1";
    c.setLineDash([12, 10]);
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w * 0.08, h * 0.39);
    c.lineTo(w * 0.92, h * 0.39);
    c.stroke();
    c.setLineDash([]);
    const lines = [
      ["PASSENGERS", "12 STRANGERS", "#1f2937"],
      ["PICKUP", "EXPLODING EARTH", "#1f2937"],
      ["TIP", "$0.00", "#dc2626"],
      ["FARE", "HIS LITERAL LIFE", "#dc2626"]
    ];
    lines.forEach(([k, v, col], idx) => {
      const yy = h * (0.46 + idx * 0.08);
      c.textAlign = "left";
      c.fillStyle = "#64748b";
      c.font = `800 ${Math.round(h * 0.03)}px "Poppins", sans-serif`;
      c.fillText(k, w * 0.07, yy);
      c.textAlign = "right";
      c.fillStyle = col;
      c.font = `900 ${Math.round(h * 0.034)}px "Poppins", sans-serif`;
      c.fillText(v, w * 0.93, yy);
    });
  }
  function drawOutOfSkinBadge(c, w, h, t) {
    c.clearRect(0, 0, w, h);
    const p = Math.min(1, Math.max(0, t / 2.2));
    const val = Math.min(8e9, Math.round(14 * Math.pow(10, p * 8.8)));
    const label = val >= 1e9 ? `${(val / 1e9).toFixed(1)}B` : val >= 1e6 ? `${(val / 1e6).toFixed(0)}M` : `${val}`;
    c.save();
    c.fillStyle = "rgba(15, 23, 42, 0.95)";
    c.beginPath();
    c.roundRect(w * 0.04, h * 0.08, w * 0.92, h * 0.84, 24);
    c.fill();
    c.strokeStyle = p > 0.65 ? "#ef4444" : "#facc15";
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = "#fde68a";
    c.font = `800 ${Math.round(h * 0.16)}px "Poppins", sans-serif`;
    c.textAlign = "center";
    c.fillText("SIN TATTOO METER", w * 0.5, h * 0.3);
    c.fillStyle = "#334155";
    c.beginPath();
    c.roundRect(w * 0.1, h * 0.41, w * 0.8, h * 0.16, 12);
    c.fill();
    const grad = c.createLinearGradient(w * 0.1, 0, w * 0.9, 0);
    grad.addColorStop(0, "#22c55e");
    grad.addColorStop(0.5, "#facc15");
    grad.addColorStop(1, "#dc2626");
    c.fillStyle = grad;
    c.beginPath();
    c.roundRect(w * 0.1, h * 0.41, w * 0.8 * p, h * 0.16, 12);
    c.fill();
    c.fillStyle = p > 0.65 ? "#f87171" : "#ffffff";
    c.font = `900 ${Math.round(h * 0.22)}px "Poppins", sans-serif`;
    c.fillText(p > 0.72 ? "OUT OF SKIN!" : `${label} MARKS`, w * 0.5, h * 0.78);
    c.restore();
  }

  // episodes/nightcrawler-plothole/manifest/narration.json
  var narration_default = {
    duration: 74.75,
    fps: 24,
    totalFrames: 1794,
    segments: [
      {
        start: 0,
        end: 5.64,
        text: "Why the fuck didn't they send Nightcrawler instead of Wade and Logan? Like he literally teleports.",
        words: [
          {
            word: "Why",
            start: 0,
            end: 0.22
          },
          {
            word: "the",
            start: 0.22,
            end: 0.4
          },
          {
            word: "fuck",
            start: 0.4,
            end: 0.82
          },
          {
            word: "didn't",
            start: 0.82,
            end: 1.18
          },
          {
            word: "they",
            start: 1.18,
            end: 1.34
          },
          {
            word: "send",
            start: 1.34,
            end: 1.56
          },
          {
            word: "Nightcrawler",
            start: 1.56,
            end: 2.26
          },
          {
            word: "instead",
            start: 2.26,
            end: 2.72
          },
          {
            word: "of",
            start: 2.72,
            end: 2.86
          },
          {
            word: "Wade",
            start: 2.86,
            end: 3.14
          },
          {
            word: "and",
            start: 3.14,
            end: 3.34
          },
          {
            word: "Logan?",
            start: 3.34,
            end: 3.68
          },
          {
            word: "Like",
            start: 4.08,
            end: 4.26
          },
          {
            word: "he",
            start: 4.26,
            end: 4.56
          },
          {
            word: "literally",
            start: 4.56,
            end: 4.98
          },
          {
            word: "teleports.",
            start: 4.98,
            end: 5.64
          }
        ]
      },
      {
        start: 6.3,
        end: 9.94,
        text: "Before you call Cyclops a complete dumbass, just hear me out.",
        words: [
          {
            word: "Before",
            start: 6.3,
            end: 6.48
          },
          {
            word: "you",
            start: 6.48,
            end: 6.64
          },
          {
            word: "call",
            start: 6.64,
            end: 6.88
          },
          {
            word: "Cyclops",
            start: 6.88,
            end: 7.32
          },
          {
            word: "a",
            start: 7.32,
            end: 7.54
          },
          {
            word: "complete",
            start: 7.54,
            end: 8.08
          },
          {
            word: "dumbass,",
            start: 8.08,
            end: 8.68
          },
          {
            word: "just",
            start: 8.84,
            end: 8.94
          },
          {
            word: "hear",
            start: 8.94,
            end: 9.38
          },
          {
            word: "me",
            start: 9.38,
            end: 9.5
          },
          {
            word: "out.",
            start: 9.5,
            end: 9.94
          }
        ]
      },
      {
        start: 10.42,
        end: 18.66,
        text: "First of all, my goat Kurt can't even jump across universes, X2 rules, line of sight, and 2 miles max, or he spawns straight inside a brick wall.",
        words: [
          {
            word: "First",
            start: 10.42,
            end: 10.46
          },
          {
            word: "of",
            start: 10.46,
            end: 10.62
          },
          {
            word: "all,",
            start: 10.62,
            end: 10.76
          },
          {
            word: "my",
            start: 10.92,
            end: 10.98
          },
          {
            word: "goat",
            start: 10.98,
            end: 11.22
          },
          {
            word: "Kurt",
            start: 11.22,
            end: 11.44
          },
          {
            word: "can't",
            start: 11.44,
            end: 11.8
          },
          {
            word: "even",
            start: 11.8,
            end: 11.92
          },
          {
            word: "jump",
            start: 11.92,
            end: 12.28
          },
          {
            word: "across",
            start: 12.28,
            end: 12.68
          },
          {
            word: "universes,",
            start: 12.68,
            end: 13.24
          },
          {
            word: "X2",
            start: 13.78,
            end: 14.14
          },
          {
            word: "rules,",
            start: 14.14,
            end: 14.42
          },
          {
            word: "line",
            start: 14.82,
            end: 14.84
          },
          {
            word: "of",
            start: 14.84,
            end: 15
          },
          {
            word: "sight,",
            start: 15,
            end: 15.24
          },
          {
            word: "and",
            start: 15.4,
            end: 15.46
          },
          {
            word: "2",
            start: 15.46,
            end: 15.7
          },
          {
            word: "miles",
            start: 15.7,
            end: 15.9
          },
          {
            word: "max,",
            start: 15.9,
            end: 16.22
          },
          {
            word: "or",
            start: 16.38,
            end: 16.52
          },
          {
            word: "he",
            start: 16.52,
            end: 16.94
          },
          {
            word: "spawns",
            start: 16.94,
            end: 17.24
          },
          {
            word: "straight",
            start: 17.24,
            end: 17.68
          },
          {
            word: "inside",
            start: 17.68,
            end: 18.04
          },
          {
            word: "a",
            start: 18.04,
            end: 18.2
          },
          {
            word: "brick",
            start: 18.2,
            end: 18.36
          },
          {
            word: "wall.",
            start: 18.36,
            end: 18.66
          }
        ]
      },
      {
        start: 19.48,
        end: 20.54,
        text: "Rough way to lose a teleporter.",
        words: [
          {
            word: "Tough",
            start: 19.48,
            end: 19.6
          },
          {
            word: "way",
            start: 19.6,
            end: 19.78
          },
          {
            word: "to",
            start: 19.78,
            end: 19.88
          },
          {
            word: "lose",
            start: 19.88,
            end: 19.98
          },
          {
            word: "a",
            start: 19.98,
            end: 20.14
          },
          {
            word: "teleporter.",
            start: 20.14,
            end: 20.54
          }
        ]
      },
      {
        start: 21.16,
        end: 26.42,
        text: "Okay, fine, drop him off first, bamf the bomb in, and bamf right out. One tiny problem.",
        words: [
          {
            word: "Okay,",
            start: 21.16,
            end: 21.42
          },
          {
            word: "fine,",
            start: 21.54,
            end: 21.7
          },
          {
            word: "drop",
            start: 21.8,
            end: 22
          },
          {
            word: "it",
            start: 22,
            end: 22.12
          },
          {
            word: "off",
            start: 22.12,
            end: 22.3
          },
          {
            word: "first,",
            start: 22.3,
            end: 22.6
          },
          {
            word: "bamf",
            start: 22.8,
            end: 23.08
          },
          {
            word: "the",
            start: 23.08,
            end: 23.18
          },
          {
            word: "bomb",
            start: 23.18,
            end: 23.36
          },
          {
            word: "in,",
            start: 23.36,
            end: 23.6
          },
          {
            word: "and",
            start: 23.62,
            end: 23.82
          },
          {
            word: "bamf",
            start: 23.82,
            end: 24.08
          },
          {
            word: "right",
            start: 24.08,
            end: 24.22
          },
          {
            word: "out.",
            start: 24.22,
            end: 24.44
          },
          {
            word: "One",
            start: 24.98,
            end: 25.3
          },
          {
            word: "tiny",
            start: 25.3,
            end: 25.84
          },
          {
            word: "problem.",
            start: 25.84,
            end: 26.42
          }
        ]
      },
      {
        start: 26.42,
        end: 31.92,
        text: "This sweet angel is a devout Catholic who literally tattoos his body every time he sins.",
        words: [
          {
            word: "This",
            start: 26.42,
            end: 27.12
          },
          {
            word: "sweet",
            start: 27.12,
            end: 27.5
          },
          {
            word: "angel",
            start: 27.5,
            end: 27.8
          },
          {
            word: "is",
            start: 27.8,
            end: 28.06
          },
          {
            word: "a",
            start: 28.06,
            end: 28.2
          },
          {
            word: "devout",
            start: 28.2,
            end: 28.48
          },
          {
            word: "Catholic",
            start: 28.48,
            end: 28.94
          },
          {
            word: "who",
            start: 28.94,
            end: 29.22
          },
          {
            word: "literally",
            start: 29.22,
            end: 29.74
          },
          {
            word: "tattoos",
            start: 29.74,
            end: 30.2
          },
          {
            word: "his",
            start: 30.2,
            end: 30.5
          },
          {
            word: "body",
            start: 30.5,
            end: 30.74
          },
          {
            word: "every",
            start: 30.74,
            end: 31.14
          },
          {
            word: "time",
            start: 31.14,
            end: 31.38
          },
          {
            word: "he",
            start: 31.38,
            end: 31.56
          },
          {
            word: "sins.",
            start: 31.56,
            end: 31.92
          }
        ]
      },
      {
        start: 32.86,
        end: 36.42,
        text: "Bro, one planet is a billion new tattoos. He'd run out of skin.",
        words: [
          {
            word: "Bro,",
            start: 32.86,
            end: 32.88
          },
          {
            word: "one",
            start: 33.32,
            end: 33.54
          },
          {
            word: "planet",
            start: 33.54,
            end: 33.84
          },
          {
            word: "is",
            start: 33.84,
            end: 34.1
          },
          {
            word: "a",
            start: 34.1,
            end: 34.34
          },
          {
            word: "billion",
            start: 34.34,
            end: 34.6
          },
          {
            word: "new",
            start: 34.6,
            end: 35.04
          },
          {
            word: "tattoos.",
            start: 35.04,
            end: 35.48
          },
          {
            word: "He'd",
            start: 35.66,
            end: 35.8
          },
          {
            word: "run",
            start: 35.8,
            end: 35.9
          },
          {
            word: "out",
            start: 35.9,
            end: 36.06
          },
          {
            word: "of",
            start: 36.06,
            end: 36.16
          },
          {
            word: "skin.",
            start: 36.16,
            end: 36.42
          }
        ]
      },
      {
        start: 37.24,
        end: 43.12,
        text: "So X-Men HR runs a checklist. Who survives a suicide bomb and won't cry about wiping out a planet?",
        words: [
          {
            word: "So",
            start: 37.24,
            end: 37.38
          },
          {
            word: "X",
            start: 37.38,
            end: 37.72
          },
          {
            word: "-Men",
            start: 37.72,
            end: 37.86
          },
          {
            word: "HR",
            start: 37.86,
            end: 38.26
          },
          {
            word: "runs",
            start: 38.26,
            end: 38.48
          },
          {
            word: "a",
            start: 38.48,
            end: 38.68
          },
          {
            word: "checklist.",
            start: 38.68,
            end: 39
          },
          {
            word: "Who",
            start: 39.5,
            end: 39.52
          },
          {
            word: "survives",
            start: 39.52,
            end: 39.9
          },
          {
            word: "a",
            start: 39.9,
            end: 40.14
          },
          {
            word: "suicide",
            start: 40.14,
            end: 40.5
          },
          {
            word: "bomb",
            start: 40.5,
            end: 40.8
          },
          {
            word: "and",
            start: 40.8,
            end: 41.14
          },
          {
            word: "won't",
            start: 41.14,
            end: 41.6
          },
          {
            word: "cry",
            start: 41.6,
            end: 41.92
          },
          {
            word: "about",
            start: 41.92,
            end: 42.22
          },
          {
            word: "wiping",
            start: 42.22,
            end: 42.5
          },
          {
            word: "out",
            start: 42.5,
            end: 42.76
          },
          {
            word: "a",
            start: 42.76,
            end: 42.84
          },
          {
            word: "planet?",
            start: 42.84,
            end: 43.12
          }
        ]
      },
      {
        start: 43.92,
        end: 46.42,
        text: "Green checkmarks go straight to Wolverine and Deadpool.",
        words: [
          {
            word: "Green",
            start: 43.92,
            end: 44.1
          },
          {
            word: "check",
            start: 44.1,
            end: 44.3
          },
          {
            word: "marks",
            start: 44.3,
            end: 44.52
          },
          {
            word: "go",
            start: 44.52,
            end: 44.74
          },
          {
            word: "straight",
            start: 44.74,
            end: 45.1
          },
          {
            word: "to",
            start: 45.1,
            end: 45.38
          },
          {
            word: "Wolverine",
            start: 45.38,
            end: 45.7
          },
          {
            word: "and",
            start: 45.7,
            end: 46.08
          },
          {
            word: "Deadpool.",
            start: 46.08,
            end: 46.42
          }
        ]
      },
      {
        start: 47.14,
        end: 50.84,
        text: "Five minutes later, Deadpool botches the landing and crashes them straight into the dirt.",
        words: [
          {
            word: "Five",
            start: 47.14,
            end: 47.34
          },
          {
            word: "minutes",
            start: 47.34,
            end: 47.54
          },
          {
            word: "later,",
            start: 47.54,
            end: 47.84
          },
          {
            word: "Deadpool",
            start: 48.08,
            end: 48.32
          },
          {
            word: "botches",
            start: 48.32,
            end: 48.78
          },
          {
            word: "the",
            start: 48.78,
            end: 48.94
          },
          {
            word: "landing",
            start: 48.94,
            end: 49.2
          },
          {
            word: "and",
            start: 49.2,
            end: 49.42
          },
          {
            word: "crashes",
            start: 49.42,
            end: 49.74
          },
          {
            word: "them",
            start: 49.74,
            end: 49.96
          },
          {
            word: "straight",
            start: 49.96,
            end: 50.32
          },
          {
            word: "into",
            start: 50.32,
            end: 50.5
          },
          {
            word: "the",
            start: 50.5,
            end: 50.62
          },
          {
            word: "dirt.",
            start: 50.62,
            end: 50.84
          }
        ]
      },
      {
        start: 50.84,
        end: 56.74,
        text: "Then Tobey's 50-year-old Spider-Man cooks both bums 2v1 and wrecks the bomb with a Goblin glider.",
        words: [
          {
            word: "Then",
            start: 50.84,
            end: 51.62
          },
          {
            word: "Toby's",
            start: 51.62,
            end: 52.22
          },
          {
            word: "50",
            start: 52.22,
            end: 52.48
          },
          {
            word: "-year",
            start: 52.48,
            end: 52.6
          },
          {
            word: "-old",
            start: 52.6,
            end: 52.74
          },
          {
            word: "Spider",
            start: 52.74,
            end: 53.1
          },
          {
            word: "-Man",
            start: 53.1,
            end: 53.36
          },
          {
            word: "cooks",
            start: 53.36,
            end: 53.6
          },
          {
            word: "both",
            start: 53.6,
            end: 54.02
          },
          {
            word: "bums",
            start: 54.02,
            end: 54.36
          },
          {
            word: "2v1",
            start: 54.36,
            end: 55.1
          },
          {
            word: "and",
            start: 55.1,
            end: 55.32
          },
          {
            word: "wrecks",
            start: 55.32,
            end: 55.6
          },
          {
            word: "the",
            start: 55.6,
            end: 55.74
          },
          {
            word: "bomb",
            start: 55.74,
            end: 55.9
          },
          {
            word: "with",
            start: 55.9,
            end: 56.02
          },
          {
            word: "a",
            start: 56.02,
            end: 56.14
          },
          {
            word: "goblin",
            start: 56.14,
            end: 56.36
          },
          {
            word: "glider.",
            start: 56.36,
            end: 56.74
          }
        ]
      },
      {
        start: 57.12,
        end: 61.36,
        text: "So a 90-year-old grandpa had to float in and finish their fucking job.",
        words: [
          {
            word: "So",
            start: 57.12,
            end: 57.32
          },
          {
            word: "a",
            start: 57.32,
            end: 57.56
          },
          {
            word: "90",
            start: 57.56,
            end: 57.96
          },
          {
            word: "-year",
            start: 57.96,
            end: 58.16
          },
          {
            word: "-old",
            start: 58.16,
            end: 58.34
          },
          {
            word: "grandpa",
            start: 58.34,
            end: 58.86
          },
          {
            word: "had",
            start: 58.86,
            end: 59.06
          },
          {
            word: "to",
            start: 59.06,
            end: 59.22
          },
          {
            word: "float",
            start: 59.22,
            end: 59.44
          },
          {
            word: "in",
            start: 59.44,
            end: 59.66
          },
          {
            word: "and",
            start: 59.66,
            end: 59.88
          },
          {
            word: "finish",
            start: 59.88,
            end: 60.32
          },
          {
            word: "their",
            start: 60.32,
            end: 60.64
          },
          {
            word: "fucking",
            start: 60.64,
            end: 60.92
          },
          {
            word: "job.",
            start: 60.92,
            end: 61.36
          }
        ]
      },
      {
        start: 62.1,
        end: 64.92,
        text: "Meanwhile, my goat Nightcrawler still didn't make it out alive.",
        words: [
          {
            word: "Meanwhile,",
            start: 62.1,
            end: 62.3
          },
          {
            word: "my",
            start: 62.64,
            end: 62.72
          },
          {
            word: "goat",
            start: 62.72,
            end: 62.88
          },
          {
            word: "Nightcrawler",
            start: 62.88,
            end: 63.26
          },
          {
            word: "still",
            start: 63.26,
            end: 63.76
          },
          {
            word: "didn't",
            start: 63.76,
            end: 64.14
          },
          {
            word: "make",
            start: 64.14,
            end: 64.32
          },
          {
            word: "it",
            start: 64.32,
            end: 64.42
          },
          {
            word: "out",
            start: 64.42,
            end: 64.56
          },
          {
            word: "alive.",
            start: 64.56,
            end: 64.92
          }
        ]
      },
      {
        start: 65.5,
        end: 69.1,
        text: "They killed him running X-Jet Uber shifts for Avengers he met 20 minutes ago.",
        words: [
          {
            word: "It",
            start: 65.5,
            end: 65.62
          },
          {
            word: "killed",
            start: 65.62,
            end: 65.88
          },
          {
            word: "him",
            start: 65.88,
            end: 66.04
          },
          {
            word: "running",
            start: 66.04,
            end: 66.2
          },
          {
            word: "ex",
            start: 66.2,
            end: 66.46
          },
          {
            word: "-chet",
            start: 66.46,
            end: 66.72
          },
          {
            word: "Uber",
            start: 66.72,
            end: 66.96
          },
          {
            word: "shifts",
            start: 66.96,
            end: 67.28
          },
          {
            word: "for",
            start: 67.28,
            end: 67.52
          },
          {
            word: "Avengers",
            start: 67.52,
            end: 67.78
          },
          {
            word: "he",
            start: 67.78,
            end: 68.02
          },
          {
            word: "met",
            start: 68.02,
            end: 68.16
          },
          {
            word: "20",
            start: 68.16,
            end: 68.52
          },
          {
            word: "minutes",
            start: 68.52,
            end: 68.78
          },
          {
            word: "ago.",
            start: 68.78,
            end: 69.1
          }
        ]
      },
      {
        start: 69.94,
        end: 74.16,
        text: "Survived a whole incursion just to die driving carpool with shrapnel in his chest.",
        words: [
          {
            word: "Survived",
            start: 69.94,
            end: 70.46
          },
          {
            word: "a",
            start: 70.46,
            end: 70.6
          },
          {
            word: "whole",
            start: 70.6,
            end: 70.8
          },
          {
            word: "incursion",
            start: 70.8,
            end: 71.42
          },
          {
            word: "just",
            start: 71.42,
            end: 71.7
          },
          {
            word: "to",
            start: 71.7,
            end: 71.84
          },
          {
            word: "die",
            start: 71.84,
            end: 72.02
          },
          {
            word: "driving",
            start: 72.02,
            end: 72.5
          },
          {
            word: "carpool",
            start: 72.5,
            end: 72.94
          },
          {
            word: "with",
            start: 72.94,
            end: 73.12
          },
          {
            word: "shrapnel",
            start: 73.12,
            end: 73.54
          },
          {
            word: "in",
            start: 73.54,
            end: 73.76
          },
          {
            word: "his",
            start: 73.76,
            end: 73.88
          },
          {
            word: "chest.",
            start: 73.88,
            end: 74.16
          }
        ]
      }
    ],
    words: [
      {
        word: "Why",
        start: 0,
        end: 0.22
      },
      {
        word: "the",
        start: 0.22,
        end: 0.4
      },
      {
        word: "fuck",
        start: 0.4,
        end: 0.82
      },
      {
        word: "didn't",
        start: 0.82,
        end: 1.18
      },
      {
        word: "they",
        start: 1.18,
        end: 1.34
      },
      {
        word: "send",
        start: 1.34,
        end: 1.56
      },
      {
        word: "Nightcrawler",
        start: 1.56,
        end: 2.26
      },
      {
        word: "instead",
        start: 2.26,
        end: 2.72
      },
      {
        word: "of",
        start: 2.72,
        end: 2.86
      },
      {
        word: "Wade",
        start: 2.86,
        end: 3.14
      },
      {
        word: "and",
        start: 3.14,
        end: 3.34
      },
      {
        word: "Logan?",
        start: 3.34,
        end: 3.68
      },
      {
        word: "Like",
        start: 4.08,
        end: 4.26
      },
      {
        word: "he",
        start: 4.26,
        end: 4.56
      },
      {
        word: "literally",
        start: 4.56,
        end: 4.98
      },
      {
        word: "teleports.",
        start: 4.98,
        end: 5.64
      },
      {
        word: "Before",
        start: 6.3,
        end: 6.48
      },
      {
        word: "you",
        start: 6.48,
        end: 6.64
      },
      {
        word: "call",
        start: 6.64,
        end: 6.88
      },
      {
        word: "Cyclops",
        start: 6.88,
        end: 7.32
      },
      {
        word: "a",
        start: 7.32,
        end: 7.54
      },
      {
        word: "complete",
        start: 7.54,
        end: 8.08
      },
      {
        word: "dumbass,",
        start: 8.08,
        end: 8.68
      },
      {
        word: "just",
        start: 8.84,
        end: 8.94
      },
      {
        word: "hear",
        start: 8.94,
        end: 9.38
      },
      {
        word: "me",
        start: 9.38,
        end: 9.5
      },
      {
        word: "out.",
        start: 9.5,
        end: 9.94
      },
      {
        word: "First",
        start: 10.42,
        end: 10.46
      },
      {
        word: "of",
        start: 10.46,
        end: 10.62
      },
      {
        word: "all,",
        start: 10.62,
        end: 10.76
      },
      {
        word: "my",
        start: 10.92,
        end: 10.98
      },
      {
        word: "goat",
        start: 10.98,
        end: 11.22
      },
      {
        word: "Kurt",
        start: 11.22,
        end: 11.44
      },
      {
        word: "can't",
        start: 11.44,
        end: 11.8
      },
      {
        word: "even",
        start: 11.8,
        end: 11.92
      },
      {
        word: "jump",
        start: 11.92,
        end: 12.28
      },
      {
        word: "across",
        start: 12.28,
        end: 12.68
      },
      {
        word: "universes,",
        start: 12.68,
        end: 13.24
      },
      {
        word: "X2",
        start: 13.78,
        end: 14.14
      },
      {
        word: "rules,",
        start: 14.14,
        end: 14.42
      },
      {
        word: "line",
        start: 14.82,
        end: 14.84
      },
      {
        word: "of",
        start: 14.84,
        end: 15
      },
      {
        word: "sight,",
        start: 15,
        end: 15.24
      },
      {
        word: "and",
        start: 15.4,
        end: 15.46
      },
      {
        word: "2",
        start: 15.46,
        end: 15.7
      },
      {
        word: "miles",
        start: 15.7,
        end: 15.9
      },
      {
        word: "max,",
        start: 15.9,
        end: 16.22
      },
      {
        word: "or",
        start: 16.38,
        end: 16.52
      },
      {
        word: "he",
        start: 16.52,
        end: 16.94
      },
      {
        word: "spawns",
        start: 16.94,
        end: 17.24
      },
      {
        word: "straight",
        start: 17.24,
        end: 17.68
      },
      {
        word: "inside",
        start: 17.68,
        end: 18.04
      },
      {
        word: "a",
        start: 18.04,
        end: 18.2
      },
      {
        word: "brick",
        start: 18.2,
        end: 18.36
      },
      {
        word: "wall.",
        start: 18.36,
        end: 18.66
      },
      {
        word: "Rough",
        start: 19.48,
        end: 19.6
      },
      {
        word: "way",
        start: 19.6,
        end: 19.78
      },
      {
        word: "to",
        start: 19.78,
        end: 19.88
      },
      {
        word: "lose",
        start: 19.88,
        end: 19.98
      },
      {
        word: "a",
        start: 19.98,
        end: 20.14
      },
      {
        word: "teleporter.",
        start: 20.14,
        end: 20.54
      },
      {
        word: "Okay,",
        start: 21.16,
        end: 21.42
      },
      {
        word: "fine,",
        start: 21.54,
        end: 21.7
      },
      {
        word: "drop",
        start: 21.8,
        end: 22
      },
      {
        word: "him",
        start: 22,
        end: 22.12
      },
      {
        word: "off",
        start: 22.12,
        end: 22.3
      },
      {
        word: "first,",
        start: 22.3,
        end: 22.6
      },
      {
        word: "bamf",
        start: 22.8,
        end: 23.08
      },
      {
        word: "the",
        start: 23.08,
        end: 23.18
      },
      {
        word: "bomb",
        start: 23.18,
        end: 23.36
      },
      {
        word: "in,",
        start: 23.36,
        end: 23.6
      },
      {
        word: "and",
        start: 23.62,
        end: 23.82
      },
      {
        word: "bamf",
        start: 23.82,
        end: 24.08
      },
      {
        word: "right",
        start: 24.08,
        end: 24.22
      },
      {
        word: "out.",
        start: 24.22,
        end: 24.44
      },
      {
        word: "One",
        start: 24.98,
        end: 25.3
      },
      {
        word: "tiny",
        start: 25.3,
        end: 25.84
      },
      {
        word: "problem.",
        start: 25.84,
        end: 26.42
      },
      {
        word: "This",
        start: 26.42,
        end: 27.12
      },
      {
        word: "sweet",
        start: 27.12,
        end: 27.5
      },
      {
        word: "angel",
        start: 27.5,
        end: 27.8
      },
      {
        word: "is",
        start: 27.8,
        end: 28.06
      },
      {
        word: "a",
        start: 28.06,
        end: 28.2
      },
      {
        word: "devout",
        start: 28.2,
        end: 28.48
      },
      {
        word: "Catholic",
        start: 28.48,
        end: 28.94
      },
      {
        word: "who",
        start: 28.94,
        end: 29.22
      },
      {
        word: "literally",
        start: 29.22,
        end: 29.74
      },
      {
        word: "tattoos",
        start: 29.74,
        end: 30.2
      },
      {
        word: "his",
        start: 30.2,
        end: 30.5
      },
      {
        word: "body",
        start: 30.5,
        end: 30.74
      },
      {
        word: "every",
        start: 30.74,
        end: 31.14
      },
      {
        word: "time",
        start: 31.14,
        end: 31.38
      },
      {
        word: "he",
        start: 31.38,
        end: 31.56
      },
      {
        word: "sins.",
        start: 31.56,
        end: 31.92
      },
      {
        word: "Bro,",
        start: 32.86,
        end: 32.88
      },
      {
        word: "one",
        start: 33.32,
        end: 33.54
      },
      {
        word: "planet",
        start: 33.54,
        end: 33.84
      },
      {
        word: "is",
        start: 33.84,
        end: 34.1
      },
      {
        word: "a",
        start: 34.1,
        end: 34.34
      },
      {
        word: "billion",
        start: 34.34,
        end: 34.6
      },
      {
        word: "new",
        start: 34.6,
        end: 35.04
      },
      {
        word: "tattoos.",
        start: 35.04,
        end: 35.48
      },
      {
        word: "He'd",
        start: 35.66,
        end: 35.8
      },
      {
        word: "run",
        start: 35.8,
        end: 35.9
      },
      {
        word: "out",
        start: 35.9,
        end: 36.06
      },
      {
        word: "of",
        start: 36.06,
        end: 36.16
      },
      {
        word: "skin.",
        start: 36.16,
        end: 36.42
      },
      {
        word: "So",
        start: 37.24,
        end: 37.38
      },
      {
        word: "X-Men",
        start: 37.38,
        end: 37.86
      },
      {
        word: "HR",
        start: 37.86,
        end: 38.26
      },
      {
        word: "runs",
        start: 38.26,
        end: 38.48
      },
      {
        word: "a",
        start: 38.48,
        end: 38.68
      },
      {
        word: "checklist.",
        start: 38.68,
        end: 39
      },
      {
        word: "Who",
        start: 39.5,
        end: 39.52
      },
      {
        word: "survives",
        start: 39.52,
        end: 39.9
      },
      {
        word: "a",
        start: 39.9,
        end: 40.14
      },
      {
        word: "suicide",
        start: 40.14,
        end: 40.5
      },
      {
        word: "bomb",
        start: 40.5,
        end: 40.8
      },
      {
        word: "and",
        start: 40.8,
        end: 41.14
      },
      {
        word: "won't",
        start: 41.14,
        end: 41.6
      },
      {
        word: "cry",
        start: 41.6,
        end: 41.92
      },
      {
        word: "about",
        start: 41.92,
        end: 42.22
      },
      {
        word: "wiping",
        start: 42.22,
        end: 42.5
      },
      {
        word: "out",
        start: 42.5,
        end: 42.76
      },
      {
        word: "a",
        start: 42.76,
        end: 42.84
      },
      {
        word: "planet?",
        start: 42.84,
        end: 43.12
      },
      {
        word: "Green",
        start: 43.92,
        end: 44.1
      },
      {
        word: "check",
        start: 44.1,
        end: 44.3
      },
      {
        word: "marks",
        start: 44.3,
        end: 44.52
      },
      {
        word: "go",
        start: 44.52,
        end: 44.74
      },
      {
        word: "straight",
        start: 44.74,
        end: 45.1
      },
      {
        word: "to",
        start: 45.1,
        end: 45.38
      },
      {
        word: "Wolverine",
        start: 45.38,
        end: 45.7
      },
      {
        word: "and",
        start: 45.7,
        end: 46.08
      },
      {
        word: "Deadpool.",
        start: 46.08,
        end: 46.42
      },
      {
        word: "Five",
        start: 47.14,
        end: 47.34
      },
      {
        word: "minutes",
        start: 47.34,
        end: 47.54
      },
      {
        word: "later,",
        start: 47.54,
        end: 47.84
      },
      {
        word: "Deadpool",
        start: 48.08,
        end: 48.32
      },
      {
        word: "botches",
        start: 48.32,
        end: 48.78
      },
      {
        word: "the",
        start: 48.78,
        end: 48.94
      },
      {
        word: "landing",
        start: 48.94,
        end: 49.2
      },
      {
        word: "and",
        start: 49.2,
        end: 49.42
      },
      {
        word: "crashes",
        start: 49.42,
        end: 49.74
      },
      {
        word: "them",
        start: 49.74,
        end: 49.96
      },
      {
        word: "straight",
        start: 49.96,
        end: 50.32
      },
      {
        word: "into",
        start: 50.32,
        end: 50.5
      },
      {
        word: "the",
        start: 50.5,
        end: 50.62
      },
      {
        word: "dirt.",
        start: 50.62,
        end: 50.84
      },
      {
        word: "Then",
        start: 50.84,
        end: 51.62
      },
      {
        word: "Tobey's",
        start: 51.62,
        end: 52.22
      },
      {
        word: "50-year-old",
        start: 52.22,
        end: 52.74
      },
      {
        word: "Spider-Man",
        start: 52.74,
        end: 53.36
      },
      {
        word: "cooks",
        start: 53.36,
        end: 53.6
      },
      {
        word: "both",
        start: 53.6,
        end: 54.02
      },
      {
        word: "bums",
        start: 54.02,
        end: 54.36
      },
      {
        word: "2v1",
        start: 54.36,
        end: 55.1
      },
      {
        word: "and",
        start: 55.1,
        end: 55.32
      },
      {
        word: "wrecks",
        start: 55.32,
        end: 55.6
      },
      {
        word: "the",
        start: 55.6,
        end: 55.74
      },
      {
        word: "bomb",
        start: 55.74,
        end: 55.9
      },
      {
        word: "with",
        start: 55.9,
        end: 56.02
      },
      {
        word: "a",
        start: 56.02,
        end: 56.14
      },
      {
        word: "Goblin",
        start: 56.14,
        end: 56.36
      },
      {
        word: "glider.",
        start: 56.36,
        end: 56.74
      },
      {
        word: "So",
        start: 57.12,
        end: 57.32
      },
      {
        word: "a",
        start: 57.32,
        end: 57.56
      },
      {
        word: "90-year-old",
        start: 57.56,
        end: 58.34
      },
      {
        word: "grandpa",
        start: 58.34,
        end: 58.86
      },
      {
        word: "had",
        start: 58.86,
        end: 59.06
      },
      {
        word: "to",
        start: 59.06,
        end: 59.22
      },
      {
        word: "float",
        start: 59.22,
        end: 59.44
      },
      {
        word: "in",
        start: 59.44,
        end: 59.66
      },
      {
        word: "and",
        start: 59.66,
        end: 59.88
      },
      {
        word: "finish",
        start: 59.88,
        end: 60.32
      },
      {
        word: "their",
        start: 60.32,
        end: 60.64
      },
      {
        word: "fucking",
        start: 60.64,
        end: 60.92
      },
      {
        word: "job.",
        start: 60.92,
        end: 61.36
      },
      {
        word: "Meanwhile,",
        start: 62.1,
        end: 62.3
      },
      {
        word: "my",
        start: 62.64,
        end: 62.72
      },
      {
        word: "goat",
        start: 62.72,
        end: 62.88
      },
      {
        word: "Nightcrawler",
        start: 62.88,
        end: 63.26
      },
      {
        word: "still",
        start: 63.26,
        end: 63.76
      },
      {
        word: "didn't",
        start: 63.76,
        end: 64.14
      },
      {
        word: "make",
        start: 64.14,
        end: 64.32
      },
      {
        word: "it",
        start: 64.32,
        end: 64.42
      },
      {
        word: "out",
        start: 64.42,
        end: 64.56
      },
      {
        word: "alive.",
        start: 64.56,
        end: 64.92
      },
      {
        word: "They",
        start: 65.5,
        end: 65.62
      },
      {
        word: "killed",
        start: 65.62,
        end: 65.88
      },
      {
        word: "him",
        start: 65.88,
        end: 66.04
      },
      {
        word: "running",
        start: 66.04,
        end: 66.2
      },
      {
        word: "X-Jet",
        start: 66.2,
        end: 66.72
      },
      {
        word: "Uber",
        start: 66.72,
        end: 66.96
      },
      {
        word: "shifts",
        start: 66.96,
        end: 67.28
      },
      {
        word: "for",
        start: 67.28,
        end: 67.52
      },
      {
        word: "Avengers",
        start: 67.52,
        end: 67.78
      },
      {
        word: "he",
        start: 67.78,
        end: 68.02
      },
      {
        word: "met",
        start: 68.02,
        end: 68.16
      },
      {
        word: "20",
        start: 68.16,
        end: 68.52
      },
      {
        word: "minutes",
        start: 68.52,
        end: 68.78
      },
      {
        word: "ago.",
        start: 68.78,
        end: 69.1
      },
      {
        word: "Survived",
        start: 69.94,
        end: 70.46
      },
      {
        word: "a",
        start: 70.46,
        end: 70.6
      },
      {
        word: "whole",
        start: 70.6,
        end: 70.8
      },
      {
        word: "incursion",
        start: 70.8,
        end: 71.42
      },
      {
        word: "just",
        start: 71.42,
        end: 71.7
      },
      {
        word: "to",
        start: 71.7,
        end: 71.84
      },
      {
        word: "die",
        start: 71.84,
        end: 72.02
      },
      {
        word: "driving",
        start: 72.02,
        end: 72.5
      },
      {
        word: "carpool",
        start: 72.5,
        end: 72.94
      },
      {
        word: "with",
        start: 72.94,
        end: 73.12
      },
      {
        word: "shrapnel",
        start: 73.12,
        end: 73.54
      },
      {
        word: "in",
        start: 73.54,
        end: 73.76
      },
      {
        word: "his",
        start: 73.76,
        end: 73.88
      },
      {
        word: "chest.",
        start: 73.88,
        end: 74.16
      }
    ]
  };

  // episodes/nightcrawler-plothole/src/captions.js
  var GLUE_PAIRS = /* @__PURE__ */ new Set([
    "x-men|hr",
    "2|miles",
    "goblin|glider",
    "x-jet|uber",
    "my|goat",
    "one|tiny",
    "brick|wall",
    "50-year-old|spider-man",
    "90-year-old|grandpa"
  ]);
  function buildChunks(words, maxWords = 3, maxChars = 19) {
    const chunks = [];
    let cur = [];
    let curChars = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const clean = (w.word || "").trim();
      if (!clean) continue;
      const prev = cur.length ? cur[cur.length - 1].word.toLowerCase().replace(/[.,!?"]/g, "") : "";
      const low = clean.toLowerCase().replace(/[.,!?"]/g, "");
      const glued = GLUE_PAIRS.has(`${prev}|${low}`);
      const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
      const endedPunct = cur.length && /[.!?]$/.test(cur[cur.length - 1].word);
      if (cur.length && !glued && (endedPunct || gap > 0.36 || cur.length >= maxWords || curChars + 1 + clean.length > maxChars)) {
        chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
        cur = [];
        curChars = 0;
      }
      cur.push(w);
      curChars += (cur.length > 1 ? 1 : 0) + clean.length;
    }
    if (cur.length) chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    return chunks;
  }
  var CHUNKS = buildChunks(narration_default.words || [], 3, 19);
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
      const active = t >= w.start - 0.02 && t <= w.end + 0.08;
      const ww = ctx.measureText(w.word).width;
      ctx.save();
      const cx = x + ww * 0.5;
      ctx.translate(cx, y);
      if (active) {
        const p = Math.min(1, Math.max(0, (t - w.start) / 0.08));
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

  // episodes/nightcrawler-plothole/src/pure_bob_compositor.js
  var TEX_W3 = 1024;
  var TEX_H3 = 1140;
  var BEATS = {
    kurt_pop: [
      { at: 0, expression: "shock", mouth: "shout", arms: "panic_up", gazeX: -0.2 },
      { at: 1.5, expression: "curious", mouth: "o_small", arms: "wave_right", gazeX: -0.35 },
      { at: 2.6, expression: "worried", mouth: "wavy_nervous", arms: "plead_forward", gazeX: -0.4 }
    ],
    kurt_bamf_hero: [
      { at: 0, expression: "shock", mouth: "open_happy", arms: "hold_right_high", gazeX: 0.1 },
      { at: 1, expression: "smug", mouth: "grin_teeth", arms: "present_both", gazeX: 0 }
    ],
    kurt_shrug_no: [
      { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "present_both", gazeX: -0.2 },
      { at: 1.1, expression: "sad", mouth: "frown", arms: "panic_up", gazeX: -0.1 }
    ],
    kurt_wall_hit: [
      { at: 0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.24 },
      { at: 1, expression: "scared", mouth: "gritted", arms: "panic_up", shiver: 0.18 }
    ],
    kurt_wall_deadpan: [
      { at: 0, expression: "bored", mouth: "frown", arms: "relaxed", gazeX: 0 },
      { at: 0.85, expression: "sad", mouth: "wavy_nervous", arms: "relaxed", gazeX: 0.15 }
    ],
    kurt_plan: [
      { at: 0, expression: "happy", mouth: "smile", arms: "hold_right", gazeX: 0.2 },
      { at: 1.5, expression: "smug", mouth: "grin_teeth", arms: "wave_right", gazeX: 0 }
    ],
    kurt_pray: [
      { at: 0, expression: "happy_closed", mouth: "smile", arms: "face_cover", gazeX: 0 },
      { at: 1.1, expression: "happy_closed", mouth: "smile", arms: "plead_forward", gazeX: 0 }
    ],
    kurt_tats_check: [
      { at: 0, expression: "worried", mouth: "neutral", arms: "hold_right_high", gazeX: 0.35 },
      { at: 1.7, expression: "sad", mouth: "frown", arms: "wave_right", gazeX: 0.25 }
    ],
    kurt_tats_panic: [
      { at: 0, expression: "worried", mouth: "o_small", arms: "present_both", shiver: 0.1 },
      { at: 1, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.25 }
    ],
    kurt_uber_tired: [
      { at: 0, expression: "worried", mouth: "gritted", arms: "hold_left", shiver: 0.14 },
      { at: 1, expression: "annoyed", mouth: "wavy_nervous", arms: "face_cover", gazeX: 0 },
      { at: 1.8, expression: "sad", mouth: "sad_deep", arms: "plead_forward", gazeX: 0 }
    ],
    kurt_martyr: [
      { at: 0, expression: "sad", mouth: "sad_deep", arms: "relaxed", gazeX: 0 },
      { at: 1.5, expression: "happy_closed", mouth: "smile", arms: "relaxed", gazeX: 0 }
    ],
    kurt_out: [
      { at: 0, expression: "sleep", mouth: "baby_sleep", arms: "relaxed", gazeX: 0 },
      { at: 0.8, expression: "sleep", mouth: "neutral", arms: "relaxed", gazeX: 0 }
    ],
    scott_sigh: [
      { at: 0, expression: "annoyed", mouth: "frown", arms: "point_right", gazeX: 0.25 },
      { at: 0.9, expression: "worried", mouth: "shout", arms: "plead_forward", gazeX: 0 },
      { at: 1.8, expression: "stern", mouth: "frown", arms: "hands_on_hips", gazeX: -0.1 }
    ],
    scott_back: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "point_right", gazeX: 0 },
      { at: 0.7, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0 }
    ],
    wade_pickme: [
      { at: 0, expression: "happy", mouth: "smug", arms: "wave_right", gazeX: 0.35 },
      { at: 1.6, expression: "annoyed", mouth: "frown", arms: "hands_on_hips", gazeX: 0.45 }
    ],
    wade_hyped: [
      { at: 0, expression: "happy", mouth: "open_happy", arms: "present_both", gazeX: -0.2 },
      { at: 1.3, expression: "smug", mouth: "grin_teeth", arms: "wave_left", gazeX: 0 }
    ],
    wade_crash: [
      { at: 0, expression: "worried", mouth: "wavy_nervous", arms: "panic_up", shiver: 0.16 },
      { at: 1.3, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.24 },
      { at: 2.3, expression: "bored", mouth: "wavy_nervous", arms: "relaxed", gazeX: -0.35 }
    ],
    wade_cooked: [
      { at: 0, expression: "shocked", mouth: "shock_o", arms: "panic_up", shiver: 0.22 },
      { at: 0.8, expression: "sad", mouth: "frown", arms: "relaxed", gazeX: -0.3 }
    ],
    logan_grump: [
      { at: 0, expression: "annoyed", mouth: "gritted", arms: "fists_clenched", gazeX: -0.25 },
      { at: 1.8, expression: "angry", mouth: "gritted", arms: "arms_crossed", gazeX: 0.25 }
    ],
    logan_accept: [
      { at: 0, expression: "angry", mouth: "gritted", arms: "fists_clenched", gazeX: 0.1 },
      { at: 1.4, expression: "bored", mouth: "frown", arms: "hands_on_hips", gazeX: 0 }
    ],
    logan_rage: [
      { at: 0, expression: "shocked", mouth: "shout", arms: "panic_up", shiver: 0.2 },
      { at: 1.3, expression: "angry", mouth: "shout", arms: "fists_clenched", gazeX: 0.45 },
      { at: 2.4, expression: "angry", mouth: "gritted", arms: "panic_up", shiver: 0.25 }
    ],
    logan_webbed: [
      { at: 0, expression: "shock", mouth: "gritted", arms: "arms_crossed", shiver: 0.18 },
      { at: 0.8, expression: "angry", mouth: "shout", arms: "fists_clenched", shiver: 0.22 }
    ],
    logan_watch_back: [
      { at: 0, expression: "shock", mouth: "o_small", arms: "relaxed", gazeX: 0 },
      { at: 1.2, expression: "annoyed", mouth: "frown", arms: "relaxed", gazeX: 0 }
    ],
    spidey_hero: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "wave_right", gazeX: 0.1 },
      { at: 0.66, expression: "stern", mouth: "neutral", arms: "fists_clenched", gazeX: 0 },
      { at: 1.45, expression: "smug", mouth: "neutral", arms: "cast_right", gazeX: -0.1 }
    ],
    spidey_cook: [
      { at: 0, expression: "stern", mouth: "neutral", arms: "panic_up", gazeX: 0 },
      { at: 0.6, expression: "smug", mouth: "neutral", arms: "panic_up", gazeX: 0 }
    ],
    mag_descend: [
      { at: 0, expression: "cold", mouth: "neutral", arms: "present_both", gazeX: 0 },
      { at: 1.2, expression: "stern", mouth: "frown", arms: "cast_right", gazeX: 0 }
    ],
    mag_detonate: [
      { at: 0, expression: "angry", mouth: "shout", arms: "panic_up", shiver: 0.14 },
      { at: 0.8, expression: "angry", mouth: "shout", arms: "present_both", gazeX: 0 }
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
  var _rigs = null;
  var _passengers = null;
  var _narration = null;
  var _scratchCanvas = null;
  function ensureInit() {
    if (_rigs) return;
    _rigs = {};
    for (const [id, cfg] of Object.entries(CAST)) {
      _rigs[id] = new CutoutCharacter(id, cfg);
    }
    _passengers = {};
    const paxList = [
      ["cap_shield", -1.42, 1, "polite_thumbs_up", 0.92, false],
      ["iron_helm", 1.42, 1, "look_window", 0.92, true],
      ["thor_cape", -1.42, 2.4, "wave_awkward", 0.96, false],
      ["widow_bob", 1.42, 2.4, "polite_thumbs_up", 0.88, true],
      ["hawkeye_bow", -1.42, 3.8, "look_window", 0.9, false],
      ["hulk_big", 1.42, 3.8, "slumped", 1.04, true]
    ];
    for (const [id, x, y, pose, sc, flipX] of paxList) {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 570;
      const cx = cv.getContext("2d");
      drawPassengerSilhouette(cx, { archetype: id, pose, flipX });
      _passengers[id] = { cv, x, y, sc, flipX };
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
    const p = lt / dur;
    if (item.type === "flash") {
      const alpha = Math.max(0, 1 - p) * 0.72;
      ctx.save();
      ctx.fillStyle = item.color || "#ffffff";
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, cam.w, cam.h);
      ctx.restore();
      return;
    }
    if (item.type === "speedlines") {
      ctx.save();
      const cx = cam.w * 0.5;
      const cy = cam.h * 0.48;
      ctx.strokeStyle = item.color || "rgba(255,255,255,0.4)";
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
    if (item.type === "impact_ring") {
      const pr = project(cam, item.pos);
      if (!pr) return;
      const rad = (item.radius ?? 1.5) * pr.pxPerM * easeVal(p, "out");
      ctx.save();
      ctx.strokeStyle = item.color || "#ffffff";
      ctx.lineWidth = Math.max(2, 22 * (1 - p));
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (item.type === "bamf_burst") {
      const pr = project(cam, item.pos);
      if (!pr) return;
      const sz = (item.scale ?? 2) * pr.pxPerM;
      const sc = _scratchCanvas;
      sc.width = 512;
      sc.height = 512;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 512, 512);
      drawBamfSmoke2(sctx, 512, 512, lt, { intensity: Math.max(0.2, 1 - p * 0.72), hollowCenter: Boolean(item.hollow) });
      ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
      return;
    }
    if (item.type === "shuttle_smoke") {
      const pr = project(cam, item.pos);
      if (!pr) return;
      const sz = 3.6 * pr.pxPerM;
      const sc = _scratchCanvas;
      sc.width = 512;
      sc.height = 512;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 512, 512);
      drawShuttleSmoke(sctx, 512, 512, lt);
      ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
      return;
    }
    if (item.type === "blast_2d") {
      const pr = project(cam, item.pos);
      if (!pr) return;
      const sz = 7.2 * pr.pxPerM;
      const sc = _scratchCanvas;
      sc.width = 640;
      sc.height = 640;
      const sctx = sc.getContext("2d");
      sctx.clearRect(0, 0, 640, 640);
      drawPlanetaryBlast(sctx, 640, 640, lt, { progress: Math.min(1, lt / 1.45), sparkOnly: false });
      ctx.drawImage(sc, pr.x - sz * 0.5, pr.y - sz * 0.5, sz, sz);
      return;
    }
    if (item.type === "swing_web") {
      const a = actorScreens[item.targetActor];
      const top = project(cam, item.anchor);
      if (!a || !top) return;
      const lx = a.hPx * 0.21;
      const ly = -a.hPx * 0.78;
      const cr = Math.cos(a.rotRad || 0), sr = Math.sin(a.rotRad || 0);
      const wx = a.x + lx * cr - ly * sr;
      const wy = a.y + lx * sr + ly * cr;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.98)";
      ctx.lineWidth = 8.5;
      ctx.shadowColor = "rgba(15,23,42,0.55)";
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.strokeStyle = "rgba(226,232,240,0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(top.x + 8, top.y);
      ctx.lineTo(wx + 2, wy + 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(wx, wy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (item.type === "mag_tether") {
      const src = actorScreens[item.from];
      const dst = project(cam, item.pos);
      if (!src || !dst) return;
      const sx = src.x + src.hPx * 0.24;
      const sy = src.y - src.hPx * 0.42;
      ctx.save();
      for (const [lw, col] of [[18, "rgba(168,85,247,0.34)"], [7, "rgba(216,180,254,0.85)"], [3, "#ffffff"]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + dst.x) * 0.5, (sy + dst.y) * 0.5 - 38 - Math.sin(tRel * 16) * 14, dst.x, dst.y);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (item.type === "pair_webs") {
      const src = actorScreens[item.from];
      if (!src) return;
      const shootP = Math.min(1, lt * 7.5);
      const cr = Math.cos(src.rotRad || 0), sr = Math.sin(src.rotRad || 0);
      for (const tid of item.targets || []) {
        const dst = actorScreens[tid];
        if (!dst) continue;
        const side = dst.x < src.x ? -1 : 1;
        const lx = side * src.hPx * 0.22;
        const ly = -src.hPx * 0.69;
        const sx = src.x + lx * cr - ly * sr;
        const sy = src.y + lx * sr + ly * cr;
        const tx = dst.x - side * dst.hPx * 0.04;
        const ty = dst.y - dst.hPx * 0.44;
        const ex = sx + (tx - sx) * shootP;
        const ey = sy + (ty - sy) * shootP;
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.98)";
        ctx.lineWidth = 7.5;
        ctx.shadowColor = "rgba(15,23,42,0.4)";
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5 - Math.sin(tRel * 22) * 10, ex, ey);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = "rgba(226,232,240,0.88)";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 4);
        ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5 + 10, ex, ey - 5);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, sy, 9, 0, Math.PI * 2);
        ctx.fill();
        if (shootP >= 0.95) {
          ctx.fillStyle = "rgba(248,250,252,0.92)";
          ctx.beginPath();
          ctx.ellipse(tx, ty, 36, 17, side * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }
  function drawCallout(ctx, cam, ov, tRel, actorScreens) {
    const t0 = ov.appearAt ?? 0;
    if (tRel < t0) return;
    const a = actorScreens[ov.targetActor];
    if (!a) return;
    const p = Math.min(1, (tRel - t0) * 5.5);
    const pop = 1.25 - 0.25 * easeVal(p, "out");
    const headY = a.y - a.hPx * 0.94;
    const labelY = Math.max(150, headY - 125);
    const lx = Math.max(200, Math.min(cam.w - 200, a.x));
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.4);
    ctx.strokeStyle = "#F6F5F0";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, labelY + 26);
    ctx.lineTo(a.x, headY - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a.x - 16, headY - 28);
    ctx.lineTo(a.x, headY - 8);
    ctx.lineTo(a.x + 16, headY - 28);
    ctx.stroke();
    ctx.translate(lx, labelY);
    ctx.scale(pop, pop);
    ctx.font = `900 ${ov.fontSize ?? 54}px "Poppins", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    if (ov.halo) {
      ctx.strokeStyle = "rgba(10,12,20,0.92)";
      ctx.lineWidth = 14;
      ctx.lineJoin = "round";
      ctx.strokeText(ov.text, 0, 0);
    }
    ctx.fillStyle = ov.color || "#F6F5F0";
    ctx.fillText(ov.text, 0, 0);
    ctx.restore();
  }
  function drawCorkboardCard(ctx, cam, card, tRel) {
    const tl = project(cam, [-1.38, 0.14, 4.18]);
    const br = project(cam, [1.38, 0.14, 0.22]);
    if (!tl || !br) return;
    const x = tl.x;
    const y = tl.y;
    const cw = br.x - tl.x;
    const ch = br.y - tl.y;
    const sc = _scratchCanvas;
    sc.width = 768;
    sc.height = 1097;
    const sctx = sc.getContext("2d");
    sctx.clearRect(0, 0, 768, 1097);
    if (card === "x2") drawX2RangeMap(sctx, 768, 1097, tRel);
    else if (card === "hr") drawHrChecklist(sctx, 768, 1097, tRel, { showStamps: false, showWinners: false });
    else if (card === "hr_stamps") drawHrChecklist(sctx, 768, 1097, tRel, { showStamps: true, showWinners: true });
    else if (card === "uber") drawUberReceipt(sctx, 768, 1097, tRel);
    ctx.drawImage(sc, x, y, cw, ch);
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
    if (shot.set === "corkboard" && shot.setOpts?.card) {
      drawCorkboardCard(ctx, cam, shot.setOpts.card, tRel);
    }
    if (shot.setOpts?.showPassengers) {
      const paxSorted = Object.entries(_passengers).map(([id, p]) => ({ id, p, pr: project(cam, [p.x, p.y, 0.06]) })).filter((o) => o.pr).sort((a, b) => b.pr.depth - a.pr.depth);
      for (const { id, p, pr } of paxSorted) {
        const hPx = 1.62 * p.sc * pr.pxPerM;
        const wPx = hPx * (512 / 570);
        const sway = Math.sin(tRel * 4.5 + p.y * 1.7) * 0.045;
        const bob = Math.abs(Math.sin(tRel * 3.8 + p.x)) * 10;
        ctx.save();
        ctx.translate(pr.x, pr.y + bob);
        ctx.rotate(sway);
        ctx.drawImage(p.cv, -wPx * 0.5, -hPx, wPx, hPx);
        ctx.restore();
      }
    }
    const actorScreens = {};
    const backVfx = (shot.vfx || []).filter((v) => v.type === "bamf_burst" && v.hollow || v.type === "shuttle_smoke" || v.type === "blast_2d");
    const frontVfx = (shot.vfx || []).filter((v) => !backVfx.includes(v));
    for (const v of backVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);
    const evaluated = (shot.actors || []).map((a) => {
      const basePos = evalKeys(tRel, a.posKeys) || [0, 0, 0];
      const bob = a.bobAmp ? Math.sin(tRel * (a.bobFreq ?? 3.2) * Math.PI) * a.bobAmp : 0;
      const pos = [basePos[0], basePos[1], basePos[2] + bob];
      const scPair = a.scaleKeys ? evalKeys(tRel, a.scaleKeys) : [1, 1];
      const rotDeg = (a.rotKeys ? evalKeys(tRel, a.rotKeys) : 0) + (a.swayDeg ? Math.sin(tRel * 2.7 + basePos[0] * 2) * a.swayDeg : 0);
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, scPair, rotDeg, pr, prGround };
    }).filter((o) => o.pr).sort((x, y) => y.pr.depth - x.pr.depth);
    for (const { a, pos, scPair, rotDeg, prGround } of evaluated) {
      if (!prGround || shot.set === "incursion_orbit") continue;
      const hAbove = Math.max(0, pos[2]);
      if (hAbove > 2.2) continue;
      const fade = Math.max(0.06, 1 - hAbove * 0.45);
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
    for (const { a, scPair, rotDeg, pr } of evaluated) {
      const rig = _rigs[a.id];
      if (!rig) continue;
      const beatPose = actBeats(tRel, tGlobal, BEATS[a.beatKey] || []);
      const pose = {
        ...beatPose,
        view: a.view || "front",
        ...a.cue ? { cue: a.cue } : {},
        ...a.blink !== void 0 ? { blink: a.blink } : {}
      };
      rig.update(tGlobal, tRel, pose);
      const realH = (CAST[a.id]?.height ?? 1.72) * (a.scale ?? 1);
      const hPx = realH * pr.pxPerM;
      const wPx = hPx * (TEX_W3 / TEX_H3);
      const shv = pose.shiver ? Math.sin(tRel * 68) * pose.shiver * 22 : 0;
      actorScreens[a.id] = { x: pr.x, y: pr.y, hPx: hPx * scPair[1], wPx: wPx * scPair[0], rotRad: rotDeg * Math.PI / 180 };
      ctx.save();
      ctx.translate(pr.x + shv, pr.y);
      ctx.rotate(rotDeg * Math.PI / 180);
      ctx.scale((a.flipX ? -1 : 1) * scPair[0], scPair[1]);
      ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
      ctx.restore();
    }
    if (fgImg) {
      ctx.drawImage(fgImg, 0, 0, w, h);
    }
    for (const v of frontVfx) drawVfxItem(ctx, cam, v, tRel, actorScreens);
    for (const ov of shot.overlays || []) {
      if (ov.type === "callout") {
        drawCallout(ctx, cam, ov, tRel, actorScreens);
      } else if (ov.type === "check_marks" && tRel >= (ov.appearAt ?? 0)) {
        const pr = project(cam, ov.pos);
        if (pr) {
          const bw = 2.15 * pr.pxPerM;
          const bh = 0.72 * pr.pxPerM;
          const sc = _scratchCanvas;
          sc.width = 512;
          sc.height = 172;
          const sctx = sc.getContext("2d");
          sctx.clearRect(0, 0, 512, 172);
          const drawCk = (cx, delay) => {
            if (tRel < delay) return;
            const p = Math.min(1, (tRel - delay) * 6.5);
            sctx.save();
            sctx.translate(cx, 86);
            sctx.scale(1.35 - 0.35 * p, 1.35 - 0.35 * p);
            sctx.fillStyle = "rgba(22, 163, 74, 0.96)";
            sctx.beginPath();
            sctx.arc(0, 0, 62, 0, Math.PI * 2);
            sctx.fill();
            sctx.strokeStyle = "#ffffff";
            sctx.lineWidth = 17;
            sctx.lineCap = "round";
            sctx.lineJoin = "round";
            sctx.beginPath();
            sctx.moveTo(-36, 4);
            sctx.lineTo(-8, 32);
            sctx.lineTo(42, -26);
            sctx.stroke();
            sctx.restore();
          };
          drawCk(124, 0.08);
          drawCk(388, 0.36);
          ctx.drawImage(sc, pr.x - bw * 0.5, pr.y - bh * 0.5, bw, bh);
        }
      } else if (ov.type === "skin_badge" && tRel >= (ov.appearAt ?? 0)) {
        const pr = project(cam, ov.pos);
        if (pr) {
          const bw = 1.18 * pr.pxPerM;
          const bh = 0.46 * pr.pxPerM;
          const sc = _scratchCanvas;
          sc.width = 512;
          sc.height = 200;
          const sctx = sc.getContext("2d");
          sctx.clearRect(0, 0, 512, 200);
          drawOutOfSkinBadge(sctx, 512, 200, tRel);
          ctx.drawImage(sc, pr.x - bw * 0.5, pr.y - bh * 0.5, bw, bh);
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
