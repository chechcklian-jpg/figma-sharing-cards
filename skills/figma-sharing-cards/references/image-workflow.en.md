# Image Brief, Personal Style Card & Targeted Revision Guide (English)

Load this reference on demand only: during Step 03/04 when **AI image generation** is chosen, Step 05 when **targeted revisions** occur, or Step 07 when **saving a personal style**.

## Image Brief Template

Include this brief with the Step 05 review draft only when the user consented to AI image generation; execute only after approval:

```markdown
### Image Generation Brief (Run After Approval)
- **Target Page & Slot**: <e.g., 01 Cover Hero Slot>
- **Subject**: <primary object, angle, and composition>
- **Aspect Ratio**: <e.g., 3:4 portrait / 4:3 inset>
- **Style & Lighting**: <palette, material feel, light direction, mood>
- **Text-Safe Zone**: <e.g., keep top 35% clean and low-contrast for title; no text inside generated image>
- **Forbidden Elements**: <e.g., third-party logos, unlicensed portraits, fake UI text>
- **Model**: <user-confirmed model, e.g., GPT Image>
```

- If the chosen model is unavailable or requires new billing/quota/private asset permission, pause and let the user choose (leave blank slot / switch model / supply own image) — **never silently switch platforms**.
- Never replace real product screenshots or test data with generated visuals.
- **Series Anchor Chain & Prompt Persistence**:
  1. Before invoking any image backend, save each card's final prompt to its own file in the task workspace (e.g., `prompts/01-cover.md`, `prompts/02-body.md`) for reproducibility and targeted retries.
  2. For multi-page series, follow the **Image-1 anchor chain**: generate Card 1 first to lock palette, lighting, and texture, then pass Card 1 as a style reference when generating Cards 2–N; retry only failed or rejected pages without regenerating approved ones.

## Personal Style Card Template

Output a lightweight, non-sensitive style card only when the user asks to save a style in Step 07:

```yaml
style_card:
  name: "Plum Material Poster"
  best_for: "Product appearance & material breakdowns"
  reading_structure: "Hero overview -> two detail crops -> bottom takeaway"
  font_category: "Sans-serif (headings/body) + Monospace (indices)"
  visual_palette: "Deep plum base, neon-lime accents, soft vignette; all text laid out natively in Figma/SVG"
  image_policy: "Prefer user assets; ask before each AI generation; no text baked into images"
  avoid:
    - "Third-party logos"
    - "Unlicensed portraits"
    - "Fake real-world UI screenshots"
```

- Liking a style does not imply consent to persist it or auto-generate images next time.
- Before editing a user's existing personal Skill, list **which sections will change, where, and what stays untouched**. If read-only, provide paste-ready snippets only; never overwrite the public package or store handles, tokens, or private URLs.

## Targeted Revision Routing

```text
if user rejects copy:
    Pinpoint the exact page or issue (title / tone / slide text) -> edit only that scope; preserve approved pages & locked lines
elif user rejects structure/order:
    Return to Step 02 -> update card-plan numbering -> re-confirm changed sections only
elif user rejects visuals/sample:
    Return to Step 04 (style/font category) -> fix at Step 06 sample check without re-connecting or redoing approved copy
```
