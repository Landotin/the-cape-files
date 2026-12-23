// Declarative Shot Director for The Cape Files Engine
// Pure deterministic function of timeline time `t` (HyperFrames `hf-seek` compliant).

import * as THREE from "three";
import { CapeStage } from "./stage.js";
import { dualClock, easeValue, lerp, cameraShake } from "./clock.js";
import { CutoutCharacter } from "./rig/cutout_character.js";
import { drawCharacterCallout, drawMapLabel } from "./vfx/diegetic_ui.js";

import { createSpaceGlobeSet } from "./sets/set_space_globe.js";
import { createVoronoiSunSet } from "./sets/set_voronoi_sun.js";
import { createGodThroneSet } from "./sets/set_god_throne.js";
import { createBaronCastleSet } from "./sets/set_baron_castle.js";
import { createLatveriaTownSet } from "./sets/set_latveria_town.js";
import { createNatureMontageSet } from "./sets/set_nature_montage.js";
import { createLatveriaCampSet } from "./sets/set_latveria_camp.js";
import { createCastleCliffSet } from "./sets/set_castle_cliff.js";
import { createTentInteriorSet } from "./sets/set_tent_interior.js";
import { createRitualForestSet } from "./sets/set_ritual_forest.js";
import { createBaronBedroomSet } from "./sets/set_baron_bedroom.js";
import { createSnowMountainSet } from "./sets/set_snow_mountain.js";
import { createHarborDeanSet } from "./sets/set_harbor_dean.js";

const SET_FACTORIES = {
  space_globe: createSpaceGlobeSet,
  voronoi_sun: createVoronoiSunSet,
  god_throne: createGodThroneSet,
  baron_castle: createBaronCastleSet,
  latveria_town: createLatveriaTownSet,
  nature_montage: createNatureMontageSet,
  latveria_camp: createLatveriaCampSet,
  castle_cliff: createCastleCliffSet,
  tent_interior: createTentInteriorSet,
  ritual_forest: createRitualForestSet,
  baron_bedroom: createBaronBedroomSet,
  snow_mountain: createSnowMountainSet,
  harbor_dean: createHarborDeanSet,
};

export class CapeDirector {
  constructor({ canvas3d, canvas2d, width = 1920, height = 1080, cast, shots, fps = 24, customSets = {}, customLighting = {}, draftMode = false }) {
    this.stage = new CapeStage({ canvas3d, canvas2d, width, height, draftMode });
    this.castDefs = cast;
    this.shots = shots;
    this.fps = fps;
    this.setFactories = { ...SET_FACTORIES, ...customSets };
    this.customLighting = customLighting;
    this.sets = new Map();
    this.actors = new Map();
    this.activeSetName = null;
    this.actorLayer = new THREE.Group();
    this.stage.scene.add(this.actorLayer);
  }

  async init() {
    // Pre-instantiate every set referenced by this chapter so seeks never stall mid-render
    const neededSets = new Set(this.shots.map((s) => s.set));
    for (const name of neededSets) {
      const factory = this.setFactories[name];
      if (!factory) throw new Error(`Unknown set "${name}" — register it in customSets or engine/sets/`);
      const inst = factory();
      if (inst.ready) await inst.ready;
      // Auto-enable real 3D shadow casting & receiving across all set architecture & props (Pit of Success!)
      inst.root.traverse((obj) => {
        if (!obj.isMesh || obj.userData?.noShadow) return;
        const mat = obj.material;
        if (!mat || mat.isMeshBasicMaterial || mat.transparent) return;
        obj.receiveShadow = true;
        // Skip huge ground planes (>16m) from casting self-shadows; all props/walls/trees/furniture cast crisp shadows
        const params = obj.geometry?.parameters;
        const isLargePlane = obj.geometry?.type === "PlaneGeometry" && ((params?.width ?? 0) >= 14 || (params?.height ?? 0) >= 14);
        if (!isLargePlane) obj.castShadow = true;
      });
      inst.root.visible = false;
      this.stage.worldRoot.add(inst.root);
      this.sets.set(name, inst);
    }

    // Pre-instantiate all cast characters used in this chapter
    const neededActors = new Set();
    for (const s of this.shots) {
      for (const a of s.actors || []) {
        neededActors.add(a.instanceId || a.id);
      }
    }
    for (const instId of neededActors) {
      // Find base cast id
      let baseId = instId;
      for (const s of this.shots) {
        const hit = (s.actors || []).find((a) => (a.instanceId || a.id) === instId);
        if (hit) { baseId = hit.id; break; }
      }
      const def = this.castDefs[baseId];
      if (!def) throw new Error(`Unknown cast character "${baseId}"`);
      const actor = new CutoutCharacter(instId, def);
      actor.group.visible = false;
      this.actorLayer.add(actor.group);
      this.actors.set(instId, actor);
    }

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    this.renderAt(0);
  }

