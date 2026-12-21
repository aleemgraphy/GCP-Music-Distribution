import {
  boolean,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const accountStatus = pgEnum("account_status", ["active", "disabled", "deletion_pending"]);
export const artistVerificationStatus = pgEnum("artist_verification_status", ["pending", "verified", "rejected"]);
export const releaseStatus = pgEnum("release_status", [
  "draft",
  "submitted",
  "needs_corrections",
  "in_review",
  "approved",
  "sent_to_partner",
  "live",
  "rejected",
  "takedown_requested",
  "taken_down",
]);
export const orderStatus = pgEnum("order_status", ["pending", "proof_submitted", "approved", "rejected", "cancelled"]);
export const ticketStatus = pgEnum("ticket_status", ["open", "pending", "resolved", "closed"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: varchar("clerk_user_id", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull(),
  displayName: varchar("display_name", { length: 255 }),
  status: accountStatus("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userRoles = pgTable("user_roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  role: varchar("role", { length: 64 }).notNull(),
});

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const organizationMemberships = pgTable("organization_memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  role: varchar("role", { length: 64 }).notNull(),
  active: boolean("active").notNull().default(true),
});

export const artistProfiles = pgTable("artist_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().unique().references(() => users.id),
  organizationId: uuid("organization_id").references(() => organizations.id),
  artistName: varchar("artist_name", { length: 255 }).notNull(),
  legalName: varchar("legal_name", { length: 255 }),
  country: varchar("country", { length: 2 }).notNull().default("UG"),
  phone: varchar("phone", { length: 50 }),
  verificationStatus: artistVerificationStatus("verification_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const packages = pgTable("packages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("UGX"),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const serviceOrders = pgTable("service_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: varchar("reference", { length: 64 }).notNull().unique(),
  artistId: uuid("artist_id").notNull().references(() => artistProfiles.id),
  packageId: uuid("package_id").notNull().references(() => packages.id),
  packageNameSnapshot: varchar("package_name_snapshot", { length: 255 }).notNull(),
  amountSnapshot: numeric("amount_snapshot", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: orderStatus("status").notNull().default("pending"),
  proofObjectKey: text("proof_object_key"),
  proofSubmittedAt: timestamp("proof_submitted_at", { withTimezone: true }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewReason: text("review_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("service_orders_artist_idx").on(table.artistId),
  index("service_orders_status_idx").on(table.status),
]);

export const releases = pgTable("releases", {
  id: uuid("id").primaryKey().defaultRandom(),
  artistId: uuid("artist_id").notNull().references(() => artistProfiles.id),
  organizationId: uuid("organization_id").references(() => organizations.id),
  orderId: uuid("order_id").references(() => serviceOrders.id),
  title: varchar("title", { length: 255 }).notNull(),
  releaseType: varchar("release_type", { length: 16 }).notNull(),
  primaryArtist: varchar("primary_artist", { length: 255 }).notNull(),
  labelName: varchar("label_name", { length: 255 }),
  releaseDate: timestamp("release_date", { withTimezone: true }),
  genres: text("genres").array(),
  primaryLanguage: varchar("primary_language", { length: 32 }),
  territories: text("territories").array(),
  copyrightLine: varchar("copyright_line", { length: 255 }),
  coverDescription: text("cover_description"),
  status: releaseStatus("status").notNull().default("draft"),
  partnerReference: varchar("partner_reference", { length: 255 }),
  partnerStatusSource: varchar("partner_status_source", { length: 64 }).default("manual"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("releases_artist_idx").on(table.artistId),
  index("releases_status_idx").on(table.status),
]);

export const releaseTracks = pgTable("release_tracks", {
  id: uuid("id").primaryKey().defaultRandom(),
  releaseId: uuid("release_id").notNull().references(() => releases.id),
  trackNumber: integer("track_number").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  primaryArtist: varchar("primary_artist", { length: 255 }).notNull(),
  featuredArtists: text("featured_artists"),
  genre: varchar("genre", { length: 128 }),
  trackVersion: varchar("track_version", { length: 128 }),
  songwriter: text("songwriter"),
  producer: text("producer"),
  durationSeconds: integer("duration_seconds"),
  language: varchar("language", { length: 32 }),
  lyrics: text("lyrics"),
  explicitContent: boolean("explicit_content").notNull().default(false),
});

export const releaseAssets = pgTable("release_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  releaseId: uuid("release_id").notNull().references(() => releases.id),
  trackId: uuid("track_id").references(() => releaseTracks.id),
  assetType: varchar("asset_type", { length: 32 }).notNull(),
  objectKey: text("object_key").notNull().unique(),
  mimeType: varchar("mime_type", { length: 128 }),
  sizeBytes: integer("size_bytes"),
  checksumSha256: varchar("checksum_sha256", { length: 64 }),
  uploadStatus: varchar("upload_status", { length: 32 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rightsDeclarations = pgTable("rights_declarations", {
  id: uuid("id").primaryKey().defaultRandom(),
  releaseId: uuid("release_id").notNull().unique().references(() => releases.id),
  ownsMasters: boolean("owns_masters").notNull(),
  ownsComposition: boolean("owns_composition").notNull(),
  samplesCleared: boolean("samples_cleared").notNull(),
  featuredPermissions: boolean("featured_permissions").notNull(),
  artworkPermission: boolean("artwork_permission").notNull(),
  noProhibitedContent: boolean("no_prohibited_content").notNull(),
  thirdPartyDistributionNotice: boolean("third_party_distribution_notice").notNull(),
  agreementVersion: varchar("agreement_version", { length: 64 }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull(),
});

export const releaseStatusHistory = pgTable("release_status_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  releaseId: uuid("release_id").notNull().references(() => releases.id),
  fromStatus: releaseStatus("from_status"),
  toStatus: releaseStatus("to_status").notNull(),
  actorUserId: uuid("actor_user_id").references(() => users.id),
  reason: text("reason"),
  partnerReference: varchar("partner_reference", { length: 255 }),
  source: varchar("source", { length: 32 }).notNull().default("staff"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: varchar("reference", { length: 64 }).notNull().unique(),
  artistId: uuid("artist_id").notNull().references(() => artistProfiles.id),
  category: varchar("category", { length: 64 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  status: ticketStatus("status").notNull().default("open"),
  priority: varchar("priority", { length: 16 }).notNull().default("normal"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const supportMessages = pgTable("support_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id").notNull().references(() => supportTickets.id),
  authorUserId: uuid("author_user_id").notNull().references(() => users.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: uuid("actor_user_id").references(() => users.id),
  action: varchar("action", { length: 128 }).notNull(),
  entityType: varchar("entity_type", { length: 64 }).notNull(),
  entityId: uuid("entity_id").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
