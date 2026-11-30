# WorkDo feature coverage

This matrix separates working local features from external services that need credentials or infrastructure.

| MeDo capability area | WorkDo status | Notes |
|---|---|---|
| Prompt-to-app | Implemented, local-first | Offline starter engine; optional OpenAI-compatible code edits |
| Web and mobile templates | Implemented | 18 web + 6 mobile-first web starters; not native app templates |
| Project editor | Implemented | Conversation, requirements, code editor, sandboxed preview |
| App preview | Implemented | Desktop/tablet/mobile preview sizes |
| Shared backend | Partial | Shared local tables plus optional existing Supabase tables |
| Authentication and users | Partial | Optional Supabase Auth; no WorkDo account system or generated-app auth scaffolder |
| Backend APIs and logic | Partial | Existing Supabase Data API tables; local CRUD; no generated server API layer |
| Edge Functions | Starter only | Downloadable Supabase Edge Function starter; deployment not automated |
| App secrets | Not connected | Must be stored in a server-side secret manager, never in browser storage |
| App release / permanent URL | Not connected | Source ZIP export only; no WorkDo-hosted app URL |
| Offline updates / rollback | Implemented locally | Version snapshots, restore, browser-local persistence |
| Trash and restore | Implemented | Project lifecycle controls |
| Custom domains and SSL | Not connected | Configure at a separate hosting provider |
| AI quality analysis | Partial | Local static checks; not a hosted AI audit |
| App analytics | Partial | Local preview events only; no production visitor telemetry |
| SEO | Implemented | Metadata editor and robots/sitemap exports |
| Skills and integrations | Partial | 30+ connector recipes; only configured Supabase Data API/Auth has a live connection path |
| Custom skills | Implemented | Create, import JSON/Markdown/ZIP, and export ZIP |
| General tasks | Partial | Local writing, slides, CSV summary, web brief, image brief, and storyboard artifacts |
| Image/video generation | Not connected | WorkDo creates prompts and storyboards, not rendered media |
| Payments (Stripe/PayPal/etc.) | Not connected | Requires server-side integration, webhooks, and provider secrets |
| Docs / agent guide | Implemented | Searchable guides, human/agent view, `skill.md` |
| Account billing / credits | Not connected | No subscriptions or payment collection |
| Enterprise / teams | Not connected | No multi-user collaboration or team roles |
| Android packaging | Implemented for WorkDo | GitHub Actions builds WorkDo's Android WebView APK |
| iOS / store / mini-program publishing | Not connected | Requires platform accounts, signing, and store review |