# Rattihy

Monorepo for Rattihy the DJ: public website + admin panel.

| Path               | Package             | What                                  | Cloudflare Pages project |
| ------------------ | ------------------- | ------------------------------------- | ------------------------ |
| `apps/web`         | `@rattihy/web`      | Public site (Astro, static)           | `rattihy`                |
| `apps/app`         | `@rattihy/app`      | Admin panel (Refine + shadcn/ui)      | `rattihy-admin`          |
| `packages/ui`      | `@rattihy/ui`       | Brand tokens (`theme.css`, Tailwind v4) | —                      |
| `packages/types`   | `@rattihy/types`    | Shared TS types (Gig, Release, Venture) | —                      |
| `packages/tsconfig`| `@rattihy/tsconfig` | Base tsconfig                         | —                        |

Tooling: pnpm workspaces + Turborepo.

## Commands (run from repo root)

```bash
pnpm install
pnpm dev                              # both apps
pnpm dev --filter=@rattihy/web        # one app
pnpm build                            # build everything (cached by turbo)
pnpm deploy:web                       # build + deploy public site
pnpm deploy:app                       # build + deploy admin
pnpm run deploy                       # deploy both
```

## Environment

A single `.env` at the repo root (gitignored) is used by both apps and the deploy scripts:

```
CLOUDFLARE_API_TOKEN=...
CLOUDFLARE_ACCOUNT_ID=...
VITE_API_URL=...          # admin (exposed to browser)
```

Only `VITE_*` (admin) and `PUBLIC_*` (web) variables reach client bundles. Never put secrets behind those prefixes.

## Brand theme

Import `@rattihy/ui/theme.css` after `@import "tailwindcss";` to get utilities such as
`bg-brand-ink`, `text-brand-gold`, `text-brand-electric`, `font-display`, `tracking-label`.

## Notes

- `apps/app/Dockerfile` is from the original single-app template and assumes a standalone repo; it is not used for Cloudflare deploys.
- The admin still contains Refine's sample resources (`blog_posts`, `categories`) pointing at Refine's demo API.
