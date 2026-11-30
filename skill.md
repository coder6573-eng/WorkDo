---
name: workdo-agent
description: Build and maintain projects in a local-first WorkDo workspace
---

# WorkDo Agent Guide

WorkDo is a browser-local app builder and project workspace. The user owns the repository and local project data.

## Product routes
- Home: `#/home`
- Projects: `#/projects`
- General tasks: `#/tasks`
- Templates: `#/templates`
- Components: `#/components`
- Website styles: `#/styles`
- Assets: `#/assets`
- Skill center: `#/skills`
- Agent connector: `#/agents`
- Documentation: `#/docs`
- Settings: `#/settings`

## Current capabilities
- Create editable web and mobile-first web starters from prompts.
- Review and edit requirements before generation.
- Edit HTML, CSS, and JavaScript files in the project editor.
- Preview in a sandboxed iframe at desktop, tablet, and phone widths.
- Manage local project tables and optionally connect existing Supabase tables through the Data API.
- Use optional Supabase Auth with a publishable key and user session.
- Manage project versions, assets, SEO metadata, local preview analytics, and static quality checks.
- Generate general-task artifacts, custom skill packages, and ZIP exports.
- Export project source for deployment by the user.

## Constraints
- There is no hosted WorkDo remote API in this build. Do not claim remote create/edit/publish operations.
- Local browser storage is not a production backend.
- Never use a Supabase `service_role` key or any private server secret in browser code.
- Never commit API keys or credentials.
- Supabase tables must have Row Level Security and policies matching the actual access model.
- Image and video tasks create briefs, not rendered media.
- Payments, custom domains, team workspaces, production analytics, cloud publishing, and app-store submission are not connected.
- Ask before deploying, publishing, deleting, or changing production services.

## Workflow
1. Clarify the user's desired product and intended users.
2. Inspect the existing project before changes.
3. Implement a complete vertical slice and verify it.
4. Preserve existing files and user work.
5. Export or commit only when authorized.