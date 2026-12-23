// Parametric Lineless 2.5D Cutout Character Rig Engine (Three.js + Canvas2D)
// Faithfully reproduces Rover Explains' exact character art:
// - ZERO outer black ink strokes
// - Subtle inter-layer cutout soft shadows between overlapping body layers
// - Exact human eye/mouth/hand anatomy + Doctor Doom metal mask & aligned scarred face dissolve
// - Supports front, back, seated, and baby-swaddle modes
// - Casts real silhouette soft shadows onto 3D floors/thrones inside Three.js

import * as THREE from "three";
import { drawHumanEyes, drawDoomMaskFace, roundRectPath } from "./anatomy_eyes.js";
import { drawMouth } from "./anatomy_mouths.js";
import { drawHand, drawGripOverlay } from "./anatomy_hands.js";
import { computeBlinkState, computeBodyMotion } from "./motion_grammar.js";

export const VALID_PROPS = new Set([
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
  "newspaper",
]);

const TEX_W = 1024;
const TEX_H = 1140;

function darken(hex, factor = 0.78) {
  const c = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.round(((c >> 16) & 255) * factor));
  const g = Math.max(0, Math.round(((c >> 8) & 255) * factor));
  const b = Math.max(0, Math.round((c & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

export class CutoutCharacter {
  constructor(id, config) {
    this.id = id;
    this.config = config;
    this.canvas = document.createElement("canvas");
    this.canvas.width = TEX_W;
    this.canvas.height = TEX_H;
    this.ctx = this.canvas.getContext("2d");

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.anisotropy = 4;

    const realH = config.height ?? 1.72;
    const realW = realH * (TEX_W / TEX_H);

    // Pivot at soles of feet (y = 0) so characters stand cleanly on floors & tilt from their base
    const geo = new THREE.PlaneGeometry(realW, realH);
    geo.translate(0, realH * 0.5, 0);

    // Balanced matte paper-cutout material: subtle lift preserves color vibrancy while catching real 3D key/shadow depth!
    const mat = new THREE.MeshLambertMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: this.texture,
      emissiveIntensity: config.emissiveLift ?? 0.11,
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;

    // Matching alpha-tested depth material so Three.js casts exact character silhouette shadows!
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.45,
    });

    this.group = new THREE.Group();
    this.group.add(this.mesh);

    // Soft grounded contact shadow oval directly under soles so characters never look flat/floating!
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
    const shTex = new THREE.CanvasTexture(shCanvas);
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(realW * 0.72, realW * 0.28),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    this.contactShadow.rotation.x = -Math.PI * 0.5;
    this.contactShadow.position.y = 0.015;
    this.group.add(this.contactShadow);

    this._lastKey = "";
  }

  update(tRig, tCam, pose = {}) {
    const view = pose.view || "front"; // front | back | seated | vitrine_mask | cloak_stand
    const expression = pose.expression || "neutral";
    const mouth = pose.mouth || (expression === "happy" ? "smile" : expression === "sad" ? "frown" : "neutral");
    const blinkOverride = pose.blink;
    const blinkState =
      blinkOverride !== undefined
        ? blinkOverride
        : view === "front" || view === "seated"
          ? computeBlinkState(tRig, this.id)
          : 0;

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
    const propHand = pose.propHand || null; // optional explicit "left" | "right" | "both"
    const scarStyle = pose.scarStyle || this.config.scarStyle || "ruined";

    // Apply physical transform (feet anchored at y = 0)
    const bm = computeBodyMotion(tRig, tCam, {
      charId: this.id,
      idleSway: pose.idleSway ?? 0.025,
      swaySpeed: pose.swaySpeed ?? 1.5,
      waddle: pose.waddle ?? 0,
      hover: pose.hover ?? 0,
      squashY: pose.squashY ?? 1.0,
    });

    const shiver = pose.shiver ? Math.sin(tRig * 38 + this.id.length) * 0.025 * pose.shiver : 0;
    this.mesh.rotation.z = bm.rotZ + (pose.bodyLean ?? 0) + shiver;
    this.mesh.position.y = bm.offsetY;
    this.mesh.scale.set((pose.flipX ? -1 : 1) * bm.scaleX, bm.scaleY, 1);

    // Hide contact shadow on display cards (vitrine/cloak_stand) or soften & widen when hovering (S07!)
    if (view === "vitrine_mask" || view === "cloak_stand" || view === "seated") {
      this.contactShadow.visible = false;
    } else {
      this.contactShadow.visible = true;
      const hoverFactor = Math.max(0, bm.offsetY);
      this.contactShadow.scale.set(1 + hoverFactor * 0.85, 1 + hoverFactor * 0.85, 1);
      this.contactShadow.material.opacity = Math.max(0.28, 1.0 - hoverFactor * 0.75);
    }

    const sparkFrame = this.config.robotDamaged ? Math.floor(tRig * 12) % 8 : 0;

    const cacheKey = JSON.stringify([
      view, expression, mouth, blinkState, headTilt, gazeX, gazeY, maskAlpha,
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
      pose.cue, sparkFrame, pose.maskOpen, pose.lift, pose.stride,
      pose.hideLeftArm ? 1 : 0, pose.hideRightArm ? 1 : 0,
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
      cue:pose.cue, sparkFrame, maskOpen: pose.maskOpen, lift: pose.lift, stride: pose.stride,
      hideLeftArm: Boolean(pose.hideLeftArm),
      hideRightArm: Boolean(pose.hideRightArm),
    });
    this.texture.needsUpdate = true;
  }

  redraw(state) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, TEX_W, TEX_H);

    // Special standalone display modes (S03/S17 mask in vitrine, S04 cloak on stand)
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

    // Exact Rover Explains proportions filling canvas height cleanly (head top ~ 75px, feet ~ 1114px):
    // Head height ~ 41% of total character height (adult ~ 2.45 HH, child ~ 2.15 HH)!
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

    // --- FRONT / SEATED VIEW (layered back-to-front with subtle inter-layer cutout shadows) ---

    // 1. Back cape or long back hair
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

    // 2. Legs & Boots
    this._drawLegs(ctx, cx, hipY, footY, torsoW, cfg, state.view === "seated", state.stride);

    // 3. Torso / Tunic / Apron / Royal Coat / Armor / Cloak Wrap
    this._drawTorso(ctx, cx, shoulderY, hipY, torsoW, torsoH, cfg);

    // Optional crimson draped shawl over upper torso (Cynthia S30-S34!)
    if (cfg.shawlColor) {
      this._drawShawl(ctx, cx, shoulderY, torsoW, torsoH, cfg.shawlColor);
    }

    // Optional oversized buttoned cloak wrapping body (young Victor in Werner's cloak S50-S54, Werner fleeing S47-S48!)
    if (cfg.cloakWrap) {
      this._drawCloakWrap(ctx, cx, shoulderY, footY, torsoW, cfg.cloakWrap);
    }

    // 4. Front Cape Drapes (e.g., Doom's iconic green cloak sides over shoulders)
    if (cfg.cape && cfg.cape.frontDrapes) {
      this._drawFrontCapeDrapes(ctx, cx, shoulderY, footY, torsoW, cfg.cape, state.view === "seated");
    }

    // 5. Arms with true Forward-Kinematics hand anchors (returns exact canvas palm coordinates!)
    const leftHand = (state.hideLeftArm || state.leftArm?.hidden) ? null : this._drawArm(ctx, -1, cx - torsoW * 0.46, shoulderY + 34, torsoH, state.leftArm, cfg);
    const rightHand = (state.hideRightArm || state.rightArm?.hidden) ? null : this._drawArm(ctx, 1, cx + torsoW * 0.46, shoulderY + 34, torsoH, state.rightArm, cfg);

    cfg.drawChest?.(ctx,cx,shoulderY);
    // 5b. Hand-FK Anchored Props (strictly bound to palm coordinates + curled grip fingers over handles!)
    if (state.prop && leftHand && rightHand) {
      this._drawAttachedProp(ctx, state, leftHand, rightHand, { cx, shoulderY, hipY, footY, headCy, headW, torsoW });
    }

    if (rightHand) cfg.drawPalm?.(ctx,rightHand,state.cue);
    // 6. Cloak Collar & Gold Clasps (sits nicely over upper chest/arms for Doom/Baron/King)
    if (cfg.cape && cfg.cape.clasps) {
      this._drawCloakClasps(ctx, cx, shoulderY + 12, torsoW, cfg.cape);
    }
    if (cfg.furCollar) {
      this._drawFurCollar(ctx, cx, shoulderY - 6, torsoW, cfg.furCollar);
    }

    // 7. Head Group (rotates around neck pivot!)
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

      // Subtle vertical fold crease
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
      // Full skirt (Cynthia / Sue / villagers)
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

      // Subtle vertical pleat lines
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
      // Small feet peeking beneath skirt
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
        // Genuine seated perspective: splayed foreshortened thighs + bent knee crease + vertical shins + forward boots!
        const hipX = cx + side * (torsoW * 0.20);
        const kneeX = cx + side * (torsoW * 0.30);
        const kneeY = hipY + 54;
        const shinW = legW * 0.94;

        // Splayed upper thigh connecting hip to knee
        ctx.fillStyle = darken(pantsColor, 0.92);
        ctx.beginPath();
        ctx.moveTo(hipX - legW * 0.45, hipY - 18);
        ctx.lineTo(hipX + legW * 0.45, hipY - 18);
        ctx.lineTo(kneeX + shinW * 0.54, kneeY + 8);
        ctx.lineTo(kneeX - shinW * 0.54, kneeY + 8);
        ctx.closePath();
        ctx.fill();

        // Rounded bent knee cap catching top light
        ctx.fillStyle = pantsColor;
        ctx.beginPath();
        ctx.ellipse(kneeX, kneeY, shinW * 0.56, 32, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle under-knee seated fold shadow separating thigh from hanging shin
        ctx.strokeStyle = darken(pantsColor, 0.72);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(kneeX, kneeY + 4, shinW * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();

        // Vertical lower shin hanging down from knee to ankle
        ctx.fillStyle = pantsColor;
        roundRectPath(ctx, kneeX - shinW * 0.48, kneeY + 6, shinW * 0.96, footY - kneeY - 22, 16);
        ctx.fill();

        if (cfg.armorLegs) {
          ctx.strokeStyle = "#7D8590";
          ctx.lineWidth = 5;
          // Knee plate rim & shin armor greave band
          ctx.beginPath();
          ctx.moveTo(kneeX - shinW * 0.46, kneeY + 20);
          ctx.lineTo(kneeX + shinW * 0.46, kneeY + 20);
          ctx.moveTo(kneeX - shinW * 0.46, kneeY + (footY - kneeY) * 0.56);
          ctx.lineTo(kneeX + shinW * 0.46, kneeY + (footY - kneeY) * 0.56);
          ctx.stroke();
        }

        // Prominent forward-facing seated boot planted squarely on footY
        const bw = shinW * 1.32;
        const bh = 54;
        ctx.fillStyle = bootColor;
        ctx.beginPath();
        ctx.moveTo(kneeX - bw * 0.50, footY);
        ctx.quadraticCurveTo(kneeX - bw * 0.48, footY - bh, kneeX + side * 8, footY - bh * 0.96);
        ctx.quadraticCurveTo(kneeX + bw * 0.56, footY - bh * 0.86, kneeX + bw * 0.54, footY);
        ctx.closePath();
        ctx.fill();
        // Crisp sole shadow + toe-cap highlight so boots read unmistakably on throne steps
        ctx.fillStyle = darken(bootColor, 0.72);
        ctx.fillRect(kneeX - bw * 0.50, footY - 10, bw * 1.04, 10);
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.beginPath();
        ctx.ellipse(kneeX + side * 4, footY - bh * 0.55, bw * 0.24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const lx = cx + side * (gap * 0.5 + legW * 0.5);
      ctx.save();
      if (stride) {
        ctx.translate(lx,hipY);
        ctx.rotate(-side*.46*stride);
        ctx.scale(1,1-.15*Math.max(0,side*stride));
        ctx.translate(-lx,-hipY);
      }
      // Leg column
      ctx.fillStyle = pantsColor;
      roundRectPath(ctx, lx - legW * 0.5, hipY - 24, legW, footY - hipY + 8, 18);
      ctx.fill();

      // Segmented metal armor rings (Doctor Doom)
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

      // Rounded boot dome sitting flat on footY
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
    // Subtle directional gradient shading on torso (gives 3D paper-diorama depth, never flat!)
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
      // Doctor Doom's iconic pointed/scalloped green tunic hem
      const pts = 5;
      for (let i = pts; i >= 0; i--) {
        const px = cx - botW * 0.5 + (botW * i) / pts;
        const py = hipY + (i % 2 === 0 ? 16 : 52);
        ctx.lineTo(px, py);
      }
    } else {
      ctx.lineTo(cx - botW * 0.5, hipY + 16);
    }
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = "transparent";

    // Subtle sculpted neck cylinder + soft chin cast shadow for layered paper-theater separation
    if (!cfg.hood && !cfg.mummyBandage) {
      const neckSkin = cfg.skinColor || "#E59D6D";
      ctx.fillStyle = darken(neckSkin, 0.90);
      roundRectPath(ctx, cx - 36, shoulderY - 34, 72, 54, 18);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(24, 18, 28, 0.18)";
    ctx.beginPath();
    ctx.ellipse(cx, shoulderY + 14, topW * 0.34, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle shirt collar V-flaps & buttons on shirts/tunics (Werner, Cynthia, Victor, Villagers, Reed)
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
      // Optional necktie (University Dean, Reed Richards, Prof)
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
        ctx.fillStyle = darken(cfg.tieColor, 0.80);
        ctx.beginPath();
        ctx.moveTo(cx - 12, shoulderY + 28);
        ctx.lineTo(cx + 12, shoulderY + 28);
        ctx.lineTo(cx + 8, shoulderY + 48);
        ctx.lineTo(cx - 8, shoulderY + 48);
        ctx.closePath();
        ctx.fill();
      }
      // Optional open overshirt / jacket over inner sweater (College Victor S70-S101!)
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
      // Optional lab coat open white lapels over tie & shirt (Reed Richards S89-S90!)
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

    // Optional vest / open jacket over shirt (young Victor, travelers)
    if (cfg.vestColor) {
      ctx.fillStyle = cfg.vestColor;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * topW * 0.14, shoulderY + 2);
        ctx.lineTo(cx + side * topW * 0.50, shoulderY + 14);
        ctx.lineTo(cx + side * botW * 0.50, hipY + 14);
        ctx.lineTo(cx + side * botW * 0.12, hipY + 14);
        ctx.closePath();
        ctx.fill();
      }
      // Shirt center placket & buttons
      ctx.strokeStyle = darken(cfg.torsoColor, 0.78);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, shoulderY + 8);
      ctx.lineTo(cx, hipY + 12);
      ctx.stroke();
    }

    // Optional apron (Werner)
    if (cfg.apronColor) {
      const aw = torsoW * 0.74;
      ctx.fillStyle = cfg.apronColor;
      roundRectPath(ctx, cx - aw * 0.5, shoulderY + 75, aw, torsoH - 55, 8);
      ctx.fill();
      // Apron straps
      ctx.fillRect(cx - aw * 0.36, shoulderY + 6, 18, 76);
      ctx.fillRect(cx + aw * 0.36 - 18, shoulderY + 6, 18, 76);
      // Pocket outline
      ctx.strokeStyle = darken(cfg.apronColor, 0.74);
      ctx.lineWidth = 4;
      ctx.strokeRect(cx - 44, hipY - 82, 88, 56);
    }

    // Optional Tibetan monk draped diagonal chest sash (Phase 4 Monks)
    if (cfg.monkSash) {
      ctx.save();
      ctx.fillStyle = cfg.monkSash;
      ctx.beginPath();
      ctx.moveTo(cx - topW * 0.44, shoulderY + 4);
      ctx.lineTo(cx - topW * 0.14, shoulderY + 4);
      ctx.lineTo(cx + botW * 0.50, hipY + 12);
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

    // Optional Royal / Baron crown insignia & armor chest emblem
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
      // Gold medal chain across chest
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

    // Optional guard chest diamond (Latverian Guard)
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

    // Optional Superhero Chest Emblems ("4", "star", "arc", "panther")
    if (cfg.chestEmblem) {
      ctx.save();
      const ey = shoulderY + 114;
      if (cfg.chestEmblem === "4") {
        ctx.fillStyle = "#F4F8FC";
        ctx.beginPath(); ctx.arc(cx, ey, 44, 0, Math.PI * 2); ctx.fill();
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
          const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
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
        ctx.beginPath(); ctx.arc(cx, ey, 44, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#D8FCFF";
        ctx.beginPath(); ctx.arc(cx, ey, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#48B8E8";
        ctx.lineWidth = 5;
        ctx.stroke();
      } else if (cfg.chestEmblem === "panther") {
        // Wakandan gold-and-purple vibranium claw necklace
        ctx.strokeStyle = "#DFB848";
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(cx, shoulderY + 34, 72, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
        for (let i = -3; i <= 3; i++) {
          const ang = Math.PI * 0.5 + i * 0.16;
          const bx = cx + Math.cos(ang) * 72;
          const by = shoulderY + 34 + Math.sin(ang) * 72;
          ctx.fillStyle = i % 2 === 0 ? "#F2CE5E" : "#B874F8";
          ctx.beginPath();
          ctx.moveTo(bx - 6, by); ctx.lineTo(bx + 6, by); ctx.lineTo(bx + i * 3, by + 32);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }

    // Optional damaged Doombot scorch marks & sparks (Phase 4 comedic decoy aftermath)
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

    // Belt + Gold Buckle
    if (cfg.beltColor) {
      const by = hipY - 38;
      const bw = botW * 0.96;
      const bh = 38;
      ctx.fillStyle = cfg.beltColor;
      ctx.fillRect(cx - bw * 0.5, by, bw, bh);

      // Subtle vertical belt pouches/segments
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

    const shoulderAng = (armPose.shoulder ?? (side * -0.16));
    const elbowAng = (armPose.elbow ?? (side * 0.10));

    const sleeveColor = (side < 0 && cfg.leftSleeveColor)
      ? cfg.leftSleeveColor
      : (side>0 && cfg.rightSleeveColor || cfg.sleeveColor || cfg.jacketColor || cfg.torsoColor || "#B9C3CC");
    const handColor = (side < 0 && cfg.leftGloveColor)
      ? cfg.leftGloveColor
      : (side>0 && cfg.rightGloveColor || cfg.gloveColor || cfg.skinColor || "#E59D6D");

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(shoulderAng);

    // Subtle cutout shadow under arm
    ctx.shadowColor = "rgba(15, 14, 24, 0.24)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Upper arm capsule with subtle directional volume gradient
    const uGrad = ctx.createLinearGradient(-armW * 0.5, 0, armW * 0.5, 0);
    uGrad.addColorStop(0, sleeveColor);
    uGrad.addColorStop(0.75, sleeveColor);
    uGrad.addColorStop(1, darken(sleeveColor, 0.85));
    ctx.fillStyle = uGrad;
    roundRectPath(ctx, -armW * 0.48, -armW * 0.36, armW * 0.96, upperLen + armW * 0.36, armW * 0.46);
    ctx.fill();

    // Circular elbow joint + tapered forearm
    ctx.translate(0, upperLen);
    ctx.rotate(elbowAng);

    const fGrad = ctx.createLinearGradient(-armW * 0.44, 0, armW * 0.44, 0);
    fGrad.addColorStop(0, sleeveColor);
    fGrad.addColorStop(0.75, sleeveColor);
    fGrad.addColorStop(1, darken(sleeveColor, 0.84));
    ctx.fillStyle = fGrad;
    roundRectPath(ctx, -armW * 0.42, -armW * 0.32, armW * 0.84, foreLen + armW * 0.32, armW * 0.40);
    ctx.fill();

    // Armor cuff / shirt cuff line
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = darken(sleeveColor, 0.72);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-armW * 0.40, foreLen * 0.74);
    ctx.lineTo(armW * 0.40, foreLen * 0.74);
    ctx.stroke();

    // Hand
    drawHand(ctx, {
      x: 0,
      y: foreLen + 14,
      size: 62,
      angle: Math.PI, // fingers pointing along forearm direction
      mirror: side > 0,
      color: handColor,
      pose: armPose.hand || "open",
    });

    ctx.restore();

    // Exact Forward-Kinematics canvas coordinates of palm center + elbow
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
    // For powerballs / raised items, prefer whichever arm is lifted further away from body!
    const lLift = Math.abs(state.leftArm?.shoulder ?? 0);
    const rLift = Math.abs(state.rightArm?.shoulder ?? 0);
    if (Math.abs(lLift - rLift) > 0.25) return lLift > rLift ? leftHand : rightHand;
    return defaultSide === "left" ? leftHand : rightHand;
  }

  _drawAttachedProp(ctx, state, leftHand, rightHand, dims) {
    const { cx, shoulderY, hipY, footY, headCy, headW, torsoW } = dims;
    const gripOver = (h) =>
      drawGripOverlay(ctx, {
        x: h.handX,
        y: h.handY,
        size: 60,
        angle: h.totalAngle + Math.PI,
        mirror: h.side > 0,
        color: h.handColor,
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
        if (state.propHand === "both" || (Math.abs(leftHand.handX - rightHand.handX) < torsoW * 1.1 && Math.abs(leftHand.handY - rightHand.handY) < 95)) {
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
        // Center powerball cleanly just outside open palm along forearm axis!
        const ox = h.handX - Math.sin(h.totalAngle) * 28;
        const oy = h.handY + Math.cos(h.totalAngle) * 28;
        const glowColor =
          state.prop === "purple_spark" ? "#D682FF" : state.prop === "gold_spark" ? "#FFD654" : "#7DFF9C";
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

    // Upper cloak mantle flap
    ctx.fillStyle = cape.color;
    ctx.beginPath();
    ctx.moveTo(cx - torsoW * 0.54, y - 10);
    ctx.lineTo(cx + torsoW * 0.54, y - 10);
    ctx.lineTo(cx + torsoW * 0.62, y + 66);
    ctx.lineTo(cx - torsoW * 0.62, y + 66);
    ctx.closePath();
    ctx.fill();

    // Gold chain connecting two round clasps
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
    ctx.lineTo(cx + w * 0.10, y + 76);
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

    // Optional Hood Backdrop (Doctor Doom green hood enclosing head)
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

      // Subtle hood drapery fold strokes
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = darken(cfg.hood.color, 0.75);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.42, cy + hh * 0.42);
      ctx.quadraticCurveTo(cx - hw * 0.44, cy - hh * 0.26, cx - hw * 0.14, cy - hh * 0.44);
      ctx.moveTo(cx + hw * 0.42, cy + hh * 0.42);
      ctx.quadraticCurveTo(cx + hw * 0.44, cy - hh * 0.26, cx + hw * 0.14, cy - hh * 0.44);
      ctx.stroke();

      // Deep dark hood interior shadow recess
      ctx.fillStyle = cfg.hood.innerShadow || "#0E1C0D";
      ctx.beginPath();
      ctx.ellipse(cx, cy + hh * 0.04, headW * 0.54, headH * 0.53, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ears (only if not fully enclosed in Doom's hood)
    if (!cfg.hood) {
      for (const side of [-1, 1]) {
        const ex = cx + side * headW * 0.49;
        const ey = cy + headH * 0.04;
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(ex, ey, headW * 0.075, headH * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tiny inner C-curve ear fold (zero outer stroke!)
        ctx.strokeStyle = darken(skin, 0.74);
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex - side * 4, ey, headW * 0.032, side < 0 ? 0.5 : Math.PI - 0.5, side < 0 ? Math.PI * 1.4 : Math.PI * 1.85);
        ctx.stroke();

        // Optional gold earring (Cynthia)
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

    // Base human face (always drawn underneath even for Doom so maskAlpha < 1 reveals scarred Victor seamlessly!)
    if (!cfg.hasMask || state.maskAlpha < 0.99) {
      ctx.save();
      ctx.shadowColor = "rgba(18, 14, 22, 0.22)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      // Soft directional 3D volume gradient on face (warm top-left key -> gentle shaded chin rim!)
      const fGrad = ctx.createRadialGradient(
        cx - headW * 0.14, cy - headH * 0.16, headW * 0.08,
        cx + headW * 0.04, cy + headH * 0.06, headW * 0.62
      );
      fGrad.addColorStop(0, skin);
      fGrad.addColorStop(0.72, skin);
      fGrad.addColorStop(1, darken(skin, 0.88));
      ctx.fillStyle = fGrad;
      if (cfg.hood) {
        // Slightly squircle face inside Doom's hood (exact match to S14_mid.jpg!)
        roundRectPath(ctx, cx - headW * 0.47, cy - headH * 0.46, headW * 0.94, headH * 0.92, headW * 0.28);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(cx, cy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

cfg.drawComplexion?.(ctx, cx, cy, headW, headH, state);
      // Exact Victor burn scars & stitches when scarred=true (supports full "ruined" burn vs "thin" scar!)
      if (cfg.scarred) {
        if (state.scarStyle === "thin") {
          this._drawThinScar(ctx, cx, cy, headW, headH);
        } else {
          this._drawDoomScars(ctx, cx, cy, headW, headH);
        }
      }

      // Beard (full or goatee)
      if (cfg.beard) {
        this._drawBeard(ctx, cx, cy, headW, headH, cfg.beard);
      }

      // Eyes (ZERO nose on humans!)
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
        gazeY: state.gazeY,
      });

      // Mouth
      drawMouth(ctx, {
        cx,
        cy: cy + headH * 0.26,
        headW,
        mouth: state.mouth,
      });

      // Hair / Headscarf / Helmet / Crown / Glasses / Bandage / Mummy Gauze (when not hooded)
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

    // Ghost's iconic black oval quantum mask w/ 4 glowing red lenses (renders cleanly inside her white hood!)
    cfg.drawHelmet?.(ctx,cx,cy,headW,headH);
    if (cfg.ghostMask) {
      this._drawGhostMask(ctx, cx, cy, headW, headH);
    }

    // Doctor Doom Metal Mask Overlay (supports smooth 0..1 opacity dissolve over scarred Victor!)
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
        maskAlpha: state.maskAlpha,
      });
    }
    cfg.drawPostMask?.(ctx, cx, cy, headW, headH, state);

    // Optional gold crown resting snugly atop Doom's hood (King of Latveria Phase 4)
    if (cfg.hood && cfg.crown) {
      this._drawCrown(ctx, cx, cy - headH * 0.51, headW * 0.66, cfg.crown);
    }

    // Optional short-circuiting scorch & 12fps spark streaks on damaged Doombot decoys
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
      ctx.lineTo(sx0 + (sPhase % 2 === 0 ? 34 : -34), sy0 - 22 - (sPhase % 3) * 10);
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
    // Matches S14_mid.jpg: 3 muted crimson burn patches + pale raised stitched scar ribbons + cross stitches
    ctx.save();
    ctx.fillStyle = "#AE5C5C";
    // Forehead burn
    ctx.beginPath();
    ctx.ellipse(cx - headW * 0.08, cy - headH * 0.34, headW * 0.14, headH * 0.08, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Left cheek burn
    ctx.beginPath();
    ctx.ellipse(cx - headW * 0.26, cy + headH * 0.24, headW * 0.12, headH * 0.13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Large right cheek burn
    ctx.beginPath();
    ctx.moveTo(cx + headW * 0.08, cy + headH * 0.06);
    ctx.quadraticCurveTo(cx + headW * 0.36, cy + headH * 0.04, cx + headW * 0.38, cy + headH * 0.26);
    ctx.quadraticCurveTo(cx + headW * 0.24, cy + headH * 0.42, cx + headW * 0.08, cy + headH * 0.38);
    ctx.closePath();
    ctx.fill();

    // Raised pale stitched scar ribbons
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
        const nx = (-dy / len) * 12;
        const ny = (dx / len) * 12;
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
      [cx + headW * 0.14, cy + headH * 0.24],
    ]);
    drawStitchedLine([
      [cx - headW * 0.29, cy + headH * 0.05],
      [cx - headW * 0.20, cy + headH * 0.18],
      [cx - headW * 0.17, cy + headH * 0.36],
    ]);
    drawStitchedLine([
      [cx + headW * 0.06, cy + headH * 0.38],
      [cx + headW * 0.22, cy + headH * 0.42],
      [cx + headW * 0.34, cy + headH * 0.34],
    ]);
    ctx.restore();
  }

  _drawThinScar(ctx, cx, cy, headW, headH) {
    // Minimal hairline scar on right cheek (S107: "Others say it was a thin scar")
    ctx.save();
    ctx.strokeStyle = "#A25856";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + headW * 0.20, cy + headH * 0.04);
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
      // Baron's neat mustache + chin goatee (S26_mid.jpg)
      // Mustache
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.18, cy + headH * 0.22);
      ctx.quadraticCurveTo(cx - headW * 0.08, cy + headH * 0.14, cx, cy + headH * 0.18);
      ctx.quadraticCurveTo(cx + headW * 0.08, cy + headH * 0.14, cx + headW * 0.18, cy + headH * 0.22);
      ctx.quadraticCurveTo(cx, cy + headH * 0.20, cx - headW * 0.18, cy + headH * 0.22);
      ctx.closePath();
      ctx.fill();
      // Goatee
      roundRectPath(ctx, cx - headW * 0.14, cy + headH * 0.34, headW * 0.28, headH * 0.18, headW * 0.10);
      ctx.fill();
    } else if (beard.style === "mustache") {
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.20, cy + headH * 0.22);
      ctx.quadraticCurveTo(cx, cy + headH * 0.12, cx + headW * 0.20, cy + headH * 0.22);
      ctx.quadraticCurveTo(cx, cy + headH * 0.20, cx - headW * 0.20, cy + headH * 0.22);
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
      // Iconic spiky dark espresso hair of young Victor (frame_0120s.jpg / S19_mid.jpg)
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
      ctx.lineTo(cx + headW * 0.50, cy - headH * 0.02);
      ctx.lineTo(cx + headW * 0.44, cy - headH * 0.28);
      ctx.quadraticCurveTo(cx, cy - headH * 0.42, cx - headW * 0.42, cy - headH * 0.26);
      ctx.closePath();
      ctx.fill();

      // Subtle lighter highlight tuft curves inside dark hair
      ctx.strokeStyle = "#3E322D";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.20, cy - headH * 0.46);
      ctx.quadraticCurveTo(cx - headW * 0.04, cy - headH * 0.58, cx + headW * 0.06, cy - headH * 0.44);
      ctx.moveTo(cx + headW * 0.14, cy - headH * 0.45);
      ctx.quadraticCurveTo(cx + headW * 0.26, cy - headH * 0.56, cx + headW * 0.34, cy - headH * 0.40);
      ctx.stroke();
    } else if (style === "bald_sides") {
      // Werner / Baron / Elder tufts on left & right temples
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + side * headW * 0.46, cy - headH * 0.08, headW * 0.07, headH * 0.18, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "long_parted") {
      // Sue Storm / Cynthia front parted bangs
      ctx.beginPath();
      ctx.moveTo(cx - headW * 0.50, cy + headH * 0.04);
      ctx.quadraticCurveTo(cx - headW * 0.52, cy - headH * 0.56, cx, cy - headH * 0.54);
      ctx.quadraticCurveTo(cx + headW * 0.52, cy - headH * 0.56, cx + headW * 0.50, cy + headH * 0.04);
      ctx.lineTo(cx + headW * 0.42, cy - headH * 0.28);
      ctx.quadraticCurveTo(cx + headW * 0.14, cy - headH * 0.34, cx, cy - headH * 0.42);
      ctx.quadraticCurveTo(cx - headW * 0.14, cy - headH * 0.34, cx - headW * 0.42, cy - headH * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (style === "curly") {
      // Curly dark villager hair
      for (const [ox, oy, r] of [
        [-0.42, -0.26, 0.14], [-0.28, -0.44, 0.16], [-0.08, -0.50, 0.17],
        [0.12, -0.50, 0.17], [0.30, -0.42, 0.16], [0.42, -0.24, 0.14],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + headW * ox, cy + headH * oy, headW * r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "ponytail") {
      // Little villager girl
      ctx.beginPath();
      ctx.ellipse(cx + headW * 0.48, cy - headH * 0.08, headW * 0.13, headH * 0.22, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy - headH * 0.16, headW * 0.48, Math.PI * 1.05, Math.PI * 1.95);
      ctx.quadraticCurveTo(cx, cy - headH * 0.34, cx - headW * 0.46, cy - headH * 0.22);
      ctx.closePath();
      ctx.fill();
    } else {
      // Neat parted short hair (King, mustachioed villager)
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
    ctx.quadraticCurveTo(cx - headW * 0.56, cy - headH * 0.62, cx, cy - headH * 0.60);
    ctx.quadraticCurveTo(cx + headW * 0.58, cy - headH * 0.60, cx + headW * 0.54, cy - headH * 0.14);
    ctx.quadraticCurveTo(cx, cy - headH * 0.38, cx - headW * 0.54, cy - headH * 0.14);
    ctx.closePath();
    ctx.fill();

    // Side scarf knot tail on left
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.48, cy - headH * 0.24);
    ctx.quadraticCurveTo(cx - headW * 0.68, cy - headH * 0.08, cx - headW * 0.58, cy + headH * 0.12);
    ctx.quadraticCurveTo(cx - headW * 0.44, cy - headH * 0.02, cx - headW * 0.44, cy - headH * 0.18);
    ctx.closePath();
    ctx.fill();

    // Subtle fabric fold line
    ctx.strokeStyle = darken(color, 0.80);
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
    // Top spike ridge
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
    // Outer dome + sweeping cheek guards framing face cleanly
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
    // Iconic dark plum center crest ridge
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
    // Sculpted gold brow band
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.roundRect(cx - headW * 0.44, baseY + 12, headW * 0.88, 28, 10);
    ctx.fill();
    // Iconic tall sweeping curved golden horns!
    for (const s of [-1, 1]) {
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(cx + s * headW * 0.24, baseY + 18);
      ctx.quadraticCurveTo(cx + s * headW * 0.62, baseY - 40, cx + s * headW * 0.48, baseY - 128);
      ctx.quadraticCurveTo(cx + s * headW * 0.34, baseY - 62, cx + s * headW * 0.10, baseY + 16);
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
    // Sleek dark oval containment faceplate inside white hood
    ctx.fillStyle = "#2A2E38";
    ctx.beginPath();
    ctx.ellipse(cx, cy + headH * 0.02, headW * 0.44, headH * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iconic glowing red multi-lens Ghost goggles (2 large + 2 small red glowing lenses!)
    for (const [ox, oy, r] of [[-0.18, -0.04, 28], [0.18, -0.04, 28], [-0.28, -0.18, 14], [0.28, -0.18, 14]]) {
      const lx = cx + headW * ox;
      const ly = cy + headH * oy;
      ctx.fillStyle = "#52141C";
      ctx.beginPath(); ctx.arc(lx, ly, r + 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FF3844";
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFC4C8";
      ctx.beginPath(); ctx.arc(lx - r * 0.28, ly - r * 0.28, r * 0.28, 0, Math.PI * 2); ctx.fill();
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
    // Bottom band highlight
    ctx.shadowColor = "transparent";
    ctx.fillStyle = darken(color || "#E5B93A", 0.84);
    ctx.fillRect(cx - w * 0.48, baseY - 2, w * 0.96, 14);
    ctx.restore();
  }

  _drawBabyVictor(ctx, cx, y, torsoW) {
    // Swaddled sleeping baby Victor cradled by Cynthia (frame_0045s.jpg)
    ctx.save();
    ctx.translate(cx - 10, y + 18);
    ctx.rotate(-0.18);
    ctx.shadowColor = "rgba(18,14,22,0.22)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // White swaddle blanket oval
    ctx.fillStyle = "#F4F0E8";
    ctx.beginPath();
    ctx.ellipse(0, 12, torsoW * 0.64, torsoW * 0.34, 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Swaddle wrap crease
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#DED8CC";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.36, -12);
    ctx.quadraticCurveTo(0, 42, torsoW * 0.48, 22);
    ctx.stroke();

    // Baby round tan head
    const bx = -torsoW * 0.30;
    const by = -18;
    ctx.fillStyle = "#E9AB82";
    ctx.beginPath();
    ctx.arc(bx, by, 64, 0, Math.PI * 2);
    ctx.fill();

    // Tiny tuft of dark Victor hair
    ctx.fillStyle = "#221816";
    ctx.beginPath();
    ctx.ellipse(bx + 4, by - 54, 24, 12, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sleeping baby closed eyes + rosy cheeks + tiny smile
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
    grad.addColorStop(1, darken(color, 0.80));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, shoulderY + 4);
    ctx.quadraticCurveTo(cx, shoulderY - 14, cx + topW * 0.5, shoulderY + 4);
    ctx.lineTo(cx + botW * 0.5, botY);
    ctx.quadraticCurveTo(cx, botY + 24, cx - botW * 0.5, botY);
    ctx.closePath();
    ctx.fill();
    // Folded thick collar + center seam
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
    // Bridge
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
    ctx.moveTo(cx - headW * 0.50, cy - headH * 0.14);
    ctx.quadraticCurveTo(cx - headW * 0.52, cy - headH * 0.58, cx, cy - headH * 0.56);
    ctx.quadraticCurveTo(cx + headW * 0.52, cy - headH * 0.58, cx + headW * 0.50, cy - headH * 0.14);
    ctx.quadraticCurveTo(cx, cy - headH * 0.26, cx - headW * 0.50, cy - headH * 0.14);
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
    // Full head gauze wrap covering forehead, cheeks & chin while leaving clean horizontal eye slot!
    ctx.save();
    ctx.fillStyle = "#EAE3D2";
    // Upper forehead wrap
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.51, cy - headH * 0.19);
    ctx.quadraticCurveTo(cx - headW * 0.54, cy - headH * 0.57, cx, cy - headH * 0.56);
    ctx.quadraticCurveTo(cx + headW * 0.54, cy - headH * 0.57, cx + headW * 0.51, cy - headH * 0.19);
    ctx.quadraticCurveTo(cx, cy - headH * 0.25, cx - headW * 0.51, cy - headH * 0.19);
    ctx.closePath();
    ctx.fill();

    // Lower cheek/jaw/mouth wrap (covers mouth & chin cleanly!)
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.50, cy + headH * 0.08);
    ctx.quadraticCurveTo(cx, cy + headH * 0.14, cx + headW * 0.50, cy + headH * 0.08);
    ctx.quadraticCurveTo(cx + headW * 0.52, cy + headH * 0.54, cx, cy + headH * 0.55);
    ctx.quadraticCurveTo(cx - headW * 0.52, cy + headH * 0.54, cx - headW * 0.50, cy + headH * 0.08);
    ctx.closePath();
    ctx.fill();

    // Side temple gauze bands enclosing the eye slot edges
    for (const side of [-1, 1]) {
      roundRectPath(ctx, cx + side * headW * 0.38 - 22, cy - headH * 0.22, 44, headH * 0.34, 14);
      ctx.fill();
    }

    // Criss-cross overlapping gauze strip seams (subtle tactile layered depth!)
    ctx.strokeStyle = "#C6BCAE";
    ctx.lineWidth = 4;
    for (const [x0, y0, cx0, cy0, x1, y1] of [
      [-0.46, -0.38, 0.0, -0.44, 0.46, -0.30],
      [-0.44, -0.26, 0.0, -0.20, 0.44, -0.28],
      [-0.46, 0.20, 0.0, 0.32, 0.46, 0.22],
      [-0.40, 0.38, 0.0, 0.28, 0.40, 0.42],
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
    // Point sword cleanly forward/outward from the gripping fist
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
    // Fuller highlight down center of blade
    ctx.strokeStyle = "#F4F8FC";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -225); ctx.stroke();
    // Crossguard & hilt gripped at (0, 0)
    ctx.fillStyle = "#E0B844";
    roundRectPath(ctx, -38, -28, 76, 18, 6);
    ctx.fill();
    ctx.fillStyle = "#4F3624";
    roundRectPath(ctx, -10, -10, 20, 46, 6);
    ctx.fill();
    ctx.fillStyle = "#E0B844";
    ctx.beginPath(); ctx.arc(0, 40, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _drawOpenBook(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);
    ctx.shadowColor = "rgba(18,14,22,0.24)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    // Crimson leather back cover
    ctx.fillStyle = "#8C2228";
    roundRectPath(ctx, -118, -74, 236, 148, 10);
    ctx.fill();
    // Cream open pages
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
      ctx.moveTo(-84, row); ctx.lineTo(-18, row);
      ctx.moveTo(18, row); ctx.lineTo(84, row);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawStackBooks(ctx, cx, y, torsoW) {
    ctx.save();
    ctx.shadowColor = "rgba(18,14,22,0.22)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    // Left green tome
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
    // Right crimson tome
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
    // Classic black telephone handset anchored to left hand near ear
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
    // White quill feather anchored to right hand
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
    // Grounded leather travel satchel / folded cloak pack hanging cleanly DOWN from the fist at (x, y)!
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = "rgba(18,14,22,0.24)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    // Leather grip handle loop centered right inside fist (0, 0)
    ctx.strokeStyle = "#4A311E";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 18, 24, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Bundled cloak/bag body hanging naturally below wrist
    const grad = ctx.createLinearGradient(-64, 24, 64, 134);
    grad.addColorStop(0, "#8B6849");
    grad.addColorStop(1, "#62462E");
    ctx.fillStyle = grad;
    roundRectPath(ctx, -64, 26, 128, 102, 24);
    ctx.fill();
    ctx.shadowColor = "transparent";
    // Fold flap + brass buckle straps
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
    // Radiant multi-layered comic-book energy powerball centered cleanly in the open palm!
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

    // Crisp bright plasma core + subtle orbiting energy rings
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.42, r * 0.20, 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.40, r * 0.18, -0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawMug(ctx, x, y, side = 1) {
    // Coffee mug with handle centered right at (x, y) inside the gripping fist!
    ctx.save();
    ctx.translate(x, y);
    const dir = side > 0 ? 1 : -1;
    ctx.shadowColor = "rgba(18,14,22,0.20)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    // Handle ring at (0, 0)
    ctx.strokeStyle = "#D4CCB8";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    // Mug body extending cleanly outward from handle
    ctx.fillStyle = "#F3EFE6";
    roundRectPath(ctx, dir > 0 ? 8 : -64, -34, 56, 68, 9);
    ctx.fill();
    ctx.shadowColor = "transparent";
    // Warm dark coffee rim + subtle steam wisps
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
    // Stiff paper sheet held by its bottom corner cleanly inside the fist at (x, y)!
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
    // Clipboard gripped by its side/bottom cleanly at (x, y)!
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.10);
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
    // Glowing white-hot forged Doom iron mask held by side rim cleanly inside palm at (x, y)!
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

    // Glowing yellow-white eye slits & lower mouth grill slats
    ctx.fillStyle = "#FFF4B0";
    ctx.fillRect(-34, -22, 26, 12);
    ctx.fillRect(8, -22, 26, 12);
    for (const gx of [-22, -11, 0, 11, 22]) {
      ctx.fillRect(gx - 3, 24, 6, 22);
    }
    ctx.restore();
  }

  _drawCrownProp(ctx, x, y) {
    // Royal Latverian gold crown gripped by base rim at (x, y)
    ctx.save();
    ctx.translate(x, y - 22);
    ctx.rotate(-0.12);
    this._drawCrown(ctx, 0, 18, 126, "#EAC03C");
    // Ruby/emerald gems along lower crown band
    for (const [gx, col] of [[-32, "#32A852"], [0, "#D4323C"], [32, "#32A852"]]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(gx, 22, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBroom(ctx, x, y, wristAngle = 0, footY = 1114) {
    // Wooden monastery broom gripped in fist (x, y) angled neatly down toward stone floor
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
    // Straw bristle fan at bottom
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
    // Heavy blacksmith hammer gripped squarely at handle inside palm (x, y)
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
    // Rolled & partially unfurled mystical parchment scroll held cleanly at (x, y)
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
    // Crimson/gold lacquered wooden roller caps top & bottom
    for (const ry of [-60, 48]) {
      ctx.fillStyle = "#8E2228";
      roundRectPath(ctx, -64, ry, 128, 18, 6);
      ctx.fill();
      ctx.fillStyle = "#E0B844";
      ctx.fillRect(-74, ry + 3, 12, 12);
      ctx.fillRect(62, ry + 3, 12, 12);
    }
    // Arcane rune lines
    ctx.strokeStyle = "#2E7A48";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -4, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#8A5E36";
    ctx.lineWidth = 3;
    for (const yOff of [-32, 26, 36]) {
      ctx.beginPath(); ctx.moveTo(-36, yOff); ctx.lineTo(36, yOff); ctx.stroke();
    }
    ctx.restore();
  }

  _drawBreadLoaf(ctx, x, y) {
    // Warm golden crusty artisan bread loaf nestled in palm at (x, y)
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
      ctx.beginPath(); ctx.moveTo(sx - 10, -14); ctx.lineTo(sx + 8, 12); ctx.stroke();
    }
    ctx.restore();
  }

  _drawNewspaper(ctx, x, y) {
    // Crisp broadsheet newspaper ("AMERICA NEWS · 4 HEROES!") gripped at bottom corner (x, y)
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
    // Bold dark masthead bar + iconic blue "4" photo box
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
    // Legs/boots first
    this._drawLegs(ctx, cx, hipY, footY, torsoW, cfg, false);

    // Outstretched arms if cape is worn (drawn outside cape contour for clear silhouette)
    if (cfg.cape) {
      if (state.leftArm) {
        this._drawArm(ctx, -1, cx - torsoW * 0.44, shoulderY + 42, torsoH, state.leftArm, cfg);
      }
      if (state.rightArm) {
        this._drawArm(ctx, 1, cx + torsoW * 0.44, shoulderY + 42, torsoH, state.rightArm, cfg);
      }
    }

    // Full sweeping back cape & hood (Doctor Doom S02_mid.jpg & S07_mid.jpg!)
    if (cfg.cape) {
      ctx.save();
      ctx.fillStyle = cfg.cape.color;
      const topW = torsoW * 1.10;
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

      // Subtle vertical cloak drapery folds
      ctx.strokeStyle = darken(cfg.cape.color, 0.78);
      ctx.lineWidth = 5;
      for (const f of [-0.28, -0.10, 0.10, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(cx + topW * f * 0.7, shoulderY + 46);
        ctx.quadraticCurveTo(cx + botW * f * 0.9, (shoulderY + botY) * 0.6, cx + botW * f, botY - 12);
        ctx.stroke();
      }

      if (cfg.backHorns) {
        ctx.fillStyle=cfg.hair.color;
        ctx.beginPath();ctx.roundRect(cx-headW*.5,headCy-headH*.49,headW,headH*1.1,headW*.42);ctx.fill();
        this._drawLokiHorns(ctx,cx,headCy-headH*.42,headW,cfg.backHorns);
        ctx.restore();
        return;
      }
      if (!cfg.hood) {
        // Non-hooded caped heroes (e.g., Thor) show ears + full back hair cascade over the cape collar!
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
          for (const fx of [-0.20, 0.0, 0.20]) {
            ctx.beginPath();
            ctx.moveTo(cx + headW * fx, headCy - headH * 0.25);
            ctx.lineTo(cx + headW * fx * 1.15, headCy + headH * 0.62);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = cfg.hair ? cfg.hair.color : bSkin;
          ctx.beginPath();
          ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        cfg.drawBackHelmet?.(ctx, cx, headCy, headW, headH, shoulderY, torsoW, state);
        ctx.restore();
        return;
      }
      // Hood back silhouette (dome with subtle vertical center/side fold creases — frame_0002s.jpg!)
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

    // Non-hooded character back view (Victor/Werner climbing cliff S48, cloaked Victor facing castle S54!)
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
    // Back of head (ears + white bandage wrap OR full hair / bald skin)
    const skin = cfg.skinColor || "#E59D6D";
    if (cfg.mummyBandage || cfg.bandaged) {
      if (state.prop === "iron_mask_hot") {
        // Radiant molten orange heat halo flaring around the sides of the head as the hot iron sears!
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
      ctx.ellipse(cx, headCy, headW * 0.50, headH * 0.51, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = "#CFCAC0";
      ctx.lineWidth = 8;
      for (const [yOff, tilt] of [[-0.30, -0.10], [-0.12, 0.08], [0.06, -0.07], [0.24, 0.09], [0.40, -0.06]]) {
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
    ctx.ellipse(cx, headCy, headW * 0.49, headH * 0.50, 0, 0, Math.PI * 2);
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
    // S03 / S17: Empty metal Doom mask mounted inside gold display case
    drawDoomMaskFace(ctx, {
      cx: TEX_W * 0.5,
      cy: TEX_H * 0.52,
      headW: 780,
      headH: 920,
      expression: "vitrine",
      showEyes: false,
      maskAlpha: 1.0,
    });
  }

  _drawCloakOnStand(ctx) {
    // S04: Empty green cloak & dark hollow hood draped on a gold stand!
    const cx = TEX_W * 0.5;
    const footY = TEX_H - 28;
    const shoulderY = 430;
    const headCy = 260;
    const headW = 365;
    const headH = 385;

    // Dark interior hollow cloak shadow
    ctx.fillStyle = "#101E11";
    ctx.beginPath();
    ctx.moveTo(cx - 210, shoulderY);
    ctx.lineTo(cx + 210, shoulderY);
    ctx.lineTo(cx + 310, footY - 24);
    ctx.lineTo(cx - 310, footY - 24);
    ctx.closePath();
    ctx.fill();

    // Gold vertical wooden/brass stand pole visible down center
    ctx.fillStyle = "#B89A38";
    ctx.fillRect(cx - 14, shoulderY + 10, 28, footY - shoulderY - 30);
    // Gold stand pedestal base
    ctx.fillStyle = "#C9A83F";
    roundRectPath(ctx, cx - 180, footY - 42, 360, 40, 8);
    ctx.fill();
    ctx.fillStyle = "#B09032";
    roundRectPath(ctx, cx - 125, footY - 68, 250, 30, 6);
    ctx.fill();

    // Left & right green cloak drapes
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

    // Empty raised green hood with pitch-dark hollow inside
    ctx.fillStyle = "#2F803D";
    ctx.beginPath();
    ctx.moveTo(cx - 210, shoulderY + 8);
    ctx.quadraticCurveTo(cx - 220, headCy - 210, cx, headCy - 225);
    ctx.quadraticCurveTo(cx + 220, headCy - 210, cx + 210, shoulderY + 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#101C10";
    ctx.beginPath();
    ctx.ellipse(cx, headCy + 28, headW * 0.42, headH * 0.50, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gold clasps + chain across throat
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
}
