# G-C-P Music Distribution Platform — AI Coding Agent Instructions

> **Product:** Golf Coast Production (G-C-P) — music distribution, artist services and release promotion platform  
> **Tagline:** Your Music. Your Distribution. Your Future.  
> **Primary market:** Uganda first; expand into East Africa and other markets when operations, payment and rights workflows are ready.  
> **Document purpose:** Product requirements, technical architecture, implementation rules and delivery standards for the AI coding agent.

---

## 1. Your role and mission

Act as the senior full-stack engineer and technical lead responsible for designing, implementing, testing and documenting a production-ready G-C-P web application.

Build a secure, responsive, maintainable full-stack application using:

- **Next.js App Router + TypeScript** for the full-stack web application.
- **Clerk** for authentication and session management.
- **Neon PostgreSQL** for the relational database.
- **Drizzle ORM** for typed database access and schema migrations.

The platform must serve two connected purposes:

1. A public company website that explains G-C-P's music distribution, promotions and artist services, converts visitors into clients, and publishes approved artist/release showcases.
2. A secure artist portal and internal operations dashboard that manage profiles, orders, payments, release submissions, rights checks, distribution-partner handoff, release statuses, royalty statements, artist support and payout records.

Do not build only a static marketing website or a generic CRUD dashboard. Model the real operational workflow described in this document.

### Source-of-truth rules

- Treat the uploaded **G-C-P Music Distribution Business Plan (November 2026)** as the business requirements source.
- Preserve the business model and constraints in this document. Where the business plan is silent, make conservative engineering decisions and document them.
- Do not silently invent distribution-partner APIs, supported DSPs, payment capabilities, royalty data, legal terms or business policies.
- Keep provider-specific integrations behind interfaces so G-C-P can change vendors without redesigning the core application.
- Inspect the existing repository before changing it. Preserve working code, project conventions and existing environment configuration. Do not overwrite secrets or create a second authentication/database setup unnecessarily.

---

## 2. Business context and product principles

### Company identity

**Golf Coast Production (G-C-P)** is a proposed digital music distribution and artist-services company. Its mission is to empower independent artists, record labels and music creators with accessible music distribution, release support, royalty administration and professional artist development.

Its vision is to become a recognised African music distribution company connecting African artists with global streaming platforms and audiences.

The brand has three operating divisions:

1. **G-C-P Distribution:** release intake, metadata, delivery tracking, catalogue administration and royalty statements.
2. **G-C-P Promotions:** social campaigns, release marketing, creative assets and media/influencer coordination.
3. **G-C-P Artist Services:** artist development, branding, label support and management under separate agreements.

Target customers include independent and emerging musicians, producers, artist managers, independent labels and music collectives. Initial genres include Afrobeats, Afropop, gospel, hip-hop, R&B and other genres.

### Critical distribution model

**Launch with provider-backed distribution.** G-C-P owns its brand and artist relationship. An established aggregator, white-label provider or distribution technology partner supplies delivery infrastructure and store connections.

Implement the platform in these stages:

- **Phase 1 — provider-backed operations:** artists submit releases through the G-C-P portal; G-C-P staff review and approve; authorised staff submit approved releases to the selected provider's portal or approved workflow; staff record the partner's returned status and reference.
- **Phase 2 — provider API integration:** only after G-C-P signs with a provider and obtains its actual API documentation, credentials, permissions and commercial approval. Automate submission, status updates and reporting only to the extent the provider supports them.
- **Phase 3 — direct distributor capability:** a future strategic ambition, not a launch requirement. Do not build or claim direct DSP delivery in the MVP.

Potential providers mentioned in the business plan for commercial due diligence include DistroVibe, Too Lost, SonoSuite and FUGA. These are **candidates to investigate, not selected or integrated providers**. Before enabling an integration, G-C-P must confirm third-party artist onboarding rights, supported stores and territories, fees, payout mechanics, catalogue limits, API access, data ownership, takedown handling, fraud liability and termination/export rights.

A white-label portal does not by itself make G-C-P a direct DSP distributor.

### Trust principles

- Artists retain ownership of their master recordings unless a separate written agreement states otherwise.
- The artist grants G-C-P and its distribution partner only the permissions required by the signed agreement for distribution and promotion.
- Require declarations/permissions for recordings, compositions, samples, artwork, featured performances and contributor rights.
- Explain service fees, commissions, royalty splits, deductions, payment thresholds, reporting periods and payout methods clearly.
- Never guarantee streams, fixed earnings per stream, editorial playlist placement or a release's acceptance by a streaming service.
- Do not represent collective-management royalties and master-recording distribution revenue as the same revenue stream.
- Royalty statements must distinguish gross receipts, third-party/provider deductions, G-C-P commission and net artist amount.
- Maintain an auditable trail for material changes, approvals, payments, rights decisions and payout records.

---

## 3. Recommended technology stack

Use stable, mutually compatible releases available at implementation time. Do not pin old versions from examples without checking package compatibility. Commit the lockfile and avoid prerelease packages in production unless explicitly approved.

