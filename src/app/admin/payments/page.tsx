import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, serviceOrders } from "@/server/db/schema";

export const instant = false;

export default async function PaymentsAdminPage() {
  const rows = db
    ? await db
        .select({
          id: serviceOrders.id,
          reference: serviceOrders.reference,
          packageName: serviceOrders.packageNameSnapshot,
          amount: serviceOrders.amountSnapshot,
          currency: serviceOrders.currency,
          artistName: artistProfiles.artistName,
          proofSubmittedAt: serviceOrders.proofSubmittedAt,
        })
        .from(serviceOrders)
        .innerJoin(artistProfiles, eq(serviceOrders.artistId, artistProfiles.id))
        .where(eq(serviceOrders.status, "proof_submitted"))
        .orderBy(desc(serviceOrders.proofSubmittedAt))
        .limit(100)
    : [];
  const proofs = rows.filter((order) => order.proofSubmittedAt !== null);

  return (
    <div>
      <h1 className="text-3xl font-black">Payment proofs</h1>
      {proofs.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No payment proofs pending review.</div>
        : <div className="mt-6 space-y-3">{proofs.map((proof) => (
            <article key={proof.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div><h2 className="font-bold">{proof.packageName} · {proof.artistName}</h2><p className="mt-1 text-sm text-slate-500">{proof.reference}</p></div>
                <div className="text-right"><p className="font-bold">{proof.currency} {proof.amount}</p><time className="text-sm text-slate-500" dateTime={proof.proofSubmittedAt?.toISOString()}>{proof.proofSubmittedAt?.toLocaleString()}</time></div>
              </div>
              <p className="mt-3 text-sm text-slate-500">Payment collection and proof review remain manual.</p>
            </article>
          ))}</div>}
    </div>
  );
}
