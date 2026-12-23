import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { fileURLToPath } from "node:url"; import puppeteer from "puppeteer-core";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../../..");
const outFile = process.argv[2] || path.join(__dirname, "../out/thumbnail_doom_weak_southpark.png");
const query = process.argv[3] || "";
const [VW, VH] = (process.argv[4] || "1920x1080").split("x").map(Number);
const MIME = { ".html":"text/html", ".js":"application/javascript", ".css":"text/css", ".png":"image/png", ".woff2":"font/woff2", ".json":"application/json", ".glb":"model/gltf-binary" };
const server = http.createServer((req,res)=>{
  let reqPath = decodeURIComponent(req.url.split("?")[0]).replace("/scripts/assets/", "/assets/");
  const p = path.join(root, reqPath);
  if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end();}
  res.writeHead(200,{"Content-Type":MIME[path.extname(p)]||"application/octet-stream"}); fs.createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser = await puppeteer.launch({ executablePath:"/usr/bin/google-chrome", headless:"new",
  args:["--no-sandbox","--enable-webgl","--ignore-gpu-blocklist","--use-angle=swiftshader","--enable-unsafe-swiftshader",`--window-size=${VW},${VH}`] });
try {
  const page = await browser.newPage();
  await page.setViewport({width:VW,height:VH,deviceScaleFactor:1});
  page.on("console", m=>{ if(["error","log"].includes(m.type())) console.log("[page]", m.text()); });
  page.on("pageerror", e=>console.log("[pageerror]", e.message));
  const relHtml = path.relative(root, path.join(__dirname, "thumb_south.html")).replace(/\\/g, "/");
  await page.goto(`http://127.0.0.1:${server.address().port}/${relHtml}${query}`, {waitUntil:"networkidle0", timeout:60000});
  await page.waitForFunction(()=>window.__THUMB_READY__===true||window.__THUMB_ERR__, {timeout:60000});
  const err = await page.evaluate(()=>window.__THUMB_ERR__); if(err) throw new Error(err);
  await page.evaluate(()=>{ for (const id of ["c3","c2"]) document.getElementById(id).style.display="none"; });
  await page.screenshot({path: outFile, clip:{x:0,y:0,width:VW,height:VH}});
  console.log("wrote", outFile);
} finally { await browser.close(); server.close(); }
