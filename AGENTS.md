# AGENTS.md

This repo is Ray Cashmore's Astro portfolio site, including a RAG-backed "Virtual Ray" chat experience.

- Use `bun` for installs and scripts (`bun.lock` is the source-of-truth lockfile; `package.json` requires `bun >= 1.0.0`).
- Standard project commands: `bun run dev`, `bun run build`, `bun run preview`.
- A dedicated typecheck script is not configured. `bun run astro check` currently prompts to install `@astrojs/check`.

## Project work

In Notion, search for **Portfolio · Artificial Ray** under **Projects**. This page owns strategy, ranking date, completed slice count and decisions. Use its linked Issues database with Project set to Portfolio. Keep other projects untouched.

1. For ray-next-feature, read the project page and query its Current work view. If needed, filter the linked Issues database by Portfolio and the four current states below.
2. Read project comments and issue discussions across Portfolio, including replies and resolved threads where available. Follow pagination. Flag missing access or incomplete results. Keep feedback on its issue and route new ideas to Proposed.
3. Resume Active, Waiting or Review before new work. Otherwise Now is the lowest numeric Ready rank. Apply ray-groom-backlog staleness rules. Never infer priority from stage, ID or creation order. Open the full issue before starting.
4. Update State and Next action on the issue. Leave a handoff with remaining checks, branch or PR if applicable, and separate technical evidence from owner acceptance. Record blockers under Waiting and outstanding acceptance under Review. On completion mark Done and increment the project count. Grooming resets the count and updates the date.
5. Keep raw interviews, drafts and private evidence out of tickets, source control, logs and fixtures. Use synthetic examples. See [AI data handling](docs/agents/ai-rag-and-content.md).

## Before finishing a change

- Run `bun x prettier --write <changed-files>` on the source and documentation files you changed, then `bun x prettier --check <changed-files>`. Use the existing `.prettierrc`; avoid unrelated repository-wide formatting.
- Run relevant behavioural tests with `bun test <test-files>` while working. For code changes, finish with `bun test` and `bun run build`.
- Run an appropriate TypeScript check for changed TypeScript modules; see [verification commands and limitations](docs/agents/runtime-and-commands.md#verification). A successful Astro build is not a typecheck.
- For visual or interaction changes, inspect the running page in a browser at desktop and mobile sizes. Verify relevant reduced-motion behaviour, visible content, and browser errors.
- Run `git diff --check`. Report checks performed and any failures or checks that could not run; do not claim unperformed checks passed.
- Documentation-only changes need formatting, link-target verification, and `git diff --check`; skip builds and tests unless runtime behaviour also changed.

Read more only when the task needs it:

- [Runtime and commands](docs/agents/runtime-and-commands.md)
- [Architecture overview](docs/agents/architecture-overview.md)
- [AI, RAG, and content data](docs/agents/ai-rag-and-content.md)
- [UI stack](docs/agents/ui-stack.md)
- [Design aesthetic](docs/agents/design-aesthetic.md) — read before changing visuals or motion.
