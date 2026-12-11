# Production & Connection Guide: Figma MCP / Direct SVG (English)

Enter this stage ONLY after the user approves the Step 05 post copy and page-by-page card plan. Never probe files, write to canvas, or generate images beforehand.

## 1. Environment Pre-Check & Routing

```text
if Step 00 confirmed the Figma MCP track:
    1. Load the host's `figma-use` skill first (if available) and follow its Plugin API rules
       (return structured JSON, 0-1 RGB colors, 100 KiB request cap, no large Base64 blobs, return createdNodeIds/mutatedNodeIds)
    2. Verify read / write / export permissions; if read-only, explain the limit and offer switching to a writable draft or SVG
    3. Never ask for, print, save, or copy tokens across clients; never bundle MCP configs or auto-install third-party tools
else (no local Figma MCP or user chose direct output):
    Jump to Section 4 "SVG Direct Output Spec"
```

## 2. Template Setup & Script Execution

- **User-supplied Figma master**: verify access and exact node IDs first, duplicate the page/frame, and edit only the duplicate.
- **Bundled rebuild scripts** (run in Figma Plugin API such as `use_figma`, **NOT Node.js**; set `const LANG = "en"` at top for English placeholder copy & layer names):
  - `01–04`: [build-figma-templates.js](../assets/build-figma-templates.js)
  - `08–09`: [build-figma-editorial-templates.js](../assets/build-figma-editorial-templates.js)
  - `10`: [build-figma-material-template.js](../assets/build-figma-material-template.js)
  - `05–07` & custom layouts: build with `use_figma` following [Template Index (EN)](templates.en.md), or duplicate from the Figma Community library.
- **Text Wrapping & Mobile Readability Floors (1080×1440)**: every heading, lead, and body text node must set an explicit width and `textAutoResize = "HEIGHT"` before assigning long copy — never leave default `WIDTH_AND_HEIGHT` single-line overflow. Enforce mobile floors: **cover headline ≥ 96px (max 2 lines)**, **body copy ≥ 34–36px**, **captions/badges/page numbers ≥ 24–28px**; shorten or split pages rather than shrinking below the floor.
- **Screenshot Framing**: wrap UI/product screenshots with 12–16px rounded corners, 1–2px subtle border, soft shadow, and optional minimal browser/device chrome; never stretch or crop out key action context.
- **Local Images into Figma Slots**: Figma Plugin API cannot read local disk paths directly, and `use_figma` requests are capped at 100 KiB (do not inline large Base64 payloads). Unless the host provides a dedicated image-upload channel, keep clearly named image placeholder layers (e.g., `Hero Slot | Replace Image`) and return their node IDs so the user can drop images in cleanly. Never flatten an entire preview screenshot as a fake editable design.

## 3. Dynamic Font-Category Matching & Missing-Font Protocol

Do not hardcode a single required font family, and never crash or silently swap when fonts are missing. Match dynamically by the Step 04 visual category:

| Font Category | Best For | Priority Candidate Pool (filtered by host availability) |
|---|---|---|
| **Sans-serif** | Tutorials, UI labs, step guides, modern knowledge cards | Noto Sans SC / PingFang SC / Source Han Sans SC / Alibaba PuHuiTi / Inter |
| **Serif** | Editorial magazine, deep essays, objects & culture | Noto Serif SC / Songti SC / Source Han Serif SC / STSong / Georgia |
| **Rounded** | Casual lifestyle, friendly checklists, light memos | YouYuan / ZCOOL QingKe HuangYou / M PLUS Rounded 1c / Quicksand / Nunito |
| **Handwriting** | Journal feel, personal annotations, expressive accents | Kaiti SC / STKaiti / LXGW WenKai / Ma Shan Zheng / Figma Hand / Caveat |
| **Monospace (optional)** | Page numbers, step badges, metadata tags | IBM Plex Mono / JetBrains Mono / Roboto Mono / SF Mono |

**Execution Protocol**:
1. Run `await figma.listAvailableFontsAsync()` (built into all 3 bundled scripts).
2. If the requested category has no available match, the script returns `status: "NEED_FONT_CONFIRMATION"` with `missingRoles` and `availableByCategory` rather than throwing.
3. **Pause canvas writes**, explain which font category is missing and list available candidates to the user, and ask whether they accept an alternative. Once confirmed, pass their choice via `FONT_OVERRIDES` and re-run.
4. Re-check line wrapping and the returned `overflow` array after any font substitution.

## 4. SVG Direct Output Spec

When Figma MCP is unavailable or the user selects SVG, emit one standalone `1080 × 1440` SVG per card:

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
  <!-- Safe margins: left/right >= 64px, top >= 60px, bottom >= 72px -->
  <defs>
    <style>
      .sans  { font-family: "Inter", "PingFang SC", "Noto Sans SC", sans-serif; }
      .serif { font-family: "Georgia", "Songti SC", "Noto Serif SC", serif; }
      .round { font-family: "Quicksand", "Nunito", "YouYuan", sans-serif; }
      .hand  { font-family: "Caveat", "Kaiti SC", "LXGW WenKai", cursive; }
    </style>
  </defs>
  <rect width="1080" height="1440" fill="#FAF6E8" />
  <!-- Keep editable <text>/<tspan>; no <script>, no remote auth URLs, no heavy filters -->
</svg>
```

- Document font dependencies; if the chosen category is missing locally, ask the user before falling back.
- Run the bundled zero-dependency script [render_svg.mjs](../scripts/render_svg.mjs) for static checks, batch PNG rendering, and contact-sheet inspection:
  ```bash
  # Static compliance checks only (viewBox, no <script>/external URLs, min font-size floor)
  node scripts/render_svg.mjs ./cards-svg --check-only

  # Batch-export PNGs and compose preview-sheet.png (auto-detects resvg / rsvg-convert / Chrome)
  node scripts/render_svg.mjs ./cards-svg --out ./cards-png --sheet
  ```
- Inspect rendered PNGs or `preview-sheet.png` visually; **XML syntax validity alone is NOT acceptance**.
- Note to the user: SVGs can be dragged into Figma manually, but native Auto Layout behavior is not guaranteed.

## 5. Pre-Delivery Checklist

- [ ] Validate Cover + 1 representative Body card first before expanding the full deck
- [ ] Inspect at mobile reading width: clear hierarchy, safe margins, readable sizes
- [ ] Confirm zero overflow (`overflow: []` from script or visually verified PNG)
- [ ] Match visuals 1-to-1 with captions; keep comparison aspect ratios consistent; never stretch UI screenshots
- [ ] Number exported files sequentially (`01-cover.png`, `02-body.png`, ...); never claim failed exports as delivered
