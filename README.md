# WorkDo

WorkDo is a mobile-first, local-first AI app-building workspace inspired by the broad workflows of modern full-stack builders. It is an original implementation with its own UI, templates, and code.

## Run it

Open `index.html` in a modern browser or serve this directory with any static file server. The Android app loads the same files from its local WebView assets.

## Included features

- Prompt-to-project flow with editable requirements before generation
- Offline starter generation for responsive web and mobile-first projects
- Optional OpenAI-compatible chat-completions provider for code edits
- Project list, search, favorites, duplicate, trash, restore, and permanent delete
- Project editor with sandboxed preview, responsive device sizes, file tree, and source editor
- 18 web and 6 mobile starter templates
- 30 component recipes and a prompt-to-component code generator
- Website style directions: Apple, Stripe, Notion, Developer Dark, and High-Contrast Mono
- Asset library with uploads and project attachments
- Local project tables, CRUD, CSV export, and shared local backends
- SEO metadata editor and robots/sitemap exports
- Local preview analytics, version snapshots, restore, and ZIP export
- Skill catalog, custom skill import, agent guide export, documentation, and Android packaging guide
- Workspace backup and restore

## Storage and service boundaries

Projects, tables, versions, settings, and assets are stored in IndexedDB (with localStorage fallback). This is local browser storage, not a secure hosted database or multi-user authentication service. Local tables are for development and personal testing only.

Without a configured model provider, project generation uses the built-in offline starter engine. To use model-backed code edits, open Settings → AI provider and enter an OpenAI-compatible endpoint, model, and API key. The key is kept in session storage and is not included in project exports. A browser-held API key is visible to the browser environment; use a server-side proxy for any public deployment.

Third-party skills, payments, hosted auth, cloud databases, Edge Functions, secure secrets, custom domains, cloud publishing, production analytics, team collaboration, and app-store submission are not active integrations in this repository. The UI identifies these as setup-required or not connected instead of claiming they work.

## Android APK

The GitHub Actions workflow builds a debug APK on pushes to `main` and uploads `WorkDo-preview-apk`. Open the repository's Actions tab, select the latest successful **Build WorkDo APK** run, and download its artifact ZIP. Extract it to find `app-debug.apk`.

## Tests

Run:

```bash
node --check app.js
node --check core.js
node --test tests/core.test.cjs
```

## Repository

`https://github.com/coder6573-eng/WorkDo`