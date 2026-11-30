# WorkDo Full Product Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current static WorkDo marketing mockup with a responsive, persistent, functional app-building workspace modeled on the major MeDo user journeys.

**Architecture:** Keep a lightweight static web app that works on GitHub Pages and Android WebView. Use a route-aware vanilla-JS application shell, IndexedDB for durable local project data (with localStorage fallback), a deterministic offline app generator, an optional OpenAI-compatible API adapter, sandboxed iframe preview, and ZIP export. Provider-backed services remain explicit setup integrations rather than simulated success states.

**Tech Stack:** HTML, CSS, vanilla JavaScript, IndexedDB, Web APIs, Android WebView wrapper, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-30-workdo-full-product-design.md`

## Global Constraints
- No framework/build dependency required for the core web app.
- Must run on static hosting and Android WebView.
- No API keys or secrets committed to the repository or APK.
- Browser-local backend/auth/analytics must be labeled local-only.
- Generated HTML preview must be sandboxed.
- Do not claim cloud publishing, payments, or integrations without real credentials/services.

## Review Focus
- Refreshing a deep route must render the correct page instead of losing navigation.
- Large or invalid uploads must fail with a clear message and must not corrupt the asset library.
- Malformed model responses or network errors must preserve the existing project and show an actionable error.
- Generated HTML must remain sandboxed and user content escaped in the WorkDo shell.
- Empty project/asset/data states and narrow phone widths must remain usable.

---

### Task 1: Product shell and navigation

**Files:** Modify `index.html`, `styles.css`, `app.js`.

- [ ] Replace marketing-only HTML with semantic app shell: sidebar, top bar, route outlet, mobile nav, dialogs, toast, modal host.
- [ ] Implement route registry and navigation for Home, Projects, Templates, Components, Assets, Skills, Agents, Docs, Pricing, Settings, and project editor.
- [ ] Add responsive design tokens and mobile-first layouts.
- [ ] Verify all routes, browser back/forward, and refresh.

### Task 2: Persistence and project lifecycle

**Files:** `app.js` (storage module section), add `tests/smoke.mjs` if runtime supports it.

- [ ] Implement IndexedDB store and safe localStorage fallback.
- [ ] Add project CRUD, search, favorite, duplicate, trash, restore, permanent delete.
- [ ] Add activity feed, workspace settings, empty states.
- [ ] Verify data survives reload and lifecycle actions.

### Task 3: Prompt-to-app creation pipeline

**Files:** `app.js`.

- [ ] Implement prompt form, Auto/Web/Mobile type, Fast/Deep mode, assets and shared-backend selectors.
- [ ] Generate an editable requirements document from prompt.
- [ ] Implement offline deterministic starter generator producing index.html, styles.css, app.js and metadata.
- [ ] Implement optional OpenAI-compatible provider settings and connection test; never expose secrets in project files.
- [ ] Verify offline project creation, malformed provider response handling, and retry behavior.

### Task 4: Project editor and preview

**Files:** `app.js`, `styles.css`.

- [ ] Implement editor route with conversation rail and preview/code/requirements/skills/backend/SEO/analytics tabs.
- [ ] Add file tree and editable source area.
- [ ] Render generated app in sandboxed iframe and support desktop/tablet/mobile preview widths.
- [ ] Implement deterministic offline edit actions and optional model-backed edit.
- [ ] Verify source edits refresh preview and sandbox restrictions remain active.

### Task 5: Templates and components

**Files:** `app.js`, `styles.css`.

- [ ] Add 18 web and 6 mobile template records with original starter content and responsive previews.
- [ ] Add template search/filter, preview, and use-template workflow.
- [ ] Add component gallery, prompt-to-component generator, preview and copy-code actions.
- [ ] Verify all gallery actions create/copy actual content.

### Task 6: Assets, skills, backend/data, SEO, analytics

**Files:** `app.js`, `styles.css`.

- [ ] Implement asset upload, folders, filters, preview, delete, and attachment to builds.
- [ ] Implement skills catalog, custom skill JSON/ZIP import-export, and explicit credential configuration states.
- [ ] Implement local database tables/fields/CRUD, form submissions, CSV/JSON export.
- [ ] Implement SEO metadata editor, preview, sitemap/robots export.
- [ ] Implement local activity analytics and event export, clearly labeled preview-only.
- [ ] Verify persistence, input validation, and export correctness.

### Task 7: Versions, publishing, agent connector, docs

**Files:** `app.js`, `styles.css`, `README.md`.

- [ ] Implement version snapshots, restore, and last-edit undo.
- [ ] Implement ZIP export with project files and metadata; provide a local static publish preview.
- [ ] Implement agent-facing WorkDo skill guide and connector setup screen without fake cloud API availability.
- [ ] Implement docs, showcase, pricing, and help pages that explain local-first capabilities and provider requirements.
- [ ] Verify version restore and downloaded archive contents.

### Task 8: Android and CI packaging

**Files:** `.github/workflows/android-apk.yml`, Android wrapper files, `README.md`.

- [ ] Ensure APK asset-copy step includes all app assets and generated docs.
- [ ] Build debug APK with GitHub Actions and upload artifact.
- [ ] Verify the APK artifact is present and installable.

### Task 9: Release verification

**Files:** all changed files.

- [ ] Run JS syntax checks and repository CI.
- [ ] Run browser smoke tests at desktop and mobile widths.
- [ ] Test create → edit → preview → version → restore → ZIP export.
- [ ] Test empty states, persistence, and offline operation.
- [ ] Review security-sensitive code paths and document provider-dependent gaps.