| Area | Recommended choice | Purpose / implementation guidance |
|---|---|---|
| Web framework | Next.js App Router | Public pages, authenticated portal, admin console and server endpoints in one application. |
| Language | TypeScript (`strict: true`) | Typed domain models, API contracts and safer refactoring. |
| Authentication | Clerk (`@clerk/nextjs`) | Sign-up, sign-in, sessions, account management and protected application entry points. |
| Database | Neon PostgreSQL | Primary relational store for accounts, artists, releases, orders, payments, rights, statements and audit history. |
| ORM / migrations | Drizzle ORM + Drizzle Kit | Typed schema, queries and version-controlled migrations. Use Neon's pooled URL at runtime and its direct/unpooled URL for migrations where appropriate. |
| UI / styling | Tailwind CSS + shadcn/ui + Radix UI | Consistent, accessible and customisable interface. Use the shadcn components as source code, not as an inflexible theme. |
| Icons | lucide-react | Consistent interface icons. |
| Forms / validation | React Hook Form + Zod | Client-friendly forms with authoritative server-side validation using shared schemas where practical. |
| File/object storage | Cloudflare R2 (private bucket) | Store WAV masters, artwork, rights documents and statement source files. Keep binary files out of PostgreSQL. |
| Upload strategy | S3-compatible API + short-lived presigned URLs | Upload large media files directly to object storage. Use multipart/resumable uploads for large audio files. |
| Background jobs | Inngest | Reliable, retryable workflows for notifications, statement processing and partner API operations. Use idempotency for payment and provider events. |
| Email | Resend + React Email | Account/release/payment/support notifications and transactional templates. Verify the sending domain before production. |
| Payments | Provider adapter; evaluate Pesapal and Flutterwave | Uganda-facing collection for packages and services. Select only after business onboarding, pricing, settlement, refund and webhook tests. |
| Deployment | Vercel | Initial Next.js hosting, preview deployments and production deployment. Next.js can also be self-hosted if required later. |
| Monitoring | Sentry | Server/client exception tracking, release health and alerting. Do not send secrets or unnecessary personal data. |
| Product analytics | PostHog (optional) | Measure funnel and product usage. Avoid sending sensitive rights, payout or identity information. |
| Unit/integration tests | Vitest + React Testing Library | Domain rules, service logic, forms and UI behaviour. |
| End-to-end tests | Playwright | Signup, artist release submission, payment confirmation, admin review and role isolation. |
| Package manager | pnpm | Reproducible workspace and dependency management. Use the repository's existing manager if it is already established. |

### Why this stack

- Next.js provides public pages, authenticated experiences and server-side operations in one TypeScript codebase.
- Clerk avoids building password, session and account-management infrastructure from scratch.
- Neon provides managed PostgreSQL with branching and connection pooling, suitable for a relational workflow with strong data integrity.
- Drizzle keeps the database schema close to TypeScript domain types and supports explicit migrations.
- R2 is a better fit than storing large audio binaries in Postgres. Private objects and signed upload/download URLs let the application control access.
- Inngest is appropriate for workflows that may wait for partner responses, retry failed requests or process larger imports without holding a web request open.
- A payment adapter protects the application from becoming tied to one gateway or the gateway's exact webhook/data shape.

### Do not add without a real need

Do not introduce microservices, Kubernetes, a separate Express backend, GraphQL, Redis, a custom auth system, a second database, a complex state-management framework or a custom media-processing pipeline for the first release. Start with a modular monolith. Add infrastructure only when a measured requirement justifies it.

---

## 4. User roles and authorization model

Use Clerk for identity and sessions. Store G-C-P's application roles, profile data and business permissions in Neon. Clerk proves who the user is; the application database determines what that person may do.

### Roles

- **Visitor:** may browse public content, pricing, artist showcases and contact/help pages.
- **Artist:** manages their own artist profile, releases, orders, permitted royalty statements, payout requests and support tickets.
- **Label manager:** manages only artists and releases linked to their label account, subject to explicit membership permissions.
- **Operations manager:** reviews release submissions, metadata, artwork, audio and rights declarations; records partner handoffs; manages corrections and takedowns.
- **Marketing / artist relations:** manages leads, artist communications, campaigns and approved public artist features. Cannot view private payout data unless separately authorised.
- **Support / accounts:** handles enquiries, payment records, statements and support tickets according to least-privilege permissions. Sensitive payout actions require explicit permission.
- **CEO / administrator:** manages staff access, packages, commercial settings, partner configuration and high-level reporting.
- **Super administrator:** technical break-glass role, limited to trusted owners; all privileged actions must be audited.

### Authorization requirements

1. Default to deny. A signed-in user is not automatically an artist, label manager or staff member.
2. Enforce access on the server in the data-access/service layer, Server Actions and Route Handlers. Hiding a button or page is not authorization.
3. Resolve the Clerk `userId` on the server and map it to an internal application user record.
4. For every artist-owned record, verify that the authenticated user owns it or has an active, authorised label membership.
5. For staff functions, verify the exact role/permission required for the operation.
6. Scope every list query and mutation to the current user, artist or authorised organisation. Never trust a submitted `artistId`, `releaseId`, `organizationId` or role from the browser without a server-side ownership check.
7. Keep authorization in reusable functions such as `requireUser()`, `requireRole()`, `requirePermission()` and `requireArtistAccess()`.
8. Use database membership records as the source of truth for label membership and fine-grained application permissions. Clerk Organizations may be added for label team invitations and organisation switching, but do not rely on client-supplied organization claims alone.
9. Audit role changes, manual release status changes, refunds, royalty adjustments, payout approvals and other sensitive actions.

---

## 5. Application routes and experience

Use route groups and layouts to separate public, authenticated and staff experiences. Keep URLs readable and stable.

### Public website

