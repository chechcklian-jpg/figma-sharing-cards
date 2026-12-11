# Changelog

## v1.2 (2026-12-11)

### 仓库工程化与分发升级 / Distribution & Engineering
- **双层纯净结构**：将纯净 Skill 迁入 `skills/figma-sharing-cards/`（约 55 KB，`skill-validator --strict` 0 errors / 0 warnings），与仓库根目录 `README`、`docs/images/`、`LICENSE` 彻底解耦。
- **跨端一键安装**：新增 `.claude-plugin/marketplace.json` 支持 Claude Code 插件市场安装，兼容 `npx skills add chechcklian-jpg/figma-sharing-cards`，并产出纯净 Release 安装包。
- **自动化 CI 与回归测试**：新增 `tests/test-figma-scripts.mjs` 与 `.github/workflows/validate-skill.yml`，每次提交自动验证 Skill 规范、3 个 Figma 脚本（中/英、缺字交互、重名幂等、定宽换行）及 SVG 静态校验。
- **双语 README 升级**：补齐与 AI 生图 / HTML 方案的差异化对比表、30 秒三种安装方式、并排竖图排版、目录树与使用边界说明。

### Skill 内核升级 / Skill Capabilities
- **新增零依赖 SVG 批量渲染与体检脚本**：`scripts/render_svg.mjs` 支持静态红线检查（`viewBox`、禁 `<script>`/外链、字号底线）、自动探测 `resvg` / `rsvg-convert` / Chrome Headless 导出 PNG 及 `--sheet` 总览拼图。
- **固化小红书字号底线与平台防限流红线**：1080×1440 下封面标题 ≥ 96px、正文 ≥ 34–36px、注释 ≥ 24–28px；图内禁放二维码/外链/微信号，避开绝对化违禁词。
- **增强 AI 生图与截图规范**：多页生图引入首图锚定一致性链 + Prompt 落盘复现；教程截图明确圆角、描边、投影与可选窗口顶栏美化规范。
- **交互自适应与熟手快通**：支持宿主结构化提问工具批量合并提问，并支持明确指令下快通中间非阻塞步骤。

## v1.1 (2026-12-11)
- 新增第 `00` 步 Figma MCP 预检与无 MCP 分流路由、第 `02` 步先问母版决策树。
- 全面升级为中英双语版（双语触发描述 + 完整英文文档 + 双语 Figma 构建脚本）。
- 重构 3 个 Figma 模板构建脚本：按无衬线/有衬线/圆体/手写体动态匹配字体（缺字优雅返回确认清单）、定宽自动换行（`textAutoResize = "HEIGHT"`）、重名幂等与 `absoluteBoundingBox` 溢出检测；移除损坏脚本与大体积冗余预览图。
