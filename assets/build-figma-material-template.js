// 重建 10 号「光谱样本」小红书卡片样张（1080×1440，封面 + 内页）
// Rebuild 10 Material Study 3:4 sharing card samples in Figma Plugin API (e.g., use_figma), NOT Node.js.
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
const IDs = [];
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
const glow = (hex, a) => ({ type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: rgba(hex, a) }, { position: 1, color: rgba(hex, 0) }] });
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

const base = "#180E24", lime = "#CFF75A", white = "#FBF5FC", smoke = "#D0C0DB", rulec = "#6D597E", paper = "#F1E8F3", ink = "#2A1736";
const coverName = uniqueFrameName(LANG === "en" ? "10 Material Study / Cover" : "10 光谱样本 / 封面");
const bodyName = uniqueFrameName(LANG === "en" ? "10 Material Study / Body" : "10 光谱样本 / 内页");
const at = page.children.length > 0 ? Math.max(0, ...page.children.map((x) => x.x + x.width)) + 180 : 0;
const put = (p, n, s, x, y, z, c, mw = null) => text(p, n, s, x, y, z, c, mono, mw);
const pic = (p, name, x, y, w, h) => rect(p, name, x, y, w, h, [grad(["#30213E", 1], ["#110B1C", 1], "d")], 13);

// 封面
const p = mkFrame(page, coverName, at, 0, W, H, [grad(["#28173B", 1], ["#140C1D", 1], "d")], 24);
p.clipsContent = true;
disk(p, "右上光晕", 465, -420, 920, 870, [glow("#674A83", 0.7)]);
put(p, "左上卷号", "MATERIAL STUDY  /  010", 60, 55, 27, lime, 560);
put(p, "右上栏目", "VISUAL INDEX", 803, 55, 26, smoke, 220);
rule(p, 60, 109, 960, rulec);

const h = mkFrame(p, "封面主标题分组", 58, 143, 705, 100);
h.layoutMode = "VERTICAL"; h.primaryAxisSizingMode = "AUTO"; h.counterAxisSizingMode = "FIXED"; h.itemSpacing = -10;
text(h, "大标题", "让材质", 0, 0, 124, white, bold, 705);
text(h, "大标题", "先说话", 0, 0, 124, lime, bold, 705);

const col = mkFrame(p, "封面右上信息", 777, 181, 243, 200, [fill("#6B4882", 0.16)], 8);
rule(col, 0, 0, 243, rulec);
put(col, "样本编号", "SPECIMEN", 15, 24, 24, smoke, 210);
put(col, "样本编号", "NO. 10", 13, 56, 41, white, 210);
text(col, "短描述", "材质与光线", 15, 136, 29, lime, med, 210);

const main = pic(p, "主图位｜待替换图片", 60, 466, 960, 708);
main.strokes = [fill("#6F5C80")]; main.strokeWeight = 2;
const badge = mkFrame(p, "亮色标签", 80, 1141, 307, 54, [fill(lime)], 5);
text(badge, "标注", "生成图 · 非实物拍摄", 17, 7, 29, base, bold, 275);
for (let i = 0; i < 19; i++) { const hh = i % 5 === 0 ? 21 : 11; rect(p, "样本刻度", 647 + i * 19, 1202, 1, hh, [fill(rulec)]); }
text(p, "封面引导", "先看透明度，再看表面的反光。", 61, 1246, 36, white, med, 960);
rule(p, 60, 1325, 960, rulec);
text(p, "创作者署名", "@泽泽叽叽叽", 61, 1343, 29, smoke, cn, 400);
put(p, "页码", "10 / 01", 871, 1345, 26, lime, 150);

// 内页
const q = mkFrame(page, bodyName, at + 1180, 0, W, H, [grad(["#F7F1F7", 1], ["#DDD0E7", 1], "d")], 24);
q.clipsContent = true;
put(q, "页眉", "MATERIAL STUDY  /  010", 60, 55, 27, ink, 560);
put(q, "页眉", "02  /  DETAIL", 806, 55, 24, "#654E74", 220);
rule(q, 60, 109, 960, "#9A83A6");
text(q, "内页标题", "同一张图，看两处", 61, 158, 88, ink, bold, 960);
text(q, "内页导语", "把注意力从颜色移到材质本身。", 63, 285, 36, "#533A62", med, 960);

const detailSlots = [];
const detail = [
  { name: "透光边缘", hint: "沿亮边看到厚度和折叠。", n: "01" },
  { name: "表面反射", hint: "反射的形状能读出曲面的起伏。", n: "02" }
];
for (const [i, item] of detail.entries()) {
  const x = 60 + i * 495;
  const b = mkFrame(q, "对照：" + item.name, x, 398, 465, 579, [fill("#FCF7FC", 0.94)], 12);
  b.effects = [shadow("#6A4D78", 0.16, 13, 24)];
  const im = pic(b, "局部图位 " + item.n + "｜待替换图片", 14, 15, 437, 360);
  im.cornerRadius = 7;
  detailSlots.push({ name: im.name, id: im.id });
  put(b, "编号", item.n, 21, 397, 30, "#705580", 50);
  text(b, "局部标题", item.name, 81, 391, 46, ink, bold, 360);
  text(b, "局部图注", item.hint, 23, 484, 30, "#553D64", med, 420);
}

const foot = mkFrame(q, "结论条", 60, 1041, 960, 205, [fill("#291831")], 9);
rect(foot, "结论强调线", 28, 31, 48, 8, [fill(lime)], 2);
text(foot, "结论", "先定主光方向，再比较通透感。", 29, 64, 45, white, bold, 900);
text(foot, "生成图说明", "局部画面来自同一张 AI 生成示意图。", 30, 138, 31, smoke, cn, 900);
rule(q, 60, 1325, 960, "#9A83A6");
text(q, "创作者署名", "@泽泽叽叽叽", 61, 1343, 29, ink, cn, 400);
put(q, "页码", "10 / 02", 871, 1345, 26, ink, 150);

const cCheck = detectOverflow(p);
const bCheck = detectOverflow(q);

return {
  status: "OK",
  lang: LANG,
  fontCategory: FONT_CATEGORY,
  fontsUsed: fontPlan.fonts,
  createdNodeIds: IDs,
  frames: [
    { id: p.id, name: coverName, slug: "material-study", kind: "cover", size: [p.width, p.height], editableTexts: cCheck.count, slots: [{ name: main.name, id: main.id }], overflow: cCheck.overflow },
    { id: q.id, name: bodyName, slug: "material-study", kind: "body", size: [q.width, q.height], editableTexts: bCheck.count, slots: detailSlots, overflow: bCheck.overflow }
  ]
};
