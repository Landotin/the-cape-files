// Pure Bob v1.3.3 + 2.5D Lineless CutoutCharacter Thumbnail Compositor for `thanos-yart-test`
// Loop 2: Warm amber embers rendered strictly BEHIND characters (ZERO dots on faces/eyes/props!).

import { CutoutCharacter } from "../../../engine/rig/cutout_character.js";
import { actBeats } from "../../../engine/rig/acting_presets.js";
import { CAST } from "../manifest/cast.js";

const TEX_W = 1024;
const TEX_H = 1140;

const BEATS = {
  thanos_thumb_chill: [
    {
      at: 0.0,
      expression: "smug",
      mouth: "smug",
      leftArm: { shoulder: 1.08, elbow: -0.62, hand: "grip" },
      rightArm: { shoulder: -1.04, elbow: 0.56, hand: "open" },
      headTilt: -0.04,
      gazeX: -0.18,
      gazeY: 0.08,
    },
  ],
  thor_thumb_shock: [
    {
      at: 0.0,
      expression: "shocked",
      mouth: "shock_o",
      leftArm: { shoulder: 1.48, elbow: -0.16, hand: "grip" },
      rightArm: { shoulder: -1.16, elbow: 0.52, hand: "panic" },
      headTilt: 0.04,
      gazeX: 0.72,
      gazeY: 0.02,
    },
  ],
};

let _rigs = null;
function ensureInit() {
  if (_rigs) return;
  _rigs = {};
  for (const [id, cfg] of Object.entries(CAST)) {
    _rigs[id] = new CutoutCharacter(id, cfg);
  }
}

function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vcross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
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
  const f = (h * 0.5) / Math.tan((fovDeg * Math.PI) / 360);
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
  tRel = 0.0,
  tGlobal = 0.0,
  bgImg = null,
  fgImg = null,
}) {
  ensureInit();
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  // 1. Pure Bob v1.3.3 path-traced background plate
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#101424";
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Subtle fiery twilight embers & atmospheric glow STRICTLY BEHIND characters!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const [x, y, r, a, rgb] of (cfg.fire || [])) {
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
  const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < (cfg.emberCount ?? 32); i++) {
    const x = rnd() * w;
    const y = rnd() * h * 0.82;
    const r = 1.6 + rnd() * 3.8;
    const col = rnd() > 0.32 ? (cfg.emberColorA || "#FFD966") : (cfg.emberColorB || "#FF9436");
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

  // 3. Depth-sort 2.5D lineless CutoutCharacter rigs
  const evaluated = (shot.actors || [])
    .map((a) => {
      const pos = a.pos || [0, 0, 0];
      const pr = project(cam, pos);
      const prGround = project(cam, [pos[0], pos[1], 0.01]);
      return { a, pos, pr, prGround };
    })
    .filter((o) => o.pr)
    .sort((x, y) => y.pr.depth - x.pr.depth);

  // 4. Grounded soft perspective contact shadows
  for (const { a, prGround } of evaluated) {
    if (!prGround || a.noShadow) continue;
    const realH = (CAST[a.id]?.height ?? 1.9) * (a.scale ?? 1.0);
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

  // 5. Draw 2.5D lineless characters (100% clean faces — ZERO dots over eyes/skin!)
  const actorBounds = {};
  for (const { a, pr } of evaluated) {
    const rig = _rigs[a.id];
    if (!rig) continue;
    const baseBeat = actBeats(tRel, tGlobal, BEATS[a.beatKey] || [{ at: 0, expression: "neutral", mouth: "neutral", arms: "relaxed" }]);
    const pose = {
      ...baseBeat,
      ...(a.poseOverrides || {}),
      view: a.view || "front",
      blink: 0,
    };
    rig.update(tGlobal, tRel, pose);
    const realH = (CAST[a.id]?.height ?? 1.9) * (a.scale ?? 1.0);
    const hPx = realH * pr.pxPerM;
    const wPx = hPx * (TEX_W / TEX_H);

    actorBounds[a.id] = {
      x: Math.round(pr.x),
      y: Math.round(pr.y),
      wPx: Math.round(wPx),
      hPx: Math.round(hPx),
      topY: Math.round(pr.y - hPx),
      crownY: Math.round(pr.y - hPx * 0.885),
      headCenterY: Math.round(pr.y - hPx * 0.70),
    };

    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(((a.rotDeg || 0) * Math.PI) / 180);
    ctx.scale(a.flipX ? -1 : 1, 1);
    ctx.drawImage(rig.canvas, -wPx * 0.5, -hPx, wPx, hPx);
    ctx.restore();
  }

  // 6. Transparent Bob v1.3.3 foreground 3D occlusion pass (feast mound + GARLIC bottle!)
  if (fgImg) {
    ctx.drawImage(fgImg, 0, 0, w, h);
  }

  return actorBounds;
};
