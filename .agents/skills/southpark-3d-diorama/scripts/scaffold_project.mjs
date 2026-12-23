#!/usr/bin/env node
/**
 * Scaffolds a new South Park 3D Diorama (HyperFrames + Three.js) project or adds a new episode.
 * Usage:
 *   node scaffold_project.mjs "<target-dir>" --episode "<slug>" [--episode-only] [--duration 60] [--4k]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = { target: "", episode: "ep01-pilot", episodeOnly: false, duration: 12, is4k: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--episode" && argv[i + 1]) args.episode = argv[++i];
    else if (a === "--episode-only") args.episodeOnly = true;
    else if (a === "--duration" && argv[i + 1]) args.duration = Number(argv[++i]);
    else if (a === "--4k") args.is4k = true;
    else if (!a.startsWith("-") && !args.target) args.target = a;
  }
  return args;
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sp = path.join(src, entry.name);
    const dp = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

function renderTemplate(tplPath, vars) {
  let txt = fs.readFileSync(tplPath, "utf8");
  for (const [k, v] of Object.entries(vars)) {
    txt = txt.replaceAll(`{{${k}}}`, String(v));
  }
  return txt;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.target) {
  console.log(`Usage: node scaffold_project.mjs <target-dir> --episode <slug> [--episode-only] [--duration 12] [--4k]`);
  process.exit(args.help ? 0 : 1);
}

const targetDir = path.resolve(args.target);
const epSlug = args.episode.replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
const width = args.is4k ? 3840 : 1920;
const height = args.is4k ? 2160 : 1080;

fs.mkdirSync(targetDir, { recursive: true });

if (!args.episodeOnly) {
  // 1. Copy verified reusable 3D diorama engine
  copyDir(path.join(SKILL_ROOT, "kit/engine"), path.join(targetDir, "engine"));

  // 2. Write package.json if absent
  const pkgPath = path.join(targetDir, "package.json");
  if (!fs.existsSync(pkgPath)) {
    fs.writeFileSync(
      pkgPath,
      JSON.stringify(
        {
          name: path.basename(targetDir).toLowerCase().replace(/[^a-z0-9-]/g, "-") || "diorama-studio",
          private: true,
          type: "module",
          scripts: {
            build: `node scripts/validate_episode.mjs --episode ${epSlug} && node scripts/build_bundle.mjs --episode ${epSlug}`,
            validate: `node scripts/validate_episode.mjs --episode ${epSlug}`,
            dev: `npx hyperframes preview episodes/${epSlug}`,
            check: `npx hyperframes check episodes/${epSlug} --json`,
            render: `npx hyperframes render episodes/${epSlug} --fps 24 --quality high -o episodes/${epSlug}/out/${epSlug}.mp4`,
          },
          dependencies: { three: "^0.174.0" },
          devDependencies: { esbuild: "^0.25.0", hyperframes: "^0.10.23" },
        },
        null,
        2
      ) + "\n"
    );
  }

  // 3. Copy deterministic craft linter, soundtrack mixer, chapter compiler, auditor & reel slicer
  fs.mkdirSync(path.join(targetDir, "scripts"), { recursive: true });
  for (const sName of [
    "validate_episode.mjs",
    "compile_chapter.mjs",
    "compose_soundtrack.py",
    "audit_chapter.py",
    "export_fb_reel.py",
  ]) {
    fs.copyFileSync(path.join(SKILL_ROOT, "scripts", sName), path.join(targetDir, "scripts", sName));
  }
  fs.writeFileSync(
    path.join(targetDir, "scripts/build_bundle.mjs"),
    `import path from "node:path";
import fs from "node:fs";
import * as esbuild from "esbuild";

const epArgIdx = process.argv.indexOf("--episode");
const episode = epArgIdx >= 0 && process.argv[epArgIdx + 1] ? process.argv[epArgIdx + 1] : "${epSlug}";
const root = process.cwd();
const outDir = path.join(root, "episodes", episode, "assets/bundles");
fs.mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(root, "episodes", episode, "src/ch01_entry.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  minify: false,
  outfile: path.join(outDir, "ch01_bundle.js"),
});
console.log(\`Bundled episodes/\${episode}/assets/bundles/ch01_bundle.js successfully.\`);
`
  );
}

// 4. Scaffold episode directories & starter templates
const epDir = path.join(targetDir, "episodes", epSlug);
for (const sub of ["assets/audio/reactions", "assets/bundles", "compositions", "manifest", "out", "src"]) {
  fs.mkdirSync(path.join(epDir, sub), { recursive: true });
}

const vars = {
  EPISODE_SLUG: epSlug,
  EPISODE_TITLE: epSlug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  DURATION: args.duration,
  WIDTH: width,
  HEIGHT: height,
};

const tplDir = path.join(SKILL_ROOT, "kit/templates");
fs.writeFileSync(path.join(epDir, "index.html"), renderTemplate(path.join(tplDir, "index.html"), vars));
fs.writeFileSync(path.join(epDir, "compositions/ch01_scene.html"), renderTemplate(path.join(tplDir, "ch01_scene.html"), vars));
fs.writeFileSync(path.join(epDir, "src/ch01_entry.js"), renderTemplate(path.join(tplDir, "ch01_entry.js"), vars));
fs.writeFileSync(path.join(epDir, "manifest/cast.js"), renderTemplate(path.join(tplDir, "cast.js"), vars));
fs.writeFileSync(path.join(epDir, "manifest/ch01_shots.js"), renderTemplate(path.join(tplDir, "ch01_shots.js"), vars));
fs.writeFileSync(path.join(epDir, "manifest/audio_cues.json"), renderTemplate(path.join(tplDir, "audio_cues.json"), vars));

console.log(`Scaffolded South Park 3D Diorama episode at: ${epDir} (${width}x${height} @ 24fps)`);
console.log(`Next steps:\n  cd "${targetDir}"\n  npm install --no-audit --no-fund\n  npm run build`);
