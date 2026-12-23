import { CapeDirector } from "../../../engine/director.js";
import { EP_CAST } from "../manifest/cast.js";
import { EP_SHOTS } from "../manifest/ch01_shots.js";
import { EP_LIGHTING } from "../manifest/lighting.js";
import narrationData from "../manifest/narration.json";

import { createDoomsdayTheaterSet } from "../sets/set_doomsday_theater.js";
import { createTobeyApartmentSet } from "../sets/set_tobey_apartment.js";
import { createStarkTowerFlexSet } from "../sets/set_stark_tower_flex.js";
import { createNwhLabPortalSet } from "../sets/set_nwh_lab_portal.js";
import { createDoomsdayBattleSet } from "../sets/set_doomsday_battle.js";
import { createWritersRoomCommentsSet } from "../sets/set_writers_room_comments.js";

const EP_SETS = {
  doomsday_theater: createDoomsdayTheaterSet,
  tobey_apartment: createTobeyApartmentSet,
  stark_tower_flex: createStarkTowerFlexSet,
  nwh_lab_portal: createNwhLabPortalSet,
  doomsday_battle: createDoomsdayBattleSet,
  writers_room_comments: createWritersRoomCommentsSet,
};

// Glue proper noun pairs on the same subtitle line so titles never split awkwardly!
const GLUE_PAIRS = new Set([
  "goat maguire", "goat maguire's",
  "tony stank", "tony stank's",
  "iron boy", "boy jr.", "boy jr",
  "amazing bum", "the amazing",
  "avengers goonsday", "avengers: goonsday", "avengers goonsday.",
  "no way", "way home", "way home.",
  "stark tower", "stark tower.",
  "iron spider", "spider tech",
  "plot hole", "plot hole.",
  "hand-me-down suit", "hand-me-down suit.",
  "hand me", "me down", "down suit",
  "never met", "met tony",
  "billion dollar", "billion-dollar studio",
]);

function normalizeToken(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9.\-']/g, "");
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
  director.portraitFov = 2.45;

  const origRenderAt = director.renderAt.bind(director);
  director.renderAt = (t) => {
    if (!director.sets || director.sets.size === 0) return;
    const shot = director.findShot(t);
    if (shot && shot.portraitFov) {
      director.portraitFov = shot.portraitFov;
    } else {
      director.portraitFov = 2.45;
    }
    const res = origRenderAt(t);
    renderCaptions2d(canvas2d, t);
    return res;
  };

  return director;
};
