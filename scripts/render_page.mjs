import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url"; import puppeteer from "puppeteer-core";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outFile = process.argv[2] || path.join(__dirname, "../scratch/sheet.png");
const query = process.argv[3] || "";
const [VW, VH] = (process.argv[4] || "1920x1080").split("x").map(Number);
const MIME = { ".html":"text/html", ".js":"application/javascript", ".css":"text/css", ".png":"image/png", ".woff2":"font/woff2", ".json":"application/json" };
const server = http.createServer((req,res)=>{
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end();}
  res.writeHead(200,{"Content-Type":MIME[path.extname(p)]||"application/octet-stream"}); fs.createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const chromePath = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((c) => c && fs.existsSync(c));
const browser = await puppeteer.launch({ ...(chromePath ? { executablePath: chromePath } : {}), headless:"new",
  args:["--no-sandbox","--enable-webgl","--ignore-gpu-blocklist","--use-angle=swiftshader","--enable-unsafe-swiftshader",`--window-size=${VW},${VH}`] });
try {
  const page = await browser.newPage();
  await page.setViewport({width:VW,height:VH,deviceScaleFactor:1});
  page.on("console", m=>{ if(["error","log"].includes(m.type())) console.log("[page]", m.text()); });
  page.on("pageerror", e=>console.log("[pageerror]", e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/episodes/doom-power-scaling-9x16/audit_sheet.html${query}`, {waitUntil:"networkidle0", timeout:60000});
  await page.waitForFunction(()=>window.__THUMB_READY__===true||window.__THUMB_ERR__, {timeout:60000});
  await new Promise(r=>setTimeout(r,300)); const err = await page.evaluate(()=>window.__THUMB_ERR__); if(err) throw new Error(err);
  await page.screenshot({path: outFile, clip:{x:0,y:0,width:VW,height:VH}});
  console.log("wrote", outFile);
} finally { await browser.close(); server.close(); }
