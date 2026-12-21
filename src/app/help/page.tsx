import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
export const metadata: Metadata = { title: "Help" };
export default function HelpPage(){return <PublicShell><main className="mx-auto max-w-4xl px-5 py-16"><h1 className="text-5xl font-black">Artist help.</h1><div className="mt-8 space-y-3">{["How do I submit a release?","What audio format should I upload?","How do I request a correction?","How do takedowns work?"].map(x=><details key={x} className="rounded-xl border p-5"><summary className="cursor-pointer font-bold">{x}</summary><p className="mt-3 text-slate-600">This guidance is configured by G-C-P operations and the selected distribution partner.</p></details>)}</div></main></PublicShell>}
