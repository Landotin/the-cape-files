// Render native 16:9 (1920x1080) and 9:16 (1080x1920) clickbait thumbnails in the exact
// lineless South Park / Pure Bob v1.3.3 path-traced style of `thanos-yart-test`.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const out = { width: 1920, height: 1080 };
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
  ".ttf": "font/ttf",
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
  const mounts = [
    ["/ep/", EP],
    ["/bg/", path.dirname(args.bg)],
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
    const fontLoaded = await page.evaluate(async (w, h) => {
      const c = document.getElementById("stage");
      c.width = w;
      c.height = h;
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      document.documentElement.style.width = document.body.style.width = `${w}px`;
      document.documentElement.style.height = document.body.style.height = `${h}px`;
      await document.fonts.load('800 200px "Poppins"');
      await document.fonts.ready;
      return document.fonts.check('800 200px "Poppins"');
    }, W, H);
    if (!fontLoaded) throw new Error("Poppins 800 failed to load!");

    const { dataUrl, actorBounds, textBox } = await page.evaluate(async ({ bgUrl, fgUrl, cfg, W, H }) => {
      const loadImg = (u) => new Promise((resolve, reject) => {
        if (!u) return resolve(null);
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = u;
      });
      const [bgImg, fgImg] = await Promise.all([loadImg(bgUrl), loadImg(fgUrl)]);
      const canvas = document.getElementById("stage");
      const actorBounds = await window.__PureBobCompositeFrame({
        canvas,
        shot: cfg.shot,
        cfg,
        tRel: cfg.tRel ?? 0.0,
        tGlobal: cfg.tGlobal ?? 0.0,
        bgImg,
        fgImg,
      });

      const ctx = canvas.getContext("2d");

      // Soft twilight edge vignette (preserves rich twilight hue)
      const v = ctx.createRadialGradient(W * 0.5, H * 0.52, Math.min(W, H) * 0.38, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(8,10,24,0.44)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);

      // Deep indigo-violet top scrim for crisp >=14:1 text contrast (no dead black void!)
      if (cfg.topScrim) {
        const scrimH = H * (cfg.topScrimHeight ?? 0.36);
        const topA = cfg.topScrimAlpha ?? 0.84;
        const ts = ctx.createLinearGradient(0, 0, 0, scrimH);
        ts.addColorStop(0, `rgba(12,14,34,${topA})`);
        ts.addColorStop(0.55, `rgba(14,16,38,${(topA * 0.48).toFixed(2)})`);
        ts.addColorStop(1, "rgba(14,16,38,0)");
        ctx.fillStyle = ts;
        ctx.fillRect(0, 0, W, scrimH);
      }

      // Massive crisp lowercase Poppins 800 hook text + ONE smooth curved white arrow
      const T = cfg.text;
      let textBox = null;
      if (T && T.word) {
        ctx.save();
        ctx.font = `800 ${T.size || 200}px "Poppins", sans-serif`;
        ctx.textBaseline = "top";
        ctx.textAlign = T.align || "center";
        ctx.letterSpacing = T.tracking || "-8px";
        const m = ctx.measureText(T.word);
        const tw = m.width;
        const leftX = (T.align || "center") === "center" ? T.x - tw * 0.5 : T.x;
        textBox = {
          leftX: Math.round(leftX),
          rightX: Math.round(leftX + tw),
          width: Math.round(tw),
          topY: Math.round(T.y),
          bottomY: Math.round(T.y + (T.size || 200)),
        };

        ctx.shadowColor = "rgba(6,8,22,0.95)";
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 9;
        ctx.fillStyle = T.color || "#FFFFFF";
        ctx.fillText(T.word, T.x, T.y);
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillText(T.word, T.x, T.y);
        ctx.textAlign = "left";

        if (T.from && T.ctrl && T.to) {
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = T.arrowWidth || 16;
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

      return { dataUrl: canvas.toDataURL("image/png"), actorBounds, textBox };
    }, { bgUrl: `${url}/bg/${path.basename(args.bg)}`, fgUrl: fgUrlPath ? `${url}${fgUrlPath}` : null, cfg, W, H });

    fs.mkdirSync(path.dirname(args.out), { recursive: true });
    fs.writeFileSync(args.out, Buffer.from(dataUrl.split(",")[1], "base64"));
    console.log("wrote", args.out, `(${W}x${H})`, "fontOK:", fontLoaded, "textBox:", JSON.stringify(textBox), "actors:", JSON.stringify(actorBounds));
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
