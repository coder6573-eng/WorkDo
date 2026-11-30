# WorkDo — Full Product Design

## Intent
Build WorkDo into a usable, mobile-first AI app-building workspace inspired by MeDo's product workflow and feature set. It must be a real multi-screen product, not a marketing mockup. Users should be able to create projects, generate an editable starter app from a prompt, inspect and edit files, preview on desktop/mobile, iterate through a conversation, manage templates/assets/components, configure integrations, inspect data and SEO, version their work, and export/publish a static build.

## Goals
- Recreate the important MeDo journeys and information architecture with WorkDo's own identity.
- Deliver a functional local-first workspace that works on mobile and desktop, including inside the Android WebView wrapper.
- Persist projects, files, versions, settings, assets, records, and activity in the browser using IndexedDB/local storage.
- Support optional OpenAI-compatible model APIs with user-configured endpoint/model/key; keep offline starter generation available.
- Provide actual project export (ZIP), HTML preview, JSON data export, and source editing.
- Provide clear setup and capability states for services that require external credentials.

## Non-goals / constraints
- Do not copy MeDo's source, private APIs, branding, or proprietary assets. Reproduce workflows and broad capabilities, with original WorkDo UI and code.
- Do not pretend a local browser database is a secure hosted backend or multi-user production authentication.
- Do not claim cloud publishing, custom domains, payment processing, team collaboration, or third-party integrations are live without provider credentials and a real server-side deployment.
- Keep the base app dependency-light and compatible with static hosting and Android WebView.
- No API key is bundled in the public repository or APK.

## Approaches considered
1. A static landing-page prototype with toast-only buttons — rejected; it does not deliver the requested product.
2. A client-only, local-first product workspace with real project editing, persistence, preview, versions, and export — selected for the first complete deliverable because it runs on GitHub Pages and in the APK without infrastructure secrets.
3. A hosted multi-tenant SaaS with secure auth, managed database, model proxy, billing, and deployment — the eventual parity architecture, but requires user-controlled cloud accounts, credentials, server hosting, and operational policy not available in this repository.

## Product surfaces
- Home/create: prompt, output type (Auto/Web/Mobile), Fast/Deep mode, assets, shared-backend selection, skill selector.
- Workspace: project list, search, favorites, trash/restore, duplicate, create from template.
- Editor: conversation, preview, requirements, files/code, skills, backend/data, SEO, analytics, versions, collaboration/settings, publish.
- Preview: desktop/tablet/mobile widths, reload, open, route input, clickable generated app.
- Build pipeline: requirements draft, user-editable plan, generated files, iterative updates, local build history.
- Templates: 18 web and 6 mobile starters; search/filter and use as a starting point.
- Components: prompt-first component catalog and generator with copyable code.
- Asset library: upload, folder, filter, preview, attach to build.
- Skills/integrations: catalog, custom skill import/export, credential placeholders and connection status.
- Backend/data: local tables, fields, CRUD, forms, CSV/JSON export; clear local-only label until a hosted backend is connected.
- SEO: editable title/description/keywords, preview, sitemap/robots export.
- Analytics: privacy-friendly local preview counters and event logs; real published analytics only when a telemetry backend exists.
- Publishing: export source ZIP and static site; local publish preview. External hosting/custom domains are setup guides, not fake live operations.
- Versions: snapshot, restore, compare metadata, undo last conversation change.
- Agent connector: generated WorkDo agent guide, personal API key slot only if a server endpoint is configured; never expose secrets.
- Docs/blog/showcase/pricing pages and agent-facing skill guide.
- Android: package the same complete web workspace, not a screenshot or single-page wrapper.

## Key user journeys
1. Open WorkDo → describe app → select web/mobile → inspect requirements → generate → preview → edit code or chat → create version → export ZIP.
2. Browse template gallery → preview → use template → edit.
3. Create component from prompt → inspect preview/code → copy.
4. Upload assets → attach to project.
5. Manage local tables and form submissions; export data.
6. Configure optional model endpoint and test connection.
7. Inspect SEO/analytics and export the appropriate metadata.
8. Restore a previous version or recover a trashed project.

## Security and trust
- All browser-only storage is labeled local to this device/browser.
- Model API credentials are stored only in local browser storage and sent only to the endpoint the user configures; provide a warning about client-side key exposure on public hosting.
- Never put API keys in generated source, exported project files, logs, or Git commits.
- Treat generated HTML as untrusted; preview in a sandboxed iframe.
- Validate uploaded file sizes/types and escape all user-generated text rendered in WorkDo UI.
- Never present placeholder integrations as connected.

## Acceptance criteria
- All navigation routes render real, non-empty pages and work on refresh/deep links.
- Create, rename, duplicate, favorite, trash, restore, and delete project actions persist.
- A prompt creates a requirements document and a usable multi-file starter project without an API key.
- The editor can modify source files and see the preview update.
- Chat has an offline deterministic mode and optional configured-model mode; no fake AI response claims.
- Template use, component generation, asset upload, table CRUD, SEO edits, analytics events, version snapshot/restore, and ZIP export work.
- Responsive layout and core journeys work at mobile widths and inside Android WebView.
- Build workflow packages the same full product and uploads the APK artifact.
- Tests and browser smoke checks cover critical flows; external provider-dependent capabilities are explicitly marked as not configured.
