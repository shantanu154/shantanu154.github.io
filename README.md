# Shantanu Warkari — Modern Engineering Editorial Portfolio

Zero-build static portfolio engineered for GitHub Pages (`https://shantanu154.github.io/`) using a **Modern Engineering Editorial** design system: asymmetric editorial grid, horizontal hairline dividers, selective blue accent, typography-led hierarchy, and restrained motion.

## Visual Identity & Typography

- **Light Mode**: `#F7F7F4` background, `#FFFFFF` surface, `#17191D` primary text, `#626873` secondary text, `#2563EB` accent blue, `#E2E5E9` hairline borders.
- **Dark Mode**: `#101820` background, `#17212B` surface, `#F3F5F7` primary text, `#A4AFBA` secondary text, `#60A5FA` accent blue, `#293744` hairline borders.
- **Typography**: `Inter` (primary UI & editorial copy) + `IBM Plex Mono` (section indices, metadata, architecture specs, terminal).
- **Theme Behavior**: Follows `prefers-color-scheme` on first visit, persists manual choice in `localStorage("sw-theme")`, and bootstraps without flash of wrong theme.

## Structure & Interactive Features

- **Hero**: Typography-led editorial header with headline *"Engineering resilient backend systems & production APIs."*, compact Technical Identity Panel (`assets/portrait.jpg`), Resume download (`Shantanu_Warkari_CV.pdf`), GitHub (`https://github.com/shantanu154`), and LinkedIn links.
- **`01` About & Engineering Philosophy**: Concise profile + 3 hairline-ruled principles.
- **`02` Professional Experience**: Editorial timeline highlighting Infosys Ltd. (`Northwestern Mutual` insurance claims automation + full-stack foundations) and Piyush IT Services.
- **`03` Selected Projects**: Alternating 2-column editorial layouts with custom SVG schematics, filters, and full breakdown modal (`Insurance Claims Automation`, `Twitter Clone`, `HealthAssist AI`, `Task-Oriented Dialogue System`).
- **`04` Architecture Playground**: Interactive SVG topology (`Client Layer`, `API Gateway`, `Spring Boot Services`, `Database`, `Message Broker`, `External API`) with node inspection, communication path highlighting, and request flow traces.
- **`05` Developer Terminal**: Interactive shell (`help`, `about`, `projects`, `skills`, `experience`, `education`, `contact`, `resume`, `theme`, `open <id>`, `clear`) with typing effect, `↑/↓` history, and `Tab` autocomplete.
- **`06` Technical Expertise**: Filterable, typography-led 6-category skill matrix (no progress bars).
- **`07` Education & Credentials** + **`08` Contact** + **`Ctrl+K` Command Palette** (full keyboard navigation).

## Stack Note

Implemented directly in the repository's existing zero-build GitHub Pages stack (`index.html`, `styles.css`, `app.js`, `.nojekyll`) because `node`/`npm` are unavailable in the build environment — preserving live deployment directly from `main`.

## Local Preview

```sh
python3 -m http.server 8082 --directory /home/saurabh/Documents/personal/git_cv/SW_CV
```

Open `http://localhost:8082`.
