# Folio — Ring-Bound Task & Journal Notebook

A minimalist, tactile, offline-first two-page ring-bound task manager, daily journal, calendar, and weekly timetable built with vanilla HTML, CSS, and JavaScript.

**Live App:** [folio-notebook-two.vercel.app](https://folio-notebook-two.vercel.app)

## Design Philosophy

Folio is built as a distraction-free, **100% hands-on notebook**—every new notebook starts clean with zero preloaded sample tasks, zero suggestion chips, and zero automated filler, so every line, step, block, and entry belongs to you.

## Features

- **Shelf & Custom Notebooks**:
  - Split sign-in landing view with local account sign-in or one-click **Continue as Guest**.
  - Interactive **Shelf** carousel to browse, customize, create (`+`), and open individual ring-bound notebooks.
  - 2-step notebook creation (`Name` -> `Customize`) opening straight into a fresh `Page 1 of 1`.
- **Tactile Two-Page Spread (`Pages`)**:
  - **One task per spread**: flip pages with **Prev / Next Page**, `←` / `→` keys, touch swipe, or by **dragging the bottom-right page corner** (snaps past 35%).
  - Smart blank-page drafting: clicking **Next Page** on the last page opens a fresh blank draft page and automatically cleans it up if you leave it untouched.
  - **Lined Action Steps & Notes**: checkable sub-steps with ink-drawn completion strikes, progress meter, priority & due date selectors, and ruled margin notes.
  - **Journal, Reflection & Media**: unique per-page reflection quotes, ruled journal pad with timestamps, writing location tag, mood badge, washi-taped Polaroid photo uploads/clipboard paste (`IndexedDB`) with full-screen lightbox viewer, stickers, and an ink-matched **margin sketch pad**.
  - **Bookmark Ribbon & Focus Pill**: pin favorite pages with the top-right bookmark ribbon and run an inline `20m` / `25m` focus timer right above the journal.
  - **Sound Effects**: Web Audio tactile paper flips, clicks, and chimes (toggleable in the `...` menu).
- **Weekly Timetable (`Timetable`)**:
  - Visual weekly schedule matched to your active cover & paper theme, stored per notebook.
  - Toggle between **Mon–Fri (5d)** and **Mon–Sun (7d)**, edit title/subtitle inline, click any hour slot or **+ Add Block** to create multi-day/multi-hour color-coded blocks, and track the live current-time line across the grid.
- **Wall Calendar & Review (`Calendar`)**:
  - Slide-in monthly wall calendar with week numbers, completion/journal dot indicators, per-day page activity, and a **Wrap Up Today** day-stamp seal.
  - Weekly & monthly stats plus a compiled 7-day journal digest (showing written pages only) with one-click copy.
- **18 Covers, 7 Papers, 4 Fonts & 3 Spines**:
  - **Covers**: Crimson Editorial, Sky Blue, Sage Linen, Warm Leather, Blush Rose, Charcoal Noir, Quiet Linen, Archivist Olive, Sunlit Sandstone, Dried Rose Ledger, Gothic Botanical, Poet's Corner, Midnight Cobalt, Matcha Cream, Terracotta Sun, Lavender Mist, Espresso Gold, Nordic Frost.
  - **Papers**: Ruled Lines, French Margin, Dot Grid, Graph Grid, Warm Parchment, Blank Cream, Evening Ink (Dark).
  - **Typography & Spines**: Editorial Serif, Modern Sans, Typewriter Mono, Handwritten; Classic Contrast, Tone-on-Tone, Gold Foil Trim.
- **Power & Print Tools**:
  - **Command Bar** (`Ctrl/Cmd + K`), quick search (`/`), list/status/priority filters, and **Print / PDF stylesheet** (`@media print`) preserving page ruling and page breaks.
  - **Local-First + Optional Cloud Sync**: automatic `localStorage` + `IndexedDB` persistence, JSON export/import, and optional Supabase Auth/Postgres sync (see `supabase-schema.sql`).

## Keyboard Shortcuts

- `Ctrl/Cmd + K` — Open Command Bar
- `/` — Focus Search
- `←` / `→` — Navigate Shelf books or flip Notebook pages
- `Enter` — Open selected notebook on Shelf
- `Esc` — Close popovers and pickers

## Run Locally

Open `index.html` in a browser or serve the folder with any static HTTP server:

```bash
python -m http.server 4173
```

Then visit `http://localhost:4173`.
