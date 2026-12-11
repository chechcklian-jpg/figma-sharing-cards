# Template Index & Layout Guide (English)

All templates use the `1080 × 1440` (3:4 portrait) Xiaohongshu / RedNote card ratio. **Reading structure determines the match; visual style and color palette can be swapped independently.** No private Figma edit links are bundled; for visual browsing or direct duplication, use the public [Figma Community — Xiaohongshu Card Template Library](https://www.figma.com/community/file/1713085856252272046) or the [GitHub Artboard Gallery](https://github.com/chechcklian-jpg/figma-sharing-cards/blob/main/README.en.md#see-the-templates-in-action).

## 1. Choose Reading Structure Before Visual Skin

| Reader's Goal | Reading Structure | Typical Use Cases | Reference Templates |
|---|---|---|---|
| Follow along | End result → numbered steps → verifiable outcome | Setup guides, workflows, tutorials | `03` / `09` |
| Make a choice | Shared condition → side-by-side comparison → one-line takeaway | Redesigns, tool comparisons, A/B reviews | `04` |
| Verify a claim | Claim → hero visual/evidence → targeted callouts | UI walkthroughs, material studies, breakdowns | `02` / `06` / `10` |
| Grasp a concept | One-line explanation → example → how to apply | Concept notes, frameworks, curated indexes | `01` / `05` / `08` |

A plugin tutorial and a plugin review can share a dark skin while using different structures (steps vs. evidence/comparison). Conversely, the same step structure works in electric blue, paper, or frosted glass. Keep a chosen master's styling by default unless the user explicitly asks to restyle a duplicate.

## 2. Ten-Template Structure & Script Index

| ID & Name | Reader's Task | Body Slots & Asset Notes | Suggested Font Category | Local Rebuild Script |
|---|---|---|---|---|
| `01 Field Notes` | Understand one concept | Lead explanation + 2–3 points (`short takeaway + detail`), airy warm-paper grouping | Sans-serif / Rounded | [build-figma-templates.js](../assets/build-figma-templates.js) |
| `02 Interface Lab` | Locate an entry & see result | Lead + 1 focused UI screenshot + 2 action/result callouts; screenshots first | Sans-serif + Mono | [build-figma-templates.js](../assets/build-figma-templates.js) |
| `03 Step Studio` | Follow steps in order | Lead + step number + action + verifiable output; continue numbering across pages | Sans-serif + Mono | [build-figma-templates.js](../assets/build-figma-templates.js) |
| `04 Case Review` | See differences & trade-offs | Comparison premise + equal-size left/right comparison + 1 note per side | Sans-serif / Serif | [build-figma-templates.js](../assets/build-figma-templates.js) |
| `05 Blue Archive` | Scan scope & resource entries | Electric-blue gradient header + 3-line index; categorized directory body | Sans-serif + Mono | None (build from structure or Community library) |
| `06 Neon Screen` | Spot one crisp UI action | Dark gradient + tilted cover screen; straight unrotated body screenshot + 2 notes | Sans-serif + Mono | None (build from structure or Community library) |
| `07 Frosted Stage` | See the final output first | Ice-blue frosted frame & floating tags; upright hero visual + 2 notes on body | Sans-serif / Rounded | None (build from structure or Community library) |
| `08 Field Route` | Follow three stops on a route | Print-poster cover + 3-stop schematic; body splits each stop into observe/record | Sans-serif / Serif | [build-figma-editorial-templates.js](../assets/build-figma-editorial-templates.js) |
| `09 Memo Receipt` | Turn scattered tips into actions | Tilted receipt cover; 3 ordered memo slips on body, one action per slip | Sans-serif / Handwriting accent | [build-figma-editorial-templates.js](../assets/build-figma-editorial-templates.js) |
| `10 Material Study` | Inspect two details from one hero | Dark plum cover with 1 hero visual; body crops 2 details + bottom takeaway bar | Sans-serif + Mono | [build-figma-material-template.js](../assets/build-figma-material-template.js) |

**Tie-breaking examples:**
- "Teach me to install a browser extension in 3 steps": goal is following steps → `03` (screenshots are step evidence, not `02`).
- "Show where this plugin changes the UI": focus is entry point & UI change → `02`.
- "Compare before/after website redesign": focus is comparison → `04`.
- "Explain why whitespace matters": no sequential actions needed → `01`.

## 3. Extended Structures

- **Editorial Magazine Style (Object Journal)**: see [Editorial Sample Guide (EN)](editorial-sample.en.md) (`Overview → Close Observation → Try-It Checklist`, **Serif** primary typography, warm-paper and pure-white skins).
- **Portrait Cover Trio** (duplicate from the [Figma Community Library](https://www.figma.com/community/file/1713085856252272046); no local rebuild script):

| Structure | Cover Layout | Best For | Suggested Font Category |
|---|---|---|---|
| Window Frame | Two-line display title + tilted photo | Photography tips, experience sharing | Serif / Sans-serif |
| Live Question | Arched portrait + foreground question card | Interviews, opinions, UX methods | Sans-serif / Rounded |
| Paper Chair Lab | Pure white margin + large craft-process photo | Material experiments, design cases | Serif / Handwriting accent |

> Note: Sample photos in the Community file are illustrative only — replace with assets the user has rights to use. `@泽泽叽叽叽` is the original template author's credit; do not impersonate it on final user posts.

## 4. Screenshot Framing Guidelines (for 02 / 06 / 07 UI-Heavy Cards)

- Never paste raw, hard-cropped screenshots directly onto the canvas without framing, and never stretch aspect ratios or clip essential UI context.
- Apply **12–16px corner radius**, **1–2px subtle border**, **soft drop shadow**, and optional minimal browser/device chrome with clean inner padding so real screenshots integrate naturally.
