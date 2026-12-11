// 重建 01–04 原生可编辑小红书卡片样张（1080×1440，封面 + 内页）
// Rebuild 01–04 native editable 3:4 sharing card samples in Figma Plugin API (e.g., use_figma), NOT Node.js.
// 原创模板设计 / Original design: @泽泽叽叽叽
//
// 可选配置 / Options:
// 1) LANG: "zh"（中文）| "en"（English）
// 2) FONT_CATEGORY: "sans"（无衬线）| "serif"（有衬线）| "rounded"（圆体）| "handwriting"（手写体）
// 3) FONT_OVERRIDES: 若当前环境缺少目标大类字体，脚本会返回 NEED_FONT_CONFIRMATION；
//    经使用者确认替代方案后，填入 { regular, bold, mono } 覆盖映射重新执行即可。
const LANG = "zh";
const FONT_CATEGORY = "sans";
const FONT_OVERRIDES = null; // 例: { regular: { family: "PingFang SC", style: "Regular" }, bold: { family: "PingFang SC", style: "Semibold" }, mono: { family: "Inter", style: "Medium" } }

// 四大视觉字体类别候选池（按优先级匹配环境实际已有字体，不硬编码单一字体）
const FONT_POOLS = {
  sans: ["Noto Sans SC", "PingFang SC", "Source Han Sans SC", "Alibaba PuHuiTi", "Microsoft YaHei", "Hiragino Sans GB", "Inter"],
  serif: ["Noto Serif SC", "Songti SC", "Source Han Serif SC", "STSong", "Noto Serif", "Georgia"],
  rounded: ["YouYuan", "ZCOOL QingKe HuangYou", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Quicksand", "Nunito"],
  handwriting: ["Kaiti SC", "STKaiti", "LXGW WenKai", "Ma Shan Zheng", "Figma Hand", "Caveat"],
  mono: ["IBM Plex Mono", "JetBrains Mono", "Roboto Mono", "SF Mono", "Menlo", "Inter"]
};

const WEIGHT_PREFS = {
  regular: ["Regular", "Normal", "Book", "Light", "Medium"],
  bold: ["Bold", "SemiBold", "Semi Bold", "Semibold", "Medium", "Heavy", "Regular"],
  mono: ["Medium", "Regular", "Normal", "SemiBold", "Bold"]
};

async function resolveFonts(category, overrides) {
  const available = await figma.listAvailableFontsAsync();
  const byFamily = new Map();
  for (const item of available) {
    const fam = item.fontName.family;
    if (!byFamily.has(fam)) byFamily.set(fam, new Set());
    byFamily.get(fam).add(item.fontName.style);
  }
  const hasFont = (fn) => fn && byFamily.has(fn.family) && byFamily.get(fn.family).has(fn.style);
  const pickFromPool = (pool, weightKey) => {
    for (const fam of pool) {
      const styles = byFamily.get(fam);
      if (!styles) continue;
      for (const st of WEIGHT_PREFS[weightKey]) {
        if (styles.has(st)) return { family: fam, style: st };
      }
      const first = styles.values().next().value;
      if (first) return { family: fam, style: first };
    }
    return null;
  };
  const collectSuggestions = () => {
    const out = {};
    for (const [cat, pool] of Object.entries(FONT_POOLS)) {
      out[cat] = pool.filter((fam) => byFamily.has(fam)).map((fam) => ({ family: fam, styles: [...byFamily.get(fam)].slice(0, 6) }));
    }
    return out;
  };

  const mainPool = FONT_POOLS[category] || FONT_POOLS.sans;
  const resolved = {
    regular: hasFont(overrides?.regular) ? overrides.regular : pickFromPool(mainPool, "regular"),
    bold: hasFont(overrides?.bold) ? overrides.bold : pickFromPool(mainPool, "bold"),
    mono: hasFont(overrides?.mono) ? overrides.mono : pickFromPool(FONT_POOLS.mono, "mono")
  };

  const missingRoles = Object.entries(resolved).filter(([, v]) => !v).map(([k]) => k);
  if (missingRoles.length > 0) {
    return {
      ok: false,
      result: {
        status: "NEED_FONT_CONFIRMATION",
        requestedCategory: category,
        missingRoles,
        availableByCategory: collectSuggestions(),
        hint: LANG === "en"
          ? "No available fonts matched the requested category. Explain missingRoles and availableByCategory to the user, then re-run with confirmed FONT_OVERRIDES."
          : "当前 Figma 环境缺少所选字体大类的可用字体。请向使用者说明缺失情况与上述可用候选，确认替代方案后填入 FONT_OVERRIDES 重新运行。"
      }
    };
  }

  const unique = [...new Map(Object.values(resolved).map((f) => [`${f.family}::${f.style}`, f])).values()];
  await Promise.all(unique.map((f) => figma.loadFontAsync(f)));
  return { ok: true, fonts: resolved };
}

const fontPlan = await resolveFonts(FONT_CATEGORY, FONT_OVERRIDES);
if (!fontPlan.ok) return fontPlan.result;
const { regular: cn, bold, mono } = fontPlan.fonts;

const templates = [
  { key: "01", slug: "field-notes", name: "奶油笔记", tag: "FIELD NOTES", use: "知识解释", bg: "#F1ECD9", fg: "#181F18", ink: "#475045", ac: "#BDE556", line: "#D1CDBB", paper: "#FAF6E8", title: ["版面太满？", "先留一块白"], desc: "让正文、配图和注释各有呼吸的空间", next: "留白不是空着", nextDesc: "先拉开读者最容易混淆的两层信息。", steps: [["先分组", "把标题和它所属的说明靠近。"], ["再留白", "把间距用在区分内容组上。"], ["缩小看", "缩到手机宽度，检查视线第一站。"]] },
  { key: "02", slug: "interface-lab", name: "深色工具台", tag: "INTERFACE LAB", use: "界面与工具演示", bg: "#151B2B", fg: "#F4F5FE", ink: "#B3BDDB", ac: "#BDACFF", line: "#36425B", paper: "#202741", title: ["常用入口，", "别再翻菜单"], desc: "把一个操作讲清楚，比罗列十项功能更有用", next: "从入口到结果", nextDesc: "下方为界面示意，正式出稿请换成真实截图。", steps: [["圈出入口", "先标记读者应该点击的位置。"], ["展示结果", "用下一张图说明操作后发生了什么。"]] },
  { key: "03", slug: "step-studio", name: "电蓝步骤册", tag: "STEP STUDIO", use: "教程与工作流", bg: "#E9EEFF", fg: "#142056", ink: "#3C4C7C", ac: "#2E48D9", line: "#BFCAED", paper: "#FCFCFF", title: ["把散乱素材", "变成三步流程"], desc: "收集、整理、交付。每一步留一个可检查的结果", next: "跟做这三步", nextDesc: "先讲清每一步交出什么，再补操作细节。", steps: [["收集", "把本期要用的图片放到同一处。"], ["整理", "按阅读顺序命名，删掉重复截图。"], ["交付", "导出后检查字号和裁切，再交稿。"]] },
  { key: "04", slug: "case-review", name: "珊瑚对照页", tag: "CASE REVIEW", use: "案例复盘与前后对照", bg: "#F5E6E2", fg: "#2E1C2D", ink: "#684657", ac: "#A9374B", line: "#DAC2C9", paper: "#FFF7F4", title: ["同一组文字，", "怎么排更清楚"], desc: "内容不变，只比较对齐与阅读顺序", next: "改前 / 改后", nextDesc: "同内容、同尺寸对照。这里只示范一种改法。", steps: [["改前", "标题与正文各自偏移，视线要来回找。"], ["改后", "统一左边缘，两层信息一眼能分清。"]] }
];

const ids = [], W = 1080, H = 1440;
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const paint = (h) => [{ type: "SOLID", color: rgb(h) }];
const page = figma.currentPage;
const x0 = page.children.length > 0 ? Math.max(0, ...page.children.map((n) => n.x + n.width)) + 180 : 0;
const existingNames = new Set(page.children.map((n) => n.name));

// 幂等安全命名：不覆盖已有同名样张，也不无故抛错中断
function uniqueFrameName(base) {
  if (!existingNames.has(base)) { existingNames.add(base); return base; }
  let seq = 2;
  while (existingNames.has(`${base} (${seq})`)) seq++;
  const finalName = `${base} (${seq})`;
  existingNames.add(finalName);
  return finalName;
}

function mk(p, n, name, x, y) { ids.push(n.id); n.name = name; p.appendChild(n); n.x = x; n.y = y; return n; }
function box(p, name, x, y, w, h, c, r = 0, stroke) {
  const n = mk(p, figma.createRectangle(), name, x, y);
  n.resize(w, h); n.fills = paint(c); n.cornerRadius = r;
  if (stroke) { n.strokes = paint(stroke); n.strokeWeight = 2; }
  return n;
}
// 支持定宽自动换行（textAutoResize = "HEIGHT" + 显式 resize），避免长文案溢出画框
function txt(p, name, s, x, y, size, c, f = cn, maxWidth = null) {
  const n = mk(p, figma.createText(), name, x, y);
  n.fontName = f;
  n.fontSize = size;
  n.lineHeight = { unit: "PERCENT", value: 130 };
  n.fills = paint(c);
  if (maxWidth && maxWidth > 0) {
    n.textAutoResize = "HEIGHT";
    n.resize(maxWidth, Math.max(n.height, size));
  }
  n.characters = s;
  if (maxWidth && n.width === 0) n.resize(maxWidth, Math.max(n.height, size));
  return n;
}
function stack(p, name, x, y, w, gap) {
  const n = mk(p, figma.createFrame(), name, x, y);
  n.resize(w, 100); n.layoutMode = "VERTICAL"; n.primaryAxisSizingMode = "AUTO"; n.counterAxisSizingMode = "FIXED";
  n.itemSpacing = gap; n.fills = []; n.clipsContent = false;
  return n;
}
function row(p, name, x, y, w, gap) {
  const n = mk(p, figma.createFrame(), name, x, y);
  n.resize(w, 100); n.layoutMode = "HORIZONTAL"; n.primaryAxisSizingMode = "FIXED"; n.counterAxisSizingMode = "AUTO";
  n.itemSpacing = gap; n.fills = []; n.clipsContent = false;
  return n;
}
function wire(p, t, x, y, w, h, good) {
  box(p, "示意卡底", x, y, w, h, t.paper, 24, t.line);
  box(p, "标题占位", x + (good ? 42 : 72), y + 56, w * 0.54, 25, good ? t.ac : t.ink, 5);
  for (let j = 0; j < 3; j++) box(p, "正文占位", x + (good ? 42 : [49, 93, 68][j]), y + 117 + 36 * j, w * [0.62, 0.69, 0.52][j], 12, t.line, 4);
}
function sample(p, t, x, y, w, h) {
  box(p, "示意容器", x, y, w, h, t.paper, 26, t.line);
  if (t.key === "01") {
    box(p, "强调区", x + 40, y + 38, 224, h - 76, t.ac, 20);
    txt(p, "示意大字", "Aa", x + 75, y + 65, 91, t.fg, mono);
    const st = stack(p, "笔记要点", x + 312, y + 51, w - 350, 28);
    txt(st, "小标题", "一块白，隔开两件事", 0, 0, 36, t.fg, bold, w - 350);
    for (const q of ["01  标题靠近正文", "02  组与组之间拉开"]) txt(st, "要点", q, 0, 0, 30, t.ink, cn, w - 350);
  } else if (t.key === "02") {
    box(p, "工具示意栏", x + 28, y + 30, 206, h - 60, t.bg, 15);
    txt(p, "工具状态", "PINNED / 01", x + 49, y + 60, 22, t.ac, mono, 170);
    box(p, "选中入口", x + 45, y + 116, 168, 53, t.ac, 8);
    txt(p, "选中标签", "常用入口", x + 61, y + 123, 26, t.bg, bold, 140);
    for (let j = 0; j < 2; j++) box(p, "菜单占位", x + 54, y + 199 + 40 * j, 125, 11, t.line, 4);
    const st = stack(p, "界面信息区", x + 282, y + 65, w - 310, 22);
    txt(st, "示意标识", "LAYOUT DEMO", 0, 0, 21, t.ac, mono, w - 310);
    txt(st, "面板示意", "把主操作放在这里", 0, 0, 40, t.fg, bold, w - 310);
    txt(st, "面板说明", "用标注定位操作，不假造产品界面。", 0, 0, 26, t.ink, cn, w - 310);
  } else if (t.key === "03") {
    const rr = row(p, "三个流程格", x + 40, y + 43, w - 80, 20);
    const cw = (w - 120) / 3;
    for (const [j, s] of t.steps.entries()) {
      const item = stack(rr, "步骤格 " + (j + 1), 0, 0, cw, 12);
      item.paddingLeft = 22; item.paddingRight = 20; item.paddingTop = 24; item.paddingBottom = 24;
      item.cornerRadius = 16; item.fills = paint(t.bg);
      txt(item, "步号", "0" + (j + 1), 0, 0, 68, t.ac, mono, cw - 42);
      txt(item, "动作", s[0], 0, 0, 38, t.fg, bold, cw - 42);
    }
  } else {
    const cw = (w - 100) / 2;
    txt(p, "改前", "BEFORE", x + 34, y + 25, 26, t.ink, mono, cw);
    txt(p, "改后", "AFTER", x + 63 + cw, y + 25, 26, t.ac, mono, cw);
    wire(p, t, x + 31, y + 76, cw, h - 105, false);
    wire(p, t, x + 61 + cw, y + 76, cw, h - 105, true);
  }
}

// 使用 absoluteBoundingBox 精准检测画框内文本溢出
function detectOverflow(frame) {
  const fb = frame.absoluteBoundingBox;
  const texts = frame.findAllWithCriteria ? frame.findAllWithCriteria({ types: ["TEXT"] }) : frame.findAll((n) => n.type === "TEXT");
  const bad = [];
  for (const n of texts) {
    const nb = n.absoluteBoundingBox;
    if (fb && nb) {
      if (nb.x < fb.x + 20 || nb.y < fb.y + 20 || nb.x + nb.width > fb.x + fb.width - 20 || nb.y + nb.height > fb.y + fb.height - 20) {
        bad.push(`${n.name}:${n.characters}`);
      }
    }
  }
  return { count: texts.length, overflow: bad };
}

const out = [];
for (const [i, t] of templates.entries()) {
  for (let j = 0; j < 2; j++) {
    const partLabel = LANG === "en" ? (j === 0 ? "Cover" : "Body") : (j === 0 ? "封面" : "内页");
    const tplLabel = LANG === "en" ? t.tag : t.name;
    const name = uniqueFrameName(`${t.key} ${tplLabel} / ${partLabel}`);
    const p = mk(page, figma.createFrame(), name, x0 + j * 1180, i * 1550);
    p.resize(W, H); p.fills = paint(t.bg); p.clipsContent = true;
    const hi = t.key === "01" ? t.fg : t.ac;
    txt(p, "版型编号", `${t.key} / ${t.tag}`, 76, 64, 28, hi, mono, 600);
    txt(p, "页码", `0${j + 1} / 02`, 865, 65, 27, t.ink, mono, 140);
    box(p, "顶部线", 76, 124, 928, 2, t.line);
    txt(p, "栏目标记", t.use, 76, 165, 34, hi, bold, 928);
    if (j === 0) {
      const st = stack(p, "封面文字", 76, 225, 928, 12);
      for (const line of t.title) txt(st, "标题", line, 0, 0, 102, t.fg, bold, 928);
      txt(st, "副标题", t.desc, 0, 0, 34, t.ink, cn, 928);
      sample(p, t, 76, 650, 928, 533);
      txt(p, "素材提示", "版式示例  /  SAMPLE CONTENT", 76, 1222, 25, t.ink, mono, 928);
    } else {
      const st = stack(p, "内页标题区", 76, 224, 928, 15);
      txt(st, "标题", t.next, 0, 0, 82, t.fg, bold, 928);
      txt(st, "导语", t.nextDesc, 0, 0, 33, t.ink, cn, 928);
      if (t.key === "02" || t.key === "04") sample(p, t, 76, 420, 928, 438);
      const y = (t.key === "02" || t.key === "04") ? 914 : 548;
      const step = (t.key === "02" || t.key === "04") ? 142 : 220;
      for (const [idx, s] of t.steps.entries()) {
        const dy = y + idx * step;
        box(p, "分段线", 76, dy, 928, 2, t.line);
        txt(p, "分段序号", "0" + (idx + 1), 76, dy + 24, 36, hi, mono, 72);
        const body = stack(p, "内页信息组 " + (idx + 1), 160, dy + 17, 844, 9);
        txt(body, "分段标题", s[0], 0, 0, 40, t.fg, bold, 844);
        txt(body, "分段正文", s[1], 0, 0, 31, t.ink, cn, 844);
      }
    }
    box(p, "页脚线", 76, 1306, 928, 2, t.line);
    txt(p, "创作者署名", "@泽泽叽叽叽", 76, 1330, 28, t.ink, cn, 400);
    txt(p, "参考标识", "CARD TEMPLATE / " + t.key, 705, 1332, 22, t.ink, mono, 300);
    const check = detectOverflow(p);
    out.push({ id: p.id, name, slug: t.slug, kind: j === 0 ? "cover" : "body", size: [p.width, p.height], editableTexts: check.count, slots: [], overflow: check.overflow });
  }
}

return {
  status: "OK",
  lang: LANG,
  fontCategory: FONT_CATEGORY,
  fontsUsed: fontPlan.fonts,
  createdNodeIds: ids,
  frames: out
};
