import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, supportMessages, supportTickets } from "@/server/db/schema";

export const instant = false;

export default async function SupportAdminPage() {
  const rows = db
    ? await db
        .select({
          id: supportTickets.id,
          reference: supportTickets.reference,
          category: supportTickets.category,
          subject: supportTickets.subject,
          status: supportTickets.status,
          priority: supportTickets.priority,
          artistName: artistProfiles.artistName,
          message: supportMessages.body,
          createdAt: supportTickets.createdAt,
        })
        .from(supportTickets)
        .innerJoin(artistProfiles, eq(supportTickets.artistId, artistProfiles.id))
        .innerJoin(supportMessages, eq(supportMessages.ticketId, supportTickets.id))
        .where(inArray(supportTickets.status, ["open", "pending"]))
        .orderBy(desc(supportTickets.createdAt))
        .limit(100)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Support queue</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No unresolved tickets.</div>
        : <div className="mt-6 space-y-3">{rows.map((ticket) => (
            <article key={ticket.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">{ticket.subject}</h2><span className="capitalize text-slate-600">{ticket.status} · {ticket.priority}</span></div>
              <p className="mt-2 text-sm text-slate-500">{ticket.reference} · {ticket.artistName} · {ticket.category}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{ticket.message}</p>
            </article>
          ))}</div>}
    </div>
  );
}
