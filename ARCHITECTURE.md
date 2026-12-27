# Architecture

## Status

- Phase 1 (Foundation): complete and verified — ES modules, data models,
  mock/JSON provider, CRUD service layer, source-independent rendering.
- Phase 2 (Visual Design System): complete — centralized design tokens,
  typography system, reusable components, responsive layout utilities, reduced
  motion support, Elegant Flow logo integration.
- Phase 3A (Architecture & Data Modeling): documented below — proposed design
  for the Dynamic Multi-Page Website Builder.
- Phase 3B (Page Composition Engine): implemented — see "Phase 3B
  implementation" below. Pages, sections, content blocks, renderer registry,
  block renderers, composition engine, router core and content access patterns
  exist in the runtime.
- Phase 3C–3G: pending — theme engine, external media, public multi-page
  integration, QA, and future Admin Dashboard/backend.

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
elements. The mock provider owns the in-memory store and validates writes using the
model definitions. URL helpers restrict link and media destinations to HTTP(S)
and relative paths. Email links are constructed separately.

The service exposes named collection methods such as `getProjects`,
`getProjectById`, `createProject`, `updateProject` and `deleteProject`. Personal
information has read and update methods. Records are copied at the service
boundary.

The presentation layer is tokenized: `css/base/variables.css` is the single
source of truth for colors, typography scale, spacing, radii, shadows, motion,
z-index and breakpoints. Component stylesheets consume shared tokens via `var()` alongside local
dimensions and responsive rules. Layout utilities in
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

## Phase 3B implementation

Phase 3B delivered the Page Composition Engine. The existing Foundation modules
are preserved; the home page keeps rendering through `renderHome` until the
public multi-page integration (Phase 3E).

Runtime additions:

- Data models for `page`, `section`, `contentBlock`, `skillGroup`,
  `certification` and `mediaAsset` in `js/data/schema.js`; new collections are
  registered in `js/data/content-types.js`, so the data service exposes
  validated CRUD for them (including `getPageBySlug` for public slug resolution).
- Mock data in `data/mock/content.js`: 8 pages, ordered sections with
  `contentRefs`, skill groups, content blocks (rich-text, list, card-grid),
  and empty certification/media-asset collections.
- Renderer registry in `js/renderers/registry.js` with the section types
  (`hero`, `about`, `skills`, `projects`, `experience`, `education`, `courses`,
  `notes`, `cv`, `contact`) and content block types
  (`rich-text`, `card-grid`, `skill-groups`, `project-grid`, `image-gallery`,
  `video-embed`, `list`, `timeline`, `split-layout`). `hero` and `contact` are
  shared between section and block usage.
- Block renderer modules under `js/renderers/` (rich-text.js, card-grid.js,
  skill-groups.js, project-grid.js, image-gallery.js, video-embed.js,
  list.js, timeline.js, split-layout.js) plus `block-utils.js`; all use safe
  DOM APIs only.
- Composition engine in `js/pages/compose.js`: orders sections by `order`,
  skips hidden and unpublished sections, resolves `contentRefs` through the
  data service, delegates rendering to the registry, isolates per-section
  errors, renders content block references through their own type renderers,
  and falls back to a safe unknown-type element.
- Router core in `js/app/router.js`: hash routes `#/slug`, fragment anchors,
  slug resolution via `DataService.getPageBySlug`, and a not-found state.
- Content access patterns in `js/services/content-access.js`: getAllSkills,
  getSkillsByCategory, getSkillCategories, getContactInformation, getAllProjects,
  getAllExperience, getAllEducation, getAllCourses, getAllCertifications,
  getAllNotes and getCvData (data access only, not a CV generator).

Known Phase 3B limitations:

- Video embed URL construction lives in the renderer for now; the external
  media manager (Phase 3D) will centralize provider validation and embed
  construction.
- Theme overrides, backgrounds, card appearance and the multi-page public
  site are not wired into the public HTML yet (Phase 3C/3E).
- Media asset records are defined and CRUD-enabled but no renderer consumes
  them yet.

## Phase 3C implementation

The theme layer lives in `js/theme/`. `default-theme.js` references existing
Phase 2 CSS tokens. `fields.js` defines the approved data-to-CSS mapping;
`validation.js` checks values and contrast, `resolve.js` merges partial layers
without mutation, and `css-variables.js` applies or clears scoped properties.
`css/components/appearance.css` supplies the controlled visual presets.

The published default theme is selected first. A page's optional theme ID
adds a named preset, followed by its partial `appearance` and each section's
partial `designOverrides`. Missing references or invalid resolved values fall
back to safe defaults. The mock provider checks theme references and prevents
deleting referenced themes.

`composePage` resolves the page appearance once and passes it to section
composition. Each rendered section receives scoped variables, so existing
renderers inherit appearance without a new renderer contract. Callers may pass
a page container to `composePage(pageId, { container })`. `applyGlobalTheme`
and `clearAppearance` support application-root or other explicit scopes.
The public homepage remains on its existing Foundation path.

