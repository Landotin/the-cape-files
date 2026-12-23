#!/usr/bin/env node
/**
 * Generalized Superhero 3D Diorama Craft, Static Bug & Pacing Linter
 * Hard-gates:
 *   1. Invalid expressions/mouths/hand poses/props (all 22 props) & unknown cast IDs
 *   2. Static `animate: () =>` actor blocks on modern chapters (enforces 12fps actBeats)
 *   3. Shot timeline gaps/overlaps & accidental sub-1.10s flash cuts
 *   4. Flat lighting presets (`hemiIntensity / keyIntensity > 0.78`)
 *   5. Three.js runtime crash bug: `.emissive` access on `emissiveMat(...)` (`MeshBasicMaterial`)
 *   6. Chained `.rotate[XYZ](...).translate[XYZ](...)` local-axis offset bugs in episode sets
 *   7. Missing or empty `<audio src="...">` WAV files referenced in `index.html`
 *   8. Overly dark crushed interior wall colors (`luma < 0.14`) outside night/space/void sets
 *   9. Runaway WhisperX narration speed (> 250 WPM) & sparse vocal reactions
 *
 * Usage:
 *   node scripts/validate_episode.mjs [--episode <slug>] [--root <workspace-dir>]
 */
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const epIdx = argv.indexOf("--episode");
const rootIdx = argv.indexOf("--root");
const TARGET_EP = epIdx >= 0 && argv[epIdx + 1] ? argv[epIdx + 1] : null;
const ROOT = rootIdx >= 0 && argv[rootIdx + 1] ? path.resolve(argv[rootIdx + 1]) : process.cwd();

const VALID_EXPRESSIONS = new Set([
  "neutral", "happy", "happy_closed", "sad", "angry", "smug", "bored",
  "scared", "shock", "shocked", "sleep", "annoyed", "curious", "worried",
  "stern", "cold", "vitrine",
]);
const VALID_MOUTHS = new Set([
  "neutral", "smile", "open_happy", "grin_teeth", "frown", "sad_deep",
  "smug", "gritted", "shock_o", "o_small", "shout", "wavy_nervous", "baby_sleep",
]);
const VALID_HANDS = new Set([
  "open", "fist", "grip", "hold", "point", "beard_pinch", "panic", "wave", "hip", "cup_palm",
]);
const VALID_ARM_PRESETS = new Set([
  "relaxed", "hands_on_hips", "arms_crossed", "fists_clenched",
  "wave_right", "wave_left", "present_both", "present_right", "present_left",
  "point_left", "point_right", "chin_think", "panic_up", "plead_forward",
  "hold_right", "hold_right_high", "hold_left", "hold_left_high", "hold_both",
  "cast_right", "face_cover", "throne_rest",
]);
const VALID_PROPS = new Set([
  "baby_victor", "empty_bowl", "walking_stick", "sword", "open_book", "stack_books",
  "wrench", "phone_and_letter", "cloak_bundle", "mug", "expulsion_paper", "clipboard",
  "purple_spark", "green_spark", "gold_spark",
  "iron_mask_hot", "crown_prop", "broom", "forge_hammer", "ancient_scroll", "bread_loaf", "newspaper",
]);

const errors = [];
const warnings = [];

