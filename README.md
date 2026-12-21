# G-C-P Music Distribution Platform

Uganda-first music distribution operations platform built with Next.js App Router,
Clerk, Neon PostgreSQL, Drizzle ORM and Cloudflare R2.

## Local setup

1. Install Node.js 20.9+ and pnpm.
2. Copy `.env.example` to `.env.local`.
3. Configure Clerk, Neon and R2 credentials.
4. Run `pnpm install`.
5. Run `pnpm db:migrate`.
6. Run `pnpm dev`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Integration policy

No distribution partner or live payment provider is assumed in v1. Partner handoff
and delivery status are manual operations. Payment collection is deferred; order and
payment-proof records use provider-neutral domain models.
