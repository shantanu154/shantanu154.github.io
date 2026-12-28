# Shantanu Warkari — Obsidian Bento Core Software Engineering Portfolio

Zero-build static portfolio engineered for GitHub Pages using a **Matte Dark Obsidian Bento** layout (optional **Blueprint Paper** light toggle synced between the header and the tactile Hero Bento pill switch), focused on five purposeful core software engineering experiences:

1. **Microservices Playground (`#playground`)** — Interactive topology (`Angular UI`, `API Gateway`, `Service Discovery`, `Auth`, `Feed/Post`, `Claims Engine`, `MariaDB Vectors`). Click any node to inspect policies, toggle discovery & faults, trigger `CLOSED → OPEN → HALF-OPEN → CLOSED` circuit breaker recovery, test Northwestern Mutual feature flags, and compare `1024` vs `1536` MariaDB vector dimensions.
2. **Interactive Terminal (`#terminal`)** — Working bash-style portfolio shell with `Tab` autocomplete, `↑/↓` history, quick chips, `open <case>` modal launch, ASCII architecture map, live theme switch, and CV download.
3. **Expandable Expertise Cards (`#expertise`)** — 6 accordion capability cards with instant search filtering and Expand/Collapse All.
4. **Engineering Case Studies (`#case-studies`)** — Filterable 2×2 Bento showcase (`Northwestern Mutual Claims Automation`, `Twitter Clone`, `HealthAssist AI`, `Task-Oriented Dialogue System`) opening structured Problem → Architecture → Decisions → Outcomes modals.
5. **Interactive Career Timeline (`#timeline`)** — Filterable horizontal milestone track (`All`, `Industry`, `Education`) with live detail panel and Prev/Next traversal.

## Single Official CV

- **`Shantanu_Warkari_CV.pdf`** — single ATS-friendly, 1-page US Letter CV linked everywhere across the portfolio (hero, Bento resources tile, credentials card, interactive terminal `cv` command, `⌘K` palette, and `404.html`).

## Local Preview

```sh
python3 -m http.server 8082 --directory /home/saurabh/Documents/personal/git_cv/SW_CV
```

Open `http://localhost:8082`.
