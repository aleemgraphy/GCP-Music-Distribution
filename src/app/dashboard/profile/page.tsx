import { eq } from "drizzle-orm";
import { ArtistProfileForm } from "@/features/artists/artist-profile-form";
import { requireUser } from "@/server/auth/current-user";
import { db } from "@/server/db";
import { artistProfiles } from "@/server/db/schema";

export const instant = false;

export default async function ProfilePage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return <ProfileSetupNotice>Configure Clerk sign-in to manage your profile.</ProfileSetupNotice>;
  }
  if (!db) return <ProfileSetupNotice>Configure the Neon database to manage your profile.</ProfileSetupNotice>;

  const user = await requireUser();
  const profile = await db.query.artistProfiles.findFirst({
    where: eq(artistProfiles.userId, user.id),
  });

  return (
    <div>
      <h1 className="text-3xl font-black">Artist profile</h1>
      <p className="mt-2 text-slate-600">Keep your artist details up to date for release submissions.</p>
      <ArtistProfileForm
        artistName={profile?.artistName ?? ""}
        legalName={profile?.legalName ?? ""}
        phone={profile?.phone ?? ""}
        country={profile?.country ?? "UG"}
        email={user.email}
      />
    </div>
  );
}

function ProfileSetupNotice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border bg-white p-6 text-slate-600" role="status">{children}</div>;
}
