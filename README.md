# Portfolio — Raymond Tompeter Werang (@Mong87)

Zero-build static portfolio site deployed on GitHub Pages at [mong87.github.io](https://mong87.github.io/). Open `index.html` locally or deploy directly to GitHub Pages, Cloudflare Pages, or Vercel.

## Structure

```
portofolio/
├─ index.html        semantic HTML document
├─ data/
│  └─ content.js     single source of truth: profile, music, projects, ERD/LRS specs, CV, certifications, skills
├─ css/              tokens.css (palette & typography), base, layout, and component stylesheets
├─ js/               modular vanilla JS features loaded in order at the bottom of index.html
└─ assets/
   ├─ img/           avatar, album cover, favicon.svg, and rendered certificate previews (.jpg)
   ├─ certs/         original downloadable certificate PDFs
   └─ audio/         local background track preview (.mp3)
```

## Updating Content (`data/content.js`)

- **Profile & links**: update `nama`, `handle`, `email`, `github`, `instagram`, `x`, and `threads`.
- **Projects**: add entries to `projects`. Technology filter chips, project counts, and the SQL Console tables update automatically.
- **Interactive 3D ERD & LRS schemas**: attach an optional `s:` array to any project (`[stageLabel, schemaSpec, description]`). Use `*` for primary keys and `fk>parent_table:verb` for foreign keys. Each specification automatically generates the interactive Chen ERD, Crow's Foot LRS, sample data table, data dictionary, and MySQL DDL.
- **Certifications**: add objects to `certs` with `t` (title), `o` (issuer), `d` (short date), `fullDate`, `id` (credential ID), `hrs`, `img` (preview JPEG in `assets/img/`), `pdf` (original PDF in `assets/certs/`), and `url` (online verification link).
- **Audio**: place `.mp3` files in `assets/audio/` and configure entries in `music` with optional `spotify` and `spotifyEmbed` links.

## Typography & Design System

- **Palette & tokens**: defined in `css/tokens.css` (matte obsidian dark theme and warm architectural stone light theme, with vermilion `#E03E2D` and amber `#DFA44C` accents).
- **Typography**: `Schibsted Grotesk` for display and body text, paired with `IBM Plex Mono` strictly for SQL queries, schema field types, and credential IDs.
- **Interactions**: staggered kinetic hero typography, 3-layer circular iris menu, 3D tilt cover with optical loupe, native HTML5 audio player + Spotify embed, interactive 3D spatial ERD/LRS workbench (pan, zoom, drag nodes), in-memory SQL console, scroll-lit experience timeline, certificate modal viewer, and live GitHub/WakaTime activity ledger. All motion respects `prefers-reduced-motion`.
