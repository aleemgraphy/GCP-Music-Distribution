import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, releaseAssets, releases } from "@/server/db/schema";
import { ReleaseAssetUploader } from "@/features/releases/release-asset-uploader";

export const instant = false;

export default async function ReleasesPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Clerk sign-in to view your releases.</div>;
  }
  if (!db) return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Neon to view your releases.</div>;

  const user = await requireUser();
  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });
  const rows = artist
    ? await db.select().from(releases).where(eq(releases.artistId, artist.id)).orderBy(desc(releases.createdAt)).limit(50)
    : [];
  const assetRows = rows.length
    ? await db.select({ releaseId: releaseAssets.releaseId, assetType: releaseAssets.assetType })
        .from(releaseAssets)
        .where(and(
          inArray(releaseAssets.releaseId, rows.map((release) => release.id)),
          eq(releaseAssets.uploadStatus, "uploaded"),
        ))
    : [];
  const assetsByRelease = new Map<string, ("audio" | "artwork")[]>();
  for (const asset of assetRows) {
    if (asset.assetType !== "audio" && asset.assetType !== "artwork") continue;
    const existing = assetsByRelease.get(asset.releaseId) ?? [];
    existing.push(asset.assetType);
    assetsByRelease.set(asset.releaseId, existing);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Releases</h1>
        <Link href="/dashboard/releases/new" className="rounded-lg bg-[#153b5b] px-4 py-2 text-sm font-bold text-white">Submit release</Link>
      </div>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No releases yet.</div>
        : <div className="mt-6 space-y-3">{rows.map((release) => (
            <article key={release.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="font-bold">{release.title}</h2><p className="mt-1 text-sm text-slate-500">{release.releaseType} · {release.primaryArtist}</p></div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm capitalize">{release.status.replaceAll("_", " ")}</span>
              </div>
              {["draft", "needs_corrections"].includes(release.status) && (
                <ReleaseAssetUploader releaseId={release.id} existingAssets={assetsByRelease.get(release.id) ?? []} />
              )}
            </article>
          ))}</div>}
    </div>
  );
}
