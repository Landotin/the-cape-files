import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ep = "episodes/doom-power-scaling";
await esbuild.build({
  entryPoints: [path.join(ROOT, ep, "src/thumb_entry.js")],
  bundle: true, format: "iife", platform: "browser", target: ["chrome120"],
  outfile: path.join(ROOT, ep, "assets/bundles/thumb_bundle.js"),
});
console.log("thumb bundle ok");
