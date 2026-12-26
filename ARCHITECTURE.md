# Architecture

## Execution

1. The browser loads the module entry point in `js/app/main.js`.
2. The entry point creates navigation and invokes `renderHome`.
3. The page initializes the mock service, reads personal information and requests collections in parallel.
4. The page orders visible sections, limits selected collections and assembles DOM nodes in a fragment.
5. A render event rebuilds navigation and its intersection observer. Refreshes discard stale results.

## Boundaries

Configuration controls public presentation. Section renderers create DOM elements. The mock provider owns the in-memory store and validates writes using the model definitions. URL helpers restrict link and media destinations to HTTP(S) and relative paths. Email links are constructed separately.

The presentation layer uses tokens in `css/base/variables.css` for shared colors, typography, spacing, motion and layout sizes. Component styles and layout utilities consume these tokens alongside local dimensions and responsive rules. The site header and static design preview share navigation styles and behavior.

The service exposes named collection methods such as `getProjects`, `getProjectById`, `createProject`, `updateProject` and `deleteProject`. Personal information has read and update methods. Records are copied at the service boundary.

## Future backend

The service facade selects a provider using the shared collection contract in `js/data/content-types.js`. Only the mock provider is implemented, in `js/data/providers/mock-provider.js`. An unsupported provider setting fails explicitly. Add a server-backed provider to the facade when a backend exists. Remove the mock import from production builds that must exclude example data. Enforce identity, authorization, validation and publication rules on the server. Keep credentials and private records out of the public bundle. Use database constraints and transactions for concurrent writes, and protected storage for uploads.

The current interface is a starting point for integration. Define authenticated admin and public read contracts, pagination, concurrency and error semantics before connecting a dashboard.

