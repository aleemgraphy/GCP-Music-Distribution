import Link from "next/link";
import { count, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, releases, supportTickets } from "@/server/db/schema";

export const instant = false;

export default async function AdminPage() {
  if (!db) {
    return <div><h1 className="text-3xl font-black">Operations overview</h1><p className="mt-6 rounded-xl border bg-white p-6 text-slate-600">Configure Neon to load operations data.</p></div>;
  }

  const [artists, releaseRows, pendingRows, ticketRows] = await Promise.all([
    db.select({ value: count() }).from(artistProfiles),
    db.select({ value: count() }).from(releases),
    db.select({ value: count() }).from(releases).where(inArray(releases.status, ["submitted", "in_review"])),
    db.select({ value: count() }).from(supportTickets).where(inArray(supportTickets.status, ["open", "pending"])),
  ]);
  const stats = [
    ["Artists", String(artists[0]?.value ?? 0), "/admin/artists"],
    ["Releases", String(releaseRows[0]?.value ?? 0), "/admin/releases"],
    ["Pending review", String(pendingRows[0]?.value ?? 0), "/admin/releases"],
    ["Unresolved tickets", String(ticketRows[0]?.value ?? 0), "/admin/support"],
  ];

  return (
    <div>
      <h1 className="text-3xl font-black">Operations overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="rounded-xl border bg-white p-5 hover:border-[#153b5b]">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-black">{value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