  findShot(t) {
    for (let i = 0; i < this.shots.length; i++) {
      const s = this.shots[i];
      if (t >= s.start && t < s.end) return s;
    }
    return this.shots[this.shots.length - 1];
  }

  renderAt(globalTime) {
    const shot = this.findShot(globalTime);
    if (!shot) return;

    const { tCam, tRig } = dualClock(globalTime, shot.start, 12);
    const dur = Math.max(0.001, shot.end - shot.start);
    const u = Math.min(1, Math.max(0, tCam / dur));

    // 1. Activate current 3D set
    if (this.activeSetName !== shot.set) {
      for (const [name, setInst] of this.sets.entries()) {
        setInst.root.visible = name === shot.set;
      }
      this.activeSetName = shot.set;
    }

    // 2. Apply lighting & post-processing profile (supports custom episode lighting presets!)
    this.stage.applyLighting(shot.lighting, shot.lightOverrides || {}, this.customLighting);


    // 3. Smooth 24fps camera movement + optional impact shake
    const cam = shot.camera;
    const cu = easeValue(cam.ease || "linear", u);
    const pos = [
      lerp(cam.from[0], cam.to[0], cu),
      lerp(cam.from[1], cam.to[1], cu),
      lerp(cam.from[2], cam.to[2], cu),
    ];
    const lookFrom = cam.lookFrom || [0, 1.5, 0];
    const lookTo = cam.lookTo || lookFrom;
    const look = [
      lerp(lookFrom[0], lookTo[0], cu),
      lerp(lookFrom[1], lookTo[1], cu),
      lerp(lookFrom[2], lookTo[2], cu),
    ];

    if (cam.shake) {
      const [sx, sy, sr] = cameraShake(tCam, cam.shake.at, cam.shake.dur ?? 0.30, cam.shake.amp ?? 0.08);
      pos[0] += sx;
      pos[1] += sy;
      this.stage.camera.rotation.z = sr;
    }

    let fov = cam.fovTo !== undefined ? lerp(cam.fov ?? 36, cam.fovTo, cu) : (cam.fov ?? 36);
    // PORTRAIT (9:16) REFRAME: a 16:9 shot keeps ~3.2x less horizontal view at the same vertical fov.
    // Widen the vertical fov so staging authored for 16:9 stays inside the narrow frame.
    // Per-shot override: shot.portraitFov (multiplier on tan(fov/2)); global default: this.portraitFov.
    if (this.stage.width / Math.max(1, this.stage.height) < 1) {
      const k = shot.portraitFov ?? this.portraitFov ?? 2.4;
      fov = Math.min(96, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * k) * 180) / Math.PI);
    }
    if (Math.abs(this.stage.camera.fov - fov) > 0.01) {
      this.stage.camera.fov = fov;
      this.stage.camera.updateProjectionMatrix();
    }
    this.stage.camera.position.set(pos[0], pos[1], pos[2]);
    this.stage.camera.lookAt(look[0], look[1], look[2]);

    this.stage.setDOF(shot.dof?.trackLook ? {...shot.dof,focus:Math.hypot(...pos.map((p,i)=>p-look[i]))} : shot.dof);
    // 4. Update active 3D set props/flames/particles
    const setOpts = typeof shot.setOpts === "function" ? shot.setOpts(tCam, tRig, u) : (shot.setOpts || {});
    this.sets.get(shot.set).update(tCam, tRig, setOpts);

    // 5. Update 12fps cutout actors inside the 3D scene
    const shown = new Set();
    for (const spec of shot.actors || []) {
      const key = spec.instanceId || spec.id;
      const actor = this.actors.get(key);
      if (!actor) continue;
      shown.add(key);
      actor.group.visible = true;

      const evaluated = typeof spec.animate === "function" ? spec.animate(tCam, tRig, u) : {};
      if (evaluated.visible === false) {
        actor.group.visible = false;
        continue;
      }
      const p = evaluated.pos || spec.pos || [0, 0, 0];
      actor.group.position.set(p[0], p[1], p[2]);
      actor.group.rotation.x = evaluated.rotX ?? spec.rotX ?? 0;
      actor.group.rotation.y = evaluated.rotY ?? spec.rotY ?? 0;
      actor.group.rotation.z = evaluated.rotZ ?? spec.rotZ ?? 0;
      const sc = evaluated.scale ?? spec.scale ?? 1.0;
      actor.group.scale.setScalar(sc);

      actor.update(tRig, tCam, { ...(spec.pose || {}), ...(evaluated.pose || {}) });
    }
    for (const [key, actor] of this.actors.entries()) {
      if (!shown.has(key)) actor.group.visible = false;
    }

    // 6. Render 3D scene + Post-Processing
    this.stage.render();

    // 7. Render crisp 2D diegetic typography & vector arrows on overlay canvas
    this.stage.clearOverlay();
    const ctx = this.stage.ctx2d;
    this.stage.camera.updateMatrixWorld();
    const projVec = new THREE.Vector3();
    for (const ov of shot.overlays || []) {
      if (ov.type === "callout") {
        let resolved = ov;
        if (ov.targetActor || ov.targetWorldPos) {
          let wx = 0, wy = 1.25, wz = 0;
          let headHalfW = 0.065;
          if (ov.targetActor && this.actors.has(ov.targetActor)) {
            const act = this.actors.get(ov.targetActor);
            const def = this.castDefs[ov.targetActor] || {};
            const realH = (def.height || 1.75) * (act.group.scale.y || 1.0);
            const hRatio = ov.headRatio ?? (def.isChild ? 0.65 : 0.71);
            const pOff = (this.stage.width < this.stage.height && ov.portraitOffsetWorld) ? ov.portraitOffsetWorld : null;
            wx = act.group.position.x + (ov.offsetWorld?.[0] ?? 0) + (pOff?.[0] ?? 0);
            wy = act.group.position.y + realH * hRatio + (ov.offsetWorld?.[1] ?? 0);
            wz = act.group.position.z + (ov.offsetWorld?.[2] ?? 0);
            const camDist = Math.max(1.2, this.stage.camera.position.distanceTo(new THREE.Vector3(wx, wy, wz)));
            const fullScreenH = 2 * camDist * Math.tan(((this.stage.camera.fov || 36) * Math.PI) / 360);
            const fullScreenW = fullScreenH * (this.stage.width / Math.max(1, this.stage.height));
            headHalfW = Math.min(this.stage.width < this.stage.height ? 0.17 : 0.088, Math.max(0.028, (realH * 0.175) / fullScreenW));
          } else if (ov.targetWorldPos) {
            [wx, wy, wz] = ov.targetWorldPos;
            headHalfW = ov.targetRadius ?? 0.055;
          }
          projVec.set(wx, wy, wz).project(this.stage.camera);
          const sx = Math.min(0.92, Math.max(0.08, (projVec.x + 1) * 0.5));
          const sy = Math.min(0.88, Math.max(0.10, (1 - projVec.y) * 0.5));
          const aspect = this.stage.width / Math.max(1, this.stage.height);
          const headHalfH = Math.min(0.15, Math.max(0.048, headHalfW * aspect * 1.04));
          const fontSize = ov.fontSize ?? (ov.text.length > 16 ? 52 : 62);
          const approxHalfTextW = Math.min(this.stage.width < this.stage.height ? 0.42 : 0.24, (ov.text.length * fontSize * 0.30) / (this.stage.width < this.stage.height ? 1080 : this.stage.width));
          const portraitMode = this.stage.width < this.stage.height;
          // Pick requested side, auto-flipping away from edges ONLY when labelX is not manually placed
          let side = ov.side || (sx > 0.54 ? "left" : "right");
          if (ov.autoFlip !== false && ov.labelX === undefined) {
            if (side === "right" && sx + headHalfW + 0.11 + approxHalfTextW * 1.9 > 0.96 && sx > 0.45) side = "left";
            else if (side === "left" && sx - headHalfW - 0.11 - approxHalfTextW * 1.9 < 0.04 && sx < 0.55) side = "right";
          }
          const dir = side === "left" ? -1 : 1;
          const rawTextX = sx + dir * (headHalfW + 0.105 + approxHalfTextW * 0.95);
          // PORTRAIT: ignore 16:9 label placement; float the label directly above the head so the arrow drops straight in.
          const textX = portraitMode ? Math.min(0.95 - approxHalfTextW, Math.max(0.05 + approxHalfTextW, sx)) : (ov.labelX ?? Math.min(0.95 - approxHalfTextW, Math.max(0.05 + approxHalfTextW, rawTextX)));
          const horizOverlap = Math.abs(textX - sx) < (approxHalfTextW + headHalfW + 0.03);
          const defaultOffY = horizOverlap ? -0.17 : -0.075;
          const textY = portraitMode ? Math.min(0.90, Math.max(0.06, sy - headHalfH - 0.105)) : (ov.labelY ?? Math.min(0.82, Math.max(0.10, sy + (ov.offsetY ?? defaultOffY))));

          // Exact ray-aligned arrowhead tip right outside the character's head/hood silhouette, ALWAYS aimed AT the character!
          let endX, endY;
          if (ov.meshAnchor && ov.targetActor && this.actors.has(ov.targetActor)) {
            const { mesh } = this.actors.get(ov.targetActor);
            mesh.localToWorld(projVec.set(...ov.meshAnchor)).project(this.stage.camera);
            endX = (1 + projVec.x) / 2;
            endY = (1 - projVec.y) / 2;
          } else {
            const dxHead = sx - textX;
            const dyHead = sy - textY;
            const ang = portraitMode ? Math.atan2(dyHead * this.stage.height, dxHead * this.stage.width) : Math.atan2(dyHead, dxHead);
            endX = sx - Math.cos(ang) * (headHalfW + 0.012);
            endY = sy - Math.sin(ang) * (headHalfH + 0.014) + (ov.endOffsetY ?? 0.0);
          }

          // Start cleanly outside the text bounding box on the side facing the arrowhead
          const boxHalfW = approxHalfTextW + 0.010;
          const boxHalfH = (fontSize * 0.56) / (this.stage.width < this.stage.height ? 1920 : this.stage.height) + 0.012;
          const dxSpan = endX - textX;
          const dySpan = endY - textY;
          let startX, startY, ctrlX, ctrlY;
          if (Math.abs(dySpan) > boxHalfH * 1.35 && Math.abs(dxSpan) < boxHalfW * 1.65) {
            // Label sits primarily above/below character -> drop cleanly out from under text and curve directly into head!
            startX = textX + Math.max(-boxHalfW * 0.52, Math.min(boxHalfW * 0.52, dxSpan * 0.35));
            startY = textY + Math.sign(dySpan) * (boxHalfH + 0.010);
            ctrlX = startX + (endX - startX) * 0.25;
            ctrlY = endY - (endY - startY) * 0.22;
          } else {
            // Label sits cleanly to left or right of character -> sweep smoothly from text edge straight into temple!
            startX = textX + Math.sign(dxSpan || -dir) * (boxHalfW + 0.012);
            startY = textY + Math.max(-boxHalfH * 0.55, Math.min(boxHalfH * 0.55, dySpan * 0.30));
            ctrlX = (startX + endX) * 0.5;
            ctrlY = endY + (textY < endY ? -0.022 : 0.022);
          }
          resolved = {
            ...ov,
            x: textX,
            y: textY,
            fontSize,
            arrowStart: [startX, startY],
            arrowCtrl: [ctrlX, ctrlY],
            arrowEnd: [endX, endY],
          };
        }
        drawCharacterCallout(ctx, this.stage.width, this.stage.height, tCam, resolved);
      } else if (ov.type === "map_label") {
        let resolved = ov;
        if (ov.targetWorldPos) {
          projVec.set(ov.targetWorldPos[0], ov.targetWorldPos[1], ov.targetWorldPos[2]).project(this.stage.camera);
          resolved = {
            ...ov,
            x: Math.min(0.86, Math.max(0.08, (projVec.x + 1) * 0.5 + (ov.offsetX ?? 0.03))),
            y: Math.min(0.88, Math.max(0.10, (1 - projVec.y) * 0.5 + (ov.offsetY ?? -0.02))),
          };
        }
        drawMapLabel(ctx, this.stage.width, this.stage.height, tCam, resolved);
      } else if (ov.type === "ghost_tony") {
        // Eerie translucent Tony Stark silhouette + arc-reactor glint shimmering across Doom's iron mask (S56)
        const dt = tCam - (ov.at ?? 0.4);
        const dur = ov.dur ?? 2.8;
        if (dt >= 0 && dt <= dur) {
          const alpha = Math.sin((dt / dur) * Math.PI) * (ov.maxAlpha ?? 0.52);
          const cx = this.stage.width * 0.5;
          const cy = this.stage.height * 0.48;
          const sx = this.stage.width / 1920;
          ctx.save();
          ctx.globalAlpha = alpha;
          // Soft cyan-gold arc-reactor radial reflection across the steel mask
          const g = ctx.createRadialGradient(cx, cy + 40 * sx, 16 * sx, cx, cy, 340 * sx);
          g.addColorStop(0, "rgba(130, 238, 255, 0.78)");
          g.addColorStop(0.45, "rgba(255, 198, 96, 0.34)");
          g.addColorStop(1, "rgba(130, 238, 255, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, 340 * sx, 0, Math.PI * 2); ctx.fill();
          // Faint iconic goatee & brows silhouette + glowing arc reactor core
          ctx.fillStyle = "rgba(255, 240, 210, 0.45)";
          ctx.beginPath(); ctx.ellipse(cx, cy - 12 * sx, 130 * sx, 152 * sx, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(42, 26, 22, 0.75)";
          ctx.lineWidth = 10 * sx;
          // Distinct Tony Stark goatee silhouette
          ctx.beginPath();
          ctx.arc(cx, cy + 56 * sx, 44 * sx, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx - 46 * sx, cy + 42 * sx); ctx.quadraticCurveTo(cx, cy + 28 * sx, cx + 46 * sx, cy + 42 * sx);
          ctx.stroke();
          // Glowing triangular/round arc reactor glint at bottom center
          ctx.fillStyle = "#B8F6FF";
          ctx.beginPath(); ctx.arc(cx, cy + 295 * sx, 38 * sx, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 6 * sx;
          ctx.beginPath(); ctx.arc(cx, cy + 295 * sx, 54 * sx, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      } else if (ov.type === "flash") {
        const dt = tCam - (ov.at ?? 0);
        const dur = ov.dur ?? 0.22;
        if (dt >= 0 && dt <= dur) {
          const alpha = Math.pow(1 - dt / dur, 1.4) * (ov.maxAlpha ?? 0.85);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = ov.color || "#FFF6D8";
          ctx.fillRect(0, 0, this.stage.width, this.stage.height);
          ctx.restore();
        }
      }
    }
  }
}
