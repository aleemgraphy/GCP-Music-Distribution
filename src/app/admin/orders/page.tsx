import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { artistProfiles, serviceOrders } from "@/server/db/schema";

export const instant = false;

export default async function OrdersAdminPage() {
  const rows = db
    ? await db
        .select({
          id: serviceOrders.id,
          reference: serviceOrders.reference,
          packageName: serviceOrders.packageNameSnapshot,
          amount: serviceOrders.amountSnapshot,
          currency: serviceOrders.currency,
          status: serviceOrders.status,
          artistName: artistProfiles.artistName,
          createdAt: serviceOrders.createdAt,
        })
        .from(serviceOrders)
        .innerJoin(artistProfiles, eq(serviceOrders.artistId, artistProfiles.id))
        .orderBy(desc(serviceOrders.createdAt))
        .limit(100)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Orders</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No service orders.</div>
        : <div className="mt-6 space-y-3">{rows.map((order) => (
            <article key={order.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div><h2 className="font-bold">{order.packageName}</h2><p className="mt-1 text-sm text-slate-500">{order.reference} · {order.artistName}</p></div>
                <div className="text-right"><p className="font-bold">{order.currency} {order.amount}</p><p className="text-sm capitalize text-slate-500">{order.status.replaceAll("_", " ")}</p></div>
              </div>
            </article>
          ))}</div>}
    </div>
  );
}
