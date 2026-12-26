import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, releases, supportTickets } from "@/server/db/schema";
import { requireUser } from "@/server/auth/current-user";

export const instant = false;

export default async function DashboardPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <SetupNotice>Configure Clerk sign-in to load your artist dashboard.</SetupNotice>;
  }
  if (!db) return <SetupNotice>Configure the Neon database to load your artist dashboard.</SetupNotice>;

  const user = await requireUser();
  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });

  const [releaseRows, ticketRows] = artist
    ? await Promise.all([
        db.select({ value: count() }).from(releases).where(eq(releases.artistId, artist.id)),
        db.select({ value: count() }).from(supportTickets).where(eq(supportTickets.artistId, artist.id)),
      ])
    : [[], []];

  const stats = [
    ["Profile", artist ? "Complete" : "Incomplete"],
    ["Releases", String(releaseRows[0]?.value ?? 0)],
    ["Support requests", String(ticketRows[0]?.value ?? 0)],
  ];

  return (
    <div>
      <h1 className="text-3xl font-black">Artist dashboard</h1>
      <p className="mt-2 text-slate-600">Welcome, {artist?.artistName ?? user.displayName ?? "artist"}.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(([title, value]) => (
          <div key={title} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-black">{value}</p>
          </div>
        ))}
      </div>
      {!artist && <Link className="mt-6 inline-block font-bold text-[#153b5b] underline" href="/dashboard/profile">Complete your artist profile</Link>}
    </div>
  );
}

function SetupNotice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border bg-white p-6 text-slate-600" role="status">{children}</div>;
}
