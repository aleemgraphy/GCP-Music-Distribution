import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { userRoles, users } from "@/server/db/schema";
import { and, eq } from "drizzle-orm";

export async function requireUser() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    throw new Error("AUTH_NOT_CONFIGURED");
  }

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

export async function requireAdmin() {
  const user = await requireUser();
  if (!db) throw new Error("DATABASE_NOT_CONFIGURED");

  const role = await db.query.userRoles.findFirst({
    where: and(eq(userRoles.userId, user.id), eq(userRoles.role, "admin")),
  });

  if (!role) throw new Error("FORBIDDEN");
  return user;
}