function hexLuma(hexStr) {
  const clean = hexStr.replace(/^#|^0x/i, "");
  if (clean.length !== 6) return 1.0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function loadCastIds(manifestDir) {
  const ids = new Set();
  for (const f of fs.readdirSync(manifestDir)) {
    if (!/^cast.*\.js$/i.test(f)) continue;
    const src = fs.readFileSync(path.join(manifestDir, f), "utf8");
    for (const m of src.matchAll(/^  ([a-z0-9_]+):\s*\{/gm)) ids.add(m[1]);
  }
  return ids;
}

function checkManifest(filePath, castIds, { strictDynamic = true } = {}) {
  const src = fs.readFileSync(filePath, "utf8");
  const rel = path.relative(ROOT, filePath);

  for (const m of src.matchAll(/expression:\s*"([^"]+)"/g)) {
    if (!VALID_EXPRESSIONS.has(m[1])) errors.push(`[${rel}] Invalid expression "${m[1]}"`);
  }
  for (const m of src.matchAll(/mouth:\s*"([^"]+)"/g)) {
    if (!VALID_MOUTHS.has(m[1])) errors.push(`[${rel}] Invalid mouth "${m[1]}"`);
  }
  for (const m of src.matchAll(/hand:\s*"([^"]+)"/g)) {
    if (!VALID_HANDS.has(m[1])) errors.push(`[${rel}] Invalid hand pose "${m[1]}"`);
  }
  for (const m of src.matchAll(/arms:\s*"([^"]+)"/g)) {
    if (!VALID_ARM_PRESETS.has(m[1])) errors.push(`[${rel}] Invalid arms preset "${m[1]}" (silently falls back to relaxed — use valid ARM_PRESETS or explicit leftArm/rightArm angles)`);
  }
  if (/flipX:\s*true/.test(src)) {
    warnings.push(`[${rel}] Found flipX: true — never mirror actors with text/asymmetric chest emblems (e.g., '4', logos); stage left/right blocking natively`);
  }
  for (const m of src.matchAll(/springPop\s*\(([^()]+)\)/g)) {
    if (m[1].split(",").length < 3) {
      errors.push(`[${rel}] springPop(${m[1].trim()}) requires 3 arguments (t, start, dur) — 1-arg calls return NaN`);
    }
  }
  for (const m of src.matchAll(/prop:\s*"([^"]+)"/g)) {
    if (!VALID_PROPS.has(m[1])) errors.push(`[${rel}] Invalid prop "${m[1]}"`);
  }
  if (castIds.size > 0) {
    for (const m of src.matchAll(/id:\s*"([a-z0-9_]+)"/g)) {
      if (!castIds.has(m[1])) errors.push(`[${rel}] Unknown cast actor id "${m[1]}"`);
    }
    // Validate compact Shot-DSL `const roles = { D: 'doctor_doom', ... }` maps
    for (const rm of src.matchAll(/\bconst\s+roles\s*=\s*\{([\s\S]*?)\};/g)) {
      for (const entry of rm[1].matchAll(/:\s*["']([a-z0-9_]+)["']/g)) {
        if (!castIds.has(entry[1])) errors.push(`[${rel}] Unknown DSL roles cast id "${entry[1]}"`);
      }
    }
  }

  // Validate compact Shot-DSL `const (beats|arcs) = { '@': 'expr mouth arms expr2 mouth2 arms2', ... }` tables
  for (const bm of src.matchAll(/\bconst\s+(?:beats|arcs)\s*=\s*\{([\s\S]*?)\};/g)) {
    for (const entry of bm[1].matchAll(/:\s*["']([^"']+)["']/g)) {
      const toks = entry[1].trim().split(/\s+/);
      if (toks.length === 6) {
        const [e1, m1, a1, e2, m2, a2] = toks;
        for (const e of [e1, e2]) if (!VALID_EXPRESSIONS.has(e)) errors.push(`[${rel}] Invalid DSL beat expression "${e}"`);
        for (const m of [m1, m2]) if (!VALID_MOUTHS.has(m)) errors.push(`[${rel}] Invalid DSL beat mouth "${m}"`);
        for (const a of [a1, a2]) if (!VALID_ARM_PRESETS.has(a)) errors.push(`[${rel}] Invalid DSL beat arms preset "${a}"`);
      }
    }
  }

  const staticCount = [...src.matchAll(/animate:\s*\(\s*\)\s*=>/g)].length;
  if (strictDynamic && staticCount > 0) {
    errors.push(`[${rel}] Found ${staticCount} static animate: () => actor blocks (all modern chapters must use 12fps actBeats / dynamic motion)`);
  } else if (staticCount > 0) {
    warnings.push(`[${rel}] Legacy chapter contains ${staticCount} static animate: () => blocks`);
  }

  // Shot pacing & timeline continuity checks
  let prevEnd = null;
  let prevId = null;
  for (const m of src.matchAll(/id:\s*"(S\d+)"\s*,\s*start:\s*F\((\d+)\)\s*,\s*end:\s*F\((\d+)\)/g)) {
    const [, sid, f0s, f1s] = m;
    const f0 = Number(f0s);
    const f1 = Number(f1s);
    const dur = (f1 - f0) / 24.0;
    if (f1 <= f0) {
      errors.push(`[${rel}] Shot ${sid} has non-positive duration F(${f0})..F(${f1})`);
    } else if (dur < 1.10) {
      warnings.push(`[${rel}] Shot ${sid} is very short (${dur.toFixed(2)}s < 1.10s) — verify intentional impact beat`);
    }
    if (prevEnd !== null && f0 !== prevEnd) {
      errors.push(`[${rel}] Timeline gap/overlap between ${prevId} end=F(${prevEnd}) and ${sid} start=F(${f0})`);
    }
    prevEnd = f1;
    prevId = sid;
  }
}

function checkLighting(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const rel = path.relative(ROOT, filePath);
  for (const [, name, body] of src.matchAll(/(\w+):\s*\{([^}]+)\}/g)) {
    const hm = /hemiIntensity:\s*([0-9.]+)/.exec(body);
    const km = /keyIntensity:\s*([0-9.]+)/.exec(body);
    if (hm && km) {
      const ratio = Number(hm[1]) / Number(km[1]);
      if (ratio > 0.78) {
        errors.push(`[${rel}] Lighting preset "${name}" has flat ratio hemi/key=${ratio.toFixed(2)} (> 0.78)`);
      }
    }
  }
}

