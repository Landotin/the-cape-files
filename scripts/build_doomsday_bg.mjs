import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ep = "episodes/doomsday-background-scenes";
const outDir = path.join(ROOT, ep, "assets/bundles");
fs.mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(ROOT, ep, "src/episode_entry.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  minify: false,
  outfile: path.join(outDir, "episode_bundle.js"),
});
console.log(`Bundled ${ep}/assets/bundles/episode_bundle.js successfully.`);
