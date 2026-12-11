<div align="center">

# RedNote Sharing Cards · 小红书分享卡片

**Turn an article, screenshots, or case study into native, editable 3:4 Figma sharing cards — or standalone SVGs/PNGs when Figma MCP is unavailable.**

[简体中文](README.md) · [30-Second Start](#30-second-start) · [Workflow](#workflow) · [Templates](#templates) · [Figma Community Library](https://www.figma.com/community/file/1713085856252272046)

[![Validate Skill](https://github.com/chechcklian-jpg/figma-sharing-cards/actions/workflows/validate-skill.yml/badge.svg)](https://github.com/chechcklian-jpg/figma-sharing-cards/actions/workflows/validate-skill.yml)
![MIT License](https://img.shields.io/badge/License-MIT-4b8060?style=flat-square)
![Agent Skill](https://img.shields.io/badge/Agent-Skill-111111?style=flat-square)
![Figma MCP & SVG](https://img.shields.io/badge/Output-Figma%20MCP%20%7C%20SVG-2E48D9?style=flat-square)
![Bilingual](https://img.shields.io/badge/Lang-中文%20%7C%20English-766ba0?style=flat-square)

</div>

![RedNote Sharing Cards artboard gallery with actual cover and inner-page layouts](docs/images/artboard-gallery.png)

### One-Line Install

```bash
npx skills add https://github.com/chechcklian-jpg/figma-sharing-cards
```

> If this Skill helps you, feel free to ⭐ Star [figma-sharing-cards](https://github.com/chechcklian-jpg/figma-sharing-cards). If you have GitHub CLI installed, you can also voluntarily run `gh api -X PUT user/starred/chechcklian-jpg/figma-sharing-cards` after confirmation (never executed automatically).

## Why This Skill?

Plan the narrative sequence first, approve the caption and on-card copy once, and deliver **1080 × 1440 (3:4) editable cards** instead of one-shot throwaway bitmaps.

| Dimension | This Skill (Figma MCP + SVG Fallback) | Pure AI Image Skills | HTML-to-PNG Skills |
|---|---|---|---|
| **Post-editing** | **Native editable Figma layers** for effortless tweaks | Fixing one typo often requires re-rolling the image | Requires editing HTML/CSS and re-rendering |
| **Typography stability** | Dynamic font-category matching (Sans/Serif/Rounded/Handwriting) + fixed-width auto-wrap | Occasional garbled text | Depends on browser/CSS layout |
| **Template reuse** | Reuses your own Figma master first, or 10 curated reading structures + Community library | Hard to match a strict personal system | Requires custom HTML templates |
| **No-Figma fallback** | Standalone 1080×1440 SVGs + bundled zero-dep `render_svg.mjs` batch PNG & contact-sheet script | Image API only | Requires local browser runtime |

- **Preflight first:** checks local Figma MCP availability upfront without touching any canvas; copy-only requests take a direct fast path.
- **Structure decoupled from skin:** asks whether you already have a master, separates reading structure from visual skin, and supports fast-track overrides for experienced users.
- **Approval before production:** combines post copy and per-page plan in one review gate with mobile readability floors and platform compliance checks; never auto-publishes.

## See the Templates in Action

![Four actual layouts for tutorials, comparisons, visual evidence, and personal takes](docs/images/skill-in-action.png)

Choose how the reader should move through the content before deciding how the cards should look.

## 30-Second Start

### Option 1: One-Line Cross-Agent Install (Recommended)

Works with Claude Code, Codex, Cursor, Antigravity, Trae, and other Agent Skills hosts. **Installs only the clean ~55 KB `skills/figma-sharing-cards/` package (excluding display images):**

```bash
npx skills add https://github.com/chechcklian-jpg/figma-sharing-cards
```

### Option 2: Claude Code Plugin Marketplace

```bash
/plugin marketplace add chechcklian-jpg/figma-sharing-cards
/plugin install figma-sharing-cards@figma-sharing-cards
```

### Option 3: Ask Your AI Agent or Download Clean Release ZIP

- **Paste to your AI agent:**
  > Please install `skills/figma-sharing-cards` from https://github.com/chechcklian-jpg/figma-sharing-cards into my global skills directory and verify `SKILL.md`, `references/`, `assets/`, and `scripts/` are present.
- **Manual download:** Grab the clean `figma-sharing-cards-v1.2.zip` from [Releases](https://github.com/chechcklian-jpg/figma-sharing-cards/releases) and import the extracted `figma-sharing-cards` folder into your host.

### Example Prompts

Chinese is the default; English prompts or an explicit request for English cards automatically route to the full English workflow (`references/SKILL.en.md`):

> Use figma-sharing-cards to turn this browser-extension tutorial and my screenshots into four 3:4 cards. Reuse my Figma master if possible. Show me the caption and per-page plan before producing any artwork.

For copywriting only:

> Use figma-sharing-cards for post copy and per-page card copy only — skip Figma.

## Workflow

![Landscape workflow: preflight, planning, approval, production, and optional style reuse](docs/images/workflow-en-landscape.png)

[Chinese landscape](docs/images/workflow-zh-landscape.png) · [Chinese portrait](docs/images/workflow-zh-portrait.png)

1. **00–01 Preflight & Purpose:** copy-only takes the fast track; card production checks local Figma MCP availability first (no early canvas reads/writes) and clarifies audience & scope.
2. **02 Master Check & Reading Structure:** asks if you already have a master; otherwise choose known templates or build from scratch while keeping structure separate from visual style.
3. **03–04 Imagery, Tone & Typography:** pick typography-only, real screenshots, licensed assets, or AI generation (with Image-1 anchor chain & saved prompt files); choose font category dynamically and ask before substituting missing fonts.
4. **05 Combined Review Gate:** approve post copy + per-page card plan in one pass, verified against readability floors and platform rules; revise locally if declined.
5. **06–07 Build, Inspect & Optional Reuse:** deliver native Figma layers or run `scripts/render_svg.mjs` for batch PNGs + `preview-sheet.png` contact sheet; optionally save a lightweight Style Card afterward.

## Templates

[Open the free Figma Community library](https://www.figma.com/community/file/1713085856252272046) → duplicate to your drafts → replace copy and imagery. Ten reading structures are indexed, and selected layouts can be rebuilt natively via the Figma Plugin API (`use_figma`).

<p align="center">
  <img src="docs/images/template-preview.png" width="48%" alt="Examples of real cover and inner-page layouts" />
  <img src="docs/images/layout-examples.png" width="48%" alt="How three different content types map to layouts" />
</p>

[Download bilingual cover](docs/images/github-cover.png) · [Template index (EN)](skills/figma-sharing-cards/references/templates.en.md) · [Production & export guide (EN)](skills/figma-sharing-cards/references/production.en.md) · [English skill workflow](skills/figma-sharing-cards/references/SKILL.en.md) · [Changelog](CHANGELOG.md)

## Repository Structure

```text
figma-sharing-cards/
├── skills/figma-sharing-cards/       # Clean Agent Skill package (~55 KB)
│   ├── SKILL.md                      # Bilingual entry point & language router
│   ├── references/                   # Full zh/en references (templates, card plan, production, editorial, image/style)
│   ├── assets/                       # 3 Figma Plugin API template scripts (zh/en + dynamic font matching)
│   └── scripts/render_svg.mjs        # Zero-dep SVG compliance check + batch PNG & contact-sheet renderer
├── .claude-plugin/marketplace.json   # Claude Code plugin marketplace manifest
├── .github/workflows/                # Automated skill-validator & script regression CI
├── tests/test-figma-scripts.mjs      # Offline Mock Figma API & SVG validator tests
├── docs/images/                      # Display visuals for GitHub README only (excluded from Skill package)
└── LICENSE                           # MIT License
```

## Good to Know Before Using

- **Security & Auth:** Connect Figma exclusively through your host's official Figma MCP / OAuth flow. Never paste tokens to the assistant; the skill never auto-publishes or auto-stars repos.
- **Evidence Integrity:** Never fabricate real product screenshots or test metrics with AI imagery. SVGs can be dragged into Figma manually, though native Auto Layout behavior is not guaranteed.
- **Script Runtimes:** `assets/build-figma-*.js` execute inside Figma's Plugin API (e.g., `use_figma`), not Node.js; `scripts/render_svg.mjs` runs in Node.js and auto-detects `resvg`, `rsvg-convert`, or headless Chrome.

## Credits & License

- **Designed by:** **@泽泽叽叽叽**. Preview imagery is for demonstration; replace sample imagery with assets you have rights to use.
- **License:** Skill source, scripts, and documentation are licensed under the [MIT License](LICENSE). Visual display assets in `docs/images/` are excluded from MIT; see [visual assets notice](docs/images/NOTICE.md). The Figma Community library follows its Community listing terms.
