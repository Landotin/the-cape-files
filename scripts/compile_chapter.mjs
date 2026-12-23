#!/usr/bin/env node
/**
 * Deterministic Chapter Compiler & Episode Wiring CLI
 * Automates repetitive per-chapter glue so zero tokens are spent hand-writing HTML/wiring boilerplate:
 *   1. (Optional) Runs Gemini TTS (`generate_tts.mjs`) + WhisperX alignment + `compose_soundtrack.py`
 *   2. Measures exact narration WAV duration from RIFF header (or honors `--duration`)
 *   3. Generates `episodes/<slug>/compositions/<chapterId>.html` from the verified HyperFrames template
 *   4. Idempotently wires `episodes/<slug>/src/episode_entry.js` & `episodes/<slug>/index.html`
 *      (exact offset chaining, CSS selectors, Track 1/2/3/4 clips & total `data-duration`)
 *
 * Usage:
 *   node scripts/compile_chapter.mjs --episode doctor-doom --chapter ch05_ff --phase 5 \
 *     --manifest ch05_ff.js --shots-export PHASE5_SHOTS --lighting lighting_ch05.js \
 *     --lighting-export CH05_LIGHTING --sets baxter_building:set_baxter_building.js \
 *     [--script direction/ch05_script.txt] [--audio-spec direction/ch05_audio.json] \
 *     [--duration 140] [--dry-run] [--skip-audio]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const WHISPERX_BIN = process.env.WHISPERX_BIN || "whisperx";
const WHISPERX_DEVICE = process.env.WHISPERX_DEVICE || "cpu";
const WHISPERX_COMPUTE_TYPE = process.env.WHISPERX_COMPUTE_TYPE || (WHISPERX_DEVICE === "cuda" ? "float16" : "float32");

function printHelp() {
  console.log(`Deterministic Chapter Compiler & Wiring CLI

Options:
  --episode <slug>            Episode directory under episodes/ (required)
  --chapter <id>              Chapter composition id, e.g. ch05_fantastic_four (required)
  --phase <N>                 Numeric phase index, e.g. 5 (required)
  --manifest <file.js>        Manifest filename in episodes/<slug>/manifest/ (default: <chapter>.js)
  --shots-export <NAME>       Exported shots const name (default: PHASE<N>_SHOTS)
  --lighting <file.js>        Optional lighting filename in manifest/ (e.g. lighting_ch05.js)
  --lighting-export <NAME>    Exported lighting const name (default: CH0<N>_LIGHTING)
  --sets <k:file.js,...>      Comma-separated custom sets (e.g. baxter:set_baxter.js)
  --script <path>             Optional narration script TXT to run TTS + WhisperX
  --audio-spec <path>         Optional JSON spec for scripts/compose_soundtrack.py
  --duration <sec>            Explicit integer duration (otherwise read from narration_p<N>.wav)
  --root <dir>                Workspace root (default: cwd)
  --skip-audio                Skip TTS/WhisperX/soundtrack synthesis steps
  --dry-run                   Print planned actions without writing any files
  --help                      Show this help
`);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { out.help = true; continue; }
    if (a === "--dry-run") { out.dryRun = true; continue; }
    if (a === "--skip-audio") { out.skipAudio = true; continue; }
    if (a.startsWith("--")) {
      const key = a.slice(2);
      out[key] = argv[i + 1];
      i++;
    }
  }
  return out;
}

function readWavDurationSec(wavPath) {
  const fd = fs.openSync(wavPath, "r");
  try {
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    // Find "fmt " and "data" chunks cleanly (handles standard 44-byte & extended WAV headers)
    const full = fs.readFileSync(wavPath);
    let pos = 12;
    let byteRate = 0;
    let dataBytes = 0;
    while (pos + 8 <= full.length) {
      const id = full.toString("ascii", pos, pos + 4);
      const size = full.readUInt32LE(pos + 4);
      if (id === "fmt ") byteRate = full.readUInt32LE(pos + 16);
      else if (id === "data") { dataBytes = size; break; }
      pos += 8 + size + (size % 2);
    }
    if (!byteRate || !dataBytes) throw new Error(`Unreadable WAV header in ${wavPath}`);
    return dataBytes / byteRate;
  } finally {
    fs.closeSync(fd);
  }
}

function toPascal(str) {
  return str
    .replace(/\.js$/i, "")
    .replace(/^set_/, "")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");
}

function renderCompositionHtml({ chapterId, phasePad, durationSec }) {
  return `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: #090b21;
    }
    .ch${phasePad}-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    #overlay-2d-ch${phasePad} {
      pointer-events: none;
    }
  </style>
  <div
    id="root"
    data-composition-id="${chapterId}"
    data-start="0"
    data-duration="${durationSec}"
    data-width="1920"
    data-height="1080"
    data-no-timeline
  >
    <canvas id="stage-3d-ch${phasePad}" class="ch${phasePad}-canvas" width="1920" height="1080" data-layout-allow-overflow></canvas>
    <canvas id="overlay-2d-ch${phasePad}" class="ch${phasePad}-canvas" width="1920" height="1080" data-layout-allow-overflow></canvas>
  </div>
  <script>
    (function () {
      const root = document.querySelector('[data-composition-id="${chapterId}"] #root') || document.querySelector('[data-composition-id="${chapterId}"]');
      const canvas3d = document.getElementById("stage-3d-ch${phasePad}");
      const canvas2d = document.getElementById("overlay-2d-ch${phasePad}");
      const width = Number(root?.dataset?.width || 1920);
      const height = Number(root?.dataset?.height || 1080);

      function getClipStart() {
        const host = document.getElementById("${chapterId}");
        if (host && host !== root) return Number(host.dataset.start || 0);
        const parentWithStart = root?.parentElement?.closest?.("[data-start]");
        return parentWithStart ? Number(parentWithStart.dataset.start || 0) : 0;
      }

      let director = null;
      let pendingTime = 0;

      window.__hf = window.__hf || { buildReady: {} };
      window.__hf.buildReady = window.__hf.buildReady || {};

      function renderGlobal(t) {
        if (!director) return;
        const offset = getClipStart();
        if (offset > 0 && (t < offset - 0.05 || t > offset + ${(durationSec + 0.05).toFixed(2)})) return;
        const localT = Math.max(0, Math.min(${(durationSec - 0.01).toFixed(2)}, t - offset));
        director.renderAt(localT);
      }

      function boot() {
        director = window.__CapeMountCh${phasePad}({ canvas3d, canvas2d, width, height });
        return director.init().then(() => {
          renderGlobal(pendingTime);
        });
      }

      window.__hf.buildReady["${chapterId}"] = boot();

      window.addEventListener("hf-seek", (e) => {
        const t = e && e.detail ? Number(e.detail.time || 0) : 0;
        pendingTime = t;
        renderGlobal(t);
      });
    })();
  </script>
</template>
`;
}

function wireEpisodeEntry(entryPath, { phasePad, manifestFile, shotsExport, lightingFile, lightingExport, setsList, dryRun }) {
  let src = fs.readFileSync(entryPath, "utf8");
  const mountFn = `window.__CapeMountCh${phasePad}`;
  if (src.includes(mountFn)) {
    console.log(`[entry] ${mountFn} already present in ${entryPath} (no change).`);
    return;
  }

  const imports = [`import { ${shotsExport} } from "../manifest/${manifestFile}";`];
  if (lightingFile) {
    imports.push(`import { ${lightingExport} } from "../manifest/${lightingFile}";`);
  }
  const setEntries = [];
  for (const item of setsList) {
    const [key, file] = item.split(":");
    const fnName = `create${toPascal(file)}Set`;
    imports.push(`import { ${fnName} } from "../sets/${file}";`);
    setEntries.push(`  ${key}: ${fnName},`);
  }

  const lastImportIdx = src.lastIndexOf("\nimport ");
  const afterLastImport = src.indexOf("\n", lastImportIdx + 1);
  src = src.slice(0, afterLastImport + 1) + imports.join("\n") + "\n" + src.slice(afterLastImport + 1);

  let setsBlock = "";
  if (setEntries.length > 0) {
    setsBlock = `\nconst CH${phasePad}_SETS = {\n${setEntries.join("\n")}\n};\n`;
  }
  const extraOpts = [
    setEntries.length > 0 ? `    customSets: CH${phasePad}_SETS,` : null,
    lightingFile ? `    customLighting: ${lightingExport},` : null,
  ].filter(Boolean).join("\n");

  const mountBlock = `${setsBlock}
${mountFn} = function mountCh${phasePad}({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: ${shotsExport},
    fps: 24,
${extraOpts ? extraOpts + "\n" : ""}  });
};
`;

  if (dryRun) {
    console.log(`[dry-run] Would append ${mountFn} to ${entryPath}`);
  } else {
    fs.writeFileSync(entryPath, src.trimEnd() + "\n" + mountBlock, "utf8");
    console.log(`[entry] Wired ${mountFn} in ${entryPath}`);
  }
}

function wireIndexHtml(indexPath, { chapterId, phaseNum, durationSec, dryRun }) {
  let html = fs.readFileSync(indexPath, "utf8");
  if (html.includes(`data-composition-id="${chapterId}"`)) {
    console.log(`[index] Chapter "${chapterId}" already wired in ${indexPath} (no change).`);
    return;
  }

  // Compute current total duration from #root data-duration
  const rootDurMatch = /id="root"[\s\S]*?data-duration="(\d+(?:\.\d+)?)"/.exec(html);
  const prevTotal = rootDurMatch ? Number(rootDurMatch[1]) : 0;
  const newTotal = prevTotal + durationSec;

  // 1. Add CSS positioning selector
  html = html.replace(
    /(#ch01_[^\n{]+)(\s*\{\s*position:\s*absolute;)/,
    `$1, #${chapterId}$2`
  );
  // 2. Update root data-duration
  html = html.replace(
    /(id="root"[\s\S]*?data-duration=")(\d+(?:\.\d+)?)(")/,
    `$1${newTotal}$3`
  );
  // 3. Append Track 1 chapter clip before Track 2 comment
  const track1Clip = `
      <div
        id="${chapterId}"
        class="clip"
        data-composition-id="${chapterId}"
        data-composition-src="compositions/${chapterId}.html"
        data-start="${prevTotal}"
        data-duration="${durationSec}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="1920"
        data-height="1080"
      ></div>
`;
  html = html.replace(/(\n\s*<!-- Track 2:)/, `${track1Clip}$1`);

  // 4. Append Track 2 narration, Track 3 music, Track 4 SFX audio clips
  const makeAudio = (id, file, track, vol) => `
      <audio
        id="${id}"
        class="clip"
        src="assets/audio/${file}"
        data-start="${prevTotal}"
        data-duration="${durationSec}"
        data-track-index="${track}"
        data-volume="${vol}"
      ></audio>
`;
  html = html.replace(/(\n\s*<!-- Track 3:)/, `${makeAudio(`narration_p${phaseNum}`, `narration_p${phaseNum}.wav`, 2, 1)}$1`);
  html = html.replace(/(\n\s*<!-- Track 4:)/, `${makeAudio(`music_p${phaseNum}`, `music_p${phaseNum}.wav`, 3, 0.72)}$1`);
  html = html.replace(/(\n\s*<\/div>\s*\n\s*(?:<script>|<\/body>))/, `${makeAudio(`sfx_p${phaseNum}`, `sfx_p${phaseNum}.wav`, 4, 0.88)}$1`);

  if (dryRun) {
    console.log(`[dry-run] Would wire "${chapterId}" at offset=${prevTotal}s dur=${durationSec}s (new total=${newTotal}s) in ${indexPath}`);
  } else {
    fs.writeFileSync(indexPath, html, "utf8");
    console.log(`[index] Wired "${chapterId}" (${prevTotal}s..${newTotal}s) in ${indexPath}`);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { printHelp(); return; }
  if (!args.episode || !args.chapter || !args.phase) {
    console.error("ERROR: --episode, --chapter, and --phase are required. Run with --help.");
    process.exit(1);
  }

  const root = args.root ? path.resolve(args.root) : process.cwd();
  const epDir = path.join(root, "episodes", args.episode);
  const phaseNum = Number(args.phase);
  const phasePad = String(phaseNum).padStart(2, "0");
  const chapterId = args.chapter;
  const audioDir = path.join(epDir, "assets", "audio");
  const narWav = path.join(audioDir, `narration_p${phaseNum}.wav`);

  if (!args.skipAudio && args.script) {
    const scriptPath = path.isAbsolute(args.script) ? args.script : path.join(epDir, args.script);
    const ttsScript = path.join(root, "scripts", "generate_tts.mjs");
    if (args.dryRun) {
      console.log(`[dry-run] Would run TTS (${scriptPath}) -> ${narWav} & WhisperX -> manifest/narration_p${phaseNum}.json`);
    } else if (fs.existsSync(ttsScript) && !fs.existsSync(narWav)) {
      execFileSync("node", [ttsScript, "--script", scriptPath, "--out", narWav], { stdio: "inherit" });
      if (WHISPERX_BIN === "whisperx" || fs.existsSync(WHISPERX_BIN)) {
        execFileSync(WHISPERX_BIN, [
          narWav,
          "--model", "small.en",
          "--language", "en",
          "--compute_type", WHISPERX_COMPUTE_TYPE,
          "--device", WHISPERX_DEVICE,
          "--output_dir", path.join(epDir, "manifest"),
          "--output_format", "json",
        ], { stdio: "inherit" });
      }
    }
  }

  if (!args.skipAudio && args["audio-spec"]) {
    const specPath = path.isAbsolute(args["audio-spec"]) ? args["audio-spec"] : path.join(epDir, args["audio-spec"]);
    const mixer = path.join(root, "scripts", "compose_soundtrack.py");
    if (args.dryRun) {
      console.log(`[dry-run] Would run compose_soundtrack.py --spec ${specPath} --out-dir ${audioDir}`);
    } else {
      execFileSync("python3", [mixer, "--spec", specPath, "--out-dir", audioDir], { stdio: "inherit" });
    }
  }

  let durationSec = args.duration ? Number(args.duration) : null;
  if (!durationSec) {
    if (!fs.existsSync(narWav)) {
      console.error(`ERROR: Cannot measure duration — ${narWav} not found and --duration not passed.`);
      process.exit(1);
    }
    const rawSec = readWavDurationSec(narWav);
    durationSec = Math.round(rawSec);
    console.log(`[wav] Measured ${path.basename(narWav)}: ${rawSec.toFixed(2)}s -> ${durationSec}s`);
  }

  // 1. Write sub-composition HTML
  const compPath = path.join(epDir, "compositions", `${chapterId}.html`);
  const compHtml = renderCompositionHtml({ chapterId, phasePad, durationSec });
  if (args.dryRun) {
    console.log(`[dry-run] Would write ${compPath} (duration=${durationSec}s)`);
  } else {
    fs.mkdirSync(path.dirname(compPath), { recursive: true });
    fs.writeFileSync(compPath, compHtml, "utf8");
    console.log(`[comp] Wrote ${compPath} (${durationSec}s)`);
  }

  // 2. Wire episode_entry.js
  const entryPath = path.join(epDir, "src", "episode_entry.js");
  if (fs.existsSync(entryPath)) {
    const setsList = args.sets ? args.sets.split(",").map((s) => s.trim()).filter(Boolean) : [];
    wireEpisodeEntry(entryPath, {
      phasePad,
      manifestFile: args.manifest || `${chapterId}.js`,
      shotsExport: args["shots-export"] || `PHASE${phaseNum}_SHOTS`,
      lightingFile: args.lighting || null,
      lightingExport: args["lighting-export"] || `CH${phasePad}_LIGHTING`,
      setsList,
      dryRun: Boolean(args.dryRun),
    });
  }

  // 3. Wire index.html
  const indexPath = path.join(epDir, "index.html");
  if (fs.existsSync(indexPath)) {
    wireIndexHtml(indexPath, { chapterId, phaseNum, durationSec, dryRun: Boolean(args.dryRun) });
  }
}

main();
