// Pure Bob v1.3.3 + 2.5D CutoutCharacter Headless Compositor for `episodes/thanos-yart-test/`.
// ZERO Sculta. ZERO Three.js. Uses puppeteer-core + pure_bob_episode_stage.html + local Poppins-ExtraBold.ttf.
// Modes:
//   --mode review --bob-dir <dir> --out-dir <dir> [--frames-per-shot 3] [--only S01,S02]
//   --mode video  --bob-dir <dir> --out <mp4> [--audio-dir <dir>]

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EP = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const out = { mode: "review", framesPerShot: 3, width: 1080, height: 1920, only: "" };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--mode") out.mode = argv[++i];
    else if (k === "--bob-dir") out.bobDir = path.resolve(argv[++i]);
    else if (k === "--review-dir") out.reviewDir = path.resolve(argv[++i]);
    else if (k === "--fg-dir") out.fgDir = path.resolve(argv[++i]);
    else if (k === "--out-dir") out.outDir = path.resolve(argv[++i]);
    else if (k === "--out") out.out = path.resolve(argv[++i]);
    else if (k === "--audio-dir") out.audioDir = path.resolve(argv[++i]);
    else if (k === "--frames-per-shot") out.framesPerShot = Number(argv[++i]);
    else if (k === "--width") out.width = Number(argv[++i]);
    else if (k === "--height") out.height = Number(argv[++i]);
    else if (k === "--only") out.only = argv[++i];
    else if (k === "--browser") out.browser = argv[++i];
  }
  if (!out.bobDir && out.reviewDir) out.bobDir = out.reviewDir;
  return out;
}

const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

