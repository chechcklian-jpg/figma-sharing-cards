#!/usr/bin/env node
/**
 * 零依赖 SVG 静态体检 + 批量 PNG 渲染 + 总览拼图脚本（支持 macOS / Linux / Windows）
 * Zero-dependency SVG validator, batch PNG renderer, and contact-sheet generator.
 *
 * Usage:
 *   node scripts/render_svg.mjs <input_dir_or_svg> [--out <dir>] [--sheet] [--check-only] [--min-font <px>]
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

function printHelp() {
  console.log(`Usage:
  node scripts/render_svg.mjs <input_dir_or_svg> [OPTIONS]

Options:
  --out <dir>       Output directory for PNGs (default: <input_dir>/png)
  --sheet           Also generate preview-sheet.png (contact sheet of all cards)
  --check-only      Run static compliance checks only (no PNG rendering)
  --min-font <px>   Minimum allowed font-size warning threshold (default: 24)
  --help            Show this help message

Examples:
  node scripts/render_svg.mjs ./cards-svg --check-only
  node scripts/render_svg.mjs ./cards-svg --out ./cards-png --sheet`);
}

function parseArgs(argv) {
  const opts = { input: null, out: null, sheet: false, checkOnly: false, minFont: 24, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { opts.help = true; continue; }
    if (a === "--sheet") { opts.sheet = true; continue; }
    if (a === "--check-only") { opts.checkOnly = true; continue; }
    if (a === "--out") { opts.out = argv[++i]; continue; }
    if (a === "--min-font") { opts.minFont = Number(argv[++i] || 24); continue; }
    if (!a.startsWith("-") && !opts.input) { opts.input = a; continue; }
    throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function collectSvgFiles(inputPath) {
  const abs = path.resolve(inputPath);
  if (!fs.existsSync(abs)) throw new Error(`Input path not found: ${abs}`);
  const stat = fs.statSync(abs);
  if (stat.isFile()) {
    if (!abs.toLowerCase().endsWith(".svg")) throw new Error(`Expected .svg file, got: ${abs}`);
    return { baseDir: path.dirname(abs), files: [abs] };
  }
  const files = fs.readdirSync(abs)
    .filter((f) => f.toLowerCase().endsWith(".svg"))
    .sort()
    .map((f) => path.join(abs, f));
  if (files.length === 0) throw new Error(`No .svg files found in: ${abs}`);
  return { baseDir: abs, files };
}

function validateSvg(filePath, minFont) {
  const content = fs.readFileSync(filePath, "utf8");
  const errors = [];
  const warnings = [];

  if (!/<svg\b[^>]*>/i.test(content)) errors.push("Missing <svg> root element");
  if (/<script\b/i.test(content)) errors.push("Forbidden <script> tag detected");

  // Detect external URLs outside standard XML namespaces (xmlns / xmlns:xlink)
  const strippedNs = content.replace(/\bxmlns(?::[a-z0-9_-]+)?\s*=\s*["'][^"']+["']/gi, "");
  if (/\b(?:href|xlink:href|src)\s*=\s*["']https?:\/\//i.test(strippedNs) || /url\(\s*['"]?https?:\/\//i.test(strippedNs)) {
    errors.push("Forbidden external HTTP(S) resource reference detected; SVGs must be self-contained");
  }

  const vbMatch = content.match(/viewBox\s*=\s*["']\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*["']/i);
  let width = 1080, height = 1440;
  if (!vbMatch) {
    warnings.push("Missing explicit viewBox (recommended: viewBox=\"0 0 1080 1440\")");
  } else {
    width = Number(vbMatch[3]);
    height = Number(vbMatch[4]);
    const ratio = width / height;
    if (Math.abs(ratio - 0.75) > 0.03) {
      warnings.push(`Aspect ratio ${width}x${height} (${ratio.toFixed(2)}) differs from 3:4 (0.75)`);
    }
  }

  // Check small font sizes in attributes or inline styles
  const fontSizes = [];
  for (const m of content.matchAll(/font-size\s*(?:=\s*["']|:\s*)(\d+(?:\.\d+)?)/gi)) {
    const val = Number(m[1]);
    if (!Number.isNaN(val)) fontSizes.push(val);
  }
  const tooSmall = fontSizes.filter((s) => s > 0 && s < minFont);
  if (tooSmall.length > 0) {
    warnings.push(`Detected ${tooSmall.length} text font-size value(s) below ${minFont}px floor: min=${Math.min(...tooSmall)}px`);
  }

  return { file: path.basename(filePath), width, height, errors, warnings };
}

function commandExists(cmd) {
  try {
    const checker = process.platform === "win32" ? "where" : "which";
    execFileSync(checker, [cmd], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  for (const cmd of ["google-chrome", "chromium", "chromium-browser"]) {
    if (commandExists(cmd)) return cmd;
  }
  return null;
}

function detectRenderer() {
  if (commandExists("resvg")) return { kind: "resvg", bin: "resvg" };
  if (commandExists("rsvg-convert")) return { kind: "rsvg-convert", bin: "rsvg-convert" };
  const chrome = findChromeBinary();
  if (chrome) return { kind: "chrome", bin: chrome };
  return null;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

// 零依赖精确裁切非交错 PNG 的顶部 targetH 行（补偿 Chrome headless=new 的虚拟顶栏高度占用）
function cropPngHeight(pngPath, targetH) {
  const buf = fs.readFileSync(pngPath);
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return;
  let pos = 8;
  let ihdr = null;
  const idatParts = [];
  const otherBefore = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === "IHDR") ihdr = Buffer.from(data);
    else if (type === "IDAT") idatParts.push(data);
    else if (type === "IEND") break;
    else if (type === "sRGB" || type === "gAMA" || type === "cHRM" || type === "pHYs") otherBefore.push(makeChunk(type, data));
  }
  if (!ihdr || idatParts.length === 0) return;
  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  const interlace = ihdr[12];
  if (interlace !== 0 || bitDepth !== 8 || targetH >= height) return;
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 0 ? 1 : 0;
  if (!channels) return;
  const stride = 1 + width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idatParts));
  if (raw.length < targetH * stride) return;
  ihdr.writeUInt32BE(targetH, 4);
  const croppedIdat = zlib.deflateSync(raw.subarray(0, targetH * stride));
  const out = Buffer.concat([
    buf.subarray(0, 8),
    makeChunk("IHDR", ihdr),
    ...otherBefore,
    makeChunk("IDAT", croppedIdat),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
  fs.writeFileSync(pngPath, out);
}

function renderWithChrome(chromeBin, htmlContent, outPng, width, height) {
  const w = Math.round(width);
  const h = Math.round(height);
  const chromeTopPad = 160; // 补偿 Chrome --headless=new 在部分平台预留的虚拟顶栏高度
  const tmpHtml = path.join(os.tmpdir(), `xhs-render-${Date.now()}-${Math.random().toString(16).slice(2)}.html`);
  fs.writeFileSync(tmpHtml, htmlContent, "utf8");
  try {
    execFileSync(chromeBin, [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${w},${h + chromeTopPad}`,
      `--screenshot=${outPng}`,
      `file://${tmpHtml}`
    ], { stdio: "ignore", timeout: 30000 });
    cropPngHeight(outPng, h);
  } finally {
    try { fs.unlinkSync(tmpHtml); } catch {}
  }
}

function renderSvgToPng(renderer, svgPath, outPng, width, height) {
  if (renderer.kind === "resvg") {
    execFileSync(renderer.bin, ["-w", String(Math.round(width)), "-h", String(Math.round(height)), svgPath, outPng], { stdio: "ignore" });
    return;
  }
  if (renderer.kind === "rsvg-convert") {
    execFileSync(renderer.bin, ["-w", String(Math.round(width)), "-h", String(Math.round(height)), "-o", outPng, svgPath], { stdio: "ignore" });
    return;
  }
  if (renderer.kind === "chrome") {
    const svgRaw = fs.readFileSync(svgPath, "utf8");
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:${width}px;height:${height}px;overflow:hidden;background:transparent;}svg{display:block;width:${width}px;height:${height}px;}</style></head><body>${svgRaw}</body></html>`;
    renderWithChrome(renderer.bin, html, outPng, width, height);
  }
}

function renderContactSheet(chromeBin, pngPaths, outSheetPath) {
  const cols = Math.min(4, Math.max(1, pngPaths.length));
  const rows = Math.ceil(pngPaths.length / cols);
  const cardW = 360, cardH = 480, gap = 24, pad = 32, labelH = 28;
  const totalW = pad * 2 + cols * cardW + (cols - 1) * gap;
  const totalH = pad * 2 + rows * (cardH + labelH) + (rows - 1) * gap;
  const tiles = pngPaths.map((p) => {
    const b64 = fs.readFileSync(p).toString("base64");
    const name = path.basename(p);
    return `<div class="tile"><img src="data:image/png;base64,${b64}" /><div class="cap">${name}</div></div>`;
  }).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;background:#0F172A;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;}
    .grid{display:grid;grid-template-columns:repeat(${cols},${cardW}px);gap:${gap}px;padding:${pad}px;}
    .tile{display:flex;flex-direction:column;gap:8px;}
    .tile img{width:${cardW}px;height:${cardH}px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35);display:block;}
    .cap{color:#CBD5E1;font-size:14px;text-align:center;line-height:20px;}
  </style></head><body><div class="grid">${tiles}</div></body></html>`;
  renderWithChrome(chromeBin, html, outSheetPath, totalW, totalH);
}

try {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.input) {
    printHelp();
    process.exit(opts.help ? 0 : 2);
  }

  const { baseDir, files } = collectSvgFiles(opts.input);
  const checks = files.map((f) => validateSvg(f, opts.minFont));
  const hasErrors = checks.some((c) => c.errors.length > 0);

  if (opts.checkOnly || hasErrors) {
    console.log(JSON.stringify({
      status: hasErrors ? "VALIDATION_FAILED" : "CHECKS_PASSED",
      mode: opts.checkOnly ? "check-only" : "aborted-on-validation-error",
      count: checks.length,
      checks
    }, null, 2));
    process.exit(hasErrors ? 1 : 0);
  }

  const renderer = detectRenderer();
  if (!renderer) {
    console.error("No local SVG renderer found (tried: resvg, rsvg-convert, Chrome/Chromium headless).");
    console.log(JSON.stringify({
      status: "NO_RENDERER",
      checks,
      hint: "Install resvg / librsvg (rsvg-convert) or Google Chrome, or inspect SVGs manually before delivering PNGs."
    }, null, 2));
    process.exit(1);
  }

  const outDir = path.resolve(opts.out || path.join(baseDir, "png"));
  fs.mkdirSync(outDir, { recursive: true });
  const exported = [];
  for (let i = 0; i < files.length; i++) {
    const svgPath = files[i];
    const meta = checks[i];
    const pngName = path.basename(svgPath, path.extname(svgPath)) + ".png";
    const pngPath = path.join(outDir, pngName);
    renderSvgToPng(renderer, svgPath, pngPath, meta.width, meta.height);
    if (!fs.existsSync(pngPath) || fs.statSync(pngPath).size === 0) {
      throw new Error(`Renderer produced empty PNG for ${svgPath}`);
    }
    exported.push(pngPath);
  }

  let sheetPath = null;
  if (opts.sheet) {
    const chromeBin = renderer.kind === "chrome" ? renderer.bin : findChromeBinary();
    if (chromeBin) {
      sheetPath = path.join(outDir, "preview-sheet.png");
      renderContactSheet(chromeBin, exported, sheetPath);
    } else {
      console.error("Skipping --sheet contact sheet: Chrome/Chromium headless not found.");
    }
  }

  console.log(JSON.stringify({
    status: "OK",
    renderer: renderer.kind,
    outDir,
    exported: exported.map((p) => ({ file: path.basename(p), bytes: fs.statSync(p).size })),
    sheet: sheetPath ? { file: path.basename(sheetPath), bytes: fs.statSync(sheetPath).size } : null,
    checks
  }, null, 2));
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
