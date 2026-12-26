import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, releaseStatusHistory, releases } from "@/server/db/schema";

export const instant = false;

export default async function NotificationsPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Clerk sign-in to view release updates.</div>;
  }
  if (!db) return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Neon to view release updates.</div>;

  const user = await requireUser();
  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });
  const rows = artist
    ? await db
        .select({
          id: releaseStatusHistory.id,
          title: releases.title,
          status: releaseStatusHistory.toStatus,
          reason: releaseStatusHistory.reason,
          createdAt: releaseStatusHistory.createdAt,
        })
        .from(releaseStatusHistory)
        .innerJoin(releases, eq(releaseStatusHistory.releaseId, releases.id))
        .where(eq(releases.artistId, artist.id))
        .orderBy(desc(releaseStatusHistory.createdAt))
        .limit(50)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Notifications</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No release updates yet.</div>
        : <div className="mt-6 space-y-3">{rows.map((notice) => (
            <article key={notice.id} className="rounded-xl border bg-white p-5">
              <h2 className="font-bold">{notice.title}</h2>
              <p className="mt-1 text-sm capitalize text-slate-600">Status updated to {notice.status.replaceAll("_", " ")}</p>
              {notice.reason && <p className="mt-2 text-sm text-slate-600">{notice.reason}</p>}
              <time className="mt-2 block text-xs text-slate-500" dateTime={notice.createdAt.toISOString()}>{notice.createdAt.toLocaleString()}</time>
            </article>
          ))}</div>}
    </div>
  );
}
