# Folio — Ring-Bound Task & Journal Notebook

An offline-first, two-page ring-bound task manager and personal journal built with vanilla HTML, CSS, and JavaScript.

## Features

- **Page-per-Task Spread**: Flip through individual task pages (`Prev Page` / `Next Page`, `←` / `→`, or touch swipe) with a 3D page-turn animation and subtle Web Audio paper-rustle sound.
- **Custom Lists & Filtering**: Create color-coded lists, filter by list, status, or priority, and search across task titles, sub-steps, notes, and journal entries (`/`).
- **Interactive Action Steps**: Checkable sub-steps with a progress bar on every task page.
- **Ruled Journaling, Prompts & Attachments**: Reflection prompts, ruled journal writing area, writing location tag, page stickers, and compressed Polaroid photo attachments stored in IndexedDB.
- **Cover & Paper Themes**: Choose from 5 binder cover colors (`Sky Blue`, `Sage Linen`, `Warm Leather`, `Blush Rose`, `Charcoal`) and 4 paper styles (`Ruled Lines`, `Dot Grid`, `Blank Cream`, `Evening Ink`).
- **Calendar & Weekly Review**: Interactive monthly activity calendar and auto-compiled 7-day digest with one-click copy.
- **Local-First + Optional Cloud Sync**: Automatic `localStorage` + `IndexedDB` persistence, JSON export/import, and optional Supabase Auth/Postgres sync (see `supabase-schema.sql`).

## Run Locally

Open `index.html` in a browser or serve the folder with any static HTTP server:

```bash
python -m http.server 4173
```

Then visit `http://localhost:4173`.
