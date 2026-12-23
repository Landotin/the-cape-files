// Generates 12 expressive Phase 2 non-verbal character vocal reactions via Gemini TTS
// (guards snarling, Werner gentle laugh, Cynthia furious breath, Mephisto dark demonic laugh,
// Baron bark, freezing shiver, Victor awed gasp, sailor laugh, Dean excited aha, Valeria soft sigh)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = process.env.ENV_PATH || path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "episodes/doctor-doom/assets/audio/reactions_p2");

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
  { id: "guard_bark", voice: "Orus", style: "Gruff aggressive medieval soldier shout, very short under 0.9 seconds.", text: "Hey! Move!" },
  { id: "werner_warm", voice: "Fenrir", style: "Gentle kind warm healer chuckle, reassuring, under 1 second.", text: "Heh, there." },
  { id: "cynthia_huff", voice: "Aoede", style: "Sharp angry defiant female huff and snarl, under 0.9 seconds.", text: "Hmph! Tsk!" },
  { id: "mephisto_laugh", voice: "Orus", style: "Deep chilling sinister demonic villain laugh, slow and echoing, around 1.4 seconds.", text: "Heh-heh-ha-ha-ha!" },
  { id: "baron_anger", voice: "Orus", style: "Short furious aristocratic barking grunt of command, under 0.9 seconds.", text: "Bah! Go!" },
  { id: "werner_shock", voice: "Fenrir", style: "Startled anxious male gasp of dread, under 0.9 seconds.", text: "Huh?! Oh no!" },
  { id: "werner_shiver", voice: "Fenrir", style: "Trembling freezing cold shivering breath and teeth chatter, under 1.2 seconds.", text: "Brrr... hhh..." },
  { id: "victor_grief", voice: "Puck", style: "Quiet trembling sad young boy sniffle and heavy exhale, under 1 second.", text: "Hhh... mm." },
  { id: "victor_wow", voice: "Puck", style: "Bright amazed young boy gasp of discovery and wonder, under 0.9 seconds.", text: "Whoa! Ohh!" },
  { id: "sailor_laugh", voice: "Fenrir", style: "Hearty friendly dockside sailor chuckle amazed at gossip, under 1.1 seconds.", text: "Ha-ha! Well!" },
  { id: "dean_aha", voice: "Orus", style: "Cheerful enthusiastic elderly professor exclamation on the phone, under 1 second.", text: "Aha! Brilliant!" },
  { id: "valeria_sigh", voice: "Leda", style: "Tender heartbroken young woman sigh of sadness, soft under 1 second.", text: "Oh... hmm..." },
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

  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90000),
    });
    const data = await res.json();
    if (res.status === 429 && attempt < 4) {
      console.log(`  [429] ${item.id} — sleeping 18s...`);
      await new Promise((r) => setTimeout(r, 18000));
      continue;
    }
    if (!res.ok) {
      throw new Error(`Reaction ${item.id} failed (${res.status}): ${JSON.stringify(data?.error || data).slice(0, 260)}`);
    }
    const audioPart = (data?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data);
    if (!audioPart) throw new Error(`No audio for ${item.id}`);
    const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");
    const isRiff = rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString("ascii") === "RIFF";
    const rawPath = path.join(OUT_DIR, `${item.id}_raw.wav`);
    if (isRiff) {
      fs.writeFileSync(rawPath, rawBuf);
    } else {
      const m = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || "");
      fs.writeFileSync(rawPath, wrapPcmAsWav(rawBuf, m ? Number(m[1]) : 24000));
    }
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-i", rawPath,
      "-af", "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse,highpass=f=120,lowpass=f=5600,atrim=0:1.6",
      "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le",
      finalPath,
    ]);
    fs.unlinkSync(rawPath);
    console.log(`  [OK] ${item.id}.wav (${item.voice})`);
    return;
  }
}

async function main() {
  const apiKey = loadEnvKey(ENV_PATH);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Generating ${REACTIONS.length} Phase 2 vocal reactions...`);
  for (const item of REACTIONS) {
    await synthOne(apiKey, item);
    await new Promise((r) => setTimeout(r, 2500));
  }
  console.log("All Phase 2 vocal reactions ready!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
