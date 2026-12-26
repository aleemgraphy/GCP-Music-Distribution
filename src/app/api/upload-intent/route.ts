import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as Sentry from "@sentry/nextjs";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, releases } from "@/server/db/schema";
import { and, eq } from "drizzle-orm";
import { createPrivateUploadUrl } from "@/server/integrations/storage/r2";
import { isValidReleaseAsset } from "@/features/releases/assets";

const inputSchema = z.object({
  releaseId: z.string().uuid(),
  assetType: z.enum(["audio", "artwork"]),
  sizeBytes: z.number().int().positive(),
  mimeType: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const input = inputSchema.parse(await request.json());
    if (!isValidReleaseAsset(input.assetType, input.mimeType, input.sizeBytes)) {
      return NextResponse.json({ error: "Unsupported file type or size." }, { status: 400 });
    }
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

    const result = await createPrivateUploadUrl(
      input.assetType,
      { releaseId: release.id, artistId: artist.id, userId: user.id },
      input.mimeType,
      input.sizeBytes,
    );
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
    }
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 });
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in to upload release assets." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
      return NextResponse.json({ error: "The database is not configured." }, { status: 503 });
    }
    if (error instanceof Error && error.message === "R2_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });
    }
    console.error("Upload intent failed");
    Sentry.captureException(error, { tags: { integration: "cloudflare-r2" } });
    return NextResponse.json({ error: "Upload intent could not be created." }, { status: 500 });
  }
}
