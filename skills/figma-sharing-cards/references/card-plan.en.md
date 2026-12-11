# Page-by-Page Card Plan: Combined Review Format (English)

This is the standard Step 05 review format and adds **no extra approval rounds**. Proceed to Step 06 (Figma/SVG production or consented image generation) only after the user approves this draft.

## Standard Multi-Page Template

Output directly in this structure (or use the compact format below for simple single-page tasks):

```markdown
### A. Post Copy & Base Settings
- **Post Title**: <click-worthy feed title; may differ from cover headline>
- **Post Body**: <context, narrative, and CTA; do not mechanically repeat slide copy>
- **Tags**: #tag1 #tag2 #tag3
- **Reading Structure**: <e.g., step-by-step / comparison / evidence breakdown / concept explainer>
- **Template Source**: <user master / known template ID / new from scratch>
- **Visual Style & Font Category**: <e.g., warm paper · Sans-serif (fallback: Rounded)>
- **Reference Guardrails** (only when a visual reference is provided): Borrow <hierarchy/pacing/texture>; Do NOT borrow <composition/original image/title/logo>

### B. Page-by-Page Card Plan
| Page & Role | Reader Takeaway | Exact On-Card Copy (mark locked lines) | Hero Visual / Evidence | Source, Crop & Status |
|---|---|---|---|---|
| 01 Cover | Instantly see what this guide solves | Title: <text> [LOCKED]<br>Subtitle: <text> | Result preview as focal point without fighting the title | User screenshot, sidebar cropped; Ready |
| 02 Entry | Spot where to start | Heading: <text><br>Callout: <exact button label> | Real UI entry screenshot | User-supplied, keep surrounding context; Pending |
| 03 Result | Verify the expected outcome | Heading: <text><br>Note: <text> | Real screenshot of the same action | Verified screenshot; Ready |
```

## Compact Template (Single-Page or Simple Cards)

```markdown
- **Post Copy**: Title `<...>` | Body `<...>` | Tags `<...>`
- **Settings**: Structure `<...>` | Template `<...>` | Style & Font Category `<...>`
- **01 Cover**: On-card copy `<...>` | Visual & source `<...>`
- **02 Body**: On-card copy `<...>` | Visual & source `<...>`
```

## Non-Negotiable Rules

1. **Exact On-Card Copy**: Include only the exact strings that will appear on the card (no meta commentary mixed in). Preserve user-locked sentences verbatim and tag them `[LOCKED]`.
2. **Evidence Integrity**: Name the visual focal point and state source, crop, generation need, and readiness. Never substitute AI illustrations for real screenshots or measured data; never treat `Pending` evidence as ready.
3. **No Filler Pages**: Let the material dictate page count; aim for a cover headline readable within 2 lines.
4. **Xiaohongshu / RedNote Platform Compliance Guardrails**:
   - Keep external URLs, QR codes, WeChat IDs, phone numbers, and emails out of card graphics (use "comment below" or "search keyword X" instead).
   - Avoid absolute superlatives ("best", "No.1", "only", "top-tier") in headlines and captions (ordinals like "Step 1" are fine; suggest concrete wording when source copy contains absolutes).
   - When AI-generated illustrative imagery is used, remind the user to enable the platform's AI-content disclosure when publishing.

## Approval & Targeted Revisions

Submit A and B together and ask: **"Can we approve this post copy and page-by-page text together?"**

- If the user says "revise Page 03 copy": edit Page 03 only; keep numbering, other pages, and locked lines untouched.
- If structure, imagery, or tone must change: route back to Step 02 / 03 / 04. If adding/removing pages, update the card plan numbering first and re-confirm only changed parts.
- Any substantive text change after approval requires re-confirmation before writing the canvas.