- `/` — homepage with the headline **“YOUR MUSIC DESERVES THE WORLD.”** Supporting message: “Distribute. Promote. Earn. Take your sound to Spotify, Apple Music, Amazon Music and more through Golf Coast Production.” Do not imply every store is available until the selected partner confirms it.
- `/about` — company story, mission, vision, operating divisions and Uganda-first approach.
- `/distribution` — how distribution works, supported destinations (only verified ones), release workflow, requirements and FAQs.
- `/pricing` — configurable packages, inclusions, renewal rules, commissions and refund terms.
- `/artist-services` — branding, artist development, label support and management services.
- `/promotions` — release campaigns, artwork, social media and media services.
- `/artists` and `/artists/[slug]` — approved public artist profiles only.
- `/releases` and `/releases/[slug]` — approved public releases only, with artist consent and permitted artwork/links.
- `/contact` — enquiry form and business contact channels.
- `/help` — FAQs, release guidance, complaints and takedown instructions.
- `/privacy`, `/terms`, `/artist-agreement`, `/royalty-policy` — publish only reviewed policy/legal content. Use clearly marked draft text until approved by G-C-P and its legal adviser.

### Authentication

- `/sign-in`
- `/sign-up`
- `/account` — account/security settings using Clerk components where suitable.

### Artist portal

- `/dashboard` — overview of profile completion, current releases, pending actions, recent payments and support updates.
- `/dashboard/profile` — legal name, artist name, contacts, country, verification status and payout profile.
- `/dashboard/releases` — list, filters, statuses and release history.
- `/dashboard/releases/new` — multi-step release submission.
- `/dashboard/releases/[id]` — metadata, tracks, assets, rights declarations, review feedback, partner/store status and timeline.
- `/dashboard/orders` — purchased services/packages and payment records.
- `/dashboard/royalties` — statement periods, gross receipts, deductions, G-C-P commission and net balance based on available source data.
- `/dashboard/payouts` — payout profile, requests, eligibility, status and payout history.
- `/dashboard/analytics` — partner-supplied store analytics only; show an honest “data not available” state when no feed exists.
- `/dashboard/support` — tickets, ticket details, replies and takedown/correction requests.
- `/dashboard/notifications` — account, release, payment and support notifications.

### Internal operations portal

- `/admin` — operations overview and KPIs.
- `/admin/artists` — artist search, verification status and profile management.
- `/admin/labels` — label accounts and authorised artist memberships.
- `/admin/releases` — review queue, rights checks, metadata/artwork/audio review, approval, rejection and correction requests.
- `/admin/distribution` — partner configuration, approved-release handoff, partner references, store statuses, corrections and takedowns.
- `/admin/orders` and `/admin/payments` — service orders, payment reconciliation, refunds and exceptions.
- `/admin/royalties` — statement uploads/imports, reconciliation, adjustments and statement publication.
- `/admin/payouts` — payout requests, verification, approval, processing and proof/reference records.
- `/admin/support` — support queue and complaints.
- `/admin/marketing` — artist leads, campaigns, referral sources and featured-artist workflow.
- `/admin/packages` — pricing, inclusions, renewals, commission settings and visibility.
- `/admin/settings` — staff users, roles, audit log, payment provider and distribution partner settings.

All admin routes and all admin mutations must enforce server-side permissions.

---

## 6. Core business workflows

### 6.1 Artist onboarding

1. Artist creates an account through Clerk.
2. The application creates or links an internal user record using the Clerk user ID.
3. Artist completes legal name, stage/artist name, contact details, country and payout profile.
4. The system stores profile verification state separately from Clerk authentication state.
5. Staff can review/verify the profile and request missing information.
6. Artist sees profile completion and verification status.

Do not collect identity documents unless G-C-P confirms the exact verification requirement, legal basis, retention policy and approved secure storage process.

### 6.2 Package selection and payment

1. Artist selects a published package or service.
2. The server calculates price, currency, inclusions, validity and any discount from database configuration. Never trust a price supplied by the browser.
3. Create an order with a unique reference and an initial pending status.
4. Start checkout using the configured payment provider adapter.
5. Verify payment using the provider's server-to-server verification endpoint and/or signed webhook. A browser redirect alone is not proof of payment.
6. Make webhook handling idempotent. Repeated notifications must not create duplicate paid orders or duplicate fulfilment.
7. Reconcile gateway transactions, fees, refunds and settlement records.
8. Make the paid order available for the relevant release/service workflow.

The business plan's proposed introductory prices are **illustrative, not approved hard-coded constants**:

| Package | Indicative price from the plan | Illustrative inclusion |
|---|---:|---|
| G-C-P Basic | UGX 50,000 / single | Standard release submission, basic support and delivery status updates. |
| G-C-P Premium | UGX 100,000 / single | Distribution, profile setup assistance, artwork review, social post and release report. |
| G-C-P Label | UGX 250,000 / campaign | Distribution plus campaign coordination, promotional graphics and artist-brand consultation. |
| Annual artist plan | UGX 150,000 / year (proposed) | A clearly limited number of releases or defined support benefits. |
| Label plan | Custom quote | Multi-artist account, catalogue support and negotiated services. |

Seed these as **draft/disabled** records if useful. An authorised admin must review and publish actual prices, renewal rules, tax treatment, refund policy, provider costs and commission terms before checkout is enabled.

### 6.3 Release submission

Support singles and multi-track releases through a structured release form. Keep provider-specific required fields configurable.

Capture, where relevant:

- Release title and version/subtitle.
- Release type (single, EP, album or the types supported by the selected partner).
- Primary artist, featured artists and display order.
- Genre and subgenre; language; explicit-content flag.
- Label name and copyright / phonogram lines.
- Original or planned release date, territories and requested stores.
- UPC/EAN and ISRC where already assigned; do not fabricate identifiers.
- Track title, version, primary/featured artist, audio file, track number and duration if available.
- Contributors, roles, songwriter/composer details and documented percentage splits where applicable.
- Sample declarations, featured-performance permissions and other rights confirmations.
- Cover artwork and any required supporting documents.
- Artist agreement acceptance and timestamp/version of accepted terms.

