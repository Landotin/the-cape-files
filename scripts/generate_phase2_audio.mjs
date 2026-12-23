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

// Split cleanly into 2 parts at the natural time-jump ("Many years later...") so Charon keeps crisp pacing
const PART_A = [
  "He hated the travelers, and his soldiers chased them from place to place.",
  "Victor's father, Werner, was a healer.",
  "He was gentle and patient, and people came from miles around to see him.",
  "Victor's mother, on the other hand, Cynthia, was a witch.",
  "She wasn't gentle, and she wasn't patient.",
  "She was tired of watching the Baron's soldiers hurt her people, so she did something very desperate.",
  "She called upon a demon named Mephisto, and she asked him for the power to fight back.",
  "Mephisto said yes.",
  "The power was real, but it came with a heavy price.",
  "Cynthia did not survive, and Mephisto kept her soul.",
  "Victor was a baby. He grew up knowing only that his mother was gone.",
].join(" ");

const PART_B = [
  "Many years later, the Baron's own wife fell ill.",
  "The Baron sent for the best healer in the land, and that was Werner.",
  "But she was far too sick. Nobody could have saved her, and Werner knew exactly what the Baron would do to him when she died.",
  "So he took his son and ran.",
  "They climbed into the mountains with the soldiers behind them.",
  "Every night, Werner wrapped Victor in his own cloak to keep him warm.",
  "Werner had nothing to keep himself warm, however.",
  "He never came down from that mountain.",
  "Now Victor was alone. He made himself a promise.",
  "Nobody would ever hold power over him again.",
  "From now on, he would be the one with the power.",
  "Back at the camp, hidden among his mother's things, he found a chest.",
  "Inside were books of magic, her charms, and her potions.",
  "Victor read every single page.",
  "Then he started building machines as well, because he turned out to be a genius, which definitely helped.",
  "Stories about him spread. They spread all the way to America, where a university heard about a boy genius living in a tent.",
  "They offered him a place free of charge.",
  "There was a girl at the camp. Her name was Valeria.",
  "She loved him, and she asked him to stay.",
  "Victor packed his mother's books and went anyway.",
  "He was going to learn everything there was to know, and then he was going to get his mother back.",
].join(" ");

const STYLE =
  "Calm, authoritative, slightly dry documentary storyteller with warm baritone timbre. Speak at a crisp, steady YouTube explainer pace (~190 words per minute) with clean short pauses between sentences and understated mythic gravity.";

async function synthChunk(apiKey, text, outRawPath, label) {
  const model = "gemini-3.8-flash-tts";
  const voiceName = "Charon";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = {
    contents: [{ role: "user", parts: [{ text, speechMetadata: { style: STYLE } }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  };

  for (let attempt = 1; attempt <= 4; attempt++) {
    console.log(`[${label}] Calling ${model} (${voiceName}, ${text.split(/\s+/).length} words, attempt ${attempt})...`);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(150000),
    });
    const data = await res.json();
    if (res.status === 429 && attempt < 4) {
      console.log(`[${label}] 429 rate limited — sleeping 18s...`);
      await new Promise((r) => setTimeout(r, 18000));
      continue;
    }
    if (!res.ok) {
      throw new Error(`Gemini TTS error (${res.status}): ${JSON.stringify(data?.error || data).slice(0, 400)}`);
    }
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p) => p?.inlineData?.data);
    if (!audioPart) throw new Error(`[${label}] No inline audio returned from Gemini TTS.`);

    const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
    const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
    if (isRiff) {
      fs.writeFileSync(outRawPath, rawBuf);
    } else {
      const rateMatch = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
      const sr = rateMatch ? Number(rateMatch[1]) : 24000;
      fs.writeFileSync(outRawPath, wrapPcmAsWav(rawBuf, sr, 1, 16));
    }
    return;
  }
}

async function main() {
  const apiKey = loadEnvKey(ENV_PATH);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(MANIFEST_DIR, { recursive: true });

  const rawA = path.join(OUT_DIR, "narration_p2_a_raw.wav");
  const rawB = path.join(OUT_DIR, "narration_p2_b_raw.wav");
  const gapWav = path.join(OUT_DIR, "narration_p2_gap.wav");
  const merged = path.join(OUT_DIR, "narration_p2_merged.wav");
  const cleanPath = path.join(OUT_DIR, "narration_p2.wav");

  await synthChunk(apiKey, PART_A, rawA, "P2-A");
  await new Promise((r) => setTimeout(r, 3000));
  await synthChunk(apiKey, PART_B, rawB, "P2-B");

  // Create 0.55s natural breath pause between Cynthia's death / Victor baby and "Many years later..."
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.55", "-c:a", "pcm_s16le", gapWav]);
  execFileSync("ffmpeg", [
    "-y", "-v", "error",
    "-i", rawA, "-i", gapWav, "-i", rawB,
    "-filter_complex", "[0:a]aresample=44100,aformat=channel_layouts=mono[a0];[1:a]aresample=44100,aformat=channel_layouts=mono[a1];[2:a]aresample=44100,aformat=channel_layouts=mono[a2];[a0][a1][a2]concat=n=3:v=0:a=1[out]",
    "-map", "[out]", "-c:a", "pcm_s16le", merged,
  ]);

  const rawDur = Number(
    execFileSync("ffprobe", [
      "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", merged,
    ], { encoding: "utf8" }).trim()
  );
  // Pad cleanly to next whole integer second (+1s breathing room at end of wagon departure S69)
  const targetDur = Math.ceil(rawDur + 1.0);

  execFileSync("ffmpeg", [
    "-y", "-v", "error", "-i", merged,
    "-af", `highpass=f=75,equalizer=f=220:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=2.0,acompressor=threshold=-18dB:ratio=2.8:attack=8:release=110:makeup=3,loudnorm=I=-13.5:TP=-1.5:LRA=5,apad=whole_dur=${targetDur}`,
    "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le",
    cleanPath,
  ]);

  for (const tmp of [rawA, rawB, gapWav, merged]) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }

  const finalDur = Number(
    execFileSync("ffprobe", [
      "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", cleanPath,
    ], { encoding: "utf8" }).trim()
  );
  console.log(`Generated ${cleanPath}: raw=${rawDur.toFixed(3)}s -> padded=${finalDur.toFixed(3)}s (${Math.round(finalDur * 24)} frames @ 24fps)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
