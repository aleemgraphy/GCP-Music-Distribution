import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <main className="grid min-h-screen place-items-center bg-[#eaf6fd] p-5"><div className="max-w-md rounded-2xl border bg-white p-8 text-center"><h1 className="text-2xl font-black">Authentication setup required</h1><p className="mt-3 text-slate-600">Configure Clerk keys in `.env.local` before enabling registration.</p></div></main>;
  }
  return <main className="grid min-h-screen place-items-center bg-[#eaf6fd] p-5"><SignUp /></main>;
}
