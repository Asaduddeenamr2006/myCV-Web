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
| `js/app/` | Browser startup and hash route resolution |
| `js/pages/` | Page orchestration, home rendering and page composition |
| `js/renderers/` | Renderer registry and content block/section renderers |
| `js/components/`, `js/utils/` | Navigation, UI factories, DOM and URL helpers |
| `js/config/app-config.js` | Section order, visibility and display limits |
| `js/data/schema.js` | Record definitions and client-side validation |
| `js/data/content-types.js` | Collection registry and reference targets |
| `js/data/providers/` | In-memory mock provider |
| `js/services/data-service.js` | Validation facade and CRUD API |
| `js/services/content-access.js` | Domain access patterns |
| `data/mock/content.js` | Example content |
| `assets/`, `tests/` | Media and automated checks |

The public page fetches records through `DataService`, filters unpublished entries, applies display limits and renders text with DOM APIs. Navigation follows the sections actually rendered. Call `window.refreshPortfolioContent()` to reload the page content after a mock change.

## Scope and deployment

The mock store resets on reload. All mock records ship to the browser, including drafts. There is no authentication, authorization, persistent storage or Admin Dashboard. The browser API is a prototype interface and cannot enforce access control. A production backend must implement those controls before accepting edits.

The profile, links and CV are examples. Replace them with verified information before publishing. Google Fonts is optional and has system-font fallbacks. The example external links have not been verified as live destinations.

See [architecture](ARCHITECTURE.md), [data models](DATA_MODELS.md), [status](PROJECT_STATUS.md), [known issues](KNOWN_ISSUES.md) and the [audit](AUDIT_REPORT.md).

## Phase 3 — Dynamic Multi-Page Website Builder

Architecture proposals are documented in [ARCHITECTURE.md](ARCHITECTURE.md) and
[DATA_MODELS.md](DATA_MODELS.md). The builder proposes page composition
(pages → sections → inline or referenced content), a renderer registry (hero,
rich-text, card-grid, skill-groups, project-grid, image-gallery,
video-embed, timeline, list, split-layout, contact), a Theme & Appearance
Engine (colors, backgrounds, typography, layout, card styles, navigation), and
an External Media Manager (images, YouTube/Vimeo/direct videos).

**Phase 3A — Architecture & Data Modeling:** proposed design; existing data
models and content types are registered at runtime.

**Phase 3B — Page Composition Engine:** implemented. Runtime additions include
the `page`, `section`, `contentBlock`, `skillGroup`, `certification` and
`mediaAsset` models and mock data; section/content-block renderer registry;
block renderer modules (`rich-text.js`, `card-grid.js`, `skill-groups.js`,
`project-grid.js`, `image-gallery.js`, `video-embed.js`, `list.js`,
`timeline.js`, `split-layout.js`); composition engine (`js/pages/compose.js`);
router core (`js/app/router.js`); and content access patterns
(`js/services/content-access.js`). Section reorder, hide and show are covered
by `DataService` update operations and verified by tests. The home page keeps
rendering through `renderHome` until public multi-page integration (Phase 3E).

**Phase 3C — Theme & Appearance:** implemented. The theme modules in
`js/theme/` validate presets, resolve partial overrides and map them to scoped
CSS properties. Use `applyGlobalTheme` for an explicit root scope, or
`composePage(pageId, { container })` for a composed page and its sections.
`clearAppearance` removes managed variables. The default theme references
Phase 2 CSS tokens. See [DATA_MODELS.md](DATA_MODELS.md) for allowed values.

Video provider validation, external media integration and public multi-page
wiring remain future work (Phase 3D–3E).
