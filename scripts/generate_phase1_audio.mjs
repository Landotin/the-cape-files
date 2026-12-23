import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio");
const MANIFEST_DIR = path.join(ROOT, "episodes/doctor-doom/manifest");

function loadEnvKey(envPath) {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  if (!fs.existsSync(envPath)) throw new Error(`Missing .env at ${envPath}`);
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

const PHASE1_TEXT = [
  "There is a throne at the center of the world.",
  "On it sits a man in a metal mask and a green cloak.",
  "His name is Doctor Doom.",
  "He is not the king of a country, not today.",
  "Today, he rules everything that exists.",
  "Every land, every sea, every star in the sky.",
  "He made them himself.",
  "He is quite literally a god.",
  "Doom can do anything he wants, and he is still wearing the mask.",
  "Under it, his face is scarred.",
  "He could fix that with a single thought, but he hasn't.",
  "So why would a man with the power to do anything keep the one thing he hates the most?",
  "To answer that, we have to leave the throne.",
  "We have to go back a long way, to a camp in the mountains, and a boy named Victor.",
  "Kings are usually born in castles.",
  "Victor von Doom was born in a tent.",
  "His people were travelers.",
  "They lived in a camp in the mountains of a small country called Latveria, and they were very poor.",
  "Latveria was ruled by a man called the Baron.",
].join(" ");

const STYLE =
  "Calm, authoritative, slightly dry documentary storyteller with warm baritone timbre. Speak at a crisp, steady YouTube explainer pace (~190 words per minute) with clean short pauses between sentences and understated mythic gravity.";

async function main() {
  const apiKey = loadEnvKey(ENV_PATH);
  const model = "gemini-3.8-flash-tts";
  const voiceName = "Charon";

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(MANIFEST_DIR, { recursive: true });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = {
    contents: [{ role: "user", parts: [{ text: PHASE1_TEXT, speechMetadata: { style: STYLE } }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName } },
      },
    },
  };

  console.log(`Calling ${model} (${voiceName}) for Phase 1 narration (${PHASE1_TEXT.split(/\s+/).length} words)...`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Gemini TTS error (${res.status}): ${JSON.stringify(data?.error || data).slice(0, 400)}`);
  }

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => p?.inlineData?.data);
  if (!audioPart) throw new Error("No inline audio returned from Gemini TTS.");

  const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
  const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
  const rawPath = path.join(OUT_DIR, "narration_p1_raw.wav");
  const cleanPath = path.join(OUT_DIR, "narration_p1.wav");

  if (isRiff) {
    fs.writeFileSync(rawPath, rawBuf);
  } else {
    const rateMatch = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
    const sr = rateMatch ? Number(rateMatch[1]) : 24000;
    fs.writeFileSync(rawPath, wrapPcmAsWav(rawBuf, sr, 1, 16));
  }

  // Normalize narration cleanly to 44.1kHz mono PCM, crisp broadcast EQ & gentle compression (-14 LUFS)
  execFileSync("ffmpeg", [
    "-y", "-v", "error", "-i", rawPath,
    "-af", "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=2.0,acompressor=threshold=-18dB:ratio=2.8:attack=8:release=110:makeup=3,loudnorm=I=-13.5:TP=-1.5:LRA=5",
    "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le",
    cleanPath,
  ]);
  fs.unlinkSync(rawPath);

  const dur = Number(
    execFileSync("ffprobe", [
      "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", cleanPath,
    ], { encoding: "utf8" }).trim()
  );
  console.log(`Generated ${cleanPath}: duration = ${dur.toFixed(3)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
