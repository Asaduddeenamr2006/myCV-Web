# Known issues

## Release considerations

- Content, links and the CV are placeholders. Replace and verify them before a public release.
- Mock edits disappear on reload. There is no server or durable storage.
- No authentication or authorization is implemented. All bundled content is public.
- External Google Fonts requests require network access. System fonts are available as fallbacks.

## Future work

- Implement a backend with authenticated admin access, public publication filtering, server validation and protected storage.
- Define conflict handling, audit logging, pagination and upload restrictions before enabling multi-user editing.
- Verify the final content and outbound links, and test additional browsers and assistive technology.

Resolved startup, URL handling, validation, navigation, layout and error-state findings are recorded in AUDIT_REPORT.md.
