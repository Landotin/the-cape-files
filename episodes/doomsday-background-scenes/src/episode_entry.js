import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_SHOTS } from "../manifest/ch01_shots.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import narrationData from "../manifest/narration.json";

import { createDoomTrophyQuartersSet } from "../sets/set_doom_trophy_quarters.js";
import { createQuantumaniaArenaSet } from "../sets/set_quantumania_arena.js";
import { createYggdrasilCorpseTreeSet } from "../sets/set_yggdrasil_corpse_tree.js";
import { createDoomstadtStasisVaultSet } from "../sets/set_doomstadt_stasis_vault.js";
import { createLatveriaBridgeTalkSet } from "../sets/set_latveria_bridge_talk.js";
import { createDoomstadtTowerSummitSet } from "../sets/set_doomstadt_tower_summit.js";
import { createCommentSectionDeskSet } from "../sets/set_comment_section_desk.js";
import { createInfinityWarShipSet } from "../sets/set_infinity_war_ship.js";

const EP_SETS = {
  doom_trophy_quarters: createDoomTrophyQuartersSet,
  quantumania_arena: createQuantumaniaArenaSet,
  yggdrasil_corpse_tree: createYggdrasilCorpseTreeSet,
  doomstadt_stasis_vault: createDoomstadtStasisVaultSet,
  latveria_bridge_talk: createLatveriaBridgeTalkSet,
  doomstadt_tower_summit: createDoomstadtTowerSummitSet,
  comment_section_desk: createCommentSectionDeskSet,
  infinity_war_ship: createInfinityWarShipSet,
};

const GLUE_PAIRS = new Set([
  "doctor goon", "doctor goon's", "doctor strange", "doctor strange,",
  "tony stanks", "captain marvel", "captain marvel,", "infinity war",
  "coffee table", "coffee table.", "shelf prop", "shelf prop.",
  "wooden ass", "wooden ass.", "cheap toys", "cheap toys.",
  "off-screen", "off-screen!", "on screen", "on screen.",
  "dog shit", "fucking fight", "fucking movie", "fucking years",
  "next thanos", "next thanos.", "army of", "of kangs",
  "cracked helmet", "gold stick", "magic power", "goddamn extra",
  "goddamn extra.", "doom's basement", "tom spider-man,", "tom spider-man",
]);

function normalizeToken(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9.\-':]/g, "");
}

function buildCaptionEvents(data) {
  const events = [];
  const segments = Array.isArray(data?.segments) ? data.segments : [];
  for (let si = 0; si < segments.length; si++) {
    const segWords = (segments[si]?.words || [])
      .map((w) => ({
        raw: String(w.word || "").trim(),
        text: String(w.word || "").trim(),
        start: Number(w.start || 0),
        end: Number(w.end || 0),
      }))
      .filter((w) => w.text.length > 0 && Number.isFinite(w.start) && Number.isFinite(w.end));

    if (segWords.length === 0) continue;

    let buf = [];
    const flush = (nextWordStart) => {
      if (buf.length === 0) return;
      const start = buf[0].start;
      const rawEnd = buf[buf.length - 1].end;
      let end = rawEnd + 0.16;
      if (Number.isFinite(nextWordStart)) {
        end = Math.min(end, Math.max(rawEnd + 0.02, nextWordStart - 0.01));
      }
      events.push({ start, end: Math.max(start + 0.08, end), words: buf });
      buf = [];
    };

    const nextSegFirstStart =
      si + 1 < segments.length && segments[si + 1]?.words?.length
        ? Number(segments[si + 1].words[0].start)
        : Infinity;

    for (let wi = 0; wi < segWords.length; wi++) {
      const w = segWords[wi];
      const nextWord = wi + 1 < segWords.length ? segWords[wi + 1] : null;
      const nextStart = nextWord ? nextWord.start : nextSegFirstStart;
      const curClean = normalizeToken(w.raw).replace(/[.,!?;:]+$/g, "");
      const curWithDot = normalizeToken(w.raw).replace(/[,!?;:]+$/g, "");
      const nextClean = nextWord ? normalizeToken(nextWord.raw).replace(/[.,!?;:]+$/g, "") : "";
      const nextWithDot = nextWord ? normalizeToken(nextWord.raw).replace(/[,!?;:]+$/g, "") : "";
      const pairKey = `${curClean} ${nextClean}`;
      const pairKeyDot = `${curWithDot} ${nextWithDot}`;

      buf.push(w);
      if (nextWord && (GLUE_PAIRS.has(pairKey) || GLUE_PAIRS.has(pairKeyDot)) && buf.length < 3) continue;

      const joinedLen = buf.map((x) => x.text).join(" ").length;
      const nextLen = nextWord ? joinedLen + 1 + nextWord.text.length : Infinity;
      const nextAfter = wi + 2 < segWords.length ? normalizeToken(segWords[wi + 2].raw).replace(/[.,!?;:]+$/g, "") : "";
      const wouldSplitNextPair = nextWord && nextAfter && GLUE_PAIRS.has(`${nextClean} ${nextAfter}`);
      const hasPunct = /[.,!?;:]$/.test(w.raw) && curWithDot !== "jr." && curWithDot !== "dr.";
      const longPauseAfter = nextWord && nextWord.start - w.end > 0.30;

      if (
        wouldSplitNextPair ||
        buf.length >= 3 ||
        (buf.length >= 2 && (hasPunct || longPauseAfter || nextLen > 21)) ||
        joinedLen >= 19 ||
        !nextWord
      ) {
        flush(nextStart);
      }
    }
  }
  return events;
}

