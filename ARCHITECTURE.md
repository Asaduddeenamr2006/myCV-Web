# Architecture

## Status

- Phase 1 (Foundation): complete and verified — ES modules, data models,
  mock/JSON provider, CRUD service layer, source-independent rendering.
- Phase 2 (Visual Design System): complete — centralized design tokens,
  typography system, reusable components, responsive layout utilities, reduced
  motion support, Elegant Flow logo integration.
- Phase 3A (Architecture & Data Modeling): documented below — proposed design
  for the Dynamic Multi-Page Website Builder. Not yet implemented.
- Phase 3B–3G: pending — page composition engine, theme engine, external media,
  public multi-page integration, QA, and future Admin Dashboard/backend.

## Execution (existing Foundation)

1. The browser loads the module entry point in `js/app/main.js`.
2. The entry point creates navigation and invokes `renderHome`.
3. The page initializes the mock service, reads personal information and
   requests collections in parallel.
4. The page orders visible sections, limits selected collections and assembles
   DOM nodes in a fragment.
5. A render event rebuilds navigation and its intersection observer. Refreshes
   discard stale results.

## Boundaries (existing Foundation)

Configuration controls public presentation. Section renderers create DOM
elements. The service owns the in-memory store and validates writes using the
model definitions. URL helpers restrict link and media destinations to HTTP(S)
and relative paths. Email links are constructed separately.

The service exposes named collection methods such as `getProjects`,
`getProjectById`, `createProject`, `updateProject` and `deleteProject`. Personal
information has read and update methods. Records are copied at the service
boundary.

The presentation layer is tokenized: `css/base/variables.css` is the single
source of truth for colors, typography scale, spacing, radii, shadows, motion,
z-index and breakpoints. Component stylesheets consume those tokens via `var()`;
no hardcoded design values remain in component CSS. Layout utilities in
`css/layouts/utilities.css` (container, content width, divider, flex/grid
helpers) keep the layout pattern reusable for future sections without new
foundational CSS. Navigation styles live in `css/components/navigation.css`;
the navbar, buttons, cards, lists, links and form inputs each live in their own
component stylesheet.

## Future backend

The service facade selects a provider using the shared collection contract in
`js/data/content-types.js`. Only the mock provider is implemented, in
`js/data/providers/mock-provider.js`. An unsupported provider setting fails
explicitly. Add a server-backed provider to the facade when a backend exists.
Remove the mock import from production builds that must exclude example data.
Enforce identity, authorization, validation and publication rules on the
server. Use database constraints and transactions for concurrent writes, and
protected storage for uploads.

The current interface is a starting point for integration. Define authenticated
admin and public read contracts, pagination, concurrency and error semantics
before connecting a dashboard.

---

# Phase 3 — Dynamic Multi-Page Website Builder (proposed)

## Logical layers

### A. Data Layer
Repositories/providers behind a consistent CRUD contract:

- `getAll()`, `getById(id)`, `create(data)`, `update(id, data)`, `delete(id)`
- Specialized: `reorder()`, `publish()`, `unpublish()`, `getPublished()`,
  `getDrafts()`

Providers (mock now; Supabase compatible later) implement the contract. The
rendering layer never imports a provider directly — it calls `DataService` or a
dedicated domain service. Data normalization happens at the provider boundary.

Collections: pages, sections, skills, skillGroups, projects, experience,
education, courses, notes, personalInfo, theme, mediaAssets, navigationItems.

### B. Page Composition System
Pages are dynamically composed from data:

- `pages` { id, slug, title, sections[], order, enabled, published, theme, settings }
- `sections` { id, pageId, type, title, description, icon, order, enabled,
  published, layout, designOverrides, content, contentRefs }
- Section types map to registered renderers (hero, rich-text, card-grid,
  skill-groups, project-grid, image-gallery, video-embed, timeline, list,
  split-layout, contact, …).

HTML is only an application shell with mounting points; every visible section is
rendered from page/section data through the renderer registry.

### C. Renderer Registry
`js/renderers/registry.js` maps content-type keys to renderer modules.
Renderer contract:

