import { desc, eq } from "drizzle-orm";
import { SupportRequestForm } from "@/features/support/support-request-form";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, supportTickets } from "@/server/db/schema";

export const instant = false;

export default async function SupportPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Clerk sign-in to contact support.</div>;
  }
  if (!db) return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Neon to contact support.</div>;

  const user = await requireUser();
  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });
  const rows = artist
    ? await db.select().from(supportTickets).where(eq(supportTickets.artistId, artist.id)).orderBy(desc(supportTickets.createdAt)).limit(50)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Support</h1>
      {artist
        ? <SupportRequestForm />
        : <p className="mt-4 rounded-xl border bg-white p-5 text-slate-600">Complete your artist profile before contacting support.</p>}
      <h2 className="mt-8 text-xl font-bold">Your requests</h2>
      {rows.length === 0
        ? <div className="mt-4 rounded-xl border border-dashed bg-white p-8 text-center text-slate-500">No support tickets yet.</div>
        : <div className="mt-4 space-y-3">{rows.map((ticket) => (
            <article key={ticket.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{ticket.subject}</h3><span className="capitalize text-slate-600">{ticket.status}</span></div>
              <p className="mt-2 text-sm text-slate-500">{ticket.reference} · {ticket.category}</p>
            </article>
          ))}</div>}
    </div>
  );
}
