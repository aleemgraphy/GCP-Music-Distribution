"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/current-user";
import type { ActionState } from "@/lib/action-state";
import { db } from "@/server/db";
import { releaseStatusHistory, releases } from "@/server/db/schema";
import { canTransitionRelease, type ReleaseStatus } from "./status";

const releaseStatuses = [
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
] as const;

const statusUpdateSchema = z.object({
  releaseId: z.string().uuid(),
  status: z.enum(releaseStatuses),
  reason: z.string().trim().max(1000).optional(),
});

export async function updateReleaseStatus(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = statusUpdateSchema.safeParse({
    releaseId: formData.get("releaseId"),
    status: formData.get("status"),
    reason: formData.get("reason") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Choose a valid release status." };
  if (!db) return { ok: false, message: "Release review is unavailable until the database is configured." };

  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") {
      return { ok: false, message: "Configure Clerk and an admin account before reviewing releases." };
    }
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return { ok: false, message: "Sign in with an admin account to review releases." };
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return { ok: false, message: "An admin role is required to review releases." };
    }
    throw error;
  }

  const release = await db.query.releases.findFirst({
    where: eq(releases.id, parsed.data.releaseId),
  });
  if (!release) return { ok: false, message: "Release not found." };

  const nextStatus = parsed.data.status as ReleaseStatus;
  if (!canTransitionRelease(release.status, nextStatus)) {
    return { ok: false, message: `Cannot change ${release.status.replaceAll("_", " ")} to ${nextStatus.replaceAll("_", " ")}.` };
  }
  if (["needs_corrections", "rejected"].includes(nextStatus) && !parsed.data.reason) {
    return { ok: false, message: "Add a reason when requesting corrections or rejecting a release." };
  }

  try {
    await db.transaction(async (tx) => {
      const updated = await tx
        .update(releases)
        .set({ status: nextStatus, updatedAt: new Date() })
        .where(and(eq(releases.id, release.id), eq(releases.status, release.status)))
        .returning({ id: releases.id });

      if (updated.length === 0) throw new Error("RELEASE_STATUS_CHANGED");

      await tx.insert(releaseStatusHistory).values({
        releaseId: release.id,
        fromStatus: release.status,
        toStatus: nextStatus,
        actorUserId: admin.id,
        reason: parsed.data.reason ?? null,
        source: "staff",
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "RELEASE_STATUS_CHANGED") {
      return { ok: false, message: "This release was updated by someone else. Refresh and try again." };
    }
    throw error;
  }

  revalidatePath("/admin/releases");
  revalidatePath("/dashboard/releases");
  revalidatePath("/dashboard/notifications");
  return { ok: true, message: "Release status updated." };
}
