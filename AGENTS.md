# Project Rules

## Project Overview

- **Goal:** Build **five restaurant template websites** (`template1`–`template5`) inside a single Next.js App Router showcase project using the **Astryx** design system (`@astryxdesign/core`, `@astryxdesign/theme-neutral`, pre-compiled CSS alongside Tailwind CSS).
- **Folder structure:**
  - `src/app/page.tsx` — Root entry/gallery page (currently still the starter template; ask the user before designing).
  - `src/app/layout.tsx` & `src/app/globals.css` — Root layout wrapping the app in `<Theme theme={themes[defaultThemeSlug]}>` from `src/astryx-themes.ts`, with layered Tailwind + Astryx stylesheets (`reset.css`, `astryx.css`, `theme.css`).
  - `src/app/templates/template1` … `template5` — Next.js route trees (`/templates/template1`–`/templates/template5`), each with its own `layout.tsx` and `page.tsx` (currently minimal Astryx placeholders so each template can later wrap its own theme/shell).
  - `src/templates/template1` … `template5` — Non-routing template modules (sections, restaurant data, and per-template Astryx theme customizations).
  - `src/shared/` — Shared types, schemas, and helpers used across templates.
- **Current status:** Base Astryx setup and `template1`–`template5` route/module scaffolding are in place and verified (`next build`, `eslint`, `astryx doctor`). The 5 restaurant concepts, themes, pages, and shared data models have **not** been decided yet — ask the user for their preferences before designing or building them.

## Stack & Scope

- This is a **Next.js** project (check `package.json` and read the relevant guides in `node_modules/next/dist/docs/` before writing Next.js code).

## UI Components — Use Astryx (`https://astryx.atmeta.com/`)

- **Always use prebuilt Astryx components** (`https://astryx.atmeta.com/`) instead of building custom UI components from scratch.
- Before creating any UI element, check the Astryx component catalog (`https://astryx.atmeta.com/`) and compose with existing Astryx components and tokens.
- **Missing component rule:** If a specific use case is not covered by a prebuilt Astryx component, **ask the user first before writing any custom component**. Explain what is missing and propose options (e.g., composing existing Astryx primitives vs. building a custom wrapper/component) and wait for approval.

## Architectural & Design Decisions

- **Ask before deciding:** Before making **any architectural or design decisions** (including folder structure, routing, Server/Client Component boundaries, data fetching, state management, styling/theming configuration, layout structure, visual styling, or UX patterns), **ask the user for their preferences first** instead of assuming defaults.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- ASTRYX:START -->
Astryx v0.7.22 · 178 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
