# Kilo — Personal Portfolio & CV Management System

A static, responsive portfolio built with HTML, CSS and JavaScript ES modules. Content is supplied by an in-memory mock service. The site has no build step.

## Run locally

Serve the project directory over HTTP, for example with `python -m http.server 8000`, then open [localhost:8000](http://localhost:8000). Opening the HTML file directly can prevent module loading.

## Verify

With Node.js 22 or newer installed, run `npm test` for validation, service, import graph, asset and PDF checks. Run `node tests/browser.mjs` for headless Edge checks. Set `EDGE_PATH` to the Edge executable if it is installed elsewhere. The browser check starts a temporary local server and browser profile.

## Visual Design System

The design system uses shared CSS tokens in `css/base/variables.css` for the near-black purple palette, antique gold accents, typography, spacing, motion and layout sizes. Component styles live in `css/components/`; layout primitives are in `css/layouts/`.

The original Elegant Flow PNG lives at `assets/icons/elegant-flow.png`. Both HTML pages use it for branding and favicon links. The header uses a bounded square image with `object-fit: contain`.

Navigation collapses at 60rem. Sections use the shared header height for scroll offsets. Keyboard focus, error and disabled form states, and reduced-motion preferences are supported.

Open [the design-system preview](design-system-preview.html) over the local HTTP server to inspect components. It uses the shared navigation module and contains static examples.

The Node suite checks shared CSS references, text contrast and branding paths. The Edge check covers the eight Phase 2 viewport widths and keyboard interaction. Other browser engines and screen readers remain unverified.

## Structure

| Location | Responsibility |
| --- | --- |
| `index.html`, `css/` | Page shell, styles and responsive layouts |
| `js/app/` | Browser startup |
| `js/pages/` | Page orchestration and section rendering |
| `js/components/`, `js/utils/` | Navigation, UI factories, DOM and URL helpers |
| `js/config/app-config.js` | Section order, visibility and display limits |
| `js/data/schema.js` | Record definitions and client-side validation |
| `js/services/data-service.js` | In-memory CRUD API |
| `data/mock/content.js` | Example content |
| `assets/`, `tests/` | Media and automated checks |

The public page fetches records through `DataService`, filters unpublished entries, applies display limits and renders text with DOM APIs. Navigation follows the sections actually rendered. Call `window.refreshPortfolioContent()` to reload the page content after a mock change.

## Scope and deployment

The mock store resets on reload. All mock records ship to the browser, including drafts. There is no authentication, authorization, persistent storage or Admin Dashboard. The browser API is a prototype interface and cannot enforce access control. A production backend must implement those controls before accepting edits.

The profile, links and CV are examples. Replace them with verified information before publishing. Google Fonts is optional and has system-font fallbacks. The example external links have not been verified as live destinations.

See [architecture](ARCHITECTURE.md), [data models](DATA_MODELS.md), [status](PROJECT_STATUS.md), [known issues](KNOWN_ISSUES.md) and the [audit](AUDIT_REPORT.md).

## Phase 3A — Architecture proposal

The Dynamic Multi-Page Website Builder architecture is designed in
[ARCHITECTURE.md](ARCHITECTURE.md) and [DATA_MODELS.md](DATA_MODELS.md). It
proposes page composition (pages → sections → inline or referenced content), a renderer registry
(hero, rich-text, card-grid, skill-groups, project-grid, image-gallery,
video-embed, timeline, list, split-layout, contact), a Theme & Appearance
Engine (colors, backgrounds, typography, layout, card styles, navigation),
and an External Media Manager (images, YouTube/Vimeo/direct videos). These are
documented proposals only; no Phase 3 implementation has started. See
[PROJECT_STATUS.md](PROJECT_STATUS.md) for the current phase status.