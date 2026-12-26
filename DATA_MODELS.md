# Data models

This document defines the data models for the Dynamic Multi-Page Personal Portfolio
& Website Builder (Phase 3). The authoritative runtime schema remains in
`js/data/schema.js`; this document describes the models conceptually and in
relationship form. The models below extend — and remain backward-compatible with —
the existing Foundation models.

## Guiding principles

- Content lives in independent collections identified by stable IDs.
- Sections reference content collections by ID; content is not duplicated into
  section rows unless the content is section-private (typed inline payload).
- A page is an ordered list of section references; rendering looks up each section
  and its content through the service layer.
- Every model supports `published`, `enabled`, `order`, `createdAt`, `updatedAt`
  where applicable; draft/unpublished records are excluded from public reads by
  default.
- Validation happens at the provider/service boundary before any write.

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
| contentRefs | string[] | no | [] | References to independent content entities |
| createdAt | string | yes | now | ISO-8601 |
| updatedAt | string | yes | now | ISO-8601 |

Content strategy: reusable items (skills, projects, experience) live in their own
collections and are referenced via `contentRefs`. Section-private content (rich
text body, hero slogan) is stored inline in `content`. A section may use both.

### content blocks (generic, reusable)
Independent content entities referenced by sections.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | — |
| type | string | yes | e.g. "skill-group", "card", "rich-text" |
| title | string | no | — |
| payload | object | no | Typed payload per type |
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
Named appearance configuration. Translated into CSS custom properties.

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | string | yes | — | — |
| name | string | yes | — | Human readable |
| isDefault | boolean | no | false | Only one default at a time |
| colors | object | no | {} | See theme color contract |
| typography | object | no | {} | See theme typography contract |
| layout | object | no | {} | See theme layout contract |
| backgrounds | object | no | {} | See theme background contract |
| cards | object | no | {} | See theme card contract |
| navigation | object | no | {} | See theme navigation contract |
| createdAt | string | yes | now | — |
| updatedAt | string | yes | now | — |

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
| url | string | yes | — | Validated URL (relative or https/http) |
| pageId | string | no | null | References pages.id for internal links |
| external | boolean | no | false | True when url points outside the site |
| order | number | no | 0 | — |
| visible | boolean | no | true | — |
| published | boolean | no | false | — |

## Relationships

- `pages` 1:N `sections` (pageId).
- `sections` N:N `skills` via `contentRefs` (section references skill groups / skills).
- `sections` N:N `projects`, `experience`, `education`, `courses`, `notes` via
  `contentRefs`.
- `skillGroups` N:N `skills` via `skillIds`.
- `pages` N:1 `theme` (theme ID; null inherits global default).
- `navigationItems` N:1 `pages` (pageId; optional, for internal links).
- `mediaAssets` are referenced by sections/blocks via `contentRefs` or inline
  `content` payload.

## Validation rules (summary)

- Slugs must match `[a-z0-9-]+` and be unique among published pages.
- Section `type` must match a registered renderer; unknown types are rejected.
- URLs must pass `safeUrl()` (http/https or relative; javascript:, data:, file: rejected).
- Skill `level` must be a number 0–100.
- Email fields must pass `emailUrl()`.
- Theme values must validate against the theme schema before being translated to
  CSS custom properties; no arbitrary CSS injection.
- Required fields are enforced on create/update; updates preserve the existing ID.

## Versioning and migration

- Schema version is tracked in `js/data/schema.js` (`SCHEMA_VERSION`).
- Providers normalize records on read when older schema shapes are detected.
- Migration scripts are pure functions: `migrateRecord(model, record)` returning
  the upgraded record. No destructive migration without explicit opt-in.

## Error handling

- All repository methods throw typed errors (`DuplicateError`, `NotFoundError`,
  `ValidationError`, `UnsupportedProviderError`).
- The rendering layer catches renderer errors per section and renders an empty
  or error state without failing the whole page.
