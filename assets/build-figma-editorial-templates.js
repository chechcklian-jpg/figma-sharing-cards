// 重建 08–09 印刷与纸感小红书卡片样张（1080×1440，封面 + 内页）
// Rebuild 08–09 editorial & paper 3:4 sharing card samples in Figma Plugin API (e.g., use_figma), NOT Node.js.
// 原创模板设计 / Original design: @泽泽叽叽叽
//
// 可选配置 / Options:
// 1) LANG: "zh"（中文）| "en"（English）
// 2) FONT_CATEGORY: "sans"（无衬线）| "serif"（有衬线）| "rounded"（圆体）| "handwriting"（手写体）
// 3) FONT_OVERRIDES: 缺字时由使用者确认替代方案后填入 { regular, medium, bold, mono } 重新运行
const LANG = "zh";
const FONT_CATEGORY = "sans";
const FONT_OVERRIDES = null;

const FONT_POOLS = {
  sans: ["Noto Sans SC", "PingFang SC", "Source Han Sans SC", "Alibaba PuHuiTi", "Microsoft YaHei", "Hiragino Sans GB", "Inter"],
  serif: ["Noto Serif SC", "Songti SC", "Source Han Serif SC", "STSong", "Noto Serif", "Georgia"],
  rounded: ["YouYuan", "ZCOOL QingKe HuangYou", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Quicksand", "Nunito"],
  handwriting: ["Kaiti SC", "STKaiti", "LXGW WenKai", "Ma Shan Zheng", "Figma Hand", "Caveat"],
  mono: ["IBM Plex Mono", "JetBrains Mono", "Roboto Mono", "SF Mono", "Menlo", "Inter"]
};

const WEIGHT_PREFS = {
  regular: ["Regular", "Normal", "Book", "Light", "Medium"],
  medium: ["Medium", "Regular", "SemiBold", "Semi Bold", "Semibold", "Bold"],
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
    medium: hasFont(overrides?.medium) ? overrides.medium : pickFromPool(mainPool, "medium"),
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
const { regular: cn, medium: med, bold, mono } = fontPlan.fonts;

const page = figma.currentPage;
const W = 1080, H = 1440;
const IDs = [], frames = [];
const existingNames = new Set(page.children.map((n) => n.name));

function uniqueFrameName(base) {
  if (!existingNames.has(base)) { existingNames.add(base); return base; }
  let seq = 2;
  while (existingNames.has(`${base} (${seq})`)) seq++;
  const finalName = `${base} (${seq})`;
  existingNames.add(finalName);
  return finalName;
}

const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const rgba = (h, a = 1) => ({ ...rgb(h), a });
const fill = (h, opacity = 1) => ({ type: "SOLID", color: rgb(h), opacity });
const grad = (a, b, dir = "v") => ({ type: "GRADIENT_LINEAR", gradientTransform: dir === "v" ? [[0, 1, 0], [1, 0, 0]] : dir === "h" ? [[1, 0, 0], [0, 1, 0]] : [[0.65, 0.35, 0], [-0.35, 0.65, 0.35]], gradientStops: [{ position: 0, color: rgba(...a) }, { position: 1, color: rgba(...b) }] });
const shadow = (c, a, y, r) => ({ type: "DROP_SHADOW", color: rgba(c, a), offset: { x: 0, y }, radius: r, spread: 0, visible: true, blendMode: "NORMAL" });
const mk = (p, n, name, x, y) => { p.appendChild(n); IDs.push(n.id); n.name = name; n.x = x; n.y = y; return n; };

function mkFrame(p, n, x, y, w, h, f = [], r = 0) {
  const q = mk(p, figma.createFrame(), n, x, y);
  q.resize(w, h); q.fills = f; q.cornerRadius = r; q.clipsContent = false;
  return q;
}
function rect(p, n, x, y, w, h, f, r = 0, st = []) {
  const q = mk(p, figma.createRectangle(), n, x, y);
  q.resize(w, h); q.fills = f; q.cornerRadius = r;
  if (st.length) { q.strokes = st; q.strokeWeight = 2; }
  return q;
}
function disk(p, n, x, y, w, h, f) {
  const q = mk(p, figma.createEllipse(), n, x, y);
  q.resize(w, h); q.fills = f;
  return q;
}
// 支持定宽自动换行（textAutoResize = "HEIGHT" + resize），避免长文案溢出
function text(p, n, s, x, y, sz, c, f = cn, maxWidth = null) {
  const q = mk(p, figma.createText(), n, x, y);
  q.fontName = f; q.fontSize = sz; q.lineHeight = { unit: "PERCENT", value: 123 };
  q.fills = typeof c === "string" ? [fill(c)] : c;
  if (maxWidth && maxWidth > 0) {
    q.textAutoResize = "HEIGHT";
    q.resize(maxWidth, Math.max(q.height, sz));
  }
  q.characters = s;
  if (maxWidth && q.width === 0) q.resize(maxWidth, Math.max(q.height, sz));
  return q;
}
function rule(p, x, y, w, c, a = 1) { return rect(p, "分隔线", x, y, w, 2, [fill(c, a)]); }
function monoT(p, s, x, y, z, c, maxWidth = null) { return text(p, "标记", s, x, y, z, c, mono, maxWidth); }
function lines(p, parts, x, y, sz, col, spacing = 4, maxWidth = 932) {
  const q = mkFrame(p, "主标题｜可编辑", x, y, maxWidth, 90);
  q.layoutMode = "VERTICAL"; q.primaryAxisSizingMode = "AUTO"; q.counterAxisSizingMode = "FIXED"; q.itemSpacing = spacing;
  for (const [s, c, f] of parts) text(q, "标题行", s, 0, 0, sz, c || col, f || bold, maxWidth);
  return q;
}
function stamp(p, n, s, x, y, w, h, col, ink, rot = 0) {
  const q = mkFrame(p, n, x, y, w, h, [fill(col)], 4);
  q.rotation = rot;
  text(q, "角标文字", s, 19, 10, 27, ink, bold, w - 38);
  return q;
}
function speckle(p, w, h, x, y, ink, opacity = 0.13, count = 80) {
  let seed = 723;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < count; i++) {
    const a = rnd(), b = rnd(), k = 1 + rnd() * 2.4;
    disk(p, "印刷墨点", x + a * w, y + b * h, k, k, [fill(ink, opacity)]);
  }
}
function route(p) {
  const ink = "#132E2B", green = "#A8F675", red = "#F9583E";
  const plate = mkFrame(p, "路线图｜三站", 74, 670, 932, 536, [fill(ink)], 12);
  plate.clipsContent = true;
  for (let i = 1; i < 9; i++) rect(plate, "竖网格", i * 104, 0, 1, 536, [fill("#86A992", 0.28)]);
  for (let i = 1; i < 6; i++) rect(plate, "横网格", 0, i * 88, 932, 1, [fill("#86A992", 0.28)]);
  monoT(plate, "FIELD ROUTE  /  THREE STOPS", 33, 27, 26, green, 600);
  rect(plate, "路线横段一", 76, 321, 225, 17, [fill(green)], 8);
  rect(plate, "路线竖段", 290, 206, 17, 130, [fill(green)], 8);
  rect(plate, "路线横段二", 293, 205, 290, 17, [fill(green)], 8);
  rect(plate, "路线竖段", 572, 205, 17, 115, [fill(green)], 8);
  rect(plate, "路线横段三", 579, 304, 242, 17, [fill(green)], 8);
  for (const [j, a] of [[86, 330, "起点"], [420, 214, "转角"], [816, 313, "停留"]].entries()) {
    const [x, y, label] = a;
    const dot = disk(plate, "站点 0" + (j + 1), x - 27, y - 27, 54, 54, [fill(j === 2 ? red : green)]);
    dot.strokes = [fill(ink)]; dot.strokeWeight = 5;
    monoT(plate, "0" + (j + 1), x - 15, y - 17, 23, ink);
    text(plate, "站点名称", label, x - 28, y + (j === 1 ? -80 : 42), 28, "#DCF4E4", bold);
  }
  monoT(plate, "DEMO NETWORK", 674, 471, 24, "#B7D3BD");
}
function receipt(p, x, y, w, h, theme) {
  const paper = mkFrame(p, "可编辑纸张", x, y, w, h, [grad(["#FFFDF6", 1], ["#F7EEDD", 1], "d")], 2);
  paper.effects = [shadow("#351E44", 0.23, 15, 30)];
  rect(paper, "墨色侧标", 0, 0, 11, h, [fill("#7D264E")]);
  for (let i = 0; i < 10; i++) disk(paper, "票根冲孔", w - 25, 32 + i * (h - 63) / 9, 14, 14, [fill(theme)]);
  return paper;
}

// 使用 absoluteBoundingBox 准确检测含旋转父容器在内的文本溢出
function detectOverflow(frame) {
  const fb = frame.absoluteBoundingBox;
  const texts = frame.findAllWithCriteria ? frame.findAllWithCriteria({ types: ["TEXT"] }) : frame.findAll((n) => n.type === "TEXT");
  const bad = [];
  for (const n of texts) {
    const nb = n.absoluteBoundingBox;
    if (fb && nb) {
      if (nb.x < fb.x || nb.y < fb.y || nb.x + nb.width > fb.x + fb.width || nb.y + nb.height > fb.y + fb.height) {
        bad.push(`${n.name}:${n.characters}`);
      }
    }
  }
  return { count: texts.length, overflow: bad };
}

const defs = [
  ["08", "墨绿路线图", "field-route", "#F0EEDB", "#142F2B", "#CC321F"],
  ["09", "纸感备忘录", "memo-receipt", "#DED3ED", "#36203F", "#73244B"]
];
const xStart = page.children.length > 0 ? Math.max(0, ...page.children.map((n) => n.x + n.width)) + 180 : 0;

for (const [i, d] of defs.entries()) {
  for (let j = 0; j < 2; j++) {
    const [k, n, slug, bg, ink, ac] = d;
    const partLabel = LANG === "en" ? (j === 0 ? "Cover" : "Body") : (j === 0 ? "封面" : "内页");
    const tplLabel = LANG === "en" ? slug : n;
    const fname = uniqueFrameName(`${k} ${tplLabel} / ${partLabel}`);
    const p = mkFrame(page, fname, xStart + j * 1180, i * 1550, W, H, [fill(bg)], 26);
    p.clipsContent = true;
    speckle(p, 940, 1290, 70, 66, ink, i === 0 ? 0.22 : 0.16);
    if (i === 0) {
      rect(p, "侧栏索引色带", 0, 0, 32, H, [fill("#B5F377")]);
      monoT(p, "NEIGHBORHOOD NOTES", 74, 64, 26, ink, 560);
      monoT(p, "WALK / 008", 815, 64, 26, ink, 200);
      rule(p, 74, 125, 932, ink, 0.75);
      if (j === 0) {
        stamp(p, "斜排专栏贴", "散步观察计划", 80, 184, 248, 56, ink, "#D6FFB8", -6);
        lines(p, [["给日常", ink], ["画条路线", ink]], 73, 259, 130, ink, -5, 620);
        stamp(p, "荧光印刷批注", "记录三个停留点", 693, 442, 273, 61, "#B5F377", ink, 7);
        text(p, "封面引导", "观察一条熟悉的街，记下平时没注意到的事。", 79, 580, 36, ink, med, 920);
        route(p);
        text(p, "示意说明", "路线仅为版式示例，不对应真实地图", 74, 1254, 30, ink, cn, 920);
      } else {
        lines(p, [["沿路记三件事", ink]], 75, 184, 104, ink, 4, 930);
        text(p, "内页引导", "每站保留一个可被复述的观察。", 77, 335, 40, ink, med, 920);
        const entries = [
          ["起点", "第一次停下时，你看到了什么？", "拍一张照片，给它写一句注释。"],
          ["转角", "哪里和你印象中的街不一样？", "别急着评价，先描述具体细节。"],
          ["停留", "什么让你多待了两分钟？", "把原因写下来，比写地名更有用。"]
        ];
        for (const [idx, e] of entries.entries()) {
          const y = 453 + idx * 210;
          rule(p, 74, y, 932, ink, 0.63);
          rect(p, "编号底", 74, y + 29, 92, 84, [fill(idx === 2 ? "#F9583E" : "#B5F377")], 1);
          monoT(p, "0" + (idx + 1), 95, y + 49, 41, ink);
          text(p, "站名", e[0], 205, y + 14, 46, ink, bold, 780);
          text(p, "观察提问", e[1], 207, y + 74, 37, ink, med, 780);
          text(p, "记录提示", e[2], 207, y + 127, 32, "#465A47", cn, 780);
        }
        monoT(p, "NOTES IN CONTEXT", 74, 1154, 27, ac, 500);
      }
    } else {
      rect(p, "紫红侧栏", 960, 0, 120, H, [fill("#73244B")]);
      const vert = monoT(p, "STUDIO MEMO   /   009", 998, 77, 25, "#FFF3E9");
      vert.rotation = -90; vert.y = 420;
      monoT(p, "DESK PRACTICE", 76, 66, 27, ac, 500);
      rule(p, 76, 121, 814, ac, 0.45);
      if (j === 0) {
        const q = receipt(p, 94, 211, 755, 804, bg);
        q.rotation = -5;
        monoT(q, "WORKSPACE  /  BEFORE & AFTER", 49, 57, 24, ac, 635);
        rule(q, 49, 105, 637, ac, 0.49);
        lines(q, [["给桌面", ink], ["留点空位", ink]], 49, 147, 113, ink, 1, 635);
        text(q, "副标题", "不买收纳盒，也能先动手。", 52, 465, 39, ac, med, 635);
        rule(q, 49, 555, 635, ac, 0.35);
        for (const [a, s] of ["留下", "归位", "移走"].entries()) {
          const x = 49 + a * 215;
          monoT(q, "0" + (a + 1), x, 596, 29, ac);
          text(q, "动词", s, x, 647, 43, ink, bold, 190);
        }
        const tape = rect(p, "压纸胶带", 510, 167, 247, 62, [fill("#D9F0AA", 0.82)], 7);
        tape.rotation = 7;
        stamp(p, "紫红批注", "把动作写在纸上", 176, 1081, 282, 60, "#73244B", "#FFF6E9", 4);
        text(p, "底部补充", "三步整理法 · 模板示例", 78, 1225, 38, ink, med, 810);
      } else {
        lines(p, [["把动作写清楚", ink]], 73, 146, 93, ink, 4, 815);
        text(p, "内页引导", "在每条便签上只写一个动作。", 78, 277, 38, ac, med, 815);
        const memo = [
          ["留下", "常用的物品放在顺手处。"],
          ["归位", "给每类物品安排固定位置。"],
          ["移走", "不确定留不留，先单独暂存。"]
        ];
        for (const [idx, [action, xtext]] of memo.entries()) {
          const card = receipt(p, 74 + (idx % 2) * 20, 398 + idx * 238, 810, 200, bg);
          monoT(card, "NOTE 0" + (idx + 1), 38, 26, 25, ac, 180);
          text(card, "动作名", action, 38, 69, 48, ink, bold, 180);
          text(card, "便签内容", xtext, 244, 72, 38, ink, med, 515);
        }
        monoT(p, "NO NEW STORAGE REQUIRED", 76, 1192, 25, ac, 600);
      }
    }
    rule(p, 75, 1331, i === 1 ? 811 : 929, ink, 0.45);
    text(p, "创作者署名", "@泽泽叽叽叽", 75, 1348, 29, ink, cn, 400);
    monoT(p, `0${j + 1} / 02`, i === 1 ? 785 : 894, 1351, 24, ink, 140);
    const check = detectOverflow(p);
    frames.push({ id: p.id, name: fname, slug, kind: j === 0 ? "cover" : "body", size: [p.width, p.height], editableTexts: check.count, slots: [], overflow: check.overflow });
  }
}

return {
  status: "OK",
  lang: LANG,
  fontCategory: FONT_CATEGORY,
  fontsUsed: fontPlan.fonts,
  createdNodeIds: IDs,
  frames
};
