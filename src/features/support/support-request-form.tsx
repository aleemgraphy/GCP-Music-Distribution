"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { createSupportRequest } from "./support-actions";

export function SupportRequestForm() {
  const [state, formAction, pending] = useActionState(createSupportRequest, initialActionState);
  const fieldClass = "mt-2 w-full rounded-lg border px-4 py-3";

  return (
    <form action={formAction} className="mt-6 grid gap-4 rounded-xl border bg-white p-6">
      <label>
        Category
        <select className={fieldClass} name="category" defaultValue="release">
          <option value="release">Release</option>
          <option value="account">Account</option>
          <option value="payment">Payment</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>
        Subject
        <input className={fieldClass} name="subject" required maxLength={255} />
      </label>
      <label>
        Message
        <textarea className={`${fieldClass} min-h-32`} name="message" required maxLength={5000} />
      </label>
      <button className="w-fit rounded-lg bg-[#153b5b] px-5 py-3 font-bold text-white disabled:opacity-60" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send support request"}
      </button>
      {state.message && <p className="text-sm text-slate-700" role="status">{state.message}</p>}
    </form>
  );
}
