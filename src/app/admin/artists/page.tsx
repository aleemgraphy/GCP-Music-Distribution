import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, users } from "@/server/db/schema";

export const instant = false;

export default async function ArtistsAdminPage() {
  const rows = db
    ? await db
        .select({
          id: artistProfiles.id,
          artistName: artistProfiles.artistName,
          legalName: artistProfiles.legalName,
          country: artistProfiles.country,
          verificationStatus: artistProfiles.verificationStatus,
          email: users.email,
          createdAt: artistProfiles.createdAt,
        })
        .from(artistProfiles)
        .innerJoin(users, eq(artistProfiles.userId, users.id))
        .orderBy(desc(artistProfiles.createdAt))
        .limit(100)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Artists</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">Artist records appear after onboarding.</div>
        : <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50"><tr><th className="p-4">Artist</th><th className="p-4">Email</th><th className="p-4">Country</th><th className="p-4">Verification</th></tr></thead>
              <tbody>{rows.map((artist) => (
                <tr key={artist.id} className="border-b last:border-0">
                  <td className="p-4"><p className="font-bold">{artist.artistName}</p><p className="text-slate-500">{artist.legalName}</p></td>
                  <td className="p-4">{artist.email}</td>
                  <td className="p-4">{artist.country}</td>
                  <td className="p-4 capitalize">{artist.verificationStatus}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>}
    </div>
  );
}