The CSS mapping permits fixed presets, six-digit hex colors, bounded layout
values and local image paths under `assets/images/`. It never accepts raw CSS,
font URLs or filter expressions. Contrast checks use the CSS palette in the
browser and compare opaque color pairs; image and translucent surfaces still
need visual review. No external media, routing integration or persistence was
added in this phase.

# Phase 3 — Dynamic Multi-Page Website Builder (proposed)

## Logical layers

### A. Data Layer
Repositories/providers behind a consistent CRUD contract:

- `getAll()`, `getById(id)`, `create(data)`, `update(id, data)`, `delete(id)`
- Specialized: `reorder()`, `publish()`, `unpublish()`, `getPublished()`,
  `getDrafts()`

This is a conceptual contract. The existing facade exposes named methods such
as `getProjects` and `createProject`; it does not expose generic or specialized
methods listed above. Map the proposed operations to the facade when implementing
new collections. Rendering calls the facade, and normalization belongs at the
provider boundary.

Proposed collections: pages, sections, contentBlocks, skills, skillGroups,
projects, experience, education, courses, notes, personalInfo, theme,
mediaAssets, navigationItems. Only the Foundation collections exist today.

### B. Page Composition System
Pages are dynamically composed from data:

- `pages` { id, slug, title, description, order, enabled, published, theme, settings }
- `sections` { id, pageId, type, title, description, icon, order, enabled,
  published, layout, designOverrides, content, contentRefs }

Sections belong to one page through `pageId`. The ordered section list is
derived from that relationship using `order`; a second persisted page-side
list is unnecessary. `contentRefs` identifies both a collection and an ID
(see DATA_MODELS.md), including reusable content blocks.
- Section types map to registered renderers (hero, rich-text, card-grid,
  skill-groups, project-grid, image-gallery, video-embed, timeline, list,
  split-layout, contact, …).

HTML is only an application shell with mounting points; every visible section is
rendered from page/section data through the renderer registry.

### C. Renderer Registry
`js/renderers/registry.js` is proposed to map section-type keys to renderer modules.
Proposed renderer contract (pseudocode):

```text
{
  render(container, section, theme, media, dataService), // returns void or Promise
  validate?(content),                                     // boolean + errors
  emptyState?(container, section)
}
```

The section type selects a registered renderer. Registration is explicit,
with duplicate keys rejected and unknown types producing a safe section
state. Renderers validate their typed payloads and resolve references through
the service. Catch errors per section. New types can register without changing
unrelated renderers. No innerHTML or arbitrary script execution is permitted.

### D. Theme & Appearance Engine
`js/theme/theme-engine.js` validates theme configuration and translates approved
values into CSS custom properties on `:root` (global) or a scoped element
(page/section overrides). Resolve Foundation CSS defaults, then the global
default theme, the page theme, and finally section design overrides. Apply
only approved properties within the relevant scope; clear stale overrides
when changing pages. No arbitrary CSS injection or selector overwriting.

Contracts: colors, backgrounds (solid/image/gradient with position, size,
repeat, overlay, opacity), typography (font family from approved list, scale,
weights, line heights, letter spacing), layout (container max width, section
spacing, grid columns, border radius, shadows), cards (solid/transparent/
semi-transparent/border-only/glass with controlled alpha colors — never opacity
on the whole card), navigation (background, text color, active color, height,
logo size bounds).

### E. External Media Manager
`js/media/media-manager.js` validates URLs against `safeUrl()` and an approved
video provider allowlist (YouTube, Vimeo, direct MP4/WebM/OGV). It constructs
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

### G. Navigation and routing

The proposed router resolves published, enabled pages by unique slug and
renders a not-found state for unknown or unavailable pages. Navigation items
with a page ID resolve the internal destination from that page; external
items use a validated URL. Section anchors remain local to a page. Choose the
URL strategy and hosting fallback before implementing the router, including
base-path handling on static hosts such as GitHub Pages. The current
Foundation navigation only links to sections in the single rendered page.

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
- The existing facade exposes named collection methods. Adding proposed
  collections requires runtime schemas, content-type entries and provider
  support. Supabase requires an adapter and server-side policies; it is not
  currently implemented.

## Security considerations

- The current mock provider validates writes against `DATA_MODELS` and returns
  copies. It does not validate reads. Future providers must validate and
  normalize untrusted reads as well as writes before rendering.
- The proposed theme engine must validate values before setting CSS variables.
- `safeUrl()` currently checks URL schemes and relative paths only. The
  proposed media layer must additionally validate approved provider hosts
  and video IDs before constructing embeds. Never accept raw iframe HTML.
  URL checks do not authorize access or prevent server-side request forgery.
  Any server-side fetching needs separate network controls.

## Testing strategy

- Unit tests for schema validation, theme validation, media URL validation and
  provider routing, renderer registry registration/unknown-type handling.
- Import-graph cycle test extended to new JS modules.
- CSS custom-property consistency test extended to new component files.
- Browser tests (headless Edge) for dynamic page routing, section rendering,
  theme overrides, external media, unknown route → not-found state.
