# Data models

This document defines the data models for the Dynamic Multi-Page Personal Portfolio
& Website Builder (Phase 3). The runtime Foundation schema is in `js/data/schema.js`. New Phase 3 models
below are proposals and are not yet implemented or validated at runtime.
Existing Foundation model fields remain unchanged.

## Guiding principles

- Content lives in independent collections identified by stable IDs.
- Sections reference content collections by ID; content is not duplicated into
  section rows unless the content is section-private (typed inline payload).
- A page's ordered sections are derived from `sections.pageId` and section
  `order`. Rendering looks up sections and content through the service layer.
- Every model supports `published`, `enabled`, `order`, `createdAt`, `updatedAt`
  where applicable; draft/unpublished records are excluded from public reads by
  default.
- Proposed providers validate writes and normalize untrusted reads. The current
  mock validates writes only and returns copies.
- The current mock list methods include records when `published` is absent
  and ID lookups can return drafts. Proposed public page reads must explicitly
  require published and enabled records. Enforce that policy server-side.

## Models

### pages
Collection of website pages. Only published pages are routable publicly.

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | string | yes | — | Stable identifier |
| slug | string | yes | — | URL-friendly, unique, e.g. "about" |
| title | string | yes | — | Browser tab / heading |
| description | string | no | "" | Meta description |
| theme | string | no | null | Theme ID override; null = global default |
| settings | object | no | {} | Page-specific settings (layout, etc.) |
| order | number | no | 0 | Display order in sitemap/navigation |
| enabled | boolean | no | true | Can be taken offline without unpublishing |
| published | boolean | no | false | Draft until published |
| createdAt | string | yes | now | ISO-8601 |
| updatedAt | string | yes | now | ISO-8601 |

### sections
A section belongs to exactly one page and defines one rendering unit.

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | string | yes | — | Stable identifier |
| pageId | string | yes | — | References pages.id |
| type | string | yes | — | Renderer type key, e.g. "hero", "card-grid" |
| title | string | no | "" | Section heading |
| description | string | no | "" | Subheading / intro text |
| icon | string | no | null | Optional icon reference |
| order | number | no | 0 | Order within the page |
| enabled | boolean | no | true | Hidden from rendering when false |
| published | boolean | no | false | Draft sections are not rendered publicly |
| layout | object | no | {} | Layout overrides (columns, spacing, etc.) |
| designOverrides | object | no | {} | Theme override values for this section only |
| content | object | no | null | Typed inline payload for simple section types |
| contentRefs | object[] | no | [] | Ordered `{ collection, id }` references to independent entities |
| createdAt | string | yes | now | ISO-8601 |
| updatedAt | string | yes | now | ISO-8601 |

Content strategy: reusable items (skills, projects, experience) live in their own
collections and are referenced via `contentRefs`. Section-private content (rich
text body, hero slogan) is stored inline in `content`. A section may use both.
Each reference names an approved collection (for example `skills`,
`skillGroups`, `projects`, `contentBlocks` or `mediaAssets`) and its record ID.
The renderer defines which collections and payload shape it accepts. Missing
or unpublished references must be skipped or shown as a safe empty state.

### content blocks (generic, reusable)
Independent content entities referenced by sections.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | — |
| type | string | yes | e.g. "skill-group", "card", "rich-text" |
| title | string | no | — |
| payload | object | yes | Typed payload validated according to `type` |
| order | number | no | — |
| published | boolean | no | false |

### skills (existing model, unchanged)
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | — |
| name | string | yes | — |
| category | string | yes | e.g. "Programming", "Computer & IT" |
| level | number | yes | 0–100 |
| icon | string | no | — |
| yearsOfExperience | number | no | — |
| published | boolean | no | false |

### skill groups (new)
Logical grouping of skills for the Skill Groups renderer.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | — |
| title | string | yes | e.g. "Programming", "Security Knowledge" |
| icon | string | no | — |
| description | string | no | — |
| order | number | no | — |
| layout | object | no | {} | Grid columns, etc. |
| skillIds | string[] | no | [] | References skills.id, ordered |
| published | boolean | no | false |

### projects (existing model, unchanged)
id, title, description, image, technologies, liveUrl, repositoryUrl, featured,
published, createdAt, updatedAt.

### experience (existing model, unchanged)
id, company, role, startDate, endDate, current, location, technologies,
description, published.

### education (existing model, unchanged)
id, institution, degree, fieldOfStudy, startDate, endDate, location, grade,
description, published.

