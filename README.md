# 小红书分享卡片

[English](README.en.md) · [快速开始](#快速开始) · [制作流程](#制作流程) · [Figma 社区模板](https://www.figma.com/community/file/1713085856252272046)

![小红书分享卡片模板总览：教程、工具分享、人物观点与杂志风的实际封面和内页](docs/images/artboard-gallery.png)

把一篇文章、几个教程截图或一次项目复盘，拆成一篇小红书笔记和一组 **3:4 图文卡片**。这个 Skill 先帮你理顺每页讲什么，再选模板和配图，不用每次从空白画布开始。

- **只写文案也行**：只走用途、语气和配文审核，不开 Figma。
- **模板不绑定选题**：先选步骤、对比、证据或概念结构，再选字体和外观。可以沿用自己的母版、选社区模板，也可以从零设计。
- **先审稿，再制图**：你确认配文和逐页配字后，才连接 Figma 或生图。不自动发布。
- **没连 Figma 也能做**：选择直接出图后，可交付 1080 × 1440 的自包含 SVG，并按需导出 PNG。

## 先看能做成什么样

![四种实际模板用法：电蓝步骤册、珊瑚对照页、冰透展台、提问现场](docs/images/skill-in-action.png)

教程按步骤讲清楚，测评把样本摆在一起比，工具介绍用截图说话，观点类可以用人物封面开场。选的是**读者该怎么看**，不是某种配色。

## 快速开始

1. 通过 GitHub 的 **Code → Download ZIP** 下载并解压。把**包含 `SKILL.md` 的文件夹**作为一个整体导入支持 Agent Skills 的宿主，目录名使用 `figma-sharing-cards`。不要只复制 `SKILL.md`，它还会用到 `references/` 和 `assets/`。
2. 在支持该 Skill 的会话里直接说明想做什么。默认中文；你用英语或明确要求英文卡片时，Skill 会切到英文工作流。
3. 如果要在 Figma 里交付，通过宿主的官方连接入口为 Figma MCP 授权。无需向助手发送 Token。没有 MCP 可以选择连接后继续，或走 SVG 路线。

> 按小红书分享卡片 Skill，把这份浏览器插件教程和我提供的真实截图做成 4 张 3:4 卡片。优先用我已有的母版；先给我笔记配文和逐页制卡单，确认后再制图。

## 制作流程

![最新版中文横版流程：从预检、模板与图源选择，到审稿、制图及可选风格保存](docs/images/workflow-zh-landscape.png)

[英文横版](docs/images/workflow-en-landscape.png) · [中文竖版](docs/images/workflow-zh-portrait.png)

1. **预检并说明用途**：只写文案就走快通；制图时先检查当前宿主有没有 Figma MCP，此时不读写画布。
2. **先问母版，再定结构**：自有、现有或新建模板；阅读顺序与视觉风格分开选。
3. **选图源和调性**：可以不配图，用真实／授权素材或选择 AI 生图，并确定语气与字体类别。
4. **确认后制作**：先确认配文和逐页制卡单。有问题只回改相关步骤；通过后才制作，Figma 使用可编辑图层，也可走 SVG 出图。
5. **检查、导出，再决定是否复用**：核对图文、排版和页序；交付后可选保存风格卡或调整自己的 Skill。

## 模板样张

[在 Figma 社区打开免费模板](https://www.figma.com/community/file/1713085856252272046) → 复制到自己的草稿 → 替换文案和图片。仓库提供十套结构索引，部分版式可以用 `assets/` 中的脚本在 Figma 重建，其他版式可从社区复制或按结构搭建。脚本运行于 Figma Plugin API 环境，不是 Node.js 命令。

![真实模板：霓蓝斜屏与冰透展台的封面和内页对照](docs/images/template-preview.png)

[下载双语封面](docs/images/github-cover.png) · [看三种内容如何选版式](docs/images/layout-examples.png) · [模板索引](references/templates.md) · [制作与导出规范](references/production.md)

## 文件与署名

- [SKILL.md](SKILL.md)：中文主入口；[英文工作流](references/SKILL.en.md)：对应英文规则与参考文件。
- `assets/`：Figma 模板构建脚本；`docs/images/`：发布封面、流程图和样张。
- 设计与制作：**@泽泽叽叽叽**。预览图片用于展示；复用社区样张时，请换成你有权使用的图片。

## 开源协议

Skill 源文件、脚本和文档采用 [MIT](LICENSE)。`docs/images/` 下的封面、样张和其他展示图不纳入 MIT；见 [展示素材说明](docs/images/NOTICE.md)。Figma 社区资源的使用条款以该社区资源页为准。
