# Raymond Tompeter Werang (@Mong87)

Personal developer portfolio hosted on GitHub Pages at **https://mong87.github.io/**.

## Highlights

- **Clean Monochrome Studio UI** — Built with vanilla HTML, CSS, and JavaScript using `Geist` + `Geist Mono`, supporting Light (`#F9F9F8`) and Carbon Dark (`#0A0A0A`) themes with zero frameworks or build steps.
- **Kinetic Hero Showcase Reel** — Seamless 60fps horizontal reel featuring real projects (live seat-map miniature, Habit Tracker screenshot, Mong87 telemetry SVGs, Python CLI output, and 3NF relational blueprints).
- **Interactive Split Live-Preview Showcase** — Select any project on the left to inspect or interact with it directly in the sticky preview window (live JOMOKCINEMA seat selector, live Habit Tracker view, light/dark Mong87 SVG telemetry, Table/JSON CLI toggle, and clickable schema maps).
- **Schema Lab (ERD & LRS)** — Interactive Chen ERD and Crow's Foot LRS canvas with node dragging, pan/zoom, optional 3D tilt, UNF → 2NF → 3NF transitions, Sample Data, Data Dictionary, and MySQL InnoDB DDL generation.
- **About, Soundtrack & Verified Certificates** — Audio deck for *Star — Gakuen* with optical cover loupe, experience timeline, clickable stack filters, and verified Dicoding certificate viewer with direct verification links and PDFs.
- **Live Activity & SQL Console** — Segmented view switching between live GitHub (`@Mong87`) contributions / 7-day WakaTime coding stats and an in-memory `mysql>` console over portfolio data.

## Structure

- `index.html` — Page layout & semantic markup
- `data/content.js` — Single source of truth for profile, projects, schemas, experience, skills, certificates, and track info
- `css/` — Modular stylesheets (`tokens.css`, `base.css`, `layout.css`, `projects.css`, `diagram.css`, `console.css`, `cv.css`, `certificates.css`, `activity.css`, `player.css`)
- `js/` — Vanilla ES modules for interactive project previews, ERD/LRS engine, SQL console, GitHub/WakaTime telemetry, audio player, and certificate viewer
- `assets/` — Real project screenshots, `@Mong87` SVGs, Dicoding certificate images & PDFs, and local MP3 preview
