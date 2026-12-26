import { db } from "@/server/db";
import { artistProfiles, releases } from "@/server/db/schema";
import { desc, eq, ne } from "drizzle-orm";
import { ReleaseReviewForm } from "@/features/releases/release-review-form";

export const instant = false;

export default async function AdminReleasesPage() {
  const rows = db
    ? await db
        .select({
          id: releases.id,
          title: releases.title,
          status: releases.status,
          primaryArtist: releases.primaryArtist,
          artistName: artistProfiles.artistName,
          createdAt: releases.createdAt,
        })
        .from(releases)
        .innerJoin(artistProfiles, eq(releases.artistId, artistProfiles.id))
        .where(ne(releases.status, "draft"))
        .orderBy(desc(releases.createdAt))
        .limit(50)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Release review queue</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No submissions to review.</div>
        : <div className="mt-6 space-y-3">{rows.map((release) => (
            <article key={release.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="font-bold">{release.title}</h2><p className="mt-1 text-sm text-slate-500">{release.artistName} · {release.primaryArtist}</p></div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm capitalize">{release.status.replaceAll("_", " ")}</span>
              </div>
              <ReleaseReviewForm releaseId={release.id} status={release.status} />
            </article>
          ))}</div>}
    </div>
  );
}
