// Discrete pantomime mouth renderer — zero black outer outlines.
// Verified from 1:1 pixel crops: D-shaped open happy smile with white top teeth + burgundy cavity + coral tongue,
// curved frown/smile arcs, gritted-teeth fear box, and small shock O.

import { roundRectPath } from "./anatomy_eyes.js";

export const VALID_MOUTHS = new Set([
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
  "baby_sleep",
  "viseme_ah",
  "viseme_oh",
  "viseme_ee",
  "viseme_fv",
  "viseme_mbp",
  "viseme_mid",
  "viseme_shout",
]);

export function drawMouth(ctx, opts) {
  const {
    cx,
    cy,
    headW,
    mouth = "neutral",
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
      ctx.fillStyle = "#43141E"; // deep burgundy cavity
      ctx.fill();

      ctx.save();
      ctx.clip();
      // Crisp solid white upper teeth bar
      ctx.fillStyle = "#F7F5F0";
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.55, cy - h * 0.35);
      ctx.lineTo(cx + w * 0.55, cy - h * 0.35);
      ctx.lineTo(cx + w * 0.55, cy + h * 0.16);
      ctx.quadraticCurveTo(cx, cy + h * 0.24, cx - w * 0.55, cy + h * 0.16);
      ctx.closePath();
      ctx.fill();

      // Coral-pink tongue oval at bottom
      ctx.fillStyle = "#DF4A68";
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.80, w * 0.36, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "frown":
    case "sad_deep": {
      const lift = mouth === "sad_deep" ? 0.08 : 0.055;
      const span = mouth === "sad_deep" ? 0.62 : 0.50;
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
      ctx.lineWidth = Math.max(2, headW * 0.008);
      // Horizontal bite line
      ctx.beginPath();
      ctx.moveTo(cx - gw * 0.5, cy + gh * 0.06);
      ctx.lineTo(cx + gw * 0.5, cy + gh * 0.06);
      // Vertical tooth dividers
      const cols = 5;
      for (let i = 1; i < cols; i++) {
        const tx = cx - gw * 0.5 + (gw * i) / cols;
        ctx.moveTo(tx, cy - gh * 0.5);
        ctx.lineTo(tx, cy + gh * 0.6);
      }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = "#241C1A";
      ctx.lineWidth = Math.max(2.2, headW * 0.009);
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
      ctx.lineWidth = Math.max(2.4, headW * 0.009);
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
      ctx.fillRect(cx - w * 0.5, cy + h * 0.48, w, h * 0.30);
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

    case "viseme_ah": {
      // Wide expressive open vowel ("A / I / stretched vowels") — lineless South Park cavity + teeth + tongue
      const h = headW * 0.175;
      const w = mw * 0.94;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.5, cy - h * 0.28);
      ctx.quadraticCurveTo(cx, cy - h * 0.12, cx + w * 0.5, cy - h * 0.28);
      ctx.quadraticCurveTo(cx + w * 0.46, cy + h * 0.86, cx, cy + h * 0.92);
      ctx.quadraticCurveTo(cx - w * 0.46, cy + h * 0.86, cx - w * 0.5, cy - h * 0.28);
      ctx.closePath();
      ctx.fillStyle = "#43141E";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#F7F5F0";
      ctx.fillRect(cx - w * 0.52, cy - h * 0.36, w * 1.04, h * 0.44);
      ctx.fillStyle = "#DF4A68";
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.82, w * 0.38, h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "viseme_oh": {
      // Rounded tall open vowel ("O / U / Brooo / moooon / fooood")
      const rx = mw * 0.30;
      const ry = headW * 0.088;
      ctx.fillStyle = "#361119";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.22, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#DF4A68";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.92, rx * 0.72, ry * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "viseme_ee": {
      // Wide crisp horizontal teeth vowel ("E / S / CH / T / teeen / liiiege")
      const w = mw * 1.02;
      const h = headW * 0.095;
      ctx.fillStyle = "#3E141E";
      roundRectPath(ctx, cx - w * 0.5, cy - h * 0.36, w, h, h * 0.46);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#F8F6F1";
      ctx.fillRect(cx - w * 0.46, cy - h * 0.42, w * 0.92, h * 0.56);
      ctx.fillStyle = "#E6E2D8";
      ctx.fillRect(cx - w * 0.42, cy + h * 0.26, w * 0.84, h * 0.34);
      ctx.restore();
      break;
    }

    case "viseme_fv": {
      // Upper teeth biting lower lip ("F / V / TH / fooood / faaair")
      const w = mw * 0.84;
      const h = headW * 0.072;
      ctx.fillStyle = "#2A1516";
      roundRectPath(ctx, cx - w * 0.5, cy - h * 0.28, w, h, h * 0.48);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#F7F5F0";
      ctx.fillRect(cx - w * 0.42, cy - h * 0.34, w * 0.84, h * 0.64);
      ctx.restore();
      break;
    }

    case "viseme_mbp": {
      // Pressed closed bilabial ("M / B / P / Maw / Bro")
      ctx.strokeStyle = "#1E1413";
      ctx.lineWidth = Math.max(5.5, strokeW * 0.85);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.42, cy + 2);
      ctx.quadraticCurveTo(cx, cy - headW * 0.014, cx + mw * 0.42, cy + 2);
      ctx.stroke();
      break;
    }

    case "viseme_mid": {
      // Transitional medium-open speech oval for unstressed syllables
      const rx = mw * 0.34;
      const ry = headW * 0.064;
      ctx.fillStyle = "#3E131C";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.16, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#F7F5F0";
      ctx.fillRect(cx - rx, cy - ry * 0.95, rx * 2, ry * 0.68);
      ctx.fillStyle = "#DF4A68";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.88, rx * 0.65, ry * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "viseme_shout": {
      // High-energy shouting / dramatic elongated-vowel mouth
      const h = headW * 0.21;
      const w = mw * 1.02;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.50, cy + h * 0.16);
      ctx.quadraticCurveTo(cx, cy - h * 0.62, cx + w * 0.50, cy + h * 0.16);
      ctx.quadraticCurveTo(cx + w * 0.44, cy + h * 0.84, cx, cy + h * 0.80);
      ctx.quadraticCurveTo(cx - w * 0.44, cy + h * 0.84, cx - w * 0.50, cy + h * 0.16);
      ctx.closePath();
      ctx.fillStyle = "#380E17";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#F7F5EE";
      ctx.fillRect(cx - w * 0.52, cy - h * 0.48, w * 1.04, h * 0.36);
      ctx.fillRect(cx - w * 0.52, cy + h * 0.52, w * 1.04, h * 0.30);
      ctx.fillStyle = "#DE4866";
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.50, w * 0.36, h * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    default: {
      // neutral thin slightly curved mouth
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
