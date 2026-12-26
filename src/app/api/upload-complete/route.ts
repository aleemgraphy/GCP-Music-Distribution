import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import * as Sentry from "@sentry/nextjs";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, releaseAssets, releases } from "@/server/db/schema";
import { inspectPrivateObject } from "@/server/integrations/storage/r2";
import { isReleaseAssetKeyOwnedBy, isValidReleaseAsset } from "@/features/releases/assets";

const inputSchema = z.object({
  releaseId: z.string().uuid(),
  assetType: z.enum(["audio", "artwork"]),
  key: z.string().min(1).max(512),
});

export async function POST(request: NextRequest) {
  try {
    const input = inputSchema.parse(await request.json());
    if (!db) return NextResponse.json({ error: "Storage is not configured." }, { status: 503 });

    const user = await requireUser();
    const artist = await db.query.artistProfiles.findFirst({
      where: eq(artistProfiles.userId, user.id),
    });
    if (!artist) return NextResponse.json({ error: "Artist profile required." }, { status: 403 });

    const release = await db.query.releases.findFirst({
      where: and(eq(releases.id, input.releaseId), eq(releases.artistId, artist.id)),
    });
    if (!release) return NextResponse.json({ error: "Release not found." }, { status: 404 });
    if (!["draft", "needs_corrections"].includes(release.status)) {
      return NextResponse.json({ error: "This release is no longer editable." }, { status: 409 });
    }
    if (!isReleaseAssetKeyOwnedBy({
      key: input.key,
      releaseId: release.id,
      artistId: artist.id,
      userId: user.id,
      assetType: input.assetType,
    })) {
      return NextResponse.json({ error: "Upload key does not belong to this release." }, { status: 400 });
    }

    const object = await inspectPrivateObject(input.key);
    const mimeType = object.ContentType;
    const sizeBytes = object.ContentLength;
    if (!mimeType || sizeBytes === undefined || !isValidReleaseAsset(input.assetType, mimeType, sizeBytes)) {
      return NextResponse.json({ error: "Uploaded object type or size is invalid." }, { status: 400 });
    }

    const inserted = await db
      .insert(releaseAssets)
      .values({
        releaseId: release.id,
        assetType: input.assetType,
        objectKey: input.key,
        mimeType,
        sizeBytes,
        checksumSha256: object.ChecksumSHA256
          ? Buffer.from(object.ChecksumSHA256, "base64").toString("hex")
          : null,
        uploadStatus: "uploaded",
      })
      .onConflictDoNothing({ target: releaseAssets.objectKey })
      .returning({ id: releaseAssets.id });

    if (inserted[0]) return NextResponse.json({ assetId: inserted[0].id, status: "uploaded" });

    const existing = await db.query.releaseAssets.findFirst({
      where: and(eq(releaseAssets.objectKey, input.key), eq(releaseAssets.releaseId, release.id)),
    });
    if (!existing) return NextResponse.json({ error: "Uploaded asset could not be recorded." }, { status: 409 });
    return NextResponse.json({ assetId: existing.id, status: "uploaded" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid upload completion request." }, { status: 400 });
    }
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 });
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in to complete this upload." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
      return NextResponse.json({ error: "The database is not configured." }, { status: 503 });
    }
    if (error instanceof Error && error.message === "R2_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "$metadata" in error &&
      typeof error.$metadata === "object" &&
      error.$metadata !== null &&
      "httpStatusCode" in error.$metadata &&
      error.$metadata.httpStatusCode === 404
    ) {
      return NextResponse.json({ error: "Uploaded object was not found in private storage." }, { status: 400 });
    }
    console.error("Upload completion failed");
    Sentry.captureException(error, { tags: { integration: "cloudflare-r2" } });
    return NextResponse.json({ error: "Upload could not be verified." }, { status: 500 });
  }
}