const CAPTION_EVENTS = buildCaptionEvents(narrationData);
const FONT_STACK = '"Poppins", "Montserrat", "Arial Black", "Noto Sans", sans-serif';

function renderCaptions2d(canvas2d, t) {
  if (!canvas2d) return;
  const ctx = canvas2d.getContext("2d");
  if (!ctx) return;

  const ev = CAPTION_EVENTS.find((c) => t >= c.start && t <= c.end);
  if (!ev) return;

  const w = canvas2d.width || 1080;
  const h = canvas2d.height || 1920;
  const maxWidth = w * 0.86;
  const centerY = Math.round(h * 0.755);

  let fontSize = 62;
  let metrics = null;
  let spaceW = 0;
  while (fontSize >= 42) {
    ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
    spaceW = ctx.measureText(" ").width;
    metrics = ev.words.map((word) => ctx.measureText(word.text).width);
    const totalW = metrics.reduce((acc, mw) => acc + mw, 0) + spaceW * Math.max(0, ev.words.length - 1);
    if (totalW * 1.07 <= maxWidth) break;
    fontSize -= 2;
  }

  let activeIdx = 0;
  for (let i = 0; i < ev.words.length; i++) {
    if (t >= ev.words[i].start - 0.02) activeIdx = i;
  }

  const gap = Math.max(spaceW * 1.08, fontSize * 0.25);
  const wordWidths = ev.words.map((_, i) => (i === activeIdx ? metrics[i] * 1.07 : metrics[i]));
  const totalWidth = wordWidths.reduce((acc, mw) => acc + mw, 0) + gap * Math.max(0, ev.words.length - 1);

  ctx.save();
  ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  let cursorX = w * 0.5 - totalWidth * 0.5;
  for (let i = 0; i < ev.words.length; i++) {
    const isActive = i === activeIdx;
    const scale = isActive ? 1.07 : 1.0;
    const drawW = wordWidths[i];
    const cx = cursorX + drawW * 0.5;

    ctx.save();
    ctx.translate(cx, centerY);
    ctx.scale(scale, scale);

    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;

    ctx.strokeStyle = "#090B12";
    ctx.lineWidth = Math.max(10, Math.round(fontSize * 0.22));
    ctx.strokeText(ev.words[i].text, 0, 0);

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = isActive ? "#FFE066" : "#FFFFFF";
    ctx.fillText(ev.words[i].text, 0, 0);
    ctx.restore();

    cursorX += drawW + gap;
  }
  ctx.restore();
}

window.__CapeMountCh01 = function mountCh01({ canvas3d, canvas2d, width = 1080, height = 1920 }) {
  const director = new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: EP_CAST,
    shots: EP_SHOTS,
    fps: 24,
    customSets: EP_SETS,
    customLighting: EP_LIGHTING,
  });
  director.portraitFov = 2.40;

  // Attach subtle RoomEnvironment IBL so Bob 3D brass/gold/steel PBR catches cinema rim highlights!
  const origInit = director.init.bind(director);
  director.init = async () => {
    await origInit();
    try {
      const r = director.stage && director.stage.renderer;
      const sc = director.stage && director.stage.scene;
      if (r && sc && !sc.environment) {
        const pmrem = new PMREMGenerator(r);
        sc.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        if ("environmentIntensity" in sc) sc.environmentIntensity = 0.18;
        pmrem.dispose();
      }
    } catch (_err) {
      // Safe fallback to directional + hemisphere lighting
    }
  };

  const origRenderAt = director.renderAt.bind(director);
  director.renderAt = (t) => {
    if (!director.sets || director.sets.size === 0) return;
    const shot = director.findShot(t);
    director.portraitFov = shot && shot.portraitFov ? shot.portraitFov : 2.40;
    const res = origRenderAt(t);
    renderCaptions2d(canvas2d, t);
    return res;
  };

  return director;
};
