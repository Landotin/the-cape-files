import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qaDir = path.join(__dirname, "qa");
const outDir = path.join(__dirname, "out");
fs.mkdirSync(outDir, { recursive: true });

const JOBS = [
  {
    name: "9x16",
    raw: path.join(qaDir, "thumb_raw_9x16.png"),
    out: path.join(outDir, "thumbnail_doom_yart_9x16.png"),
    width: 1080,
    height: 1920,
    topScrim: true,
    penGlow: { x: 874, y: 1296, r: 90, color: "rgba(38, 255, 130, 0.24)" },
    text: {
      word: "doomsday?",
      size: 164,
      tracking: "-7px",
      align: "center",
      x: 540,
      y: 142,
      from: [648, 350],
      ctrl: [754, 515],
      to: [740, 722],
      arrowWidth: 15,
      headLen: 46,
    },
  },
  {
    name: "16x9",
    raw: path.join(qaDir, "thumb_raw_16x9.png"),
    out: path.join(outDir, "thumbnail_doom_yart_16x9.png"),
    width: 1920,
    height: 1080,
    topScrim: true,
    penGlow: { x: 1368, y: 748, r: 82, color: "rgba(38, 255, 130, 0.24)" },
    text: {
      word: "doomsday?",
      size: 158,
      tracking: "-7px",
      align: "left",
      x: 72,
      y: 56,
      from: [1018, 148],
      ctrl: [1152, 138],
      to: [1222, 224],
      arrowWidth: 15,
      headLen: 46,
    },
  },
];

const HTML = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"/>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@800;900&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0}html,body{overflow:hidden;background:#000}canvas{display:block}</style>
</head><body>
<canvas id="out"></canvas>
<script>
window.renderThumb = async (cfg, rawUrl) => {
  const W = cfg.width, H = cfg.height;
  const c = document.getElementById("out");
  c.width = W; c.height = H;
  c.style.width = W + "px"; c.style.height = H + "px";
  const ctx = c.getContext("2d");

  const img = new Image();
  img.src = rawUrl;
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
  await document.fonts.ready;
  await document.fonts.load('800 180px "Poppins"');

  ctx.drawImage(img, 0, 0, W, H);

  // Subtle emerald pen aura glow (never touches eyes or faces)
  if (cfg.penGlow) {
    const g = cfg.penGlow;
    const rg = ctx.createRadialGradient(g.x, g.y, 6, g.x, g.y, g.r);
    rg.addColorStop(0, g.color);
    rg.addColorStop(1, "rgba(38, 255, 130, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
  }

  // Gentle edge vignette + optional top scrim matching Cape Files house style
  const v = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.40, W * 0.5, H * 0.5, Math.max(W, H) * 0.74);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(8,2,16,0.40)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  if (cfg.topScrim) {
    const ts = ctx.createLinearGradient(0, 0, 0, H * 0.34);
    ts.addColorStop(0, "rgba(12, 4, 18, 0.70)");
    ts.addColorStop(0.55, "rgba(12, 4, 18, 0.28)");
    ts.addColorStop(1, "rgba(12, 4, 18, 0)");
    ctx.fillStyle = ts;
    ctx.fillRect(0, 0, W, H * 0.34);
  }

  // Crisp lowercase Poppins 800 hook word + curved hand-drawn white pointer arrow
  const T = cfg.text;
  ctx.save();
  ctx.font = \`800 \${T.size}px "Poppins", sans-serif\`;
  ctx.textBaseline = "top";
  ctx.textAlign = T.align || "left";
  ctx.letterSpacing = T.tracking || "-7px";
  ctx.shadowColor = "rgba(10,3,20,0.92)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(T.word, T.x, T.y);
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText(T.word, T.x, T.y);

  ctx.textAlign = "left";
  if (T.from && T.ctrl && T.to) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = T.arrowWidth || 15;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.moveTo(...T.from);
    ctx.quadraticCurveTo(...T.ctrl, ...T.to);
    ctx.stroke();

    const ang = Math.atan2(T.to[1] - T.ctrl[1], T.to[0] - T.ctrl[0]);
    const hl = T.headLen || 46;
    ctx.beginPath();
    ctx.moveTo(T.to[0] - Math.cos(ang - 0.55) * hl, T.to[1] - Math.sin(ang - 0.55) * hl);
    ctx.lineTo(...T.to);
    ctx.lineTo(T.to[0] - Math.cos(ang + 0.55) * hl, T.to[1] - Math.sin(ang + 0.55) * hl);
    ctx.stroke();
  }
  ctx.restore();
};
</script></body></html>`;

const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  if (urlPath === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(HTML);
  }
  const fp = path.join(qaDir, path.basename(urlPath));
  if (fs.existsSync(fp)) {
    res.writeHead(200, { "Content-Type": "image/png" });
    return fs.createReadStream(fp).pipe(res);
  }
  res.writeHead(404);
  res.end();
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu-sandbox"],
});

try {
  const page = await browser.newPage();
  for (const job of JOBS) {
    await page.setViewport({ width: job.width, height: job.height, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0", timeout: 30000 });
    await page.evaluate(
      (cfg, rawName) => window.renderThumb(cfg, `/${rawName}`),
      job,
      path.basename(job.raw)
    );
    await page.screenshot({ path: job.out, clip: { x: 0, y: 0, width: job.width, height: job.height } });
    console.log("WROTE", job.out);
  }
} finally {
  await browser.close();
  server.close();
}
