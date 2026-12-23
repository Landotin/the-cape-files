// Exact Rover Explains / South Park-inspired lineless eye renderer
// Verified from 1:1 pixel crops:
// - Huge touching/slightly overlapping tall ovals (~65% of head width, aspect 1:1.15)
// - Warm cream-white sclera (#F5EFE4), ZERO outer black stroke
// - Flat straight/angled upper eyelids in exact skin tone + 2.5px darker skin crease line
// - Convex arched lower cheek-lids on smiles/smugs + matching crease line
// - Solid colored iris + charcoal pupil + single crisp pure-white upper-left catchlight dot
// - Doctor Doom metal mask: recessed plates, independently tilting rectangular dark eye slits,
//   bright circular glowing eye dots, and floating metallic brow bars with subtle cutout shadows

function darkenHex(hex, factor = 0.72) {
  const c = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.round(((c >> 16) & 255) * factor));
  const g = Math.max(0, Math.round(((c >> 8) & 255) * factor));
  const b = Math.max(0, Math.round((c & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

export const VALID_EXPRESSIONS = new Set([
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
  "vitrine",
]);

export function drawHumanEyes(ctx, opts) {
  const {
    cx,
    cy,
    headW,
    skinColor = "#E59D6D",
    eyeColor = "#5B3522",
    scleraColor = "#F5EFE4",
    browColor = "#2A1E1B",
    expression: rawExpression = "neutral",
    blinkState = 0, // 0=open, 1=closed, 2=half
    gazeX = 0, // -1..1
    gazeY = 0, // -1..1
    browRaised = 0,
  } = opts;

  if (!VALID_EXPRESSIONS.has(rawExpression)) {
    throw new Error(`Invalid character expression "${rawExpression}". Allowed: ${[...VALID_EXPRESSIONS].join(", ")}`);
  }
  const expression =
    rawExpression === "shocked" ? "shock" :
    rawExpression === "stern" ? "angry" :
    rawExpression === "cold" ? "bored" :
    rawExpression;

  const eyeRx = headW * 0.195;
  const eyeRy = eyeRx * 1.18;
  const spacing = eyeRx * 1.84; // huge touching ovals matching Rover Explains 1:1!
  const leftX = cx - spacing * 0.5;
  const rightX = cx + spacing * 0.5;
  const creaseColor = darkenHex(skinColor, 0.72);

  // Joyful ^ ^ closed laughing eyes
  if (expression === "happy_closed") {
    ctx.save();
    ctx.strokeStyle = "#2A1C19";
    ctx.lineWidth = Math.max(4.5, headW * 0.020);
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

  // Sleeping / closed baby eyes (S21 baby Victor)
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

  // Full blink frame: curved closed eyelid lines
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

  // Upper eyelid cut parameters (y offset from cy, tilt angle in radians)
  let upperCutL = -eyeRy * 1.05;
  let upperCutR = -eyeRy * 1.05;
  let upperTiltL = 0;
  let upperTiltR = 0;
  let lowerArch = 0; // >0 raises smiling cheek arch into bottom of eyes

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
      upperTiltL = -0.22; // outer lower, inner higher (worried/sad)
      upperTiltR = 0.22;
      lowerArch = 0.14;
      break;
    case "angry":
      upperCutL = -eyeRy * 0.32;
      upperCutR = -eyeRy * 0.32;
      upperTiltL = 0.26; // sharp inward V
      upperTiltR = -0.26;
      lowerArch = 0.12;
      break;
    case "annoyed":
      upperCutL = -eyeRy * 0.22;
      upperCutR = -eyeRy * 0.30;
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
      lowerArch = 0.10;
      break;
    case "scared":
    case "shock":
      upperCutL = -eyeRy * 1.15;
      upperCutR = -eyeRy * 1.15;
      lowerArch = 0;
      break;
    default: // neutral
      upperCutL = -eyeRy * 0.72;
      upperCutR = -eyeRy * 0.72;
      lowerArch = 0.08;
      break;
  }

  // Half-blink drops upper lid temporarily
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
    { x: rightX, cutY: upperCutR, tilt: upperTiltR },
  ];

  // 1. Draw both touching cream-white sclera ovals
  for (const e of eyes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(e.x, cy, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = scleraColor;
    ctx.fill();
    ctx.clip();

    // 1b. Subtle top sclera depth shadow so eyes feel nested inside face volume
    const eyeSh = ctx.createLinearGradient(e.x, cy - eyeRy, e.x, cy - eyeRy * 0.15);
    eyeSh.addColorStop(0, "rgba(38, 28, 34, 0.13)");
    eyeSh.addColorStop(1, "rgba(38, 28, 34, 0.0)");
    ctx.fillStyle = eyeSh;
    ctx.fillRect(e.x - eyeRx, cy - eyeRy, eyeRx * 2, eyeRy * 0.95);

    // 2. Iris + Charcoal Pupil + Single Crisp Upper-Left White Specular Dot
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

    // 3. Flat-cut upper eyelid mask in exact skin color + crisp darker crease stroke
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

    // 4. Lower arched cheek-lid (smiling / smug / bored crease)
    if (lowerArch > 0.01) {
      const archY = cy + eyeRy * (1.0 - lowerArch * 0.55);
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

  // 5. Expressive floating curved eyebrows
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
    angL = 0.30;
    angR = -0.30;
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
    arch = 0.10;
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
    { x: rightX, y: baseY + yOffR, ang: angR },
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

// Doctor Doom's iconic expressive metal mask face plate (exact 1:1 from crop_doom_mask.png)
export function drawDoomMaskFace(ctx, opts) {
  const {
    cx,
    cy,
    headW,
    headH,
    expression = "neutral", // neutral, stern, sad, angry, cold, vitrine
    gazeX = 0,
    gazeY = 0,
    showEyes = true, // false when displayed empty inside the glass vitrine (S03/S17)
    maskAlpha = 1.0,
    seed = 7,
  } = opts;

  if (maskAlpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= maskAlpha;

  const w = headW * 0.96;
  const h = headH * 0.94;
  const topY = cy - h * 0.50;
  const botY = cy + h * 0.50;

  // 1. Squircle/rounded-trapezoid metallic mask silhouette (wider at temples, gently tapered jaw)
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

  // Subtle metallic brushed mottling (faint painterly variation measured in crop_doom_mask.png)
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.16, cy - h * 0.14, w * 0.28, h * 0.22, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(35,40,52,0.05)";
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.18, cy + h * 0.22, w * 0.34, h * 0.28, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Subtle recessed orbital rings behind eye plates
  ctx.fillStyle = "rgba(25,28,36,0.04)";
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.2, cy - h * 0.04, w * 0.17, h * 0.15, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.2, cy - h * 0.04, w * 0.17, h * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Forehead horizontal seam line
  ctx.strokeStyle = "#7D818A";
  ctx.lineWidth = Math.max(2.5, w * 0.011);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.40, cy - h * 0.28);
  ctx.lineTo(cx + w * 0.40, cy - h * 0.25);
  ctx.stroke();

  // 5 perimeter rivets (forehead top + temple sides + cheek sides)
  ctx.fillStyle = "#757A83";
  const rivetR = Math.max(2.6, w * 0.012);
  const rivets = [
    [cx + w * 0.01, cy - h * 0.36],
    [cx - w * 0.38, cy - h * 0.18],
    [cx + w * 0.39, cy - h * 0.16],
    [cx - w * 0.37, cy + h * 0.09],
    [cx + w * 0.37, cy + h * 0.11],
  ];
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, rivetR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle lighter trapezoidal nose bridge facet
  ctx.fillStyle = "rgba(225, 229, 236, 0.45)";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.035, cy - h * 0.12);
  ctx.lineTo(cx + w * 0.035, cy - h * 0.12);
  ctx.lineTo(cx + w * 0.075, cy + h * 0.09);
  ctx.lineTo(cx, cy + h * 0.12);
  ctx.lineTo(cx - w * 0.075, cy + h * 0.09);
  ctx.closePath();
  ctx.fill();

  // Cheekbone / jaw plate crease lines
  ctx.strokeStyle = "#777B84";
  ctx.lineWidth = Math.max(2.5, w * 0.011);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.09, cy + h * 0.09);
  ctx.quadraticCurveTo(cx - w * 0.24, cy + h * 0.12, cx - w * 0.29, cy + h * 0.36);
  ctx.moveTo(cx + w * 0.09, cy + h * 0.09);
  ctx.quadraticCurveTo(cx + w * 0.24, cy + h * 0.12, cx + w * 0.29, cy + h * 0.36);
  ctx.stroke();

  // Chin seam curve
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.16, cy + h * 0.41);
  ctx.quadraticCurveTo(cx, cy + h * 0.44, cx + w * 0.16, cy + h * 0.41);
  ctx.stroke();

  // Eye slit tilt angles by emotion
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
    slitAngL = -0.10;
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
  const plateH = h * 0.20;
  const eyeOffX = w * 0.21;
  const eyeY = cy - h * 0.08;

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffX;
    const ang = side < 0 ? slitAngL : slitAngR;
    const bang = side < 0 ? browAngL : browAngR;

    ctx.save();
    ctx.translate(ex, eyeY);
    ctx.rotate(ang * 0.45);

    // Recessed darker metal eye housing plate
    ctx.fillStyle = "#8C9098";
    roundRectPath(ctx, -plateW * 0.5, -plateH * 0.5, plateW, plateH, w * 0.025);
    ctx.fill();

    // Inner dark eye slit cutout
    ctx.save();
    ctx.rotate(ang * 0.55);
    const sw = plateW * 0.84;
    const sh = plateH * 0.44;
    ctx.fillStyle = showEyes ? "#1B1E23" : "#2D313A";
    roundRectPath(ctx, -sw * 0.5, -sh * 0.2 + h * 0.02, sw, sh, sh * 0.22);
    ctx.fill();

    // Glowing off-white eye dot inside slit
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

    // Floating metallic eyebrow bar with subtle cutout shadow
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

  // Mouth grille plate + 4 corner rivets + 4 vertical dark slots with fine metallic grain
  const gw = w * 0.40;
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
    // Subtle metallic grille stipple dots inside slots
    ctx.fillStyle = "rgba(180,190,205,0.16)";
    for (let k = 0; k < 6; k++) {
      const px = sx + (((i * 19 + k * 37 + seed) % 10) / 10) * slotW;
      const py = sy + (((i * 29 + k * 17 + seed) % 10) / 10) * slotH;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  ctx.restore();
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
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