function checkSetFile(filePath, { strictChainedTransform = true } = {}) {
  const src = fs.readFileSync(filePath, "utf8");
  const rel = path.relative(ROOT, filePath);
  const base = path.basename(filePath).toLowerCase();

  // Gate 1: Reject `.emissive` property access on variables created with `emissiveMat(...)` (MeshBasicMaterial has NO .emissive!)
  const emVars = new Set();
  for (const m of src.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*emissiveMat\s*\(/g)) {
    emVars.add(m[1]);
  }
  for (const v of emVars) {
    const re = new RegExp(`\\b${v}\\.emissive\\b`);
    if (re.test(src)) {
      errors.push(`[${rel}] Runtime TypeError bug: "${v}" is created by emissiveMat() (MeshBasicMaterial) which has NO .emissive property — mutate "${v}.color" instead!`);
    }
  }
  // Also catch array/mesh material `.emissive` when paired with `emissiveMat` on same file if suspicious
  if (/\.material\.emissive\.setHex/.test(src) && src.includes("emissiveMat(") && !src.includes("MeshStandardMaterial") && !src.includes("MeshLambertMaterial")) {
    warnings.push(`[${rel}] Found .material.emissive.setHex alongside emissiveMat() — verify target mesh uses MeshLambertMaterial/MeshStandardMaterial, not emissiveMat()`);
  }

  // Gate 2: Reject chained `.rotate[XYZ](...).translate[XYZ](...)` (translates along rotated local axes!)
  const chained = [...src.matchAll(/\.rotate[XYZ]\([^)]+\)\s*\.translate[XYZ]\(/g)];
  if (chained.length > 0) {
    const msg = `[${rel}] Found ${chained.length} chained .rotate*().translate*() call(s) — always set .rotation and .position.set() explicitly`;
    if (strictChainedTransform) errors.push(msg);
    else warnings.push(msg);
  }

  // Gate 2b: Reject 1-arg springPop(...) calls (returns NaN and hides 3D meshes!)
  for (const m of src.matchAll(/springPop\s*\(([^()]+)\)/g)) {
    if (m[1].split(",").length < 3) {
      errors.push(`[${rel}] springPop(${m[1].trim()}) requires 3 arguments (t, start, dur) — 1-arg calls return NaN`);
    }
  }

  // Gate 2c: Warn on wireframe cages pretending to be holograms/skulls
  if (/wireframe:\s*true/.test(src)) {
    warnings.push(`[${rel}] Found wireframe: true mesh — use animated Canvas2D createCanvasTableau billboards instead of crude wireframe cages for holograms/skulls`);
  }

  // Gate 3: Warn on overly dark crushed interior walls (luma < 0.14) outside dark/space/night/hell sets
  const isDarkTheme = /space|hell|night|snow|cliff|factory|void/.test(base);
  if (!isDarkTheme) {
    for (const m of src.matchAll(/(?:wall|rearWall|backWall)\b[^\n;]*(?:castleStoneMat|woodPlankMat)\s*\(\s*"(#[0-9a-fA-F]{6})"/gi)) {
      const luma = hexLuma(m[1]);
      if (luma < 0.14) {
        warnings.push(`[${rel}] Very dark interior wall primary color ${m[1]} (luma=${luma.toFixed(2)} < 0.14) — consider warm mid-tone wall so props & silhouettes pop`);
      }
    }
  }
}

function checkIndexAudio(epDir) {
  const htmlPath = path.join(epDir, "index.html");
  if (!fs.existsSync(htmlPath)) return;
  const src = fs.readFileSync(htmlPath, "utf8");
  const rel = path.relative(ROOT, htmlPath);
  for (const m of src.matchAll(/<audio[^>]*\bsrc="([^"]+)"/g)) {
    const audioPath = path.join(epDir, m[1]);
    if (!fs.existsSync(audioPath)) {
      errors.push(`[${rel}] Missing audio asset "${m[1]}"`);
    } else {
      const st = fs.statSync(audioPath);
      if (st.size < 1024) {
        errors.push(`[${rel}] Audio asset "${m[1]}" is suspiciously small (${st.size} bytes)`);
      }
    }
  }
}

