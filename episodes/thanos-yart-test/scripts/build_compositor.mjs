import * as esbuild from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ep = path.resolve(__dirname, "..");

const threeShimPlugin = {
  name: "three-noop-shim",
  setup(build) {
    build.onResolve({ filter: /^three(\/.*)?$/ }, () => ({
      path: path.join(ep, "src", "three_noop_shim.js"),
    }));
  },
};

await esbuild.build({
  entryPoints: [path.join(ep, "src", "thumb_compositor.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome120"],
  outfile: path.join(ep, "assets", "bundles", "thumb_compositor.js"),
  plugins: [threeShimPlugin],
  logLevel: "info",
});
