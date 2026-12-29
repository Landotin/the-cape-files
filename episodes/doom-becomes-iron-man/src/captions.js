// Native 9:16 word-synced Poppins 900 subtitle renderer at safe zone y = 75.5%
// Reads Whisper word timestamps from `manifest/narration.json`.
import NARRATION from "../manifest/narration.json";

const GLUE_PAIRS = new Set([
  "doctor|doom",
  "dr.|doom",
  "dr|doom",
  "iron|man",
  "tony|stark",
  "tony|stank",
  "maria|hill",
  "the|thing",
  "my|goat",
  "ben|grimm's",
  "reed|fraudchards",
  "doctor|strange",
  "dr.|strange",
  "dr|strange",
  "tony's|shift",
  "day|one",
  "12|issues",
]);

function normalizeToken(text, keepDot = false) {
  const low = (text || "").toLowerCase().trim();
  return keepDot ? low.replace(/[,!?"]/g, "") : low.replace(/[.,!?"]/g, "");
}

function isGluedPair(prevWord, curWord) {
  const pKeep = normalizeToken(prevWord, true);
  const pStrip = normalizeToken(prevWord, false);
  const cStrip = normalizeToken(curWord, false);
  return GLUE_PAIRS.has(`${pKeep}|${cStrip}`) || GLUE_PAIRS.has(`${pStrip}|${cStrip}`);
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
    const glued = cur.length > 0 && isGluedPair(prevText, clean);
    const gap = cur.length ? (w.start ?? 0) - (cur[cur.length - 1].end ?? cur[cur.length - 1].start ?? 0) : 0;
    const endedPunct = cur.length > 0 && /[.!?]$/.test((prevText || "").trim());

    if (
      cur.length &&
      !glued &&
      (endedPunct || gap > 0.36 || cur.length >= maxWords || curChars + 1 + clean.length > maxChars)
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

const RAW_WORDS = NARRATION.words || NARRATION.word_segments || [];
const CHUNKS = buildChunks(RAW_WORDS, 3, 19);

export function drawCaptions(canvas, t, width = 1080, height = 1920) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);

  // Find active chunk (with brief hold after last word)
  let chunk = null;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const nextStart = i + 1 < CHUNKS.length ? CHUNKS[i + 1].start : c.end + 0.65;
    const holdEnd = Math.min(nextStart - 0.02, c.end + 0.30);
    if (t >= c.start - 0.04 && t <= holdEnd) {
      chunk = c;
      break;
    }
  }
  if (!chunk) return;

  const maxW = width * 0.86;
  let fontSize = Math.round(height * 0.036); // ~69px at 1920
  if (fontSize > 70) fontSize = 70;
  const minFont = 44;

  const texts = chunk.words.map((w) => w.word);
  let totalW = 0;
  let spaceW = 16;
  while (fontSize >= minFont) {
    ctx.font = `900 ${fontSize}px "Poppins", "Montserrat", sans-serif`;
    spaceW = Math.round(fontSize * 0.28);
    totalW =
      texts.reduce((acc, s) => acc + ctx.measureText(s).width, 0) +
      spaceW * Math.max(0, texts.length - 1);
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
    const start = w.start ?? 0;
    const end = w.end ?? start;
    const active = t >= start - 0.02 && t <= end + 0.08;
    const ww = ctx.measureText(w.word).width;

    ctx.save();
    const cx = x + ww * 0.5;
    ctx.translate(cx, y);
    if (active) {
      const p = Math.min(1, Math.max(0, (t - start) / 0.08));
      const sc = 1.0 + 0.08 * (1 - Math.abs(p * 2 - 1));
      ctx.scale(sc, sc);
    }

    // Thick dark outline for guaranteed legibility over bright labs, beams, and hellfire
    ctx.lineWidth = Math.max(10, Math.round(fontSize * 0.24));
    ctx.strokeStyle = "#090B12";
    ctx.strokeText(w.word, -ww * 0.5, 0);

    ctx.fillStyle = active ? "#FFE066" : "#FFFFFF";
    ctx.fillText(w.word, -ww * 0.5, 0);
    ctx.restore();

    x += ww + spaceW;
  }
}