function checkAudioSpecs(epDir) {
  const dirPath = path.join(epDir, "direction");
  if (!fs.existsSync(dirPath)) return;
  for (const f of fs.readdirSync(dirPath)) {
    if (!/audio\.json$/i.test(f)) continue;
    const fp = path.join(dirPath, f);
    const rel = path.relative(ROOT, fp);
    try {
      const spec = JSON.parse(fs.readFileSync(fp, "utf8"));
      const rCount = (spec.reactions || []).length;
      if (rCount < 14) {
        warnings.push(`[${rel}] Only ${rCount} vocal reactions scheduled (recommended >= 14 for expressive documentary life)`);
      }
    } catch (err) {
      errors.push(`[${rel}] Invalid JSON audio spec: ${err.message}`);
    }
  }
}

function checkWhisperPacing(filePath) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const rel = path.relative(ROOT, filePath);
    for (const seg of data.segments || []) {
      const ws = (seg.words || []).filter((w) => typeof w.start === "number" && typeof w.end === "number");
      if (ws.length < 5) continue;
      const dur = ws[ws.length - 1].end - ws[0].start;
      if (dur <= 0) continue;
      const wpm = ws.length / (dur / 60.0);
      if (wpm > 250) {
        warnings.push(`[${rel}] Fast narration segment (${wpm.toFixed(0)} WPM > 250 WPM): "${seg.text.trim().slice(0, 60)}"`);
      }
    }
  } catch {
    // Non-Whisper JSON
  }
}

// 1. Validate shared engine set modules (warning mode for legacy chained transforms, error on .emissive crashes)
const engineSetsDir = path.join(ROOT, "engine", "sets");
if (fs.existsSync(engineSetsDir)) {
  for (const f of fs.readdirSync(engineSetsDir)) {
    if (f.endsWith(".js")) {
      checkSetFile(path.join(engineSetsDir, f), { strictChainedTransform: false });
    }
  }
}

// 2. Validate episodes
const epRoot = path.join(ROOT, "episodes");
if (!fs.existsSync(epRoot)) {
  console.error(`No episodes/ directory found under ${ROOT}`);
  process.exit(1);
}

const slugs = TARGET_EP
  ? [TARGET_EP]
  : fs.readdirSync(epRoot).filter((d) => fs.statSync(path.join(epRoot, d)).isDirectory());

for (const slug of slugs) {
  const epDir = path.join(epRoot, slug);
  const mDir = path.join(epDir, "manifest");
  if (fs.existsSync(mDir)) {
    const castIds = loadCastIds(mDir);
    for (const f of fs.readdirSync(mDir)) {
      const fp = path.join(mDir, f);
      if (/^ch\d+.*\.js$/i.test(f)) {
        const isLegacyCh = slug === "doctor-doom" && (/ch01|ch02/.test(f));
        checkManifest(fp, castIds, { strictDynamic: !isLegacyCh });
      } else if (/^lighting.*\.js$/i.test(f)) {
        checkLighting(fp);
      } else if (/^narration.*\.json$/i.test(f)) {
        checkWhisperPacing(fp);
      }
    }
  }
  const sDir = path.join(epDir, "sets");
  if (fs.existsSync(sDir)) {
    for (const f of fs.readdirSync(sDir)) {
      if (f.endsWith(".js")) {
        const isLegacySet = slug === "doctor-doom" && /campus_quad|classroom_hall|dorm_workshop|hospital_clinic/.test(f);
        checkSetFile(path.join(sDir, f), { strictChainedTransform: !isLegacySet });
      }
    }
  }
  checkIndexAudio(epDir);
  checkAudioSpecs(epDir);
}

for (const w of warnings) console.warn("WARN:", w);
if (errors.length) {
  console.error("\nEPISODE CRAFT VALIDATION FAILED:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`Episode craft validation passed (0 errors, ${warnings.length} warnings).`);