The system must support saving drafts and resuming a submission. Validate every required field on the server. Do not guess technical audio/artwork acceptance criteria: obtain them from the selected partner and make the rules configurable.

### 6.4 Release review and distribution handoff

Recommended release lifecycle:

`draft → submitted → under_review → needs_changes | rejected | approved → queued_for_delivery → submitted_to_partner → processing → delivered_to_stores → live`

Additional terminal/exception states may include `delivery_failed`, `takedown_requested`, `takedown_in_progress` and `taken_down`.

Rules:

- Store every state transition in a release status history table with actor, time, reason and optional partner reference.
- Do not let an artist mark a release as approved, delivered or live.
- Staff must record review findings and specific corrections requested.
- Approval means G-C-P has approved the release internally; it does not guarantee provider or store acceptance.
- `submitted_to_partner`, `processing`, `delivered_to_stores` and `live` may only be set from a confirmed partner response or an authorised staff action backed by a documented partner result.
- Record external partner IDs, batch/reference IDs, timestamps, errors and store-level statuses when the partner provides them.
- Support correction and takedown requests with reason, audit trail and partner response.
- In Phase 1, allow an authorised operations manager to record manual partner handoff/status updates. Clearly label the source as manual.
- In Phase 2, implement a provider adapter only against the partner's official API documentation and agreed access scope.

### 6.5 Royalty statement processing

Phase 1 must support staff-uploaded CSV/XLSX or another agreed export from the distribution provider. Build a provider-specific parser only after obtaining an actual sample report and field mapping.

Store:

- Source statement file and checksum.
- Provider and statement/reporting period.
- Original currency and source-row references.
- Track/release/store identifiers where supplied.
- Gross receipts, deductions, G-C-P commission and net artist amount as distinct values.
- Import state, validation warnings, duplicate detection and reconciliation history.
- Publication date and any later correction/version.

Do not estimate royalties from streaming counts or apply an invented fixed rate per stream. Do not display analytics/earnings the provider has not supplied. If an imported file does not contain a field, show it as unavailable rather than filling it with a guess.

### 6.6 Artist payouts

- Provide an artist payout profile and payout request workflow.
- Verify identity and destination details according to G-C-P's approved policy before payment.
- Enforce any approved minimum payout threshold and payment schedule from configuration.
- Staff must review eligibility and approve/reject payout requests with a reason.
- Record payment method, currency, amount, fees/deductions, destination reference, processing status, transaction/reference ID and proof of completion where appropriate.
- Keep artist royalty liabilities distinct from G-C-P service revenue in the data model and reporting.
- Do not imply that collecting service payments automatically enables automated artist disbursements. Confirm payout capabilities separately with the chosen provider/bank.

### 6.7 Support, corrections and complaints

Artists can open tickets for onboarding, payment, release review, metadata correction, takedown, royalty statement and payout issues. Each ticket has a category, priority, owner, status, messages, attachments where allowed and timestamps. Staff replies must be recorded. Takedown requests need a clear priority and a trackable resolution history.

---

## 7. Payments and external integrations

### Payment-provider recommendation

Build a `PaymentGateway` interface and keep the business flow provider-neutral. For Uganda, shortlist **Pesapal** and **Flutterwave** for commercial and technical evaluation:

- Pesapal's Uganda business offering lists MTN Mobile Money, Airtel Money and card payments.
- Flutterwave's Uganda payment information lists UGX card and mobile-money payment options.

This makes both relevant candidates, not an automatic selection. Compare actual merchant onboarding eligibility, settlement to G-C-P's verified business account, supported payment channels, transaction fees, settlement currencies, refunds, chargebacks, webhooks, reconciliation reports, payout support, service availability and contract terms. Complete test transactions and refund tests before going live.

Implement an interface similar to:

```ts
export interface PaymentGateway {
  createCheckout(input: CreateCheckoutInput): Promise<CheckoutResult>;
  verifyPayment(input: VerifyPaymentInput): Promise<VerifiedPaymentResult>;
  parseWebhook(request: Request): Promise<PaymentWebhookEvent>;
  refund?(input: RefundInput): Promise<RefundResult>;
}
```

The exact types must be designed to fit the selected provider's real API. Keep secrets server-only. Verify webhook signatures according to the provider's current documentation. Use idempotency keys and unique provider transaction IDs.

### Distribution-provider interface

Create a separate `DistributionProvider` interface. Its initial implementation may be a `ManualDistributionProvider` that records staff handoff and partner response details. Do not fake API calls or fabricate catalogue/store results.

When a provider is selected, add an adapter in `src/server/integrations/distribution/<provider>/` and write contract tests from its API documentation and sandbox responses. Store raw provider event identifiers and a minimal, safe audit payload; do not store secrets.

### Other external integrations

- **Clerk:** authentication and account lifecycle. Use Clerk webhooks carefully and verify webhook signatures before syncing user changes.
- **R2:** private audio/artwork/document storage; use temporary upload/download URLs and server-side ownership checks.
- **Resend:** transactional email. Sending failures must be observable and retryable.
- **Inngest:** background work and delayed workflows. Use idempotent handlers for payment webhooks, partner events and statement imports.
- **Sentry:** error monitoring with PII scrubbing.

---

## 8. Database design expectations

