"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { saveArtistProfile } from "./profile-actions";

type ArtistProfileFormProps = {
  artistName: string;
  legalName: string;
  phone: string;
  country: string;
  email: string;
};

export function ArtistProfileForm(props: ArtistProfileFormProps) {
  const [state, formAction, pending] = useActionState(saveArtistProfile, initialActionState);
  const fieldClass = "mt-2 w-full rounded-lg border px-4 py-3";

  return (
    <form action={formAction} className="mt-6 grid gap-5 rounded-xl border bg-white p-6 md:grid-cols-2">
      <label>
        Legal name
        <input className={fieldClass} name="legalName" defaultValue={props.legalName} maxLength={255} />
      </label>
      <label>
        Artist name
        <input className={fieldClass} name="artistName" defaultValue={props.artistName} required maxLength={255} />
      </label>
      <label>
        Account email
        <input className={`${fieldClass} bg-slate-100`} value={props.email} readOnly />
      </label>
      <label>
        Phone
        <input className={fieldClass} name="phone" defaultValue={props.phone} maxLength={50} />
      </label>
      <label>
        Country
        <select className={fieldClass} name="country" defaultValue={props.country}>
          {!["UG", "KE", "TZ"].includes(props.country) && <option value={props.country}>{props.country}</option>}
          <option value="UG">Uganda</option>
          <option value="KE">Kenya</option>
          <option value="TZ">Tanzania</option>
        </select>
      </label>
      <button className="h-12 self-end rounded-lg bg-[#153b5b] px-5 font-bold text-white disabled:opacity-60" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
      {state.message && <p className="text-sm text-slate-700 md:col-span-2" role="status">{state.message}</p>}
    </form>
  );
}