```js
{
  render(container, section, theme, media, dataService), // returns void or Promise
  validate?(content),                                     // boolean + errors
  emptyState?(container, section)
}
```

Unknown types render a safe empty state; no innerHTML; no arbitrary script
execution. New renderer types register without changing unrelated renderers.

### D. Theme & Appearance Engine
`js/theme/theme-engine.js` validates theme configuration and translates approved
values into CSS custom properties on `:root` (global) or a scoped element
(page/section overrides). No arbitrary CSS injection, no selector overwriting.

Contracts: colors, backgrounds (solid/image/gradient with position, size,
repeat, overlay, opacity), typography (font family from approved list, scale,
weights, line heights, letter spacing), layout (container max width, section
spacing, grid columns, border radius, shadows), cards (solid/transparent/
semi-transparent/border-only/glass with controlled alpha colors — never opacity
on the whole card), navigation (background, text color, active color, height,
logo size bounds).

### E. External Media Manager
`js/media/media-manager.js` validates URLs against `safeUrl()` and an approved
video provider allowlist (YouTube, Vimeo, direct MP4/WebM/OVG). It constructs
provider-specific embed URLs — never accepts raw iframe HTML. Images get lazy
loading, fallback URLs, aspect-ratio handling and error states. Media metadata
is separate from rendering logic.

### F. Security boundaries
- DOM updates use `textContent`/`appendChild` only; no `innerHTML`.
- External URLs validated before assignment to `href`/`src`.
- No secrets in frontend code; no frontend-only authentication; localStorage is
  not a backend.
- Renderer errors are caught per section (empty/error state) without failing
  the page.

---

# Folder structure (proposed, Phase 3 target)

/project
  /assets
    /images
    /icons
    /documents
    /media

  /css
    /base        variables.css, reset.css, typography.css, animations.css
    /components  buttons.css, cards.css, forms.css, links.css,
                 lists.css, navigation.css, media.css, theme.css
    /layouts     layout.css, utilities.css
    /pages       home.css, page.css, not-found.css

  /js
    /app         main.js, router.js (page navigation)
    /config      app-config.js, theme-config.js
    /data        schema.js, content-types.js
    /media       media-manager.js, providers/ (youtube, vimeo, direct)
    /pages       page-renderer.js, section-renderer.js, not-found.js
    /renderers   registry.js, hero.js, rich-text.js, card-grid.js,
                 skill-groups.js, project-grid.js, image-gallery.js,
                 video-embed.js, timeline.js, list.js, split-layout.js,
                 contact.js
    /services    data-service.js, theme-service.js, media-service.js,
                 navigation-service.js
    /theme       theme-engine.js
    /utils       dom.js, urls.js

  /data
    /mock        content.js, pages.json, sections.json (mock data)

  index.html
  README.md
  ARCHITECTURE.md
  DATA_MODELS.md
  PROJECT_STATUS.md
  KNOWN_ISSUES.md

## Compatibility considerations

- Existing Foundation modules (`js/services/data-service.js`,
  `js/data/providers/mock-provider.js`, `js/data/schema.js`,
  `js/pages/sections.js`, `js/components/ui.js`) are preserved.
- Phase 3 adds new modules alongside them; the home page keeps working through
  `renderHome` while the page composition engine is developed separately.
- Existing CSS token names are preserved as theme defaults so the Elegant Flow
  identity survives unchanged.
- Mock provider contract (`get*/create*/update*/delete*` per collection) is
  reused unchanged for pages, sections, themes, media and navigation.

## Security considerations

- All data crosses the service boundary validated against `DATA_MODELS`.
- Renderers never receive raw provider records; they receive cloned, validated
  copies.
- Theme values pass through a schema validator before becoming CSS variables.
- Media URLs pass `safeUrl()` and provider allowlisting; no raw iframe HTML.

## Testing strategy

- Unit tests for schema validation, theme validation, media URL validation and
  provider routing, renderer registry registration/unknown-type handling.
- Import-graph cycle test extended to new JS modules.
- CSS custom-property consistency test extended to new component files.
- Browser tests (headless Edge) for dynamic page routing, section rendering,
  theme overrides, external media, unknown route → not-found state.
