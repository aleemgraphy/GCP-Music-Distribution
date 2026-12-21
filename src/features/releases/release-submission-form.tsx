"use client";

import { useState } from "react";
import { submitRelease } from "./submit-release";

export function ReleaseSubmissionForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setMessage(null);
    const result = await submitRelease(formData);
    setMessage(result.message);
  }

  const fieldClass = "mt-2 w-full rounded-lg border border-slate-300 px-4 py-3";

  return (
    <form action={handleSubmit} className="mt-6 space-y-8">
      {message && <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm" role="status">{message}</div>}
      <fieldset className="rounded-xl border bg-white p-6">
        <legend className="px-2 font-black">Release details</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <label>Release title<input className={fieldClass} name="title" required /></label>
          <label>Release type<select className={fieldClass} name="releaseType" defaultValue="single"><option value="single">Single</option><option value="ep">EP</option><option value="album">Album</option></select></label>
          <label>Primary artist<input className={fieldClass} name="primaryArtist" required /></label>
          <label>Label name<input className={fieldClass} name="labelName" /></label>
          <label>Release date<input className={fieldClass} name="releaseDate" type="date" /></label>
          <label>Primary language<input className={fieldClass} name="primaryLanguage" required placeholder="English" /></label>
          <label className="md:col-span-2">Territories<input className={fieldClass} name="territories" required placeholder="UG, KE, TZ" /></label>
          <label>Copyright line<input className={fieldClass} name="copyrightLine" required placeholder="2026 Artist Name" /></label>
          <label>Cover description<textarea className={fieldClass} name="coverDescription" /></label>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border bg-white p-6">
        <legend className="px-2 font-black">First track</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <label>Track title<input className={fieldClass} name="trackTitle" required /></label>
          <label>Primary artist<input className={fieldClass} name="trackArtist" required /></label>
          <label>Featured artists<input className={fieldClass} name="featuredArtists" /></label>
          <label>Genre<input className={fieldClass} name="genre" required /></label>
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

      <button type="submit" className="rounded-lg bg-[#f28b24] px-6 py-3.5 font-bold text-white">
        Submit for review
      </button>
    </form>
  );
}
