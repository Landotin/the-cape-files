// Render native 9:16 (1080x1920) and 16:9 (1920x1080) thumbnails in the exact
// lineless South Park / Pure Bob v1.3.1 path-traced style of `doom-becomes-iron-man`.
// Supports optional --fg transparent occlusion pass (e.g. Tony's glowing coma glass pod).

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const out = { width: 1080, height: 1920 };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--bg") out.bg = path.resolve(argv[++i]);
    else if (k === "--fg") out.fg = path.resolve(argv[++i]);
    else if (k === "--out") out.out = path.resolve(argv[++i]);
    else if (k === "--width") out.width = Number(argv[++i]);
    else if (k === "--height") out.height = Number(argv[++i]);
    else if (k === "--cfg") out.cfg = JSON.parse(fs.readFileSync(path.resolve(argv[++i]), "utf8"));
  }
  return out;
}

const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

function startServer(mounts) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      for (const [prefix, dir] of mounts) {
        if (urlPath.startsWith(prefix)) {
          const fp = path.join(dir, urlPath.slice(prefix.length));
          if (fp.startsWith(dir) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
            res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
            fs.createReadStream(fp).pipe(res);
            return;
          }
        }
      }
      res.writeHead(404);
      res.end("not found");
    });
    srv.listen(0, "127.0.0.1", () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const cfg = args.cfg;
  const W = cfg.width || args.width;
  const H = cfg.height || args.height;
  const bgDir = path.dirname(args.bg);
  const bgName = path.basename(args.bg);
  const mounts = [
    ["/ep/", EP],
    ["/bg/", bgDir],
  ];
  let fgUrlPath = null;
  if (args.fg) {
    mounts.push(["/fg/", path.dirname(args.fg)]);
    fgUrlPath = `/fg/${path.basename(args.fg)}`;
  }

  const { srv, url } = await startServer(mounts);
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--headless=new"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    await page.goto(`${url}/ep/pure_bob_stage.html`, { waitUntil: "networkidle0" });
    await page.evaluate(async (w, h) => {
      const c = document.getElementById("stage");
      c.width = w; c.height = h;
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      document.documentElement.style.width = document.body.style.width = `${w}px`;
      document.documentElement.style.height = document.body.style.height = `${h}px`;
      await document.fonts.ready;
    }, W, H);

    const dataUrl = await page.evaluate(async ({ bgUrl, fgUrl, cfg, W, H }) => {
      const loadImg = (u) => new Promise((resolve, reject) => {
        if (!u) return resolve(null);
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = u;
      });
      const [bgImg, fgImg] = await Promise.all([loadImg(bgUrl), loadImg(fgUrl)]);
      const canvas = document.getElementById("stage");
      await window.__PureBobCompositeFrame({
        canvas,
        shot: cfg.shot,
        tRel: cfg.tRel ?? 0.5,
        tGlobal: cfg.tGlobal ?? 0.5,
        bgImg,
        fgImg,
        drawCaptionsFlag: false,
      });

      const ctx = canvas.getContext("2d");

      // Energy glow + drifting embers (southpark-thumbnail grammar)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const [x, y, r, a, rgb] of (cfg.fire || [])) {
        const g = ctx.createRadialGradient(x, y, 10, x, y, r);
        const c0 = rgb ? `rgba(${rgb},${a + 0.14})` : `rgba(255,204,88,${a + 0.16})`;
        const c1 = rgb ? `rgba(${rgb},${a * 0.6})` : `rgba(255,104,24,${a})`;
        g.addColorStop(0, c0);
        g.addColorStop(0.48, c1);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      let sd = cfg.seed || 77;
      const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < (cfg.emberCount ?? 44); i++) {
        const x = rnd() * W, y = rnd() * H, r = 1.6 + rnd() * 4.8;
        const col = rnd() > 0.45 ? (cfg.emberColorA || "#FFE066") : (cfg.emberColorB || "#47E6FF");
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.5);
        g.addColorStop(0, "#fff");
        g.addColorStop(0.35, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Soft edge vignette
      const v = ctx.createRadialGradient(W * 0.5, H * 0.54, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.74);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(6,10,20,0.48)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);

      // Top scrim for high text contrast
      if (cfg.topScrim) {
        const ts = ctx.createLinearGradient(0, 0, 0, H * 0.38);
        ts.addColorStop(0, "rgba(6,10,22,0.82)");
        ts.addColorStop(0.55, "rgba(6,10,22,0.38)");
        ts.addColorStop(1, "rgba(6,10,22,0)");
        ctx.fillStyle = ts;
        ctx.fillRect(0, 0, W, H * 0.38);
      }

      // Massive crisp lowercase Poppins 800 hook text + smooth hand-drawn curved white arrow
      const T = cfg.text;
      if (T && T.word) {
        ctx.save();
        ctx.font = `800 ${T.size || 245}px "Poppins", sans-serif`;
        ctx.textBaseline = "top";
        ctx.textAlign = T.align || "center";
        ctx.letterSpacing = T.tracking || "-8px";
        ctx.shadowColor = "rgba(4,8,18,0.94)";
        ctx.shadowBlur = 34;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = T.color || "#FFFFFF";
        ctx.fillText(T.word, T.x, T.y);
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillText(T.word, T.x, T.y);
        ctx.textAlign = "left";
        if (T.from && T.ctrl && T.to) {
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = T.arrowWidth || 15;
          ctx.lineCap = ctx.lineJoin = "round";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 5;
          ctx.beginPath();
          ctx.moveTo(...T.from);
          ctx.quadraticCurveTo(...T.ctrl, ...T.to);
          ctx.stroke();
          const ang = Math.atan2(T.to[1] - T.ctrl[1], T.to[0] - T.ctrl[0]);
          const hl = T.headLen || 48;
          ctx.beginPath();
          ctx.moveTo(T.to[0] - Math.cos(ang - 0.54) * hl, T.to[1] - Math.sin(ang - 0.54) * hl);
          ctx.lineTo(...T.to);
          ctx.lineTo(T.to[0] - Math.cos(ang + 0.54) * hl, T.to[1] - Math.sin(ang + 0.54) * hl);
          ctx.stroke();
        }
        ctx.restore();
      }

      return canvas.toDataURL("image/png");
    }, { bgUrl: `${url}/bg/${bgName}`, fgUrl: fgUrlPath ? `${url}${fgUrlPath}` : null, cfg, W, H });

    fs.mkdirSync(path.dirname(args.out), { recursive: true });
    fs.writeFileSync(args.out, Buffer.from(dataUrl.split(",")[1], "base64"));
    console.log("wrote", args.out, `(${W}x${H})`);
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
