// Generates expressive non-verbal character vocal reactions (laughs, gasps, scared whimpers,
// smug chuckles, gentle sighs, happy child giggle) using Gemini TTS multi-voice presets
// so Phase 1 characters feel alive and audible without competing with the Charon narrator.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio/reactions");

function loadEnvKey(envPath) {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const m = /^GEMINI_API_KEY\s*=\s*(.+)$/.exec(line.trim());
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("GEMINI_API_KEY not found");
}

function wrapPcmAsWav(pcmBuffer, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

const REACTIONS = [
  {
    id: "king_chuckle",
    voice: "Orus",
    style: "Short smug royal male chuckle, proud and amused, strictly under 1 second, no words.",
    text: "Heh-heh, hmm.",
  },
  {
    id: "crowd_gasp_m",
    voice: "Puck",
    style: "Sharp startled terrified male gasp of awe and fear, very short under 1 second.",
    text: "Gasp! Ohh!",
  },
  {
    id: "crowd_gasp_f",
    voice: "Aoede",
    style: "Startled frightened female gasp, short breathy reaction under 1 second.",
    text: "Ah! Oh no!",
  },
  {
    id: "sue_sigh",
    voice: "Leda",
    style: "Quiet sad anxious female sigh, soft and defeated, under 1 second.",
    text: "Mmm... hah...",
  },
  {
    id: "victor_pain_sigh",
    voice: "Fenrir",
    style: "Quiet low heavy weary male exhale sigh of hidden pain, under 1 second.",
    text: "Hhhmm...",
  },
  {
    id: "werner_laugh",
    voice: "Fenrir",
    style: "Warm gentle proud fatherly laugh, affectionate and happy, short under 1.2 seconds.",
    text: "Ha-ha-ha!",
  },
  {
    id: "cynthia_giggle",
    voice: "Aoede",
    style: "Soft warm happy motherly chuckle with tenderness, short under 1 second.",
    text: "Hehe, aww.",
  },
  {
    id: "child_laugh",
    voice: "Leda",
    style: "Bright cheerful playful young child giggle waving happily, short under 1 second.",
    text: "Hehehe!",
  },
  {
    id: "poor_sigh",
    voice: "Puck",
    style: "Soft weary disappointed sigh of exhaustion and hunger, under 1 second.",
    text: "Haaah...",
  },
  {
    id: "baron_chuckle",
    voice: "Orus",
    style: "Low sinister smug villainous chuckle stroking goatee, subtle and sly, under 1.2 seconds.",
    text: "Heh... heh-heh.",
  },
];

async function synthOne(apiKey, item) {
  const finalPath = path.join(OUT_DIR, `${item.id}.wav`);
  if (fs.existsSync(finalPath)) {
    console.log(`  [CACHE] ${item.id}.wav`);
    return;
  }
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent";
  const body = {
    contents: [{ role: "user", parts: [{ text: item.text, speechMetadata: { style: item.style } }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: item.voice } } },
    },
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
    const data = await res.json();
    if (res.ok) {
      const audioPart = (data?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data);
      if (!audioPart) throw new Error(`No audio returned for ${item.id}`);
      const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
      const rawPath = path.join(OUT_DIR, `${item.id}_raw.wav`);
      const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
      if (isRiff) fs.writeFileSync(rawPath, rawBuf);
      else {
        const rateMatch = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
        fs.writeFileSync(rawPath, wrapPcmAsWav(rawBuf, rateMatch ? Number(rateMatch[1]) : 24000));
      }
      // Trim leading/trailing silence, highpass clean, cap at 1.4s max, normalize 44.1kHz mono
      execFileSync("ffmpeg", [
        "-y", "-v", "error", "-i", rawPath,
        "-af", "silenceremove=start_periods=1:start_threshold=-42dB:detection=peak,atrim=0:1.45,afade=t=out:st=1.20:d=0.25,highpass=f=120,lowpass=f=7500",
        "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", finalPath,
      ]);
      fs.unlinkSync(rawPath);
      console.log(`  [OK]    ${item.id}.wav (${item.voice})`);
      return;
    }
    if (res.status === 429 && attempt < 2) {
      console.log(`  [429]   Waiting 15s for ${item.id}...`);
      await new Promise((r) => setTimeout(r, 15000));
      continue;
    }
    throw new Error(`TTS error for ${item.id} (${res.status}): ${JSON.stringify(data).slice(0, 200)}`);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const apiKey = loadEnvKey(ENV_PATH);
  console.log(`Generating ${REACTIONS.length} expressive character vocal reactions...`);
  // Small concurrency=3 to stay fast and polite to API rate limits
  for (let i = 0; i < REACTIONS.length; i += 3) {
    await Promise.all(REACTIONS.slice(i, i + 3).map((r) => synthOne(apiKey, r)));
  }
  console.log("All vocal reactions ready!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
