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

## Phase 3 (Dynamic Multi-Page Website Builder) — pending implementation

The Phase 3 architecture and data models are documented in `ARCHITECTURE.md`
and `DATA_MODELS.md`, but the page composition engine, renderer registry,
theme engine, external media system and multi-page public site are not yet
implemented. Until Phase 3B–3F are complete:

- All website sections are still defined by `APP_CONFIG.sections` in
  `js/config/app-config.js` and rendered by `js/pages/sections.js`.
- The homepage is a single dynamically rendered page; multiple dynamically
  configured pages do not yet exist.
- Theme customization without editing CSS source files does not yet exist.
- External image/video management does not yet exist.
- No renderer registry exists yet (unknown type handling and registration contract pending).
- Page/section draft/published states do not yet exist outside the data models document.
- Multi-page URL strategy and static-host fallback remain undecided. Theme
  token bounds, provider host allowlists and backend authorization policies
  require implementation and validation.

## Future work

- Implement Phase 3B–3F in order, awaiting explicit approval before each phase.
- Implement Phase 3G (Admin Dashboard + backend) only when explicitly requested.
- Define conflict handling, audit logging, pagination and upload restrictions before enabling multi-user editing.
- Verify the final content and outbound links, and test additional browsers and assistive technology.

Resolved startup, URL handling, validation, navigation, layout and error-state findings are recorded in AUDIT_REPORT.md.
