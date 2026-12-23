import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const SCRIPT_PATH = path.join(ROOT, "episodes/doctor-doom/direction/ch03_script.txt");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio");
const MANIFEST_DIR = path.join(ROOT, "episodes/doctor-doom/manifest");

function loadEnvKey(envPath) {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const m = /^GEMINI_API_KEY\s*=\s*(.+)$/.exec(line.trim());
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("GEMINI_API_KEY not found in .env");
}

function wrapPcmAsWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

// Paragraph-split into 8 short deliberate chunks (15-55 words each) so Charon NEVER accelerates!
// Explicit editorial pauses between paragraphs let comedic beats & visual cutaways (S104 Dean!) breathe!
const CHUNKS = fs
  .readFileSync(SCRIPT_PATH, "utf8")
  .trim()
  .split(/\n\s*\n/)
  .map((s) => s.trim())
  .filter(Boolean);

// Editorial pause after each chunk (in seconds) — index 3 = deadpan pause before "He threw Reed out the door.",
// index 5 = 1.45s breathing hold for S104 Dean's Office expulsion cutaway!
const GAPS_AFTER = [0.65, 0.70, 0.65, 0.55, 0.85, 1.45, 0.70, 0.0];

const STYLE =
  "Calm, authoritative, slightly dry documentary storyteller with warm baritone timbre. Speak at a measured, unhurried YouTube documentary pace (~155 words per minute) with clear, deliberate pauses between sentences and understated mythic gravity. Never rush punchlines.";

async function synthChunk(apiKey, text, outRawPath, label) {
  const force = process.argv.includes("--force");
  if (!force && fs.existsSync(outRawPath) && fs.statSync(outRawPath).size > 1024) {
    console.log(`[${label}] Using cached ${path.basename(outRawPath)} (${fs.statSync(outRawPath).size} bytes).`);
    return;
  }
  // Narrator Voice Consistency Law: ALWAYS gemini-3.8-flash-tts (Charon), NEVER flash-lite-tts!
  const model = "gemini-3.8-flash-tts";
  const voiceName = "Charon";
  const body = {
    contents: [{ role: "user", parts: [{ text, speechMetadata: { style: STYLE } }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  for (let attempt = 1; attempt <= 6; attempt++) {
    console.log(`[${label}] Calling ${model} (${voiceName}, ${text.split(/\s+/).length} words, attempt ${attempt})...`);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(150000),
    });
    const data = await res.json();
    if (res.status === 429 && attempt < 6) {
      console.log(`[${label}] 429 rate limited — sleeping 22s...`);
      await new Promise((r) => setTimeout(r, 22000));
      continue;
    }
    if (!res.ok) {
      throw new Error(`Gemini TTS error (${res.status}): ${JSON.stringify(data?.error || data).slice(0, 400)}`);
    }
    const audioPart = (data?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data);
    if (!audioPart) throw new Error(`[${label}] No inline audio returned.`);
    const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
    const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
    if (isRiff) {
      fs.writeFileSync(outRawPath, rawBuf);
    } else {
      const m = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
      fs.writeFileSync(outRawPath, wrapPcmAsWav(rawBuf, m ? Number(m[1]) : 24000));
    }
    return;
  }
  throw new Error(`[${label}] Failed after 6 attempts on ${model}.`);
}

async function main() {
  const apiKey = loadEnvKey(ENV_PATH);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(MANIFEST_DIR, { recursive: true });

  const partsToConcat = [];
  for (let i = 0; i < CHUNKS.length; i++) {
    const rawP = path.join(OUT_DIR, `narration_p3_c${i + 1}_raw.wav`);
    const trimP = path.join(OUT_DIR, `narration_p3_c${i + 1}_trim.wav`);
    await synthChunk(apiKey, CHUNKS[i], rawP, `P3-C${i + 1}`);
    // Trim leading/trailing dead silence cleanly from each chunk so editorial gaps are exact!
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", rawP,
      "-af", "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse",
      "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", trimP,
    ]);
    partsToConcat.push(trimP);
    const gap = GAPS_AFTER[i] ?? 0.65;
    if (gap > 0 && i < CHUNKS.length - 1) {
      const gapP = path.join(OUT_DIR, `narration_p3_gap_${i + 1}.wav`);
      execFileSync("ffmpeg", [
        "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
        "-t", String(gap), "-c:a", "pcm_s16le", gapP,
      ]);
      partsToConcat.push(gapP);
    }
    if (i < CHUNKS.length - 1) {
      await new Promise((r) => setTimeout(r, 3200));
    }
  }

  const merged = path.join(OUT_DIR, "narration_p3_merged.wav");
  const cleanPath = path.join(OUT_DIR, "narration_p3.wav");
  const ffArgs = ["-y", "-v", "error"];
  for (const p of partsToConcat) ffArgs.push("-i", p);
  const filterIn = partsToConcat.map((_, idx) => `[${idx}:a]`).join("");
  ffArgs.push("-filter_complex", `${filterIn}concat=n=${partsToConcat.length}:v=0:a=1[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", merged);
  execFileSync("ffmpeg", ffArgs);

  const rawDur = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", merged], { encoding: "utf8" }).trim()
  );
  const targetDur = Math.ceil(rawDur + 1.4);
  execFileSync("ffmpeg", [
    "-y", "-v", "error", "-i", merged,
    "-af", `highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur=${targetDur}`,
    "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", cleanPath,
  ]);
  console.log(`Built ${cleanPath}: raw=${rawDur.toFixed(3)}s -> padded=${targetDur.toFixed(3)}s (${targetDur * 24} frames @ 24fps)`);

  console.log("Running WhisperX alignment for narration_p3.wav...");
  execFileSync("whisperx", [
    cleanPath, "--model", "small.en", "--language", "en",
    "--compute_type", process.env.WHISPERX_COMPUTE_TYPE || "float32", "--device", process.env.WHISPERX_DEVICE || "cpu",
    "--output_dir", MANIFEST_DIR, "--output_format", "json",
  ], { stdio: "inherit" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
