#!/usr/bin/env node
/**
 * 离线回归测试：验证 3 个 Figma 模板构建脚本（中/英、缺字优雅返回、重名幂等、定宽折行）
 * 以及 scripts/render_svg.mjs 的静态体检与安全红线拦截。
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const skillRoot = path.join(repoRoot, "skills", "figma-sharing-cards");
const assetsDir = path.join(skillRoot, "assets");
const renderScript = path.join(skillRoot, "scripts", "render_svg.mjs");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function createMockFigma(availableFonts, preExistingNames = []) {
  let idCounter = 1;
  function makeNode(type) {
    return {
      id: `${type}:${idCounter++}`,
      type,
      name: "",
      x: 0, y: 0, width: 100, height: 100,
      rotation: 0,
      children: [],
      parent: null,
      textAutoResize: "WIDTH_AND_HEIGHT",
      characters: "",
      resize(w, h) { this.width = w; this.height = h; },
      appendChild(c) { c.parent = this; this.children.push(c); },
      get absoluteBoundingBox() {
        let ax = this.x, ay = this.y, cur = this.parent;
        while (cur && cur.type !== "PAGE") { ax += cur.x; ay += cur.y; cur = cur.parent; }
        return { x: ax, y: ay, width: this.width, height: this.height };
      },
      findAll(pred) {
        const res = [];
        for (const c of this.children) {
          if (pred(c)) res.push(c);
          res.push(...c.findAll(pred));
        }
        return res;
      },
      findAllWithCriteria({ types }) { return this.findAll((n) => types.includes(n.type)); }
    };
  }
  const page = makeNode("PAGE");
  for (const name of preExistingNames) {
    const f = makeNode("FRAME");
    f.name = name;
    f.resize(1080, 1440);
    page.appendChild(f);
  }
  return {
    currentPage: page,
    async listAvailableFontsAsync() { return availableFonts.map(([family, style]) => ({ fontName: { family, style } })); },
    async loadFontAsync() {},
    createFrame: () => makeNode("FRAME"),
    createRectangle: () => makeNode("RECTANGLE"),
    createEllipse: () => makeNode("ELLIPSE"),
    createText: () => makeNode("TEXT")
  };
}

const figmaScripts = [
  "build-figma-templates.js",
  "build-figma-editorial-templates.js",
  "build-figma-material-template.js"
];

for (const file of figmaScripts) {
  const zhCode = fs.readFileSync(path.join(assetsDir, file), "utf8");
  const enCode = zhCode.replace('const LANG = "zh";', 'const LANG = "en";');

  // 1. 中文正常字体匹配 + 定宽折行检查
  const figmaZh = createMockFigma([
    ["PingFang SC", "Regular"],
    ["PingFang SC", "Medium"],
    ["PingFang SC", "Semibold"],
    ["Inter", "Medium"]
  ]);
  const resZh = await new AsyncFunction("figma", zhCode)(figmaZh);
  if (resZh.status !== "OK" || resZh.lang !== "zh" || !resZh.createdNodeIds?.length || !resZh.frames?.length) {
    throw new Error(`[FAIL ZH] ${file}: ${JSON.stringify(resZh)}`);
  }
  const wrappedCount = figmaZh.currentPage.findAll((n) => n.type === "TEXT" && n.textAutoResize === "HEIGHT").length;
  if (wrappedCount === 0) throw new Error(`[FAIL WRAP] ${file}: no textAutoResize=HEIGHT nodes found`);

  // 2. 英文模式检查
  const resEn = await new AsyncFunction("figma", enCode)(createMockFigma([
    ["Inter", "Regular"],
    ["Inter", "Medium"],
    ["Inter", "Bold"]
  ]));
  if (resEn.status !== "OK" || resEn.lang !== "en" || !resEn.frames[0].name.includes("Cover")) {
    throw new Error(`[FAIL EN] ${file}: ${JSON.stringify(resEn)}`);
  }

  // 3. 缺字优雅返回 NEED_FONT_CONFIRMATION
  const resMiss = await new AsyncFunction("figma", enCode)(createMockFigma([["Arial", "Regular"]]));
  if (resMiss.status !== "NEED_FONT_CONFIRMATION" || !resMiss.missingRoles?.length || !resMiss.hint?.includes("No available fonts")) {
    throw new Error(`[FAIL MISSING FONT] ${file}: ${JSON.stringify(resMiss)}`);
  }

  // 4. 重名幂等检查
  const dupNames = resZh.frames.map((f) => f.name);
  const resDup = await new AsyncFunction("figma", zhCode)(createMockFigma([
    ["PingFang SC", "Regular"],
    ["PingFang SC", "Medium"],
    ["PingFang SC", "Semibold"],
    ["Inter", "Medium"]
  ], dupNames));
  if (resDup.status !== "OK" || !resDup.frames[0].name.endsWith("(2)")) {
    throw new Error(`[FAIL IDEMPOTENCY] ${file}: got ${resDup.frames?.[0]?.name}`);
  }

  console.log(`[PASS] ${file} | frames=${resZh.frames.length} | wrappedTexts=${wrappedCount} | ZH/EN/MissingFont/Idempotent OK`);
}

// 5. 测试 render_svg.mjs 静态检查（正常 SVG 通过 + 含 <script> 的非法 SVG 拦截）
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xhs-svg-test-"));
try {
  const goodSvg = path.join(tmpDir, "01-cover.svg");
  fs.writeFileSync(goodSvg, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440"><rect width="1080" height="1440" fill="#FAF6E8"/><text x="76" y="240" font-size="96">小红书封面示例</text></svg>`);
  const outGood = execFileSync(process.execPath, [renderScript, goodSvg, "--check-only"], { encoding: "utf8" });
  const parsedGood = JSON.parse(outGood);
  if (parsedGood.status !== "CHECKS_PASSED") throw new Error(`Expected CHECKS_PASSED, got ${outGood}`);

  const badSvg = path.join(tmpDir, "bad.svg");
  fs.writeFileSync(badSvg, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1440"><script>alert(1)</script></svg>`);
  let rejected = false;
  try {
    execFileSync(process.execPath, [renderScript, badSvg, "--check-only"], { stdio: "pipe" });
  } catch (e) {
    rejected = e.status === 1;
  }
  if (!rejected) throw new Error("render_svg.mjs failed to reject SVG with <script>");

  console.log("[PASS] scripts/render_svg.mjs | --check-only & security rejection OK");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
