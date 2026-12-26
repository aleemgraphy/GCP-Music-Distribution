"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import * as Sentry from "@sentry/nextjs";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import {
  artistProfiles,
  releaseAssets,
  releaseStatusHistory,
  releaseTracks,
  releases,
  rightsDeclarations,
} from "@/server/db/schema";
import { sendReleaseSubmissionConfirmation } from "@/server/integrations/email/resend";
import type { ActionState } from "@/lib/action-state";
import { releaseSubmissionSchema } from "@/lib/validation/release";
import { canTransitionRelease, type ReleaseStatus } from "./status";

function authErrorMessage(error: unknown) {
  if (!(error instanceof Error)) return null;
  if (error.message === "AUTH_NOT_CONFIGURED") return "Sign-in is unavailable until Clerk is configured.";
  if (error.message === "UNAUTHENTICATED") return "Sign in to manage your releases.";
  if (error.message === "DATABASE_NOT_CONFIGURED") return "Release workflows are unavailable until the database is configured.";
  return null;
}

export async function createReleaseDraft(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = releaseSubmissionSchema.safeParse({
    title: formData.get("title"),
    releaseType: formData.get("releaseType"),
    primaryArtist: formData.get("primaryArtist"),
    labelName: formData.get("labelName") || undefined,
    releaseDate: formData.get("releaseDate") || undefined,
    primaryLanguage: formData.get("primaryLanguage"),
    territories: formData.get("territories"),
    copyrightLine: formData.get("copyrightLine"),
    coverDescription: formData.get("coverDescription") || undefined,
    trackTitle: formData.get("trackTitle"),
    trackArtist: formData.get("trackArtist"),
    featuredArtists: formData.get("featuredArtists") || undefined,
    genre: formData.get("genre"),
    explicitContent: formData.get("explicitContent") === "true",
    ownsMasters: formData.get("ownsMasters") === "true",
    ownsComposition: formData.get("ownsComposition") === "true",
    samplesCleared: formData.get("samplesCleared") === "true",
    featuredPermissions: formData.get("featuredPermissions") === "true",
    artworkPermission: formData.get("artworkPermission") === "true",
    noProhibitedContent: formData.get("noProhibitedContent") === "true",
    thirdPartyDistributionNotice: formData.get("thirdPartyDistributionNotice") === "true",
    agreementAccepted: formData.get("agreementAccepted") === "true",
  });

  if (!parsed.success) {
    return { ok: false, message: "Please complete all required fields and rights declarations." };
  }
  if (!db) return { ok: false, message: "Release drafts are unavailable until the database is configured." };

  try {
    const user = await requireUser();
    const artist = await db.query.artistProfiles.findFirst({
      where: eq(artistProfiles.userId, user.id),
    });
    if (!artist) return { ok: false, message: "Complete your artist profile before creating a release." };

    const data = parsed.data;
    const release = await db.transaction(async (tx) => {
      const inserted = await tx.insert(releases).values({
        artistId: artist.id,
        title: data.title,
        releaseType: data.releaseType,
        primaryArtist: data.primaryArtist,
        labelName: data.labelName,
        releaseDate: data.releaseDate ? new Date(data.releaseDate) : null,
        genres: [data.genre],
        primaryLanguage: data.primaryLanguage,
        territories: data.territories.split(",").map((item) => item.trim()).filter(Boolean),
        copyrightLine: data.copyrightLine,
        coverDescription: data.coverDescription,
        status: "draft",
      }).returning();

      const newRelease = inserted[0];
      await tx.insert(releaseTracks).values({
        releaseId: newRelease.id,
        trackNumber: 1,
        title: data.trackTitle,
        primaryArtist: data.trackArtist,
        featuredArtists: data.featuredArtists,
        genre: data.genre,
        explicitContent: data.explicitContent,
        language: data.primaryLanguage,
      });
      await tx.insert(rightsDeclarations).values({
        releaseId: newRelease.id,
        ownsMasters: data.ownsMasters,
        ownsComposition: data.ownsComposition,
        samplesCleared: data.samplesCleared,
        featuredPermissions: data.featuredPermissions,
        artworkPermission: data.artworkPermission,
        noProhibitedContent: data.noProhibitedContent,
        thirdPartyDistributionNotice: data.thirdPartyDistributionNotice,
        agreementVersion: "draft-v1",
        acceptedAt: new Date(),
      });
      await tx.insert(releaseStatusHistory).values({
        releaseId: newRelease.id,
        toStatus: "draft",
        actorUserId: user.id,
        source: "artist",
      });
      return newRelease;
    });

    revalidatePath("/dashboard/releases");
    return { ok: true, message: "Draft saved. Upload the audio and artwork to submit it for review.", releaseId: release.id };
  } catch (error) {
    const message = authErrorMessage(error);
    if (message) return { ok: false, message };
    console.error("Release draft creation failed");
    Sentry.captureException(error);
    return { ok: false, message: "The release draft could not be saved. Please try again." };
  }
}

