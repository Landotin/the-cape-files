// Generates bespoke Phase 3 character vocal reactions using gemini-3.8-flash-lite-tts
// with per-clip disk caching into episodes/doctor-doom/assets/audio/reactions_p3/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio/reactions_p3");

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
  { id: "campus_admire_ooh", voice: "Aoede", style: "Soft impressed young college student reaction, brief under 0.9s.", text: "Ooh! Whoa!" },
  { id: "reed_hello_laugh", voice: "Puck", style: "Cheerful, warm, upbeat young male freshman friendly chuckle and greeting, under 1s.", text: "Hey! Ha-ha!" },
  { id: "victor_scoff", voice: "Fenrir", style: "Cold, arrogant, dismissive young male scoffing grunt, sharp under 0.8s.", text: "Hmph. Tch!" },
  { id: "reed_huh_spotted", voice: "Puck", style: "Surprised young male intellectual sudden realization gasp, under 0.9s.", text: "Huh?! Wait..." },
  { id: "reed_plead_wait", voice: "Puck", style: "Urgent concerned young male warning reaction, under 0.9s.", text: "Wait—stop!" },
  { id: "victor_angry_out", voice: "Fenrir", style: "Sharp enraged young male shouting grunt, fierce under 0.8s.", text: "Grr—out!" },
  { id: "cynthia_help_echo", voice: "Leda", style: "Faint frightened pleading female cry echoing from afar, under 1s.", text: "Ahh! Help!" },
  { id: "victor_blast_gasp", voice: "Fenrir", style: "Shocked pained male recoil scream/gasp, brief under 0.9s.", text: "Gah! Ahh!" },
  { id: "dean_angry_bark", voice: "Orus", style: "Stern furious older male university dean sharp scoff and grunt, under 0.9s.", text: "Hmph! Enough!" },
  { id: "nurse_worried_gasp", voice: "Aoede", style: "Gentle startled female hospital nurse soft worried gasp, under 0.8s.", text: "Oh... oh my..." },
];

async function synthOne(apiKey, item) {
  const cleanPath = path.join(OUT_DIR, `${item.id}.wav`);
  if (fs.existsSync(cleanPath) && fs.statSync(cleanPath).size > 2048) {
    console.log(`[skip] ${item.id}.wav cached`);
    return;
  }
  const model = "gemini-3.8-flash-lite-tts";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = {
    contents: [{ role: "user", parts: [{ text: item.text, speechMetadata: { style: item.style } }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: item.voice } } },
    },
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
    const data = await res.json();
    if (res.status === 429 && attempt < 4) {
      console.log(`[${item.id}] 429 — sleeping 14s...`);
      await new Promise((r) => setTimeout(r, 14000));
      continue;
    }
    if (!res.ok) {
      console.warn(`[WARN] ${item.id} failed (${res.status}): ${JSON.stringify(data?.error?.message || "").slice(0, 140)}`);
      return;
    }
    const audioPart = (data?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data);
    if (!audioPart) return;
    const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
    const tmpPath = path.join(OUT_DIR, `${item.id}_raw.wav`);
    const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
    if (isRiff) {
      fs.writeFileSync(tmpPath, rawBuf);
    } else {
      const m = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
      fs.writeFileSync(tmpPath, wrapPcmAsWav(rawBuf, m ? Number(m[1]) : 24000));
    }
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", tmpPath,
      "-af", "highpass=f=120,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,aresample=44100",
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", cleanPath,
    ]);
    fs.unlinkSync(tmpPath);
    console.log(`[ok] ${item.id}.wav`);
    return;
  }
}

async function main() {
  const apiKey = loadEnvKey(ENV_PATH);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const item of REACTIONS) {
    await synthOne(apiKey, item);
    await new Promise((r) => setTimeout(r, 1200));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
