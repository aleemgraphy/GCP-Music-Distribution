"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, supportMessages, supportTickets } from "@/server/db/schema";
import type { ActionState } from "@/lib/action-state";
import { supportRequestSchema } from "@/lib/validation/artist";

export async function createSupportRequest(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = supportRequestSchema.safeParse({
    category: formData.get("category"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { ok: false, message: "Choose a category and enter a subject and message." };
  }
  if (!db) return { ok: false, message: "Support is unavailable until the database is configured." };

  let user;
  try {
    user = await requireUser();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") {
      return { ok: false, message: "Sign-in is unavailable until Clerk is configured." };
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return { ok: false, message: "Sign in to contact support." };
    }
    throw error;
  }

  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });
  if (!artist) return { ok: false, message: "Complete your artist profile before contacting support." };

  const reference = `GCP-SUP-${randomUUID().slice(0, 8).toUpperCase()}`;
  await db.transaction(async (tx) => {
    const [ticket] = await tx
      .insert(supportTickets)
      .values({
        reference,
        artistId: artist.id,
        category: parsed.data.category,
        subject: parsed.data.subject,
      })
      .returning({ id: supportTickets.id });

    await tx.insert(supportMessages).values({
      ticketId: ticket.id,
      authorUserId: user.id,
      body: parsed.data.message,
    });
  });

  revalidatePath("/dashboard/support");
  revalidatePath("/admin/support");
  revalidatePath("/dashboard");
  return { ok: true, message: `Support request ${reference} was submitted.` };
}
