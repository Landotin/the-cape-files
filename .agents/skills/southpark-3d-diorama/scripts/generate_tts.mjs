#!/usr/bin/env node
/**
 * Unified Comic-Rant 4-Batch Gemini TTS + Whisper-Aligned Per-Tag FFmpeg DSP Generator
 * for South Park 3D Diorama episodes (plus multi-voice --reactions mode).
 *
 * Strictly enforces the 4-Mode Comic-Rant Narration Law:
 *   1. Parses `[RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]` lines (zero untagged prose).
 *   2. Groups lines into batches of <= 4 lines / <= 85 words (4 API calls total per Short).
 *   3. Defaults to `gemini-3.1-flash-tts-preview` (`Puck`) with lock-on failover across
 *      `["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"]`
 *      (NEVER downgrades to `flash-lite-tts`). Immediate failover on PerDay 429 or 404.
 *   4. Aligns lines back with sibling `align_rant_batches.py` (faster_whisper word timestamps).
 *   5. Normalizes batches BEFORE per-tag DSP (`RAGE -15.2`, `RANT -20.5`, `ASIDE -25.0`, `SOFT -27.0 dB`),
 *      using deep pitch-dropped soft-clipped rage (`--rage-pitch 0.72`, `160 Hz +4.5`, `1.7 kHz +7.5`, `tanh 2.6`),
 *      natural readable tempo (`--rant-tempo 1.00`), and scaled beat gaps (`--gap-scale 1.6`).
 *   6. Concatenates with ONLY a master true-peak limiter (`alimiter=-1.5dB`) — NO post-concat `loudnorm`!
 *      Optionally pads trailing silence to an integer `24 fps` duration (default ON; disable with `--no-pad`).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ALIGN_SCRIPT = path.join(SCRIPT_DIR, "align_rant_batches.py");
const PYTHON_BIN = process.env.PYTHON_BIN || "python3";
const FALLBACK_ENVS = [
  path.join(process.cwd(), ".env"),
  path.join(process.cwd(), ".env"),
  ...(process.env.ENV_PATH ? [process.env.ENV_PATH] : []),
];

const MODEL_CANDIDATES = [
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
  "gemini-3.8-flash-tts",
];

const INLINE_TAGS = {
  RANT: "[fast, animated, sarcastic]",
  RAGE: "[shouting furiously]",
  ASIDE: "[quick, dry, deadpan, quieter]",
  SOFT: "[softly, quiet sad whisper]",
};

const DIRECTOR_PREAMBLE = `Synthesize speech for the performance defined below. The profile and performance notes are direction only. Do NOT speak them, and do NOT speak words in square brackets. Speak ONLY the spoken words under #### TRANSCRIPT.

# AUDIO PROFILE: Viral Shorts Commentator
Style: Fast-talking (~210 WPM), hyper-energetic, sarcastic young American male YouTube Shorts narrator. Sharp comedic shifts between rapid-fire animated ranting, explosive shouted punchlines, dry muttered asides, and sudden quiet tender whispers. Zero slow documentary pauses.

#### TRANSCRIPT
`;

const METADATA_STYLE =
  "Fast-talking (~210 WPM), hyper-energetic, sarcastic young American male YouTube Shorts narrator. Sharp comedic shifts between rapid-fire animated ranting, explosive shouted punchlines, dry muttered asides, and sudden quiet tender whispers. Zero slow documentary pauses.";

const TARGET_RMS_DB = {
  RANT: -20.5,
  RAGE: -15.2,
  ASIDE: -25.0,
  SOFT: -27.0,
};

function loadApiKey() {
  if (process.env.GEMINI_API_KEY?.trim()) return process.env.GEMINI_API_KEY.trim();
  for (const p of FALLBACK_ENVS) {
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = /^GEMINI_API_KEY\s*=\s*(.+)$/.exec(line.trim());
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("GEMINI_API_KEY not found in environment or .env");
}

function wrapPcmAsWav(pcm, sampleRate = 24000) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

function cleanProfanity(text) {
  return text
    .replace(/\bFUCKING\b/g, "FREAKING")
    .replace(/\bfucking\b/g, "freaking")
    .replace(/\bBASTARD\b/g, "MENACE")
    .replace(/\bbastard\b/g, "menace")
    .replace(/\bBASTARDS\b/g, "MENACES")
    .replace(/\bbastards\b/g, "menaces");
}

function parseScript(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^\[PAUSE:[0-9.]+\]$/i.test(lines[i])) {
      const pm = /^\[PAUSE:([0-9.]+)\]$/i.exec(lines[i]);
      if (parsed.length > 0 && pm) parsed[parsed.length - 1].gapAfter = Number(pm[1]);
      continue;
    }
    const m = /^\[(RANT|RAGE|ASIDE|SOFT)\]\s*(.+?)(?:\s*\[([0-9.]+)s?\])?$/i.exec(lines[i]);
    if (!m) {
      throw new Error(
        `Line ${i + 1} does not match strict Comic-Rant format [RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]: ${lines[i]}`
      );
    }
    parsed.push({
      index: parsed.length + 1,
      tag: m[1].toUpperCase(),
      text: m[2].replace(/\[PAUSE:[0-9.]+\]/gi, "").trim(),
      gapAfter: m[3] !== undefined ? Number(m[3]) : 0.12,
    });
  }
  if (parsed.length > 0) parsed[parsed.length - 1].gapAfter = 0;
  return parsed;
}

function groupIntoBatches(lines, maxLines = 4, maxWords = 85) {
  const batches = [];
  let cur = [];
  let curWords = 0;
  for (const ln of lines) {
    const wc = ln.text.split(/\s+/).length;
    if (cur.length > 0 && (cur.length >= maxLines || curWords + wc > maxWords)) {
      batches.push({ batchIndex: batches.length + 1, lines: cur });
      cur = [];
      curWords = 0;
    }
    cur.push(ln);
    curWords += wc;
  }
  if (cur.length > 0) batches.push({ batchIndex: batches.length + 1, lines: cur });
  return batches;
}

function isDailyQuotaExhausted(data, rawText) {
  if (/PerDay|GenerateRequestsPerDay/i.test(rawText)) return true;
  const details = data?.error?.details || [];
  for (const d of details) {
    const delayStr = d?.retryDelay || "";
    const m = /^([0-9.]+)s$/.exec(delayStr);
    if (m && Number(m[1]) > 120) return true;
    for (const v of d?.violations || []) {
      if (/PerDay/i.test(v?.quotaId || "") || /per day/i.test(v?.description || "")) return true;
    }
  }
  return false;
}

function buildBatchRequestBody(model, voice, batchLines) {
  const is38 = /^gemini-3\.8-/i.test(model);
  let part;
  if (is38) {
    part = { text: batchLines.map((l) => l.text).join("\n"), speechMetadata: { style: METADATA_STYLE } };
  } else {
    const tagged = batchLines.map((l) => `${INLINE_TAGS[l.tag]} ${l.text}`).join("\n");
    part = { text: DIRECTOR_PREAMBLE + tagged };
  }
  return {
    contents: [{ role: "user", parts: [part] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
    },
  };
}

function buildSingleRequestBody(model, voice, text, style) {
  const is38 = /^gemini-3\.8-/i.test(model);
  const part = is38
    ? (style ? { text, speechMetadata: { style } } : { text })
    : { text: style ? `Direction (do NOT speak): ${style}\nSpeak only this line:\n${text}` : text };
  return {
    contents: [{ role: "user", parts: [part] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
    },
  };
}

async function callGeminiTtsBody({ apiKey, model, body, label, wordCount }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  for (let attempt = 1; attempt <= 5; attempt++) {
    console.log(`[${label}] Calling ${model} (${wordCount} words, attempt ${attempt})...`);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(180000),
    });
    const rawText = await res.text();
    let data = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }

    if (res.ok) {
      const cand = data?.candidates?.[0];
      const audioPart = (cand?.content?.parts || []).find((p) => p?.inlineData?.data);
      if (audioPart) {
        const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
        const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
        if (isRiff) return { ok: true, wavBuf: rawBuf };
        const m = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
        return { ok: true, wavBuf: wrapPcmAsWav(rawBuf, m ? Number(m[1]) : 24000) };
      }
      const finishReason = cand?.finishReason || "NONE";
      const promptFeedback = JSON.stringify(data?.promptFeedback || {});
      return {
        ok: false,
        blocked: true,
        failover: false,
        reason: `finishReason=${finishReason} promptFeedback=${promptFeedback}`,
      };
    }

    if (res.status === 429 && isDailyQuotaExhausted(data, rawText)) {
      return {
        ok: false,
        blocked: false,
        failover: true,
        status: 429,
        reason: `Daily quota exhausted on ${model}: ${rawText.slice(0, 220)}`,
      };
    }
    if (res.status === 404) {
      return {
        ok: false,
        blocked: false,
        failover: true,
        status: 404,
        reason: `Model not found (${model}): ${rawText.slice(0, 220)}`,
      };
    }
    if ((res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) && attempt < 5) {
      const waitMs = res.status === 429 ? 22000 : 12000;
      console.log(`  [${label}] ${res.status} transient error; sleeping ${waitMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    return {
      ok: false,
      blocked: false,
      failover: false,
      status: res.status,
      reason: `Gemini TTS error (${res.status}): ${rawText.slice(0, 360)}`,
    };
  }
  return { ok: false, blocked: false, failover: false, reason: `Exhausted retries on ${model}` };
}

async function callGeminiBatch({ apiKey, model, voice, batchLines, label }) {
  const body = buildBatchRequestBody(model, voice, batchLines);
  const wordCount = batchLines.reduce((s, l) => s + l.text.split(/\s+/).length, 0);
  return callGeminiTtsBody({ apiKey, model, body, label, wordCount });
}

async function synthesizeBatchWithSafetyFallback({ apiKey, model, voice, batch, label, substitutions }) {
  let res = await callGeminiBatch({ apiKey, model, voice, batchLines: batch.lines, label });
  if (!res.ok && res.blocked) {
    const cleaned = batch.lines.map((l) => ({ ...l, text: cleanProfanity(l.text) }));
    const changed = cleaned.some((l, idx) => l.text !== batch.lines[idx].text);
    console.warn(`  [${label}] Safety/empty audio block (${res.reason}).`);
    if (changed) {
      console.warn(`  [${label}] Retrying once with clean substitutes (FREAKING / MENACE)...`);
      await new Promise((r) => setTimeout(r, 2500));
      res = await callGeminiBatch({ apiKey, model, voice, batchLines: cleaned, label: `${label} CLEAN-RETRY` });
      if (res.ok) {
        for (let idx = 0; idx < batch.lines.length; idx++) {
          if (cleaned[idx].text !== batch.lines[idx].text) {
            substitutions.push({
              batch: batch.batchIndex,
              line: batch.lines[idx].index,
              tag: batch.lines[idx].tag,
              original: batch.lines[idx].text,
              substituted: cleaned[idx].text,
            });
            batch.lines[idx].text = cleaned[idx].text;
          }
        }
      }
    }
  }
  return res;
}

function probeDuration(filePath) {
  return Number(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
      { encoding: "utf8" }
    ).trim()
  );
}

function getAudioStats(filePath) {
  const res = spawnSync(
    "ffmpeg",
    ["-nostats", "-i", filePath, "-af", "astats=metadata=1:reset=0", "-f", "null", "-"],
    { encoding: "utf8" }
  );
  const txt = (res.stderr || "") + "\n" + (res.stdout || "");
  const rmsMatches = [...txt.matchAll(/RMS level dB:\s*([-0-9.]+|-inf)/g)];
  const peakMatches = [...txt.matchAll(/Peak level dB:\s*([-0-9.]+|-inf)/g)];
  const rms = rmsMatches.length ? Number(rmsMatches[rmsMatches.length - 1][1]) : NaN;
  const peak = peakMatches.length ? Number(peakMatches[peakMatches.length - 1][1]) : NaN;
  return { rms, peak };
}

function buildTagFilter(tag, { ragePitch, rantTempo }) {
  switch (tag) {
    case "RANT":
      return `atempo=${rantTempo},highpass=f=110,equalizer=f=2800:t=q:w=1.2:g=3.5,acompressor=threshold=-20dB:ratio=4:attack=5:release=60`;
    case "RAGE":
      return `asetrate=${Math.round(44100 * ragePitch)},aresample=44100,atempo=1.22,highpass=f=85,lowpass=f=5200,equalizer=f=160:t=q:w=1.1:g=4.5,equalizer=f=1700:t=q:w=1.0:g=7.5,asoftclip=type=tanh:param=2.6`;
    case "ASIDE":
      return "atempo=1.00,highpass=f=150,equalizer=f=2400:t=q:w=1.2:g=1.5";
    case "SOFT":
      return "atempo=0.95,lowpass=f=3200,equalizer=f=280:t=q:w=1.0:g=3";
    default:
      throw new Error(`Unknown tag: ${tag}`);
  }
}

async function runNarration({ scriptPath, outPath, voice, modelArg, force, dspOnly, realign, ragePitch, rantTempo, gapScale, padToInt }) {
  if (/flash-lite/i.test(modelArg)) {
    throw new Error("NEVER use flash-lite-tts for main narration. Use --model auto (or gemini-3.1-flash-tts-preview).");
  }
  const lines = parseScript(fs.readFileSync(scriptPath, "utf8"));
  const batches = groupIntoBatches(lines, 4, 85);
  const outDir = path.dirname(outPath);
  const outBase = outPath.replace(/\.[^.]+$/, "");
  const batchesDir = path.join(outDir, "rant_batches");
  const slicesDir = path.join(batchesDir, "slices");
  fs.mkdirSync(slicesDir, { recursive: true });

  const metaPath = path.join(batchesDir, "meta.json");
  let lockedModel = modelArg === "auto" ? null : modelArg;
  if (!lockedModel && dspOnly && fs.existsSync(metaPath)) {
    try {
      lockedModel = JSON.parse(fs.readFileSync(metaPath, "utf8")).model || null;
    } catch {}
  }

  const apiKey = dspOnly ? null : loadApiKey();
  const substitutions = [];

  console.log(
    `Parsed ${lines.length} lines -> ${batches.length} batches | voice=${voice} model=${modelArg} ragePitch=${ragePitch} rantTempo=${rantTempo} gapScale=${gapScale} padToInt=${padToInt} dspOnly=${dspOnly}`
  );

  // 1. Synthesize (or reuse cached) raw batches, locking onto first working model
  for (let bIdx = 0; bIdx < batches.length; bIdx++) {
    const batch = batches[bIdx];
    const num = String(batch.batchIndex).padStart(2, "0");
    const rawP = path.join(batchesDir, `batch_${num}_raw.wav`);
    const label = `B${num}/${String(batches.length).padStart(2, "0")}`;

    if (dspOnly || (!force && fs.existsSync(rawP) && fs.statSync(rawP).size > 1024)) {
      if (!fs.existsSync(rawP)) throw new Error(`[${label}] Missing cached raw batch: ${rawP}`);
      console.log(`[${label}] Using cached ${path.basename(rawP)}`);
      continue;
    }

    let res = null;
    if (!lockedModel) {
      const errors = [];
      for (const cand of MODEL_CANDIDATES) {
        const tryRes = await synthesizeBatchWithSafetyFallback({
          apiKey,
          model: cand,
          voice,
          batch,
          label: `${label} (${cand})`,
          substitutions,
        });
        if (tryRes.ok) {
          lockedModel = cand;
          res = tryRes;
          console.log(`[LOCK] Locked model for all batches -> ${lockedModel}`);
          break;
        }
        errors.push(`${cand}: ${tryRes.reason}`);
        if (!tryRes.failover) {
          throw new Error(`[${label}] Fatal error on ${cand}: ${tryRes.reason}`);
        }
        console.warn(`[FALLOVER] ${tryRes.reason}`);
      }
      if (!res) {
        throw new Error(`All candidate Gemini TTS models failed on ${label}:\n  - ${errors.join("\n  - ")}`);
      }
    } else {
      res = await synthesizeBatchWithSafetyFallback({
        apiKey,
        model: lockedModel,
        voice,
        batch,
        label: `${label} (${lockedModel})`,
        substitutions,
      });
      if (!res.ok) {
        throw new Error(`[${label}] Failed on locked model ${lockedModel}: ${res.reason}`);
      }
    }

    fs.writeFileSync(rawP, res.wavBuf);
    if (bIdx < batches.length - 1) await new Promise((r) => setTimeout(r, 2500));
  }

  if (lockedModel && !dspOnly) {
    fs.writeFileSync(
      metaPath,
      JSON.stringify({ model: lockedModel, voice, substitutions, updatedAt: new Date().toISOString() }, null, 2)
    );
  } else if (!lockedModel && fs.existsSync(metaPath)) {
    const saved = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    lockedModel = saved.model || "cached";
  }

  // 2. Normalize each batch WAV to 44.1 kHz mono BEFORE slicing / relative offsets
  const alignManifest = [];
  for (const batch of batches) {
    const num = String(batch.batchIndex).padStart(2, "0");
    const rawP = path.join(batchesDir, `batch_${num}_raw.wav`);
    const normP = path.join(batchesDir, `batch_${num}_norm.wav`);
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", rawP,
      "-af", "loudnorm=I=-18:TP=-2:LRA=11",
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", normP,
    ]);
    alignManifest.push({ batchIndex: batch.batchIndex, wavPath: normP, lines: batch.lines });
  }

  // 3. Word-level alignment of lines inside normalized batch WAVs
  const alignManifestPath = path.join(batchesDir, "align_input.json");
  const alignmentPath = path.join(batchesDir, "alignment.json");
  const needAlign = realign || force || !fs.existsSync(alignmentPath);
  if (needAlign) {
    fs.writeFileSync(alignManifestPath, JSON.stringify(alignManifest, null, 2));
    console.log(`\nRunning faster_whisper word alignment via ${ALIGN_SCRIPT}...`);
    execFileSync(PYTHON_BIN, [ALIGN_SCRIPT, "--manifest", alignManifestPath, "--out", alignmentPath], {
      stdio: "inherit",
    });
  } else {
    console.log(`\nUsing cached alignment manifest: ${alignmentPath}`);
  }

  const alignment = JSON.parse(fs.readFileSync(alignmentPath, "utf8"));
  const alignedLines = alignment.lines;
  const lineByIdx = new Map(lines.map((l) => [l.index, l]));

  // 4. Generous word-safe slice + silence trim + per-tag DSP + exact target RMS leveling
  const partsToConcat = [];
  const report = [];
  const batchDurCache = new Map();
  for (let i = 0; i < alignedLines.length; i++) {
    const a = alignedLines[i];
    const orig = lineByIdx.get(a.index) || a;
    const tag = orig.tag || a.tag;
    const rawGapAfter = i === alignedLines.length - 1 ? 0 : (orig.gapAfter ?? a.gapAfter ?? 0.12);
    const gapAfter = i === alignedLines.length - 1 ? 0 : Number((rawGapAfter * gapScale).toFixed(3));
    const bNum = String(a.batch).padStart(2, "0");
    const lNum = String(a.index).padStart(2, "0");
    const normBatchP = path.join(batchesDir, `batch_${bNum}_norm.wav`);
    const sliceP = path.join(slicesDir, `l${lNum}_${tag.toLowerCase()}_slice.wav`);
    const rawFxP = path.join(slicesDir, `l${lNum}_${tag.toLowerCase()}_rawfx.wav`);
    const fxP = path.join(slicesDir, `l${lNum}_${tag.toLowerCase()}_fx.wav`);

    if (!batchDurCache.has(a.batch)) {
      batchDurCache.set(a.batch, probeDuration(normBatchP));
    }
    const batchDur = batchDurCache.get(a.batch);
    const prev = i > 0 && alignedLines[i - 1].batch === a.batch ? alignedLines[i - 1] : null;
    const next = i + 1 < alignedLines.length && alignedLines[i + 1].batch === a.batch ? alignedLines[i + 1] : null;

    const rawS = a.rawStart ?? a.start;
    const rawE = a.rawEnd ?? a.end;
    let sliceStart = Math.max(0, rawS - 0.05);
    let sliceEnd = Math.min(batchDur, rawE + 0.28);
    if (prev) {
      const prevE = prev.rawEnd ?? prev.end;
      if (sliceStart < prevE) sliceStart = 0.5 * (prevE + rawS);
    }
    if (next) {
      const nextS = next.rawStart ?? next.start;
      if (sliceEnd > nextS - 0.01) sliceEnd = Math.max(rawE, Math.min(nextS - 0.01, 0.5 * (rawE + nextS)));
    }
    if (sliceEnd <= sliceStart + 0.05) sliceEnd = Math.min(batchDur, sliceStart + 0.05);

    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", normBatchP,
      "-af", [
        `atrim=start=${sliceStart.toFixed(4)}:end=${sliceEnd.toFixed(4)}`,
        "asetpts=PTS-STARTPTS",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02",
        "areverse",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.07",
        "areverse",
        "afade=t=in:st=0:d=0.01",
      ].join(","),
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", sliceP,
    ]);

    const af = buildTagFilter(tag, { ragePitch, rantTempo });
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", sliceP,
      "-af", af,
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", rawFxP,
    ]);

    const rawFxStats = getAudioStats(rawFxP);
    const targetRms = TARGET_RMS_DB[tag] ?? -20.5;
    let gainDb = Number.isFinite(rawFxStats.rms) ? targetRms - rawFxStats.rms : 0;
    if (Number.isFinite(rawFxStats.peak) && rawFxStats.peak + gainDb > -1.2) {
      gainDb = -1.2 - rawFxStats.peak;
    }
    const postDur = probeDuration(rawFxP);
    const postFadeSt = Math.max(0, postDur - 0.015);
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", rawFxP,
      "-af", `volume=${gainDb.toFixed(2)}dB,afade=t=out:st=${postFadeSt.toFixed(4)}:d=0.015`,
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", fxP,
    ]);

    const dur = probeDuration(fxP);
    const stats = getAudioStats(fxP);
    const wc = (orig.text || a.text).split(/\s+/).length;
    const wpm = dur > 0 ? wc / (dur / 60) : 0;
    report.push({
      num: lNum,
      batch: a.batch,
      tag,
      words: wc,
      dur,
      wpm,
      rms: stats.rms,
      peak: stats.peak,
      gapAfter,
      matched: a.matchedText || "",
    });

    partsToConcat.push(fxP);
    if (gapAfter > 0) {
      const gapP = path.join(slicesDir, `gap_${lNum}.wav`);
      execFileSync("ffmpeg", [
        "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
        "-t", String(gapAfter), "-c:a", "pcm_s16le", gapP,
      ]);
      partsToConcat.push(gapP);
    }
  }

  // 5. Concat with ONLY master true-peak limiter (NO post-concat loudnorm!)
  const mergedPath = path.join(batchesDir, "master_unpadded.wav");
  const ffArgs = ["-y", "-v", "error"];
  for (const p of partsToConcat) ffArgs.push("-i", p);
  const filterIn = partsToConcat.map((_, idx) => `[${idx}:a]`).join("");
  ffArgs.push(
    "-filter_complex",
    `${filterIn}concat=n=${partsToConcat.length}:v=0:a=1,alimiter=limit=-1.5dB:attack=5:release=50[out]`,
    "-map", "[out]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mergedPath
  );
  execFileSync("ffmpeg", ffArgs);

  const rawDur = probeDuration(mergedPath);
  const finalDur = padToInt ? Math.ceil(rawDur + 1.0) : rawDur;
  if (padToInt) {
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", mergedPath,
      "-af", `apad=whole_dur=${finalDur.toFixed(3)}`,
      "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", outPath,
    ]);
  } else {
    fs.copyFileSync(mergedPath, outPath);
  }
  try { fs.unlinkSync(mergedPath); } catch {}

  const mp3Path = `${outBase}.mp3`;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", outPath, "-c:a", "libmp3lame", "-b:a", "192k", mp3Path]);

  const totalWords = report.reduce((s, r) => s + r.words, 0);
  const totalWpm = rawDur > 0 ? totalWords / (rawDur / 60) : 0;
  const masterStats = getAudioStats(outPath);

  console.log(`\n=== BATCH MODEL: ${lockedModel || "unknown"} | VOICE: ${voice} ===`);
  console.log("LN  B  TAG    WORDS  DUR(s)    WPM   RMS(dB)  PEAK(dB)  GAP(s)  MATCHED");
  for (const r of report) {
    const preview = r.matched.length > 44 ? r.matched.slice(0, 41) + "..." : r.matched;
    console.log(
      `${r.num}  ${r.batch}  ${r.tag.padEnd(5)}  ${String(r.words).padStart(5)}  ${r.dur.toFixed(2).padStart(6)}  ${r.wpm.toFixed(0).padStart(5)}  ${r.rms.toFixed(1).padStart(7)}  ${r.peak.toFixed(1).padStart(8)}  ${r.gapAfter.toFixed(2).padStart(6)}  ${preview}`
    );
  }

  const byTag = {};
  for (const r of report) {
    if (!Number.isFinite(r.rms)) continue;
    (byTag[r.tag] ||= []).push(r.rms);
  }
  console.log("\n=== TAG RMS AVERAGES ===");
  for (const [t, vals] of Object.entries(byTag)) {
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    console.log(`  ${t.padEnd(5)}: ${avg.toFixed(1)} dB (${vals.length} line${vals.length === 1 ? "" : "s"})`);
  }

  console.log(`\nTOTAL: ${totalWords} words | speech=${rawDur.toFixed(2)}s (${totalWpm.toFixed(1)} WPM) | output=${finalDur.toFixed(3)}s (${Math.round(finalDur * 24)} frames @ 24fps)`);
  console.log(`MASTER: RMS=${masterStats.rms.toFixed(1)} dB | Peak=${masterStats.peak.toFixed(1)} dB`);
  console.log(`WAV: ${outPath}`);
  console.log(`MP3: ${mp3Path}`);
  console.log(`SAFETY-FILTER SUBSTITUTIONS: ${substitutions.length ? substitutions.map((s) => `B${s.batch} L${s.line}`).join(", ") : "none"}`);
}

async function runReactions({ reactionsPath, outDir, modelArg, force }) {
  const apiKey = loadApiKey();
  const cues = JSON.parse(fs.readFileSync(reactionsPath, "utf8"));
  const items = cues.vocalReactions || [];
  fs.mkdirSync(outDir, { recursive: true });
  let lockedModel = modelArg === "auto" ? null : modelArg;

  for (const item of items) {
    const outPath = path.join(outDir, `${item.id}.wav`);
    if (!force && fs.existsSync(outPath) && fs.statSync(outPath).size > 1024) {
      console.log(`  [CACHE] ${item.id}.wav`);
      continue;
    }
    const candidates = item.model ? [item.model] : (lockedModel ? [lockedModel] : MODEL_CANDIDATES);
    const voice = item.voice || "Puck";
    const style = item.style || "Short expressive non-verbal vocal reaction under 1 second.";
    let res = null;
    const errors = [];
    for (const cand of candidates) {
      const body = buildSingleRequestBody(cand, voice, item.text, style);
      const tryRes = await callGeminiTtsBody({
        apiKey,
        model: cand,
        body,
        label: `${item.id} (${cand})`,
        wordCount: String(item.text || "").split(/\s+/).filter(Boolean).length,
      });
      if (tryRes.ok) {
        if (!item.model && !lockedModel) lockedModel = cand;
        res = tryRes;
        break;
      }
      errors.push(`${cand}: ${tryRes.reason}`);
      if (!tryRes.failover) throw new Error(`[${item.id}] Fatal error on ${cand}: ${tryRes.reason}`);
    }
    if (!res) throw new Error(`[${item.id}] All reaction TTS models failed:\n  - ${errors.join("\n  - ")}`);

    const rawPath = `${outPath}.raw.wav`;
    fs.writeFileSync(rawPath, res.wavBuf);
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", rawPath,
      "-af", "silenceremove=start_periods=1:start_threshold=-42dB:detection=peak,atrim=0:1.45,afade=t=out:st=1.20:d=0.25,highpass=f=120,lowpass=f=7500",
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", outPath,
    ]);
    fs.unlinkSync(rawPath);
    console.log(`  [OK]    ${item.id}.wav (${voice})`);
    await new Promise((r) => setTimeout(r, 2500));
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const arg = (flag, fallback) => {
    const i = argv.indexOf(flag);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
  };
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      "Usage:\n" +
      "  Narration (Comic-Rant 4-Batch): node generate_tts.mjs --script script.txt --out narration.wav [--voice Puck] [--model auto] [--rage-pitch 0.72] [--rant-tempo 1.00] [--gap-scale 1.6] [--no-pad] [--dsp-only] [--realign] [--force]\n" +
      "  Reactions:                      node generate_tts.mjs --reactions audio_cues.json --out-dir assets/audio/reactions [--model auto] [--force]"
    );
    process.exit(0);
  }

  const scriptPath = arg("--script", "");
  const outPath = arg("--out", "");
  const reactionsPath = arg("--reactions", "");
  const outDir = arg("--out-dir", "");
  if (!scriptPath && !reactionsPath) {
    throw new Error("Provide --script <path> --out <wav-path> and/or --reactions <audio_cues.json> --out-dir <dir>.");
  }

  const modelArg = arg("--model", "auto");
  const force = argv.includes("--force");

  if (scriptPath) {
    if (!outPath) throw new Error("--out <wav-path> is required with --script.");
    await runNarration({
      scriptPath,
      outPath,
      voice: arg("--voice", "Puck"),
      modelArg,
      force,
      dspOnly: argv.includes("--dsp-only"),
      realign: argv.includes("--realign"),
      ragePitch: Number(arg("--rage-pitch", "0.72")),
      rantTempo: Number(arg("--rant-tempo", "1.00")),
      gapScale: Number(arg("--gap-scale", "1.6")),
      padToInt: !argv.includes("--no-pad"),
    });
  }

  if (reactionsPath) {
    if (!outDir) throw new Error("--out-dir <dir> is required with --reactions.");
    await runReactions({ reactionsPath, outDir, modelArg, force });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