function startServer(mounts) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      for (const [prefix, dir] of mounts) {
        if (urlPath.startsWith(prefix)) {
          const rel = urlPath.slice(prefix.length);
          const fp = path.join(dir, rel);
          if (fp.startsWith(dir) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
            const ext = path.extname(fp).toLowerCase();
            res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
            fs.createReadStream(fp).pipe(res);
            return;
          }
        }
      }
      res.writeHead(404);
      res.end("not found");
    });
    srv.listen(0, "127.0.0.1", () => {
      resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` });
    });
  });
}

function findChrome(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  for (const c of [
    process.env.HYPERFRAMES_BROWSER_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ]) {
    if (c && fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error("No Chrome binary found");
}

function findBobFrame(bobDir, sid, localIdx, kIdx = undefined) {
  if (!bobDir) return null;
  const pad = String(localIdx).padStart(4, "0");
  const candidates = [];
  if (kIdx !== undefined) {
    candidates.push(
      path.join(bobDir, `${sid}_k${kIdx}.png`),
      path.join(bobDir, `${sid}_k${kIdx}_f${pad}.png`),
      path.join(bobDir, sid, `${sid}_k${kIdx}.png`),
      path.join(bobDir, `${sid}_k0.png`),
      path.join(bobDir, sid, `${sid}_${pad}.png`),
      path.join(bobDir, `${sid}_${pad}.png`),
      path.join(bobDir, sid, `${sid}_0000.png`),
      path.join(bobDir, `${sid}_0000.png`),
      path.join(bobDir, `${sid}.png`)
    );
  } else {
    candidates.push(
      path.join(bobDir, sid, `${sid}_${pad}.png`),
      path.join(bobDir, `${sid}_${pad}.png`),
      path.join(bobDir, `${sid}_k0.png`),
      path.join(bobDir, sid, `${sid}_0000.png`),
      path.join(bobDir, `${sid}_0000.png`),
      path.join(bobDir, `${sid}.png`)
    );
  }
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

async function main() {
  const args = parseArgs(process.argv);
  const manifestPath = path.join(EP, "direction", "bob_shots.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const fps = manifest.fps || 24;
  const onlySet = new Set(args.only.split(",").map((s) => s.trim()).filter(Boolean));
  const bobDir = args.bobDir || EP;
  const fgDir = args.fgDir || bobDir;

  const mounts = [
    ["/ep/", EP],
    ["/bob/", bobDir],
    ["/fg/", fgDir],
  ];
  const { srv, url } = await startServer(mounts);
  const browser = await puppeteer.launch({
    executablePath: findChrome(args.browser),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--headless=new"],
  });

  try {
    const page = await browser.newPage();
    page.on("pageerror", (err) => console.error("[PAGEERROR]", err.message));
    await page.setViewport({ width: args.width, height: args.height, deviceScaleFactor: 1 });
    await page.goto(`${url}/ep/pure_bob_episode_stage.html`, { waitUntil: "networkidle0" });
    const fontOk = await page.evaluate(async (w, h) => {
      const c = document.getElementById("stage");
      c.width = w;
      c.height = h;
      await document.fonts.load('800 72px "Poppins"');
      await document.fonts.ready;
      return document.fonts.check('800 72px "Poppins"');
    }, args.width, args.height);
    if (!fontOk) throw new Error("Local Poppins-ExtraBold.ttf failed to load!");

    const drawOne = async (shot, localIdx, globalIdx, bgRelUrl, fgRelUrl) => {
      const tRel = localIdx / fps;
      const tGlobal = globalIdx / fps;
      return await page.evaluate(
        async ({ shot, tRel, tGlobal, bgUrl, fgUrl }) => {
          const loadImg = (u) =>
            new Promise((resolve) => {
              if (!u) return resolve(null);
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = () => resolve(null);
              im.src = u;
            });
          const [bgImg, fgImg] = await Promise.all([loadImg(bgUrl), loadImg(fgUrl)]);
          const canvas = document.getElementById("stage");
          await window.__PureBobCompositeFrame({
            canvas,
            shot,
            tRel,
            tGlobal,
            bgImg,
            fgImg,
            drawCaptionsFlag: true,
          });
          return canvas.toDataURL("image/jpeg", 0.92);
        },
        {
          shot,
          tRel,
          tGlobal,
          bgUrl: bgRelUrl ? `${url}${bgRelUrl}` : null,
          fgUrl: fgRelUrl ? `${url}${fgRelUrl}` : null,
        }
      );
    };

    const relMountUrl = (prefix, baseDir, fp) => {
      if (!fp) return null;
      return prefix + path.relative(baseDir, fp).split(path.sep).join("/");
    };

    if (args.mode === "review") {
      fs.mkdirSync(args.outDir, { recursive: true });
      const fracs =
        args.framesPerShot === 1 ? [0.45] :
        args.framesPerShot === 2 ? [0.18, 0.72] :
        args.framesPerShot === 3 ? [0.12, 0.48, 0.84] :
        [0.08, 0.34, 0.62, 0.88];

      const written = [];
      for (const shot of manifest.shots) {
        if (onlySet.size && !onlySet.has(shot.id)) continue;
        const n = shot.endFrame - shot.startFrame;
        for (let k = 0; k < fracs.length; k++) {
          const li = Math.min(n - 1, Math.max(0, Math.round(fracs[k] * (n - 1))));
          const gi = shot.startFrame + li;
          const bgFp = findBobFrame(bobDir, shot.id, li, k);
          const fgFp = shot.fgOcclusion
            ? (findBobFrame(fgDir, `${shot.id}_fg`, li, k) || findBobFrame(bobDir, `${shot.id}_fg`, li, k))
            : null;
          const fgBase = fgFp && fgFp.startsWith(fgDir) ? fgDir : bobDir;
          const fgPrefix = fgBase === fgDir ? "/fg/" : "/bob/";
          const dataUrl = await drawOne(
            shot,
            li,
            gi,
            relMountUrl("/bob/", bobDir, bgFp),
            relMountUrl(fgPrefix, fgBase, fgFp)
          );
          const buf = Buffer.from(dataUrl.split(",")[1], "base64");
          const outFp = path.join(args.outDir, `${shot.id}_k${k}_f${String(li).padStart(4, "0")}.jpg`);
          fs.writeFileSync(outFp, buf);
          written.push(outFp);
        }
        process.stdout.write(".");
      }
      console.log(`\nWrote ${written.length} review frames to ${args.outDir}`);
    } else if (args.mode === "video") {
      fs.mkdirSync(path.dirname(args.out), { recursive: true });
      const audioDir = args.audioDir || path.join(EP, "assets", "audio");
      const narr = path.join(audioDir, "narration.wav");
      const sfx = path.join(audioDir, "sfx.wav");
      const hasSfx = fs.existsSync(sfx);

      // Zero BGM (Kratod-style dead-silence Snap hold preserved!)
      const audioInputs = ["-i", narr];
      const mixLabels = ["[1:a]"];
      if (hasSfx) {
        audioInputs.push("-i", sfx);
        mixLabels.push("[2:a]");
      }
      const filterComplex =
        mixLabels.length > 1
          ? `${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14.5:TP=-1.5:LRA=7.0[aout]`
          : "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14.5:TP=-1.5:LRA=7.0[aout]";

      const ffArgs = [
        "-y", "-v", "warning",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-r", String(fps), "-i", "-",
        ...audioInputs,
        "-filter_complex", filterComplex,
        "-map", "0:v:0", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-t", String((manifest.totalFrames / fps).toFixed(6)),
        args.out,
      ];
      const ff = spawn("ffmpeg", ffArgs, { stdio: ["pipe", "inherit", "inherit"] });
      const t0 = Date.now();
      let done = 0;
      for (const shot of manifest.shots) {
        const n = shot.endFrame - shot.startFrame;
        for (let li = 0; li < n; li++) {
          const gi = shot.startFrame + li;
          const bgFp = findBobFrame(bobDir, shot.id, li);
          const fgFp = shot.fgOcclusion
            ? (findBobFrame(fgDir, `${shot.id}_fg`, li) || findBobFrame(bobDir, `${shot.id}_fg`, li))
            : null;
          const fgBase = fgFp && fgFp.startsWith(fgDir) ? fgDir : bobDir;
          const fgPrefix = fgBase === fgDir ? "/fg/" : "/bob/";
          const dataUrl = await drawOne(
            shot,
            li,
            gi,
            relMountUrl("/bob/", bobDir, bgFp),
            relMountUrl(fgPrefix, fgBase, fgFp)
          );
          const buf = Buffer.from(dataUrl.split(",")[1], "base64");
          if (!ff.stdin.write(buf)) {
            await new Promise((r) => ff.stdin.once("drain", r));
          }
          done++;
          if (done % 120 === 0 || done === manifest.totalFrames) {
            const dt = (Date.now() - t0) / 1000;
            console.log(`Composited ${done}/${manifest.totalFrames} frames (${(done / dt).toFixed(1)} fps)`);
          }
        }
      }
      ff.stdin.end();
      const rc = await new Promise((r) => ff.on("close", r));
      if (rc !== 0) throw new Error(`ffmpeg exited ${rc}`);
      console.log(`Saved ${args.out}`);
    }
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
