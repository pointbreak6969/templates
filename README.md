# Restaurant templates

A Next.js app that does two things:

1. **Demo templates** — `/templates/template1` … `/templates/template7` render each template with built-in sample data (`src/shared/umarella-demo.ts`).
2. **Live preview** — `/templates/templateN/<slug>` renders the same template with data fetched from the Umarella public API for that restaurant slug. Add `?api=<origin>` to fetch from a custom API origin.

`/` is just an index linking to the templates. Template 7 uses the CaterServ
reference styling, with its images copied to `public/template7/`.

```bash
npm run dev
```

## Layout

- `src/app/templates/templateN/` — routes (demo pages + `[slug]` live preview)
- `src/templates/templateN/` — template components, data mapping, fonts, theme
- `src/templates/live-preview.tsx` — shared live-preview route helper
- `src/shared/` — API types, client, sample data, helpers
