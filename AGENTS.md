<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- No backend, auth, AI or network calls: all state lives in `src/lib/store.ts` (in-memory + localStorage, read via `useAppData`). Why: the owner wants a private, local-only app.
- The store is client-only; `AppShell` renders routes only once the store is ready, so route components may read data and use randomness directly. Why: avoids hydration mismatches from localStorage.
- Pure rules (review scheduling, import merge, stats) stay in `src/lib/logic.ts` and import validation in `src/lib/validate.ts`, both covered by `src/test/biomatura.test.ts`. Why: these are the rules the owner depends on.
- One versioned import format (`SCHEMA_VERSION` in `src/lib/types.ts`); the demo lesson in `src/lib/demo.ts` doubles as the downloadable sample and the format doc embeds it. Change types, validator, demo and doc together. Why: the sample must always match the real format.
- Progress is keyed by `lessonId::itemId`; never renumber or regenerate ids. Why: updating a lesson must keep progress.
- Exercise UIs are generic views in `src/components/exercises.tsx` driven by imported data and run through the single session route `/cwiczenia`. Why: one player for lessons and reviews.
- UI copy is Polish; colours come from tokens in `src/styles.css`.
- Installability is manifest-only (no service worker). Why: PWA skill default; offline was not requested as a must.
