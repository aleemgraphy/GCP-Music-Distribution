import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles, serviceOrders } from "@/server/db/schema";

export const instant = false;

export default async function OrdersPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Clerk sign-in to view your orders.</div>;
  }
  if (!db) return <div className="rounded-xl border bg-white p-6 text-slate-600">Configure Neon to view your orders.</div>;

  const user = await requireUser();
  const artist = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });
  const rows = artist
    ? await db.select().from(serviceOrders).where(eq(serviceOrders.artistId, artist.id)).orderBy(desc(serviceOrders.createdAt)).limit(50)
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Orders</h1>
      {rows.length === 0
        ? <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">No orders yet.</div>
        : <div className="mt-6 space-y-3">{rows.map((order) => (
            <article key={order.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div><h2 className="font-bold">{order.packageNameSnapshot}</h2><p className="mt-1 text-sm text-slate-500">{order.reference}</p></div>
                <div className="text-right"><p className="font-bold">{order.currency} {order.amountSnapshot}</p><p className="text-sm capitalize text-slate-500">{order.status.replaceAll("_", " ")}</p></div>
              </div>
            </article>
          ))}</div>}
    </div>
  );
}