Design a normalised relational schema with UUID primary keys (or another consistent, documented ID strategy), foreign keys, indexes, timestamps and explicit status values. Use migrations for all schema changes.

Suggested initial tables (adjust names and normalisation after reviewing the project):

- `users` — internal user linked uniquely to `clerk_user_id`, email/display information and account state.
- `user_roles` / `user_permissions` — staff and application permissions.
- `artist_profiles` — artist identity/contact details, verification state and payout profile reference.
- `organizations` — labels/artist collectives.
- `organization_memberships` — user/artist membership and role within a label.
- `packages` — configurable pricing, currency, inclusions, renewal and publication state.
- `service_orders` — selected package/service, artist, amount snapshot, currency, status and order reference.
- `payments` — gateway, provider transaction IDs, amount, fee, status, verified timestamp and reconciliation metadata.
- `refunds` — refund requests and gateway references where supported.
- `releases` — release-level metadata, artist/label ownership, status, planned release date and provider references.
- `release_tracks` — track-level metadata and audio asset references.
- `release_contributors` — artist/contributor identity, role and split details where applicable.
- `rights_declarations` — rights warranties, sample/permission declarations and accepted agreement version.
- `release_assets` — object key, type, size, MIME type, checksum, owner and upload/verification status.
- `release_status_history` — immutable transition history, actor, source, timestamp and reason.
- `distribution_partners` — configured partner metadata and activation state; never store plaintext secrets here.
- `partner_release_records` / `partner_store_statuses` — external references and provider/store status snapshots.
- `royalty_statements` — source file, provider, period, currency, import/publication status and totals.
- `royalty_line_items` — imported source rows and their mapped release/track/store values.
- `royalty_adjustments` — authorised, explained adjustments separate from source data.
- `payout_requests` — artist request, eligibility, review and status.
- `payout_transactions` — actual payout records and transaction references.
- `support_tickets` and `support_messages` — ticket history and conversation.
- `artist_leads` / `campaigns` — optional marketing pipeline for artist acquisition.
- `notifications` — in-app notification state and links.
- `webhook_events` — verified external event identifiers and processing outcomes for deduplication.
- `audit_logs` — sensitive action history.

### Database rules

- Use `numeric`/decimal-safe representations for money; never use JavaScript floating-point arithmetic for currency calculations. Store the currency code on every monetary amount.
- Snapshot package name, price, currency and commercial terms on each order so later package edits do not rewrite history.
- Use database transactions for related writes such as payment confirmation plus order fulfilment, or statement publication plus ledger updates.
- Add unique constraints for Clerk user IDs, order references, provider transaction IDs, webhook event IDs and partner identifiers where appropriate.
- Index common filters: artist, organization, release status, release date, order status, statement period, payout status and created timestamps.
- Use soft deletion only where justified; rights, payments, statements and audit histories should generally be retained according to an approved retention policy rather than casually deleted.
- Never expose raw database rows directly to the browser. Return typed, minimal DTOs.
- Do not use production `db:push` workflows. Generate, review and apply versioned migrations.

---

## 9. File upload, storage and media security

Use Cloudflare R2 or another approved S3-compatible object store for audio, artwork and documents. PostgreSQL stores metadata and object keys, not the binary content.

### Upload flow

1. Authenticated client requests an upload intent for a specific release/asset type.
2. Server verifies artist/label ownership, release editability, permitted asset type and configured size limits.
3. Server creates a random, non-guessable object key and short-lived presigned upload URL.
4. Browser uploads directly to private object storage.
5. Client calls a finalise endpoint; server checks object existence, expected key, size and metadata and marks the asset as uploaded/pending validation.
6. The system validates file type using server-side inspection (not only the browser filename or declared MIME type), records checksum/size and queues any optional malware or media validation.
7. Only authorised users can obtain short-lived signed download URLs.

### File safeguards

- Keep audio and rights documents private by default.
- Never expose R2 access keys or permanent object URLs in client code.
- Use object keys that do not contain personal data.
- Enforce configurable max sizes and MIME/type rules from the selected partner's actual requirements.
- Use multipart/resumable uploads for large WAV files; make retries safe.
- Avoid loading entire audio files into Next.js request memory.
- Do not allow an artist to overwrite an already-approved asset without creating a new version and triggering review again.
- Log upload errors without logging signed URLs or secrets.

---

## 10. Architecture and code organisation

Use a **modular monolith**: one Next.js application with clearly separated domain modules, server-side services and integration adapters.

Suggested structure:

```text
src/
  app/
    (marketing)/
    (auth)/
    (artist)/dashboard/
    (admin)/admin/
    api/
  components/
    ui/
    layout/
    forms/
    tables/
    charts/
  features/
    artists/
    organizations/
    orders/
    payments/
    releases/
    royalties/
    payouts/
    support/
    marketing/
  server/
    auth/
    db/
      schema/
      migrations/
    dal/
    services/
    repositories/
    integrations/
      payments/
      distribution/
      storage/
      email/
    jobs/
    security/
  lib/
    env.ts
    validation/
    formatters/
    constants/
  types/
```

Keep server-only modules under `src/server` and mark them appropriately with `server-only` where useful. Never import secrets, database clients or privileged integration code into Client Components.

### Layering rules

- **UI layer:** renders pages, forms, tables and state. It does not implement business policy.
- **Server Action / Route Handler layer:** authenticates, validates input, calls the domain service and returns a safe result.
- **Domain/service layer:** owns business rules, status transitions, pricing calculations, permissions and workflow decisions.
- **Repository/data-access layer:** owns database queries and query-level access scoping.
- **Integration layer:** adapts Clerk events, payment gateways, distribution providers, object storage, email and background jobs to internal interfaces.

