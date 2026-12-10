# Project Rules

## Project Overview

- **Goal:** Build **five restaurant template websites** (`template1`–`template5`) inside a single Next.js App Router showcase project using **shadcn/ui** (`https://ui.shadcn.com/`) and Tailwind CSS.
- **Folder structure:**
  - `src/app/page.tsx` — Root entry/gallery page (currently still the starter template; ask the user before designing).
  - `src/app/layout.tsx` & `src/app/globals.css` — Root layout and Tailwind CSS global styles.
  - `src/app/templates/template1` … `template5` — Next.js route trees (`/templates/template1`–`/templates/template5`), each with its own `layout.tsx` and `page.tsx`.
  - `src/templates/template1` … `template5` — Non-routing template modules (sections, restaurant data, and per-template styling/themes).
  - `src/shared/` — Shared types, schemas, and helpers used across templates.
- **Current status:** Astryx has been uninstalled and we are switching to **shadcn/ui**. `template1`–`template5` route/module scaffolding is in place; `template1` home page is about to be built with shadcn/ui once setup preferences are confirmed.

## Stack & Scope

- This is a **Next.js** project (check `package.json` and read the relevant guides in `node_modules/next/dist/docs/` before writing Next.js code).

## UI Components — Use shadcn/ui (`https://ui.shadcn.com/`)

- **Always use shadcn/ui components** (`https://ui.shadcn.com/`, added via `npx shadcn@latest add ...`) instead of building base UI primitives from scratch.
- Before creating any UI element, check if shadcn/ui provides it (e.g., `Button`, `Sheet`, `Dialog`, `Card`, `NavigationMenu`, etc.) and compose with existing shadcn/ui components and Tailwind tokens.
- **Missing component rule:** If a specific use case is not covered by a shadcn/ui component, **ask the user first before writing any custom component**. Explain what is missing and propose options and wait for approval.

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