### courses (existing model, unchanged)
id, title, provider, platform, year, description, certificateUrl, published.

### notes (existing model, unchanged)
id, title, content, excerpt, date, tags, published, readTime.

### personalInfo (existing model, unchanged)
id, name, title, bio, summary, email, location, phone, website, photo, cvFile,
socialLinks.

### theme (new)
Named appearance configuration. A single default theme supplies global
overrides. A page's `theme` references a theme ID; section `designOverrides`
contains scoped values. Apply CSS defaults, global theme, page theme, then
section overrides. Validate values against an approved token mapping and
limits before setting custom properties. Reject unknown keys and raw CSS.

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | string | yes | — | — |
| name | string | yes | — | Human readable |
| isDefault | boolean | no | false | Only one default at a time |
| colors | object | no | {} | Approved color tokens, e.g. background and accent |
| typography | object | no | {} | Approved font and type-scale tokens |
| layout | object | no | {} | Bounded width, spacing and grid settings |
| backgrounds | object | no | {} | Validated surface and background settings |
| cards | object | no | {} | Approved surface, border and alpha settings |
| navigation | object | no | {} | Approved navigation colors and size bounds |
| createdAt | string | yes | now | — |
| updatedAt | string | yes | now | — |

The exact token mapping and numeric bounds are to be specified in Phase 3C.
Use the existing CSS tokens as defaults and allow only explicitly mapped keys.

### media assets (new)
External media metadata; provider-specific logic stays inside the media layer.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | — |
| type | string | yes | "image" \| "video" |
| url | string | yes | Validated external or relative URL |
| provider | string | no | null | "youtube" \| "vimeo" \| "direct" |
| alt | string | no | "" | Accessible text |
| caption | string | no | "" | Optional caption |
| aspectRatio | string | no | null | e.g. "16:9" |
| displayMode | string | no | "cover" | cover \| contain \| fill |
| fallback | string | no | null | Fallback image URL |
| lazy | boolean | no | true | Native lazy loading |
| published | boolean | no | false |

### navigation items (new)
| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | string | yes | — | — |
| label | string | yes | — | Link text |
| url | string | conditional | — | Validated URL for links without a pageId |
| pageId | string | no | null | References pages.id for internal links |
| external | boolean | no | false | True when url points outside the site |
| order | number | no | 0 | — |
| visible | boolean | no | true | — |
| published | boolean | no | false | — |

## Relationships

- `pages` 1:N `sections` (pageId, ordered by section order).
- `sections` N:N `contentBlocks` via typed `contentRefs`.
- `sections` N:N `skills` or `skillGroups` via typed `contentRefs`.
- `sections` N:N `projects`, `experience`, `education`, `courses`, `notes` via
  `contentRefs`.
- `skillGroups` N:N `skills` via `skillIds`.
- `pages` N:1 `theme` (theme ID; null inherits global default).
- `navigationItems` N:1 `pages` (pageId; optional, for internal links).
- `mediaAssets` are referenced by sections/blocks via `contentRefs` or inline
  `content` payload.

## Validation rules (summary)

- Proposed slugs must match `[a-z0-9-]+` and be unique among published pages.
  Enforce uniqueness when publishing, including concurrent writes.
- Section `type` must match a registered renderer; reject unknown types on
  writes and show a safe section state if an unknown type is read. Validate
  reference collection names, IDs, ownership and publication before rendering.
- URLs must pass `safeUrl()` (http/https or relative; javascript:, data:, file: rejected).
  Video embeds also require provider-specific host and ID validation. For
  internal navigation, resolve `pageId` to a published, enabled page; validate
  `url` when no page ID is supplied.
- Skill `level` must be a number 0–100.
- Email fields must pass `emailUrl()`.
- Theme values must validate against the theme schema before being translated to
  CSS custom properties; no arbitrary CSS injection.
- Required fields are enforced on create/update; updates preserve the existing ID.

## Versioning and migration

- Proposed: add `SCHEMA_VERSION` to `js/data/schema.js` when versioned records
  are introduced. No version or migration API exists in the current runtime.
- Future providers should normalize older records on read using pure
  migration functions. Require explicit opt-in for destructive migrations.

## Error handling

- The current mock service throws standard `Error` objects. Typed repository
  errors (`DuplicateError`, `NotFoundError`, `ValidationError`,
  `UnsupportedProviderError`) are proposed for the future provider contract.
- The current home renderer catches page-level errors. Per-section error
  isolation is proposed for the page composition engine.