Do not put large SQL queries, payment logic or state-transition rules inside React components or page files.

### Next.js implementation rules

- Prefer Server Components for data fetching and static/mostly static page content.
- Use Client Components only for genuine interactivity such as multi-step forms, upload progress, charts and filters.
- Use Server Actions for trusted same-application mutations when appropriate; use Route Handlers for provider webhooks and public HTTP interfaces.
- Validate all external input with Zod on the server.
- Revalidate or refresh only the relevant paths/tags after a successful mutation.
- Do not cache authenticated, user-specific or financially sensitive data across users.
- Follow the installed Next.js version's conventions. In Next.js 16+, use `proxy.ts`; on Next.js 15 and earlier use `middleware.ts` where Clerk's middleware integration is required.

---

## 11. Brand and UI/UX requirements

The application must feel like a credible music technology and distribution company, not merely a recording studio website.

### Brand palette from the business plan

| Token | Colour | Hex |
|---|---|---|
| Light blue | Primary brand accent | `#79C5EF` |
| Orange | Action / highlight | `#F28B24` |
| Navy | Primary text / dark surfaces | `#153B5B` |
| Pale blue | Soft backgrounds | `#EAF6FD` |
| White | Main surface | `#FFFFFF` |

Create semantic CSS variables for these tokens and use them consistently. Maintain accessible text/background contrast; do not use brand colours where they make text hard to read.

### Visual direction

- Clean, modern music-tech design.
- Strong artist photography and release artwork, used only where G-C-P has permission.
- Clear calls to action: “Distribute Your Music”, “Submit a Release”, “Explore Services”, “Get Started”.
- Generous white space, clean typography, clear status indicators and consistent cards/tables.
- Responsive layouts for phones first, then tablet and desktop. Many artists will access the platform on mobile devices.
- Accessible labels, keyboard navigation, visible focus states, meaningful errors and loading/empty states.
- Use skeletons or progress indicators for uploads and background processing.
- Do not make status depend on colour alone; include text and icons.

### Language and locale

- Initial interface language: English.
- Default business currency: UGX.
- Use `Africa/Kampala` for business-facing date/time display unless the user selects a different locale/time zone.
- Store timestamps in UTC and format for the user's configured locale/time zone.
- Design the content layer so additional regional languages can be added later without rewriting the application.

---

## 12. Admin reporting and product KPIs

Provide admin reporting for the metrics defined in the plan:

- Artists registered, verified and actively releasing.
- Releases submitted, accepted, rejected and live.
- Average time from complete submission to store delivery, where reliable timestamps exist.
- Release correction and takedown rates.
- Artist retention and repeat release rate.
- Revenue per artist, gross margin per release and monthly recurring revenue where applicable.
- Marketing cost per acquired paying artist, when campaign spend data is entered.
- Royalty statement accuracy and payout timeliness.

Also provide operational queues for releases waiting for review, corrections, partner handoff, failed delivery, statement import exceptions, pending payout approval and unresolved support tickets.

Do not show an impressive-looking metric if the underlying data is missing or incomplete. Label estimated/planning figures as estimates and actual system records as actuals.

---

## 13. Security, privacy and reliability baseline

Treat artist, rights, payment and royalty information as sensitive business data.

- Keep all API keys and secrets in server-side environment variables or a managed secret store. Never commit them or expose them via `NEXT_PUBLIC_` variables.
- Create `.env.example` with variable names and safe placeholders only. Never print, copy or rewrite existing secret values.
- Verify Clerk, payment and distribution webhook signatures using the current provider specifications.
- Use idempotency for all payment, payout, statement import and partner event handlers.
- Protect every server mutation with authentication, role/ownership checks and schema validation.
- Apply rate limits to sign-up-adjacent forms, contact forms, upload-intent endpoints, support submission and sensitive operations.
- Use secure headers and safe redirect handling. Avoid open redirects and unsafe HTML rendering.
- Store password/auth data only with Clerk; never store passwords in the G-C-P database.
- Never store full card numbers or CVV. Use the gateway's hosted/tokenised payment flow.
- Minimise collection of identity and payout data. Restrict access and define retention/deletion rules with G-C-P and its legal adviser.
- Use audit logs for payments, refunds, rights decisions, release status changes, role changes, royalty adjustments and payouts.
- Do not log access tokens, signed file URLs, secret keys, full bank details or unnecessary personal information.
- Configure backups and test recovery. Use Neon branching for development/preview workflows where appropriate.
- Add error monitoring and operational alerts for failed payment webhooks, failed partner jobs, failed emails, statement import exceptions and repeated upload failures.
- Keep financial ledger records immutable where possible; record corrections as reversing/adjustment entries rather than silently overwriting history.

---

## 14. Testing and acceptance criteria

Every feature must include relevant unit, integration or end-to-end tests. Do not mark a feature complete because its page renders.

### Required tests

- A visitor cannot access artist or admin data.
- An artist cannot view or mutate another artist's profile, releases, statements, orders or payout requests.
- A label manager can access only the artists/releases linked through authorised membership.
- A marketing user cannot access payout information without the required permission.
- An artist can save a draft release, upload required assets, submit it and see review feedback.
- An artist cannot approve their own release or set partner/store status.
- Staff can request corrections, approve a complete submission and record a manual partner handoff.
- An invalid or unverified payment webhook cannot mark an order paid.
- Replaying the same valid payment webhook does not duplicate payment, order fulfilment or notifications.
- Payment amount/currency must match the order before fulfilment.
- A statement import reports malformed rows and duplicates; totals reconcile to the imported source.
- Gross receipts, deductions, commission and net amount are not conflated.
- Artists cannot access private R2 objects owned by another artist.
- Expired or tampered upload/download links fail as expected.
- Payout requests cannot be approved by unauthorised users or paid twice.
- Sensitive operations generate audit records.

