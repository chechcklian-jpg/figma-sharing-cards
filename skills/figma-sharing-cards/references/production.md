# 制作与连接（Figma MCP / SVG 直接出图）

仅在第 05 步配文与逐页制卡单确认通过后进入本环节，不提前探测、写画布或执行生图。

## 1. 环境预检与路线分支

```text
if 第 00 步确认走 Figma MCP:
    1. 若宿主提供 figma-use 技能，先加载 figma-use 并遵守其 Plugin API 规则
       （如：return 返回结构化结果、颜色 0-1、100 KiB 请求上限、不塞大 Base64、返回 createdNodeIds/mutatedNodeIds）
    2. 核对当前连接的读 / 写 / 导出能力；无写权限时说明限制，引导用户切到可写草稿或改走 SVG
    3. 严禁索取、打印、保存或跨客户端复制 Token；不打包 MCP 配置，不自动安装第三方工具
else (无 Figma MCP 或用户选择直接出图):
    跳转至第 4 节「SVG 直接出图规范」
```

## 2. 模板搭建与脚本调用

- **用户自有母版**：先确认可访问及准确节点 ID，再复制页面或 Frame，只改副本不动原件。
- **包内脚本重建母版副本**（脚本运行于 Figma Plugin API 环境，如 `use_figma`，**不是 Node.js**）：
  - `01–04`：[build-figma-templates.js](../assets/build-figma-templates.js)
  - `08–09`：[build-figma-editorial-templates.js](../assets/build-figma-editorial-templates.js)
  - `10`：[build-figma-material-template.js](../assets/build-figma-material-template.js)
  - `05–07` 与新设计模板：按 [模板索引](templates.md) 结构用 `use_figma` 搭建，或请用户从 Figma 社区模板库复制到草稿后提供节点。
- **文字防溢出与字号底线（1080×1440）**：所有标题、导语、正文文本框在创建或改字前必须固定栏宽并开启 `textAutoResize = "HEIGHT"`，严禁以默认 `WIDTH_AND_HEIGHT` 单行塞入长文案。手机端阅读字号底线：**封面主标题 ≥ 96px（两行内读完）**、**内页正文 ≥ 34–36px**、**图注/标签/页码 ≥ 24–28px**；放不下时优先精简或拆页，不突破底线硬缩。
- **截图美化处理**：教程或工具截图统一加 12–16px 圆角、1–2px 极轻描边、柔和投影，按需配极简浏览器/手机窗口顶栏与适度留白；禁止硬拉伸或裁掉关键操作上下文。
- **本地图片填入图位说明**：Figma Plugin API 无法直接读取本地磁盘路径，且 `use_figma` 单次请求有 100 KiB 体积上限（禁止内联大图 Base64）。若宿主不支持受控图片上传通道，脚本应保留清晰命名的独立图片占位图层（如 `主图位｜待替换`、`局部图位 01`）并返回节点 ID，同时提示用户在 Figma 中一键拖入对应图片替换，绝不把整张参考图当成不可编辑背景冒充设计稿。

## 3. 字体大类匹配与缺字询问协议（核心规则）

不要硬编码强求某单一字体，也不要在缺字时直接报错中断或静默乱换。按第 04 步确定的视觉大类动态匹配：

| 字体大类 | 适用调性 | 常见优先候选（按环境实际可用筛选） |
|---|---|---|
| **无衬线字体（Sans-serif）** | 教程、工具台、步骤、现代知识卡 | Noto Sans SC / PingFang SC / Source Han Sans SC / Alibaba PuHuiTi / Inter |
| **有衬线字体（Serif）** | 杂志编辑风、深度观点、器物/文化 | Noto Serif SC / Songti SC / Source Han Serif SC / STSong / Georgia |
| **圆体（Rounded）** | 轻松日常、亲和清单、生活好物 | YouYuan / ZCOOL QingKe HuangYou / M PLUS Rounded 1c / Quicksand / Nunito |
| **手写体（Handwriting）** | 手账感、个人批注、标题点缀 | Kaiti SC / STKaiti / LXGW WenKai / Ma Shan Zheng / Figma Hand |
| **等宽（Mono，可选）** | 页码、编号、角标元数据 | IBM Plex Mono / JetBrains Mono / Roboto Mono / SF Mono |

**执行协议**：
1. 先运行 `await figma.listAvailableFontsAsync()`（包内 3 个脚本已内置自动探测与匹配逻辑）。
2. 当目标大类缺少可用字体时，脚本会返回 `status: "NEED_FONT_CONFIRMATION"` 以及 `missingRoles` 和当前环境实际可用的 `availableSuggestions`。
3. 此时**必须暂停写入**，向使用者清楚说明“缺少哪类字体、环境实际有哪些候选”，询问是否接受替代方案；获得确认后，把用户选定的字体填入脚本顶部 `FONT_OVERRIDES`（或改写样式参数）重新执行。
4. 替换字体后，必须复查换行与 `overflow` 列表。

## 4. SVG 直接出图规范

当本机无 Figma MCP 或用户主动选择 SVG 时，为每页生成独立、自包含的 `1080 × 1440` SVG：

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
  <!-- 安全边距建议: 左右 >= 64px, 顶部 >= 60px, 底部 >= 72px -->
  <defs>
    <style>
      .sans  { font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif; }
      .serif { font-family: "Songti SC", "Noto Serif SC", "STSong", Georgia, serif; }
      .round { font-family: "YouYuan", "Hiragino Maru Gothic ProN", "Quicksand", sans-serif; }
      .hand  { font-family: "Kaiti SC", "LXGW WenKai", "STKaiti", cursive; }
    </style>
  </defs>
  <rect width="1080" height="1440" fill="#FAF6E8" />
  <!-- 保持文字为可编辑 <text>/<tspan>，禁止 <script>、外部远程资源与重度滤镜 -->
</svg>
```

- 说明系统字体依赖；若本地缺少目标字体大类，同样先向用户说明并确认替代方案。
- 使用内置零依赖脚本 [render_svg.mjs](../scripts/render_svg.mjs) 完成静态合规检查、批量 PNG 渲染与多页总览拼图验收：
  ```bash
  # 仅做静态红线检查（viewBox、禁 <script>/外链、字号底线）
  node scripts/render_svg.mjs ./cards-svg --check-only

  # 批量导出 PNG 并拼一张 preview-sheet.png 总览墙（自动探测 resvg / rsvg-convert / Chrome）
  node scripts/render_svg.mjs ./cards-svg --out ./cards-png --sheet
  ```
- 必须打开导出的 PNG 或 `preview-sheet.png` 做视觉检查；**仅通过 XML 语法检查不算验收**。
- 提醒用户：SVG 可手动拖入 Figma，但不保证导入后自动变成 Figma 原生 Auto Layout 组件。

## 5. 交付前验收清单

- [ ] 先做封面 + 1 张代表内页，确认视觉合格后再扩齐其余页
- [ ] 在近似手机阅读宽度下核对：标题、正文、注释字号清晰，上下左右留足安全边距
- [ ] 检查溢出（脚本返回 `overflow: []` 或渲染 PNG 无文字截断/重叠）
- [ ] 图文一一对应，前后对照图画幅统一，真实截图未拉伸变形
- [ ] 导出文件按页序连续编号（如 `01-cover.png`, `02-body.png`）；导出失败绝不声称已交付
