// Native 9:16 Word-Synced Poppins 800 Caption Renderer at Safe Zone y = 75.5%
// Kratod-style high-retention 1-3 word chunks (white setup -> #FFE066 active word pop)
import NARRATION from "../manifest/narration.json";

const GLUE_PAIRS = new Set([
  "mad|titan",
  "ebony|maw",
  "bad|dad",
  "infinity|stones",
  "garlic|sauce",
  "extra|garlic",
  "time|machine",
  "fair|enough",
  "my|liege",
  "quick|question",
  "ten|years",
]);

function norm(text) {
  return (text || "").toLowerCase().trim().replace(/[.,!?"]/g, "");
}

function isGlued(prevWord, curWord) {
  return GLUE_PAIRS.has(`${norm(prevWord)}|${norm(curWord)}`);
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
    const prevLine = cur.length ? cur[cur.length - 1].line_id : w.line_id;
    const glued = cur.length > 0 && isGlued(prevText, clean) && prevLine === w.line_id;
    const gap = cur.length ? (w.start ?? 0) - (cur[cur.length - 1].end ?? cur[cur.length - 1].start ?? 0) : 0;
    const endedPunct = cur.length > 0 && /[.!?]$/.test((prevText || "").trim());

    if (
      cur.length &&
      !glued &&
      (prevLine !== w.line_id || endedPunct || gap > 0.32 || cur.length >= maxWords || curChars + 1 + clean.length > maxChars)
    ) {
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

const RAW_WORDS = NARRATION.words || [];
const CHUNKS = buildChunks(RAW_WORDS, 3, 19);

// Dynamically compute the exact 1.65s Infinity Snap dead-silence hold (between L20 end and L21 start!)
const L20_WORDS = RAW_WORDS.filter((w) => w.line_id === "L20");
const L21_WORDS = RAW_WORDS.filter((w) => w.line_id === "L21");
const SNAP_SILENCE_START = L20_WORDS.length ? (L20_WORDS[L20_WORDS.length - 1].end ?? 73.12) + 0.10 : 73.22;
const SNAP_SILENCE_END = L21_WORDS.length ? (L21_WORDS[0].start ?? 74.77) - 0.06 : 74.70;

export function drawCaptions(canvas, t, width = 1080, height = 1920) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);

  // Respect the 1.65s dead-silence Infinity Snap hold: zero text!
  if (t >= SNAP_SILENCE_START && t <= SNAP_SILENCE_END) return;

  let chunk = null;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const nextStart = i + 1 < CHUNKS.length ? CHUNKS[i + 1].start : c.end + 0.65;
    const holdEnd = Math.min(nextStart - 0.02, c.end + 0.24);
    if (t >= c.start - 0.04 && t <= holdEnd) {
      chunk = c;
      break;
    }
  }
  if (!chunk) return;

  const maxW = width * 0.86;
  let fontSize = Math.round(height * 0.037); // ~71px at 1920, ~36px at 960
  const maxFont = Math.round(height * 0.038);
  if (fontSize > maxFont) fontSize = maxFont;
  const minFont = Math.max(18, Math.round(height * 0.022));

  const texts = chunk.words.map((w) => w.word);
  let totalW = 0;
  let spaceW = 16;
  while (true) {
    ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
    spaceW = Math.round(fontSize * 0.28);
    totalW =
      texts.reduce((acc, s) => acc + ctx.measureText(s).width, 0) +
      spaceW * Math.max(0, texts.length - 1);
    if (totalW <= maxW || fontSize <= minFont) break;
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
      const sc = 1.0 + 0.09 * (1 - Math.abs(p * 2 - 1));
      ctx.scale(sc, sc);
    }

    ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.24));
    ctx.strokeStyle = "#090B12";
    ctx.strokeText(w.word, -ww * 0.5, 0);

    ctx.fillStyle = active ? "#FFE066" : "#FFFFFF";
    ctx.fillText(w.word, -ww * 0.5, 0);
    ctx.restore();

    x += ww + spaceW;
  }
}