### Definition of done for a feature

A feature is done only when:

1. The relevant user journey works end to end.
2. Server-side authorization and validation are implemented.
3. Database migrations are included and reviewed.
4. Loading, empty, success and error states exist.
5. Relevant tests pass.
6. Logs and monitoring do not leak secrets or unnecessary PII.
7. Documentation and environment variable examples are updated.

Before reporting completion, run the project's available checks, at minimum:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

If a script is not configured, add an appropriate script or state clearly that the check could not be run. Do not claim checks passed unless they actually passed.

---

## 15. Delivery phases and implementation order

Build in vertical slices so that each phase produces a working system.

### Phase 0 — repository and decision audit

- Inspect the repository, package manager, Next.js version, current routing, UI conventions, existing auth, database and environment variable names.
- Identify missing external decisions: distribution provider, payment provider, approved prices/commissions, legal documents, actual audio/artwork specifications and payout rules.
- Create/refresh `AGENT.md`, `README.md`, architecture notes and `.env.example` without exposing secrets.
- Do not block all development on vendor contracts. Implement stable internal interfaces and a manual Phase 1 workflow.

### Phase 1 — foundation

- Set up Next.js App Router, TypeScript strict mode, Tailwind and the component system.
- Configure Clerk using the current official Next.js App Router integration.
- Configure Neon PostgreSQL, Drizzle schema, migrations and seed scripts.
- Create the application user sync/mapping and server-side authorization helpers.
- Implement global layouts, responsive navigation, brand tokens and error/loading states.
- Add unit, integration and Playwright test foundations.

### Phase 2 — public website and conversion

- Build homepage, About, Distribution, Pricing, Artist Services, Promotions, approved Artists/Releases, Contact and Help.
- Make packages and public content database-managed where staff need to update them.
- Add contact/lead capture with anti-spam protection and notification email.
- Keep legal pages as reviewed content; label unapproved policy text as draft in the admin CMS.

### Phase 3 — artist onboarding and dashboard

- Implement Clerk sign-in/sign-up, internal user records and artist profiles.
- Build profile completion and verification workflow.
- Build dashboard layout, release list, order list, notifications and support entry point.
- Add label/organisation membership model if it is needed for launch clients.

### Phase 4 — orders and payment collection

- Implement package management and order creation.
- Build payment adapter and sandbox integration for the selected provider.
- Implement signed webhook verification, idempotency, payment verification, refund records and reconciliation.
- Do not activate live checkout until G-C-P has confirmed the provider account and business settings.

### Phase 5 — release intake and operations

- Build multi-step release editor, track/contributor data, rights declarations and file uploads.
- Build R2 private storage and upload finalisation/validation.
- Implement release state machine, admin review queue, correction requests, approval and audit trail.
- Implement manual provider handoff and store status recording.
- Test the complete artist-to-operations workflow.

### Phase 6 — royalties, payouts and support

- Build statement upload/import using an actual sample partner report.
- Add reconciliation, publication, artist royalty views and transparent calculations.
- Build payout requests, staff approval and manual payout recording until an approved payout integration exists.
- Complete ticketing, messages, complaints, corrections and takedown workflows.

### Phase 7 — automation and provider APIs

- Add Inngest workflows for email notifications, payment events, statement processing and provider operations.
- Integrate the selected distribution partner only after written approval and API documentation are available.
- Add partner status webhooks/polling, retries, dead-letter/error review and idempotency.
- Add partner-supplied analytics and catalogue reporting.

### Phase 8 — launch hardening

- Run end-to-end security and permission tests.
- Verify backup and recovery process.
- Configure production domains, Clerk production instance, Neon production branch, R2 bucket access, email DNS, monitoring and deployment environments.
- Confirm business policies, pricing, contracts, support contacts and payment/payout procedures.
- Run a small controlled pilot before opening registration broadly.

---

## 16. Environment variables

Maintain a `.env.example` file containing names and placeholders only. Actual values must be configured locally or in the deployment provider's encrypted environment settings.

Suggested variables (adjust to chosen SDKs and integrations):

