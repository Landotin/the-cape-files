import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(ROOT, "episodes/doctor-doom/assets/bundles");
fs.mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(ROOT, "episodes/doctor-doom/src/episode_entry.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  minify: false,
  outfile: path.join(outDir, "episode_bundle.js"),
});
console.log("Bundled episodes/doctor-doom/assets/bundles/episode_bundle.js successfully.");
