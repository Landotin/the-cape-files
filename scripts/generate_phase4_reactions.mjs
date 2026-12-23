// Generates bespoke Phase 4 character vocal reactions using gemini-3.8-flash-lite-tts
// with per-clip disk caching into episodes/doctor-doom/assets/audio/reactions_p4/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio/reactions_p4");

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
  { id: "victor_snow_gasp", voice: "Fenrir", style: "Exhausted freezing male shiver and thudding collapse gasp in blizzard snow, brief under 0.9s.", text: "Brr... ngh! Ugh!" },
  { id: "monk_discovery_ooh", voice: "Puck", style: "Startled compassionate young Tibetan monk noticing someone collapsed in snow, under 0.9s.", text: "Whoa! Look!" },
  { id: "monk_chant_hum", voice: "Orus", style: "Deep resonant meditative monk mystical chant hum, calm under 1.0s.", text: "Ommm... hmm..." },
  { id: "monk_bow_master", voice: "Orus", style: "Humble awestruck older monk bowing in respect, brief under 0.9s.", text: "Master...!" },
  { id: "monk_wait_warning", voice: "Puck", style: "Urgent alarmed monk trying to stop someone touching molten iron, under 0.9s.", text: "No! Wait—it's hot!" },
  { id: "victor_mask_sear_scream", voice: "Fenrir", style: "Short intense fierce gritted male pain roar as white-hot iron sears face, under 0.9s.", text: "Gahh! Rrrgh!" },
  { id: "monk_awkward_cough", voice: "Puck", style: "Tiny nervous whispered side comment / awkward throat clear between fearful monks, under 0.8s.", text: "Ahem... shh!" },
  { id: "baron_ousted_yell", voice: "Orus", style: "Shocked pompous nobleman panicked yelp being blasted off throne, under 0.9s.", text: "Whaa—noo!" },
  { id: "crowd_cheer_doom", voice: "Aoede", style: "Warm relieved cheerful townsfolk joyful cheer, brief under 0.9s.", text: "Yay! Hurrah!" },
  { id: "doombot_wave_hello", voice: "Fenrir", style: "Slightly stiff metallic formal villain polite greeting, crisp under 0.9s.", text: "Greetings, citizens." },
  { id: "doombot_zap_oof", voice: "Fenrir", style: "Comedic short-circuited dazed grunt after getting beat up, brief under 0.8s.", text: "Bzz—ugh..." },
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
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
    const data = await res.json();
    if (res.status === 429 && attempt < 5) {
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
