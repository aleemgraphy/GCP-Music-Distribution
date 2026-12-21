import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
export const metadata: Metadata = { title: "Distribution" };
export default function DistributionPage() {
  return <PublicShell><main className="mx-auto max-w-5xl px-5 py-16"><h1 className="text-5xl font-black">Music distribution, with review at every step.</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">G-C-P provides provider-backed operations. Approved releases are handed to a distribution partner selected by G-C-P; store availability depends on the partner and the delivery workflow.</p><div className="mt-10 grid gap-4 md:grid-cols-2">{["Upload release assets","Declare recording and composition rights","Complete G-C-P metadata review","Record manual partner handoff","Track delivery status","Request corrections or takedowns"].map((item,i)=><div key={item} className="rounded-xl border p-5"><span className="font-black text-[#f28b24]">0{i+1}</span><p className="mt-2 font-bold">{item}</p></div>)}</div></main></PublicShell>;
}
