"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles } from "@/server/db/schema";
import type { ActionState } from "@/lib/action-state";
import { artistProfileSchema } from "@/lib/validation/artist";

export async function saveArtistProfile(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = artistProfileSchema.safeParse({
    artistName: formData.get("artistName"),
    legalName: formData.get("legalName") || undefined,
    phone: formData.get("phone") || undefined,
    country: formData.get("country"),
  });

  if (!parsed.success) {
    return { ok: false, message: "Enter an artist name and a valid two-letter country code." };
  }

  if (!db) return { ok: false, message: "Artist profiles are unavailable until the database is configured." };

  let user;
  try {
    user = await requireUser();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") {
      return { ok: false, message: "Sign-in is unavailable until Clerk is configured." };
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return { ok: false, message: "Sign in to save your artist profile." };
    }
    throw error;
  }

  await db
    .insert(artistProfiles)
    .values({
      userId: user.id,
      artistName: parsed.data.artistName,
      legalName: parsed.data.legalName || null,
      phone: parsed.data.phone || null,
      country: parsed.data.country,
    })
    .onConflictDoUpdate({
      target: artistProfiles.userId,
      set: {
        artistName: parsed.data.artistName,
        legalName: parsed.data.legalName || null,
        phone: parsed.data.phone || null,
        country: parsed.data.country,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  revalidatePath("/admin/artists");
  return { ok: true, message: "Artist profile saved." };
}
