import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required; configure it in .env.local first.");
}

if (process.env.SEED_DEMO_DATA !== "true") {
  throw new Error("Set SEED_DEMO_DATA=true to confirm demo-data seeding.");
}

if (process.env.NODE_ENV === "production") {
  throw new Error("Demo data cannot be seeded when NODE_ENV=production.");
}

const target = new URL(databaseUrl);
const databaseName = decodeURIComponent(target.pathname.replace(/^\//, ""));
if (!target.hostname.endsWith(".neon.tech") || databaseName !== "gcp_music_distribution") {
  throw new Error("Demo data is restricted to the gcp_music_distribution Neon database.");
}

const sql = neon(databaseUrl);

await sql.transaction((tx) => [
  tx`INSERT INTO users (id, clerk_user_id, email, display_name)
     VALUES ('00000000-0000-4000-8000-000000000001', 'demo_clerk_artist', 'demo.artist@example.invalid', 'Demo Artist')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO users (id, clerk_user_id, email, display_name)
     VALUES ('00000000-0000-4000-8000-000000000002', 'demo_clerk_admin', 'demo.admin@example.invalid', 'Demo Administrator')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO organizations (id, name, slug)
     VALUES ('00000000-0000-4000-8000-000000000101', 'Demo Label', 'demo-label')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO user_roles (id, user_id, role)
     VALUES ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000002', 'admin')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO organization_memberships (id, organization_id, user_id, role)
     VALUES ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001', 'artist')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO artist_profiles (id, user_id, organization_id, artist_name, legal_name, country, verification_status)
     VALUES ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'Demo Artist', 'Sample Person', 'UG', 'verified')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO packages (id, name, slug, description, amount, currency, published)
     VALUES ('00000000-0000-4000-8000-000000000301', 'Demo Single', 'demo-single', 'Synthetic package for development testing.', 25000, 'UGX', true)
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO service_orders (id, reference, artist_id, package_id, package_name_snapshot, amount_snapshot, currency, status)
     VALUES ('00000000-0000-4000-8000-000000000401', 'DEMO-ORDER-001', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000301', 'Demo Single', 25000, 'UGX', 'pending')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO releases (id, artist_id, organization_id, order_id, title, release_type, primary_artist, label_name, genres, primary_language, territories, status)
     VALUES ('00000000-0000-4000-8000-000000000501', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000401', 'Demo Single', 'single', 'Demo Artist', 'Demo Label', ARRAY['Afrobeats', 'Demo'], 'English', ARRAY['UG'], 'submitted')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO releases (id, artist_id, organization_id, title, release_type, primary_artist, label_name, genres, primary_language, territories, status)
     VALUES ('00000000-0000-4000-8000-000000000502', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', 'Demo Live Track', 'single', 'Demo Artist', 'Demo Label', ARRAY['Afrobeats', 'Demo'], 'English', ARRAY['UG'], 'live')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO release_tracks (id, release_id, track_number, title, primary_artist, genre, duration_seconds, language, explicit_content)
     VALUES ('00000000-0000-4000-8000-000000000601', '00000000-0000-4000-8000-000000000501', 1, 'Demo Single', 'Demo Artist', 'Afrobeats', 180, 'English', false)
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO support_tickets (id, reference, artist_id, category, subject, status, priority)
     VALUES ('00000000-0000-4000-8000-000000000701', 'DEMO-TICKET-001', '00000000-0000-4000-8000-000000000201', 'release', 'Demo support request', 'open', 'normal')
     ON CONFLICT (id) DO NOTHING`,
  tx`INSERT INTO support_messages (id, ticket_id, author_user_id, body)
     VALUES ('00000000-0000-4000-8000-000000000801', '00000000-0000-4000-8000-000000000701', '00000000-0000-4000-8000-000000000001', 'Synthetic development record.')
     ON CONFLICT (id) DO NOTHING`
]);

console.log("Seeded demo artist, package, order, releases, track, and support ticket.");
