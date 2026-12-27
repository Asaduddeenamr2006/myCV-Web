# Known issues

## Release considerations

- Content, links and the CV are placeholders. Replace and verify them before a public release.
- Mock edits disappear on reload. There is no server or durable storage.
- No authentication or authorization is implemented. All bundled content is public.
- External Google Fonts requests require network access. System fonts are available as fallbacks.

## Verification gaps

- Firefox and Safari browser verification are not yet performed.
- Screen-reader testing remains outstanding.
- Production form validation beyond Phase 2 enhanced states is not implemented.

## Phase 3 (Dynamic Multi-Page Website Builder) — Phase 3B implemented

Phase 3B (Page Composition Engine) is implemented: runtime models, collection
registration, mock data, renderer registry and block renderers, composition
engine, router core and content access patterns exist and are covered by tests.
The Phase 3D–3E layers are still pending:

- The public site is still the homepage rendered by `js/pages/sections.js`.
  The composition engine and router core are not yet wired into the public
  HTML (Phase 3E).
- Phase 3C provides scoped theme configuration for composed pages and sections.
  The public homepage still uses its existing CSS defaults.
- External image/video management does not yet exist; video embed URL
  construction currently lives in the renderer (Phase 3D).
- Media asset records are modeled and CRUD-enabled but no renderer consumes
  them yet.
- Page/section visibility is supported through `enabled`/`published` fields,
  but no editor exposes those states.
- The router core uses hash routes. Public multi-page wiring and deployment
  verification remain pending. Provider host allowlists and backend authorization
  policies require future implementation.
## Theme limitations

- Contrast checks cover opaque palette pairs. Review images, gradients, glass
  and transparency in their actual context. Local image paths are validated
  syntactically; missing files still need asset checks.
- Reduced-transparency support depends on the browser. Firefox, Safari and
  screen-reader verification remain outstanding.
- Theme records and edits are in-memory only. A persistent provider must
  enforce validation, authorization and default-theme uniqueness server-side.

## Future work

- Implement Phase 3C–3F in order, awaiting explicit approval before each phase.
- Implement Phase 3G (Admin Dashboard + backend) only when explicitly requested.
- Define conflict handling, audit logging, pagination and upload restrictions before enabling multi-user editing.
- Verify the final content and outbound links, and test additional browsers and assistive technology.

Resolved startup, URL handling, validation, navigation, layout and error-state findings are recorded in AUDIT_REPORT.md.
