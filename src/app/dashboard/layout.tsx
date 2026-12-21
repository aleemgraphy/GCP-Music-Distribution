import Link from "next/link";

const links = [
  ["Overview", "/dashboard"],
  ["Profile", "/dashboard/profile"],
  ["Releases", "/dashboard/releases"],
  ["Orders", "/dashboard/orders"],
  ["Support", "/dashboard/support"],
  ["Notifications", "/dashboard/notifications"],
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-50"><header className="border-b bg-white"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5"><Link href="/" className="font-black text-[#153b5b]">G-C-P</Link><Link href="/dashboard/releases/new" className="rounded-lg bg-[#f28b24] px-4 py-2 text-sm font-bold text-white">New release</Link></div></header><div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 md:grid-cols-[220px_1fr]"><nav className="flex gap-2 overflow-x-auto md:flex-col" aria-label="Artist portal">{links.map(([label,href])=> <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white">{label}</Link>)}</nav><main>{children}</main></div></div>;
}