export async function submitDraftRelease(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const releaseId = formData.get("releaseId");
  const parsedId = typeof releaseId === "string" ? releaseId : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsedId)) {
    return { ok: false, message: "Choose a valid release draft." };
  }
  if (!db) return { ok: false, message: "Release submission is unavailable until the database is configured." };

  try {
    const user = await requireUser();
    const artist = await db.query.artistProfiles.findFirst({
      where: eq(artistProfiles.userId, user.id),
    });
    if (!artist) return { ok: false, message: "Complete your artist profile before submitting a release." };

    const release = await db.query.releases.findFirst({
      where: and(eq(releases.id, parsedId), eq(releases.artistId, artist.id)),
    });
    if (!release || !["draft", "needs_corrections"].includes(release.status)) {
      return { ok: false, message: "Editable release draft not found." };
    }

    const assets = await db
      .select({ assetType: releaseAssets.assetType })
      .from(releaseAssets)
      .where(and(eq(releaseAssets.releaseId, release.id), eq(releaseAssets.uploadStatus, "uploaded")));
    if (!assets.some((asset) => asset.assetType === "audio") || !assets.some((asset) => asset.assetType === "artwork")) {
      return { ok: false, message: "Upload at least one audio file and one artwork image before submitting." };
    }

    const fromStatus = release.status as ReleaseStatus;
    if (!canTransitionRelease(fromStatus, "submitted")) {
      return { ok: false, message: "This release cannot be submitted from its current status." };
    }
    const updated = await db.transaction(async (tx) => {
      const changed = await tx
        .update(releases)
        .set({ status: "submitted", updatedAt: new Date() })
        .where(and(eq(releases.id, release.id), eq(releases.artistId, artist.id), eq(releases.status, fromStatus)))
        .returning({ id: releases.id });
      if (!changed[0]) return false;

      await tx.insert(releaseStatusHistory).values({
        releaseId: release.id,
        fromStatus,
        toStatus: "submitted",
        actorUserId: user.id,
        source: "artist",
      });
      return true;
    });
    if (!updated) return { ok: false, message: "The release changed while you were submitting it. Refresh and try again." };

    revalidatePath("/dashboard/releases");
    revalidatePath("/dashboard/notifications");
    let emailNote = "";
    try {
      const emailResult = await sendReleaseSubmissionConfirmation({
        to: user.email,
        releaseId: release.id,
        releaseTitle: release.title,
      });
      if (!emailResult.sent) emailNote = " Email confirmation is unavailable until Resend is configured with a verified sender domain.";
    } catch (error) {
      console.error("Release confirmation email failed");
      Sentry.captureException(error, { tags: { integration: "resend" } });
      emailNote = " The release was submitted, but its confirmation email could not be sent.";
    }
    return { ok: true, message: `Release submitted for review.${emailNote}` };
  } catch (error) {
    const message = authErrorMessage(error);
    if (message) return { ok: false, message };
    console.error("Release submission failed");
    Sentry.captureException(error);
    return { ok: false, message: "The release could not be submitted. Please try again." };
  }
}
