# RedNote Sharing Cards

[简体中文](README.md) · [Quick start](#quick-start) · [Workflow](#workflow) · [Figma Community templates](https://www.figma.com/community/file/1713085856252272046)

![RedNote Sharing Cards artboard gallery with actual cover and inner-page layouts](docs/images/artboard-gallery.png)

Turn an article, tutorial screenshots, or a case study into a Xiaohongshu (RedNote) post and a set of **editable 3:4 cards**. Plan the page sequence before settling on a visual style, and approve the copy before anything is produced.

- **Copy only:** skip Figma and deliver the approved caption.
- **Flexible layouts:** use your own master, pick an existing template, or design a new one. Reading structure and style are separate choices.
- **Approval before production:** confirm the caption and per-page plan before opening or writing to Figma or generating images. The skill never publishes automatically.
- **No Figma MCP:** choose to connect through your host or create standalone 1080 × 1440 SVGs, with PNG exports as needed.

## See the templates in action

![Four actual layouts for tutorials, comparisons, visual evidence, and personal takes](docs/images/skill-in-action.png)

Choose how the reader should move through the content before deciding how the cards should look.

## Quick start

1. Download and extract the repository. Import the entire folder containing `SKILL.md` as `figma-sharing-cards` in a host that supports Agent Skills. Keep both `references/` and `assets/`.
2. Describe the materials, audience, and deliverables. Chinese is the default. English messages or an explicit request for English cards route to the English workflow.
3. For Figma output, use your host’s official Figma MCP authorization flow. Do not send a token to the assistant.

> Use the RedNote Sharing Cards skill to turn this tutorial and my screenshots into four 3:4 cards. Reuse my master if possible. Show me the caption and per-page plan before producing any artwork.

## Workflow

![Landscape workflow: preflight, planning, approval, production, and optional style reuse](docs/images/workflow-en-landscape.png)

[Chinese landscape](docs/images/workflow-zh-landscape.png) · [Chinese portrait](docs/images/workflow-zh-portrait.png)

The skill checks the delivery route, asks about your master, separates reading structure from visual style, and plans imagery and typography. After approval, it builds cards in Figma or SVG, checks layout, and exports the agreed files. You can opt in to saving a style card or updating your own skill afterward.

## Templates and credits

[Open the free Figma Community library](https://www.figma.com/community/file/1713085856252272046) and duplicate the resource to your drafts before editing. Some layouts can also be rebuilt with the bundled scripts in the Figma Plugin API environment, not with Node.js.

![Examples of real cover and inner-page layouts from the template library](docs/images/template-preview.png)

[Download the bilingual cover](docs/images/github-cover.png) · [Template index](references/templates.en.md) · [Production and export](references/production.en.md) · [English skill workflow](references/SKILL.en.md)

Designed by **@泽泽叽叽叽**. Preview imagery is for illustration; use imagery you have rights to in your own cards.

## License

The skill source, scripts, and documentation are available under the [MIT License](LICENSE). The cover, samples, and other display images in `docs/images/` are excluded; see the [visual assets notice](docs/images/NOTICE.md). The Figma Community resource is subject to the terms applicable to its Community listing.
