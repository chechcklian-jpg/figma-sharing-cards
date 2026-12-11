<div align="center">

# 小红书分享卡片 · RedNote Sharing Cards

**从选题、截图或长文出发，交付原生可编辑的 Figma 3:4 图文卡片（无 Figma 也可直接出 SVG/PNG）。**

[English](README.en.md) · [30 秒开始](#30-秒开始) · [制作流程](#制作流程) · [模板样张](#模板样张) · [Figma 社区模板](https://www.figma.com/community/file/1713085856252272046)

[![Validate Skill](https://github.com/chechcklian-jpg/figma-sharing-cards/actions/workflows/validate-skill.yml/badge.svg)](https://github.com/chechcklian-jpg/figma-sharing-cards/actions/workflows/validate-skill.yml)
![MIT License](https://img.shields.io/badge/License-MIT-4b8060?style=flat-square)
![Agent Skill](https://img.shields.io/badge/Agent-Skill-111111?style=flat-square)
![Figma MCP & SVG](https://img.shields.io/badge/Output-Figma%20MCP%20%7C%20SVG-2E48D9?style=flat-square)
![Bilingual](https://img.shields.io/badge/Lang-中文%20%7C%20English-766ba0?style=flat-square)

</div>

![小红书分享卡片模板总览：教程、工具分享、人物观点与杂志风的实际封面和内页](docs/images/artboard-gallery.png)

### 一键安装

```bash
npx skills add https://github.com/chechcklian-jpg/figma-sharing-cards
```

> 如果这个 Skill 对你有帮助，欢迎给 [figma-sharing-cards](https://github.com/chechcklian-jpg/figma-sharing-cards) 点个 ⭐ Star 支持作者；若本机已安装 GitHub CLI，也可在确认后自愿运行 `gh api -X PUT user/starred/chechcklian-jpg/figma-sharing-cards` 一键收藏（不会自动执行）。

## 为什么选择这个 Skill？

把一篇文章、几张真实操作截图或一次项目复盘，拆成一篇小红书笔记和一组 **1080 × 1440（3:4）可编辑图文卡片**。

| 对比维度 | 本 Skill（Figma MCP + SVG 兜底） | 纯 AI 整图生成类 Skill | HTML 静态渲染类 Skill |
|---|---|---|---|
| **二次精修** | **Figma 原生可编辑图层**，随时改字、调距、换图 | 改一个字常需重新抽卡 | 需回改 HTML/CSS 重新渲染 |
| **字体与排版稳健度** | 按「无衬线/有衬线/圆体/手写体」动态匹配已有字体，定宽自动换行 | 中文字形偶发错字或歪斜 | 依赖浏览器与 CSS 网格 |
| **母版复用** | 优先沿用用户自有母版，或复用 10 套原创设计结构与社区模板库 | 难以严格对齐个人固定视觉体系 | 需维护自定义 HTML 模板 |
| **无设计软件兜底** | 没连 Figma MCP 时直接生成自包含 SVG，内置脚本批量转 PNG + 拼总览墙 | 仅依赖生图 API | 需本地浏览器渲染环境 |

- **先查环境再动工**：自动检测本机是否有 Figma MCP，无则询问选直接出图（SVG/PNG）还是先连接；只要文案则走快通分支，不开画布。
- **结构与皮肤解耦**：先问是否已有母版，再按「跟做步骤 / 对照取舍 / 查证结论 / 理解概念」定结构，视觉风格与字体大类独立选择。
- **先审稿，再出图**：一次交付笔记配文与逐页制卡单，内置小红书字号底线与防限流合规检查；确认通过后才连 Figma 或生图，绝不自动发布。

## 先看能做成什么样

![四种实际模板用法：电蓝步骤册、珊瑚对照页、冰透展台、提问现场](docs/images/skill-in-action.png)

教程按步骤讲清楚，测评把样本摆在一起比，工具介绍用截图说话，观点类用人物封面开场。选的是**读者该怎么看**，而不是死套某一种配色。

## 30 秒开始

### 方式一：一行命令跨端安装（推荐）

支持 Claude Code、Codex、Cursor、Antigravity、Trae 等兼容 Agent Skills 的宿主，**自动仅安装 `skills/figma-sharing-cards/` 纯净包（约 55 KB，不含展示大图）**：

```bash
npx skills add https://github.com/chechcklian-jpg/figma-sharing-cards
```

### 方式二：Claude Code 插件市场安装

```bash
/plugin marketplace add chechcklian-jpg/figma-sharing-cards
/plugin install figma-sharing-cards@figma-sharing-cards
```

### 方式三：让 AI 助手代装，或手动下载纯净 Release 包

- **直接发给 AI 助手**：
  > 请帮我安装 https://github.com/chechcklian-jpg/figma-sharing-cards 中的 `skills/figma-sharing-cards` 到我的全局 skills 目录，安装后检查 `SKILL.md`、`references/`、`assets/`、`scripts/` 是否完整。
- **手动安装**：前往 [Releases](https://github.com/chechcklian-jpg/figma-sharing-cards/releases) 下载最新的纯净 `figma-sharing-cards-v1.2.zip`，解压后将整个 `figma-sharing-cards` 文件夹导入宿主技能目录。

### 开始使用示例

安装后直接对助手说（默认中文；用英语或明确要求英文卡片时自动切换英文工作流）：

> 用 figma-sharing-cards 把这份浏览器插件教程和我提供的真实截图做成 4 张 3:4 卡片。优先用我已有的母版；先给我笔记配文和逐页制卡单，确认后再制图。

如果只需要快速出文案，也可以直接说：

> 用 figma-sharing-cards 只帮我写一期小红书笔记配文和逐页文案，不用连 Figma。

## 制作流程

![最新版中文横版流程：从预检、模板与图源选择，到审稿、制图及可选风格保存](docs/images/workflow-zh-landscape.png)

[英文横版流程](docs/images/workflow-en-landscape.png) · [中文竖版流程](docs/images/workflow-zh-portrait.png)

1. **00–01 预检与用途**：只写文案走快通；制图先检测当前宿主是否挂载 Figma MCP（此时绝不探测或修改画布），明确主题、读者与交付范围。
2. **02 先问母版，再选结构**：优先复用用户自有母版；没有则询问选已知旧模板（包内索引 / 社区库）还是从零新建，阅读结构与视觉皮肤独立搭配。
3. **03–04 图源、调性与字体大类**：可选纯版式、真实截图、授权素材或 AI 生图（多页配图采用首图锚定一致性链 + Prompt 落盘）；字体按「无衬线 / 有衬线 / 圆体 / 手写体」匹配，缺字先询问替代方案。
4. **05 合并审稿（唯一硬门槛）**：一次提交笔记配文与逐页制卡单，按小红书字号与平台红线自检；不通过只回改对应页，通过后才连 Figma 或生图。
5. **06–07 制作、验收与可选复用**：Figma 原生可编辑图层交付，或用内置 `scripts/render_svg.mjs` 批量渲染 PNG 与 `preview-sheet.png` 总览墙验收；交付后可选保存轻量风格卡。

## 模板样张

[在 Figma 社区打开免费模板库](https://www.figma.com/community/file/1713085856252272046) → 复制到自己的草稿 → 替换文案与图片。仓库内置十套阅读结构索引，部分版式支持在 Figma Plugin API（如 `use_figma`）中一键重建可编辑图层。

<p align="center">
  <img src="docs/images/template-preview.png" width="48%" alt="霓蓝斜屏与冰透展台的封面和内页对照" />
  <img src="docs/images/layout-examples.png" width="48%" alt="三种不同内容的版式选型对照" />
</p>

[下载双语封面](docs/images/github-cover.png) · [十套模板索引](skills/figma-sharing-cards/references/templates.md) · [制作与导出规范](skills/figma-sharing-cards/references/production.md) · [版本更新日志](CHANGELOG.md)

## 项目结构

```text
figma-sharing-cards/
├── skills/figma-sharing-cards/       # 纯净 Agent Skill 安装目录（~55 KB）
│   ├── SKILL.md                      # 双语主入口与语言路由
│   ├── references/                   # 中英双语参考文档（模板 / 制卡单 / 制作 / 编辑风 / 生图与风格卡）
│   ├── assets/                       # 3 个重构后的 Figma Plugin API 模板构建脚本（中英双语 + 动态字体匹配）
│   └── scripts/render_svg.mjs        # 零依赖 SVG 静态红线体检 + 批量 PNG 渲染 + 总览拼图脚本
├── .claude-plugin/marketplace.json   # Claude Code 插件市场清单
├── .github/workflows/                # 自动校验 Skill 结构与脚本回归测试 CI
├── tests/test-figma-scripts.mjs      # 离线 Mock Figma API 与 SVG 校验测试
├── docs/images/                      # 仅用于 GitHub 展示的封面、流程图与样张（不打进 Skill 包）
└── LICENSE                           # MIT License
```

## 使用前须知

- **安全与授权**：如需连接 Figma，请通过宿主的官方 Figma MCP / OAuth 入口授权；绝不向助手发送 Token，也不自动发布小红书或自动替用户 Star 仓库。
- **真实性红线**：真实产品操作与测评严禁用 AI 生成图冒充真实截图；SVG 可手动拖入 Figma，但不保证导入后保留原生 Auto Layout 行为。
- **脚本环境**：`assets/build-figma-*.js` 运行在 Figma Plugin API 环境（如 `use_figma`），不是 Node.js 命令；`scripts/render_svg.mjs` 运行在 Node.js，自动调用本机 `resvg`、`rsvg-convert` 或 Chrome Headless 渲染 PNG。

## 署名与开源协议

- **设计与制作**：**@泽泽叽叽叽**。预览样张仅供展示；复用社区模板时请替换为您有权使用的图片。
- **开源协议**：Skill 源文件、脚本和文档采用 [MIT License](LICENSE)。`docs/images/` 下的封面、样张和其他展示图不纳入 MIT，详见 [展示素材说明](docs/images/NOTICE.md)。Figma 社区资源条款以对应社区页为准。
