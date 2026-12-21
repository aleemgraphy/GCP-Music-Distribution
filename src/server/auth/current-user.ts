import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { eq } from "drizzle-orm";

export async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("UNAUTHENTICATED");

  if (!db) throw new Error("DATABASE_NOT_CONFIGURED");

  const existing = await db.query.users.findFirst({
    where: eq(users.clerkUserId, userId),
  });
  if (existing) return existing;

  const clerk = await clerkClient();
  const clerkUser = await clerk.users.getUser(userId);
  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    "";

  const inserted = await db
    .insert(users)
    .values({
      clerkUserId: userId,
      email,
      displayName: clerkUser.fullName ?? clerkUser.firstName ?? null,
    })
    .returning();

  return inserted[0];
}
