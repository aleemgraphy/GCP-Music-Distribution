import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/current-user";

const links=[["Overview","/admin"],["Releases","/admin/releases"],["Artists","/admin/artists"],["Orders","/admin/orders"],["Payments","/admin/payments"],["Support","/admin/support"],["Packages","/admin/packages"],["Settings","/admin/settings"]];

export const instant = false;

export default async function AdminLayout({children}:{children:React.ReactNode}) {
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY) {
    try {
      await requireAdmin();
    } catch (error) {
      if (error instanceof Error && error.message === "FORBIDDEN") {
        redirect("/dashboard");
      }
      throw error;
    }
  }

  return <div className="min-h-screen bg-[#f7fafc]"><header className="border-b bg-[#153b5b] text-white"><div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5"><Link href="/admin" className="font-black">G-C-P Operations</Link><Link href="/dashboard" className="text-sm">Artist view</Link></div></header><div className="mx-auto grid max-w-[1400px] gap-6 px-5 py-8 md:grid-cols-[210px_1fr]"><nav className="flex gap-2 overflow-x-auto md:flex-col">{links.map(([label,href])=> <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white">{label}</Link>)}</nav><main>{children}</main></div></div>;
}
