# G-C-P Music Distribution Platform

Uganda-first music distribution operations platform built with Next.js App Router,
Clerk, Neon PostgreSQL, Drizzle ORM and Cloudflare R2.

## Local setup

1. Install Node.js 20.9+ and pnpm.
2. Copy `.env.example` to `.env.local`.
3. Configure Clerk, Neon, Cloudflare R2, Resend and Sentry credentials in `.env.local`.
   Resend requires a verified sending domain; Sentry is optional until a DSN is set.
   Configure the R2 bucket CORS policy to allow `PUT` from the app's local and
   production origins with the `Content-Type` request header; browser uploads use
   short-lived presigned URLs.
4. Run `pnpm install`.
5. Run `pnpm db:migrate`.
6. For synthetic development records, set `SEED_DEMO_DATA=true` and run `pnpm db:seed`.
   The seed command accepts only the `gcp_music_distribution` Neon database and
   refuses to run in production. Its sample email addresses use the reserved
   `.invalid` domain. In PowerShell: `$env:SEED_DEMO_DATA = "true"; pnpm db:seed;
   Remove-Item Env:SEED_DEMO_DATA`.
7. Run `pnpm dev`.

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
