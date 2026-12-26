"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { updateReleaseStatus } from "./admin-actions";
import { getAllowedReleaseTransitions, type ReleaseStatus } from "./status";

export function ReleaseReviewForm({ releaseId, status }: { releaseId: string; status: ReleaseStatus }) {
  const [state, formAction, pending] = useActionState(updateReleaseStatus, initialActionState);
  const transitions = getAllowedReleaseTransitions(status);

  if (transitions.length === 0) return <p className="text-sm text-slate-500">No further status changes.</p>;

  return (
    <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
      <input type="hidden" name="releaseId" value={releaseId} />
      <select className="rounded-lg border px-3 py-2" name="status" required defaultValue="">
        <option value="" disabled>Choose next status</option>
        {transitions.map((transition) => (
          <option key={transition} value={transition}>{transition.replaceAll("_", " ")}</option>
        ))}
      </select>
      <input className="rounded-lg border px-3 py-2" name="reason" maxLength={1000} placeholder="Reason (required for corrections or rejection)" />
      <button className="rounded-lg bg-[#153b5b] px-4 py-2 text-sm font-bold text-white disabled:opacity-60" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Update"}
      </button>
      {state.message && <p className="text-sm text-slate-600 sm:col-span-3" role="status">{state.message}</p>}
    </form>
  );
}
