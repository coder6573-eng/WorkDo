# WorkDo Agent Instructions

## Mission
WorkDo is a full local-first app-building workspace. Treat repository tasks as production work.

## Manager rule
For every task: inspect -> plan -> implement -> test -> debug -> polish -> verify -> deliver. Do not return a partial implementation merely because the first pass works.

## Product constraints
- Keep WorkDo usable on mobile and desktop.
- Keep the core app dependency-light and compatible with static hosting and Android WebView.
- Never bundle secret API keys.
- Preserve local-first behavior.
- Prefer incremental fixes over destructive rewrites.
- Keep user-generated content escaped/sandboxed where appropriate.

## Verification
Always run JavaScript syntax checks and the repository tests when applicable. For UI changes, perform an end-to-end browser check of the affected workflow. For Android changes, run the APK build workflow/checks.

## Delivery
When changes are complete, commit them with a clear message and push the working branch. Do not claim completion if only a local copy or source payload exists.
