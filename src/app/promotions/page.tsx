import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
export const metadata: Metadata = { title: "Promotions" };
export default function PromotionsPage(){return <PublicShell><main className="mx-auto max-w-5xl px-5 py-16"><h1 className="text-5xl font-black">Release campaigns built around clear goals.</h1><p className="mt-6 text-lg text-slate-600">Social campaigns, creative assets and media coordination. We do not guarantee streams, editorial placement or chart performance.</p></main></PublicShell>}
