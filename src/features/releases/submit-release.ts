"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, releaseStatusHistory, releaseTracks, releases, rightsDeclarations } from "@/server/db/schema";
import { releaseSubmissionSchema } from "@/lib/validation/release";

export async function submitRelease(formData: FormData) {
  try {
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

    if (!db) {
      return { ok: false, message: "Release submission is ready, but database configuration is not active." };
    }

    const user = await requireUser();
    const artist = await db.query.artistProfiles.findFirst({
      where: eq(artistProfiles.userId, user.id),
    });
    if (!artist) {
      return { ok: false, message: "Complete your artist profile before submitting a release." };
    }

    const data = parsed.data;
    const inserted = await db.transaction(async (tx) => {
      const releaseRows = await tx.insert(releases).values({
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
        status: "submitted",
      }).returning();

      const release = releaseRows[0];
      await tx.insert(releaseTracks).values({
        releaseId: release.id,
        trackNumber: 1,
        title: data.trackTitle,
        primaryArtist: data.trackArtist,
        featuredArtists: data.featuredArtists,
        genre: data.genre,
        explicitContent: data.explicitContent,
        language: data.primaryLanguage,
      });
      await tx.insert(rightsDeclarations).values({
        releaseId: release.id,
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
        releaseId: release.id,
        toStatus: "submitted",
        actorUserId: user.id,
        source: "artist",
      });
      return release;
    });

    revalidatePath("/dashboard/releases");
    return { ok: true, message: `Release submitted for review (${inserted.id}).` };
  } catch (error) {
    console.error("Release submission failed", error);
    return { ok: false, message: "The release could not be submitted. Please try again." };
  }
}
