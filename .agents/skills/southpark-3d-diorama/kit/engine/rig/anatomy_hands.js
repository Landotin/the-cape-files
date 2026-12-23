// 8 Modular lineless hand poses verified from native 1:1 pixel crops.
// ZERO outer ink outlines — only subtle darker interior crease splits between fingers.

function darkenHex(hex, factor = 0.76) {
  const c = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.round(((c >> 16) & 255) * factor));
  const g = Math.max(0, Math.round(((c >> 8) & 255) * factor));
  const b = Math.max(0, Math.round((c & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

export const VALID_HAND_POSES = new Set([
  "open",
  "fist",
  "grip",
  "hold",
  "point",
  "beard_pinch",
  "panic",
  "wave",
  "hip",
  "cup_palm",
]);

export function drawHand(ctx, {
  x,
  y,
  size = 44,
  angle = 0,
  mirror = false,
  color = "#E59D6D",
  pose = "open",
}) {
  if (!VALID_HAND_POSES.has(pose)) {
    throw new Error(`Invalid hand pose "${pose}". Allowed: ${[...VALID_HAND_POSES].join(", ")}`);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (mirror) ctx.scale(-1, 1);

  const s = size;
  const crease = darkenHex(color, 0.74);

  // Subtle cutout drop shadow beneath overlapping hands
  ctx.shadowColor = "rgba(18, 16, 26, 0.20)";
  ctx.shadowBlur = s * 0.16;
  ctx.shadowOffsetY = s * 0.06;
  ctx.fillStyle = color;

  switch (pose) {
    case "fist":
    case "grip":
    case "hold": {
      // Compact rounded mitten fist with 3 subtle finger creases
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.44, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      // Thumb tuck
      ctx.beginPath();
      ctx.ellipse(-s * 0.34, -s * 0.08, s * 0.16, s * 0.24, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.strokeStyle = crease;
      ctx.lineWidth = Math.max(2, s * 0.045);
      ctx.lineCap = "round";
      for (const fx of [-0.18, 0.02, 0.20]) {
        ctx.beginPath();
        ctx.moveTo(s * fx, -s * 0.25);
        ctx.lineTo(s * fx, s * 0.24);
        ctx.stroke();
      }
      break;
    }

    case "beard_pinch": {
      // Iconic King/Baron stroking-chin pinch pose (crop_king_shadow.png / S26)
      ctx.beginPath();
      ctx.ellipse(0, s * 0.12, s * 0.42, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      // Index & thumb raised pinching upward
      ctx.beginPath();
      ctx.ellipse(-s * 0.16, -s * 0.30, s * 0.14, s * 0.32, 0.28, 0, Math.PI * 2);
      ctx.ellipse(s * 0.18, -s * 0.26, s * 0.14, s * 0.30, -0.28, 0, Math.PI * 2);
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
      // Extended index finger
      ctx.beginPath();
      ctx.ellipse(s * 0.38, -s * 0.10, s * 0.34, s * 0.12, -0.15, 0, Math.PI * 2);
      ctx.fill();
      // Thumb
      ctx.beginPath();
      ctx.ellipse(-s * 0.10, -s * 0.28, s * 0.14, s * 0.22, -0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "panic":
    case "wave": {
      // Wide splayed 5-finger palm
      ctx.beginPath();
      ctx.ellipse(0, s * 0.14, s * 0.38, s * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      const fingers = [
        [-0.42, -0.05, -0.78, 0.26],
        [-0.24, -0.34, -0.32, 0.36],
        [-0.03, -0.42, -0.04, 0.40],
        [0.18, -0.38, 0.22, 0.38],
        [0.36, -0.22, 0.50, 0.30],
      ];
      for (const [fx, fy, fa, fl] of fingers) {
        ctx.save();
        ctx.translate(s * fx, s * fy);
        ctx.rotate(fa);
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.10, s * fl, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "cup_palm": {
      // Cupped open palm for energy powerballs / magic orbs
      ctx.beginPath();
      ctx.ellipse(0, s * 0.10, s * 0.42, s * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [fx, fy, fa, fl] of [
        [-0.36, -0.06, -0.52, 0.24],
        [-0.18, -0.26, -0.22, 0.28],
        [0.02, -0.30, 0.02, 0.29],
        [0.20, -0.24, 0.24, 0.26],
        [0.34, -0.08, 0.48, 0.22],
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
      // Relaxed 5-finger palm (crop_werner_face.png / crop_doom_fullrig.png)
      ctx.beginPath();
      ctx.ellipse(0, s * 0.08, s * 0.36, s * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      const fingers = [
        [-0.36, 0.04, -0.62, 0.22],
        [-0.20, -0.30, -0.16, 0.30],
        [-0.03, -0.35, -0.02, 0.33],
        [0.14, -0.32, 0.12, 0.31],
        [0.29, -0.22, 0.26, 0.25],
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

      // Subtle inner finger splits only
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

// Draws curled foreground fingers/thumb OVER a held prop handle so props truly sit INSIDE the hand!
export function drawGripOverlay(ctx, { x, y, size = 58, angle = 0, mirror = false, color = "#E59D6D" }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (mirror) ctx.scale(-1, 1);

  const s = size;
  const crease = darkenHex(color, 0.72);
  ctx.fillStyle = color;
  ctx.shadowColor = "rgba(18, 16, 26, 0.18)";
  ctx.shadowBlur = s * 0.12;
  ctx.shadowOffsetY = 2;

  // Curled front knuckle fingers wrapping over the handle
  ctx.beginPath();
  ctx.ellipse(s * 0.04, s * 0.04, s * 0.34, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wrapping thumb
  ctx.beginPath();
  ctx.ellipse(-s * 0.24, -s * 0.10, s * 0.16, s * 0.22, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = crease;
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.lineCap = "round";
  for (const fx of [-0.10, 0.06, 0.20]) {
    ctx.beginPath();
    ctx.moveTo(s * fx, -s * 0.14);
    ctx.lineTo(s * fx, s * 0.20);
    ctx.stroke();
  }
  ctx.restore();
}
