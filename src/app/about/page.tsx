import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
export const metadata: Metadata = { title: "About" };
export default function AboutPage() {
  return <PublicShell><main className="mx-auto max-w-5xl px-5 py-16"><p className="font-bold uppercase tracking-widest text-[#f28b24]">About G-C-P</p><h1 className="mt-4 text-5xl font-black">African music deserves professional infrastructure.</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">Golf Coast Production is a Uganda-first music distribution and artist-services company empowering independent artists, producers and labels.</p><div className="mt-12 grid gap-5 md:grid-cols-3">{[["Mission","Make professional distribution and artist support accessible."],["Vision","Become a recognised African music distribution company."],["Operating divisions","Distribution, promotions and artist services."]].map(([title,text]) => <article key={title} className="rounded-xl border p-6"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 text-slate-600">{text}</p></article>)}</div></main></PublicShell>;
}
