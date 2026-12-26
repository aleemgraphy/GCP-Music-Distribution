"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { createReleaseDraft } from "./submit-release";
import { ReleaseAssetUploader } from "./release-asset-uploader";

export function ReleaseSubmissionForm() {
  const [state, formAction, pending] = useActionState(createReleaseDraft, initialActionState);
  const fieldClass = "mt-2 w-full rounded-lg border border-slate-300 px-4 py-3";

  if (state.releaseId) {
    return (
      <section className="mt-6 rounded-xl border bg-white p-6">
        <p className="font-bold">{state.message}</p>
        <ReleaseAssetUploader releaseId={state.releaseId} />
      </section>
    );
  }

  return (
    <form action={formAction} className="mt-6 space-y-8">
      {state.message && <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm" role="status">{state.message}</div>}
      <fieldset className="rounded-xl border bg-white p-6">
        <legend className="px-2 font-black">Release details</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <label>Release title<input className={fieldClass} name="title" required maxLength={255} /></label>
          <label>Release type<select className={fieldClass} name="releaseType" defaultValue="single"><option value="single">Single</option><option value="ep">EP</option><option value="album">Album</option></select></label>
          <label>Primary artist<input className={fieldClass} name="primaryArtist" required maxLength={255} /></label>
          <label>Label name<input className={fieldClass} name="labelName" maxLength={255} /></label>
          <label>Release date<input className={fieldClass} name="releaseDate" type="date" /></label>
          <label>Primary language<input className={fieldClass} name="primaryLanguage" required maxLength={32} placeholder="English" /></label>
          <label className="md:col-span-2">Territories<input className={fieldClass} name="territories" required placeholder="UG, KE, TZ" /></label>
          <label>Copyright line<input className={fieldClass} name="copyrightLine" required maxLength={255} placeholder="2026 Artist Name" /></label>
          <label>Cover description<textarea className={fieldClass} name="coverDescription" maxLength={2000} /></label>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border bg-white p-6">
        <legend className="px-2 font-black">First track</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <label>Track title<input className={fieldClass} name="trackTitle" required maxLength={255} /></label>
          <label>Primary artist<input className={fieldClass} name="trackArtist" required maxLength={255} /></label>
          <label>Featured artists<input className={fieldClass} name="featuredArtists" maxLength={255} /></label>
          <label>Genre<input className={fieldClass} name="genre" required maxLength={128} /></label>
        </div>
        <label className="mt-5 flex items-center gap-3"><input type="checkbox" name="explicitContent" value="true" />Explicit content</label>
      </fieldset>

      <fieldset className="rounded-xl border bg-white p-6">
        <legend className="px-2 font-black">Rights declarations</legend>
        <div className="grid gap-4">
          {[
            ["ownsMasters", "I own or am authorised to distribute the master recording."],
            ["ownsComposition", "I own or am authorised to distribute the composition."],
            ["samplesCleared", "All samples are identified and cleared where required."],
            ["featuredPermissions", "All featured performers have authorised their participation."],
            ["artworkPermission", "I am authorised to use the artwork."],
            ["noProhibitedContent", "The release contains no prohibited or infringing content."],
            ["thirdPartyDistributionNotice", "No third party has notified G-C-P of an ownership conflict."],
            ["agreementAccepted", "I accept the current G-C-P artist agreement terms."],
          ].map(([name, text]) => (
            <label key={name} className="flex items-start gap-3"><input className="mt-1" type="checkbox" name={name} value="true" /><span>{text}</span></label>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={pending} className="rounded-lg bg-[#f28b24] px-6 py-3.5 font-bold text-white disabled:opacity-60">
        {pending ? "Saving draft…" : "Save draft and upload files"}
      </button>
    </form>
  );
}