```dotenv
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_ENV=development

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Neon Postgres
DATABASE_URL=
DATABASE_URL_UNPOOLED=

# Cloudflare R2 / S3-compatible storage
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=
R2_PUBLIC_BASE_URL=

# Payment gateway — populate only for the selected provider
PAYMENT_PROVIDER=
PAYMENT_SECRET_KEY=
PAYMENT_PUBLIC_KEY=
PAYMENT_WEBHOOK_SECRET=

# Distribution provider — populate only after contract/API approval
DISTRIBUTION_PROVIDER=
DISTRIBUTION_API_BASE_URL=
DISTRIBUTION_API_KEY=
DISTRIBUTION_WEBHOOK_SECRET=

# Email
RESEND_API_KEY=
EMAIL_FROM=

# Background jobs
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=

# Monitoring / analytics (optional)
SENTRY_DSN=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

Never create a fake value that looks like a real secret. Never add server-only secrets to a `NEXT_PUBLIC_` variable. Do not read out or print existing `.env` files in agent summaries.

---

## 17. AI coding agent operating instructions

For every task:

1. **Inspect first.** Read the relevant files and understand the current repository before editing.
2. **Plan briefly.** Identify the user journey, affected modules, database changes, permissions, integrations and tests.
3. **Implement the smallest complete slice.** Avoid unrelated refactors and unnecessary dependencies.
4. **Validate inputs and permissions server-side.** Never rely on browser state as proof of identity, price, ownership or permission.
5. **Use real provider contracts.** When a provider is not chosen or its docs/credentials are unavailable, implement a typed adapter boundary and a clearly labelled manual workflow. Do not invent endpoints or response payloads.
6. **Protect business data.** Keep rights, financial, identity and uploaded media private and tenant-scoped.
7. **Test the actual workflow.** Include happy path, failure path, duplicate webhook/event and unauthorised-access tests where relevant.
8. **Document decisions.** Update README/architecture notes for setup, migrations, environment variables and integration assumptions.
9. **Report honestly.** Summarise files changed, migrations, checks run, checks not run, required environment variables and unresolved business decisions. Never claim deployment, payment, email delivery or provider integration succeeded unless it was actually verified.

### Do not

- Do not build a direct Spotify/Apple Music/Amazon Music delivery integration unless G-C-P has the required direct commercial and technical agreements.
- Do not invent provider IDs, ISRCs, UPCs, royalty values, stream counts, store statuses or artist payout amounts.
- Do not treat a redirect to a payment success page as proof of payment.
- Do not trust client-supplied prices, roles, artist IDs, file keys or ownership claims.
- Do not make the artist's uploaded master recording publicly accessible by default.
- Do not silently alter accepted agreements, financial history or published royalty statements.
- Do not enable a package, live payment gateway or distribution integration before the required business configuration is approved.
- Do not put every feature into one giant page, one Server Action or one database query module.
- Do not add a dependency when a small, clear implementation using the existing stack is sufficient.

---

## 18. Business assumptions requiring owner approval

Record these as open decisions in the project README or an `OPEN_DECISIONS.md` file. Do not resolve them by guessing:

1. Which distribution provider will G-C-P contract with, and does the contract explicitly permit onboarding third-party artists under the G-C-P brand?
2. Which DSPs, territories, release types, file formats and metadata requirements are supported by that provider?
3. Will Phase 1 use manual partner portal submission, a white-label portal, or a limited API?
4. Which payment gateway is approved after merchant onboarding, total fee comparison and settlement testing?
5. Which payout methods and payment thresholds are approved for artists?
6. What are the final package prices, G-C-P commission, renewal rules, refund rules and tax treatment?
7. What are the approved artist agreement, privacy policy, terms, royalty policy, rights declarations and takedown procedures?
8. What identity/profile verification is required, who may access the information and how long should it be retained?
9. What exact release audio/artwork specifications and delivery lead times does the selected provider require?
10. Which staff members are appointed to the four core operating functions described in the plan?

The business plan proposes a lean four-person core team: Managing Director/CEO; Distribution & Operations Manager; Marketing & Artist Relations Officer; Customer Support & Accounts Assistant. Specialist website/API development, entertainment legal advice, accounting, design/video and IT/security support may initially be outsourced.

---

## 19. Launch goals and operational targets

Treat these as planning targets, not guaranteed outcomes:

- First validation milestone: onboard 50 artists and target at least 20 paid releases.
- First 30 days: brand/site launch, partner selection, artist education and outreach; target 20 interested artists.
- Days 31–60: open registration, publish artist stories and build studio partnerships; target 30 registered artists.
- Days 61–90: test paid campaigns and referrals; target 20 paid releases.
- Longer-term targets in the plan: 50–100 registered artists around months 5–6, regional growth in months 7–9, and 100–200 active artists around months 10–12 subject to capacity.

The initial business plan estimates UGX 8M–15M as an indicative launch budget, with a sample UGX 9M allocation excluding major custom software development. Do not assume this software project has that budget available; obtain the project owner's actual development and operating budget.

---

## 20. Official technical references

Use current official documentation and verify instructions against the versions in the repository before implementing integrations.

- Next.js App Router: https://nextjs.org/docs/app
- Next.js authentication guidance: https://nextjs.org/docs/app/guides/authentication
- Next.js Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
- Clerk Next.js App Router quickstart: https://clerk.com/docs/nextjs/getting-started/quickstart
- Clerk `auth()` reference: https://clerk.com/docs/nextjs/reference/app-router/auth
- Neon serverless driver: https://neon.com/docs/serverless/serverless-driver
- Neon + Drizzle guide: https://neon.com/docs/guides/drizzle
- Drizzle + Neon reference: https://orm.drizzle.team/docs/connect-neon
- Cloudflare R2 presigned URLs: https://developers.cloudflare.com/r2/api/s3/presigned-urls/
- Cloudflare R2 upload methods: https://developers.cloudflare.com/r2/objects/upload-objects/
- Inngest Next.js quickstart: https://www.inngest.com/docs/getting-started/nextjs-quick-start
- Inngest idempotency: https://www.inngest.com/docs/durable-execution/guides-and-advanced/idempotency
- Vercel Next.js deployment: https://vercel.com/docs/frameworks/full-stack/nextjs
- Pesapal Uganda: https://www.pesapal.com/ug
- Flutterwave Uganda: https://flutterwave.com/ug

---

## Final instruction

Build G-C-P as a trustworthy, Uganda-first music distribution and artist-services platform. Prioritise correct rights handling, accurate release operations, transparent money flows, reliable support and secure artist data over flashy features. Deliver a modular, tested MVP that works with a manual provider-backed operating model first, then automate only when G-C-P has selected providers and confirmed their actual capabilities.
