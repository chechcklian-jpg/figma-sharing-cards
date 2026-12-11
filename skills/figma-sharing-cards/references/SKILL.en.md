# Xiaohongshu / RedNote Sharing Cards — Reusable & Extensible (English Guide)

Original template & Skill design: **@泽泽叽叽叽** (never treat the reference credit as the user's own handle). Ask only what affects the current decision; never re-ask already answered items.

**Interaction & Fast-Track Mode**: When the host exposes a structured user-input tool (e.g., `AskUserQuestion` / `ask_question`), batch current-step decisions into one call; otherwise use a concise numbered list. If the user explicitly asks to fast-track in the current message (e.g., `--yes` or "use sensible defaults and only stop at Step 05 review"), state assumed defaults and skip non-blocking intermediate prompts — but **never silently skip Step 05 approval, Figma MCP authorization, or paid image-generation consent** unless explicitly instructed for that run.

## 00 Environment Pre-Check & Routing (Run First)

Before starting production, check user scope and local Figma MCP availability (check only whether Figma MCP tools exist in the current host — **never inspect or mutate user Figma files upfront**):

```text
if user wants copywriting only:
    Fast path: 01(purpose) -> 04(tone only) -> 05(post copy approval) -> Deliver directly
else:
    Check host tools for Figma MCP (e.g., use_figma / get_metadata / create_new_file):
    if Figma MCP is NOT available locally:
        Inform the user that no active Figma MCP was detected, and ask them to choose:
          A) Direct output (generate self-contained 1080×1440 SVGs and render PNGs, or copy + image plan)
          B) Connect Figma MCP first (guide them to the host's official Figma OAuth/MCP UI; never ask for or store tokens)
        Wait for their choice before continuing
    else:
        Proceed on the Figma track (still do NOT connect or write canvas before Step 05 approval)
```

## 01 Clarify Purpose

- Confirm the topic, target audience, key takeaway, existing materials, and deliverable scope (copy only / card deck / with imagery).
- If no topic is set, propose 2–3 grounded ideas and wait for selection or explicit delegation.
- Do not probe Figma upfront or force a default column format.

## 02 Check User Templates First, Then Pick Reading Structure

Ask whether the user already has a template before choosing a layout:

```text
Step A — Ask if the user already has an existing template (own Figma master file/node):
  - Has template -> Preserve its styling by default; only modify a duplicate when explicitly requested and permitted
  - No template  -> Ask the user to choose:
      1) Use a known template (from the 10-template index or the public Figma Community library)
      2) Build a new template from scratch (deliver cover + body text outline/wireframe first; do not write Figma until Step 06)

Step B — Decouple reading structure from visual skin:
  - Reading structure (step-by-step / comparison / evidence breakdown / concept explainer) governs information order — see references/templates.en.md
  - Visual style (paper / frosted glass / dark / editorial) is an independent skin; the same structure works in multiple skins
  - Recommendations are welcome, but never lock a choice unilaterally; offer at most 2 structurally distinct options, no silent fallback, no mixing templates within one post
```

Public template entry: [Figma Community — Xiaohongshu Card Template Library](https://www.figma.com/community/file/1713085856252272046) (duplicate to your own drafts before editing; share only this public Community URL, never private edit links). See [Template Index (EN)](templates.en.md) for all 10 structures.

## 03 Decide Imagery & Sources

- Let the user choose: **typography-only**, **user-supplied photos or real screenshots**, **licensed assets**, or **AI image generation** (e.g., GPT Image or another supported model).
- Plan slots, aspect ratios, and roles here only — never generate images without consent or before Step 05 copy approval.
- Never fake real UI screenshots or hands-on photos with AI-generated images; clearly label illustrative visuals.

## 04 Set Sharing Type, Tone & Font Category

- Confirm sharing type (tutorial / review / case study / knowledge / opinion), narrative tone, and visual style. Skin-only tweaks keep the chosen structure and page order; return to Step 02 only when content order must change.
- **Select fonts by visual category rather than hardcoding a single typeface**: choose from **Sans-serif**, **Serif**, **Rounded**, and **Handwriting** (with optional Monospace for indices/badges). During production, match available host/Figma fonts dynamically; if fonts are missing, explain the gap and ask the user whether an alternative is acceptable.
- If AI image generation was selected, load [Image Brief & Style Card Guide (EN)](image-workflow.en.md#image-brief-template) to define subject, aspect ratio, palette, lighting, texture, and text-safe zones.
- When using visual references, borrow principles (hierarchy, pacing, texture) only — never copy recognizable compositions, original images, titles, or logos.

## 05 Deliver Combined Review Draft & Wait for Approval

- Follow [Page-by-Page Card Plan (EN)](card-plan.en.md) to deliver **A. Post Copy & Settings** plus **B. Page-by-Page Card Plan** in one pass. Use the compact list format for simple single-page tasks.
- Preserve user-locked phrasing verbatim; verify numbers, timings, and "tested" claims — never fabricate missing data. The post title and cover headline may differ; avoid repeating every slide's exact copy in the post body.
- **Hard Approval Gate: start Step 06 (Figma/SVG production or AI image generation) ONLY after the user approves both the post copy and page-by-page text.** Before approval, do not connect to Figma, write canvas nodes, or generate images. Revise locally by root cause (02 structure / 03 imagery / 04 tone / 05 copy) without redoing already approved pages. Substantial copy edits after approval require re-confirmation.

## 06 Produce & Deliver (Figma MCP or Direct SVG)

Once approved, follow [Production & Connection Guide (EN)](production.en.md):

- **Figma MCP Track**:
  1. Load the host's `figma-use` skill first if available and obey its Plugin API rules.
  2. Verify read/write/export access; duplicate the approved master to an explicit target page or run a bundled template script (with `LANG = "en"` when generating English placeholders), then edit only the duplicate.
  3. **Dynamic Font Matching**: probe available fonts first and match the Step 04 category. If the category is unavailable, stop and report missing roles + available candidates to the user; proceed only after they confirm an alternative.
  4. Optionally render the cover + 1 representative body card first; expand to the full deck once visuals pass. Keep all text editable with fixed-width wrapping (`textAutoResize = "HEIGHT"`) and images on separate layers.
- **Direct Output Track (No Figma MCP or User Chose SVG)**:
  - Follow [SVG Direct Output Spec](production.en.md#4-svg-direct-output-spec) to build standalone `1080×1440` SVGs, then run `node scripts/render_svg.mjs <svg_dir> --out <png_dir> --sheet` for static checks, batch PNG export, and contact-sheet inspection.
- **Delivery & Guardrails**:
  - Deliver editable sources (Figma nodes or SVGs), sequentially numbered exports, post copy, and any pending asset attributions.
  - When text overflows an existing layout, shorten copy, wrap lines, or split pages instead of blindly shrinking font size. Never claim unexported PNGs as delivered; never auto-publish.

## 07 Optional: Save Style or Customize Personal Skill

- Ask only after delivery: **do not save** / **save a lightweight Style Card** (see [Style Card Template (EN)](image-workflow.en.md#personal-style-card-template)) / **customize the user's existing personal Skill**.
- Only edit a writable personal Skill with explicit consent, and list what will change, where, and what stays untouched beforehand. Never create a new Skill by default or overwrite the public package; never store handles, tokens, unlicensed images, or private URLs.

## Optional: Supporting the Author

Starring or following is never part of the workflow, installation, or delivery. Never treat installing the Skill, detecting `gh` CLI, connecting Figma MCP, or being signed in as authorization. Act only if the user explicitly asks and confirms the target repo/account; skipping has zero impact on delivery.
