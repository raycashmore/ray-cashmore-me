# Runtime and Commands

## Runtime

- Use `bun`.
- The repo declares `bun >= 1.0.0` in `package.json`.
- `bun.lock` is present, so avoid switching package managers unless the project is intentionally being migrated.

## Commands

- `bun run dev` starts the Astro dev server.
- `bun run build` creates the production build.
- `bun run preview` serves the production build locally.
- `bun run generate-embeddings` runs `scripts/generate-embeddings.ts`.

## Typechecking

- There is no dedicated typecheck script in `package.json`.
- `bun run astro check` is the closest project-native path, but it currently prompts to install `@astrojs/check`.

## Environment Variables

Environment variables are managed with [varlock](https://varlock.dev). `.env.schema` is the committed source of truth: it declares each variable, its type, and where its value comes from. Secrets resolve from 1Password (the `Dev` vault, item `ray-cashmore-me`) through the desktop app, so no plaintext secrets file is needed.

- Read variables in `src` with `import { ENV } from 'varlock/env'`. Do not add `dotenv`.
- Run non-Astro scripts through `varlock run -- <cmd>` (see `generate-embeddings`).
- Values supplied by the shell (Vercel, CI) override the 1Password references, so deployed builds need no 1Password access.
- `OPENAI_API_KEY` is used for embeddings and the OpenAI chat provider.
- `ANTHROPIC_API_KEY` is used for the Anthropic chat provider.
- `LAUNCHDARKLY_SDK_KEY` is used for server-side feature flag evaluation.
- `AI_PROVIDER` selects the chat provider: `anthropic` or `openai`.
- Run `bunx varlock load` to validate the schema and see (redacted) resolved values.
