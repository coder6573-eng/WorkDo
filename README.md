# WorkDo

WorkDo is a mobile-first, local-first app-building workspace inspired by the broad workflows of MeDo. It is an original implementation with its own interface, templates, component recipes, and code.

## Run it

Open `index.html` in a modern browser or serve this directory with any static file server. The Android app loads the same files from its local WebView assets.

## Included features

- Prompt-to-project flow with editable requirements before generation
- Offline starter generation for responsive web and mobile-first web apps
- Installable PWA shell with a versioned offline cache for the WorkDo workspace
- Optional OpenAI-compatible model provider for project code edits and selected general tasks
- Project lifecycle: search, favorites, duplicate, trash, restore, and permanent delete
- Editor with sandboxed preview, desktop/tablet/mobile sizing, file tree, and source editor
- 18 web and 6 mobile-first templates
- 30 component recipes and prompt-to-component code generator
- Website style directions: Apple, Stripe, Notion, Developer Dark, and High-Contrast Mono
- Asset library with uploads and project attachments
- Local project tables, CRUD, CSV export, and shared local backends
- Optional Supabase connection for hosted Auth and existing Postgres Data API tables (publishable key only)
- SEO metadata editor and robots/sitemap exports
- Local preview analytics, version snapshots, restore, and ZIP export
- Static code quality checks for structure, mobile support, SEO, and accessibility
- General task artifacts: writing briefs, HTML slide decks, CSV structure summaries, web extraction briefs, image prompts, video storyboards, and skill packages
- Skill catalog, custom skill creation, ZIP/JSON/Markdown import, and ZIP export
- Human/agent view, downloadable `SKILL.md`, documentation search, showcase, journal, and Android packaging guide
- Workspace backup and restore

## Storage and service boundaries

Projects, tables, versions, settings, and assets are stored in IndexedDB (with localStorage fallback). This is local browser storage, not a secure hosted database or multi-user workspace. Local tables are for development and personal testing only.

Without a configured model provider, project generation uses the built-in offline starter engine. To use model-backed code edits, open Settings → AI provider and enter an OpenAI-compatible endpoint, model, and API key. The key is kept in session storage and is not included in project exports. A browser-held API key is visible to the browser environment; use a server-side proxy for any public deployment.

An existing Supabase project can optionally provide hosted authentication and access to existing Postgres tables through its Data API. Use only a publishable key (or legacy anon key), never a `service_role` or secret key. Enable Row Level Security and create appropriate policies on every exposed table. WorkDo does not create Supabase projects, deploy Edge Functions, or manage server-side secrets automatically.

Image and video task types currently create briefs/storyboards, not rendered media. Payments, custom domains, cloud app URLs, production analytics, team collaboration, subscription billing, app-store submission, and remote agent APIs are not active integrations. The UI identifies provider-dependent capabilities instead of claiming they work. Mobile templates are mobile-first web apps; the included Android APK packages WorkDo itself, not each generated project.

## Android APK

The GitHub Actions workflow builds a debug APK on pushes to `main` and uploads `WorkDo-preview-apk`. Open the repository's Actions tab, select the latest successful **Build WorkDo APK** run, and download its artifact ZIP. Extract it to find `app-debug.apk`.

## Tests

Run:

```bash
node --check app.js
node --check core.js
node --check sw.js
node --test tests/*.test.cjs
```

## Repository

`https://github.com/coder6573-eng/WorkDo`