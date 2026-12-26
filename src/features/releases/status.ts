export type ReleaseStatus =
  | "draft"
  | "submitted"
  | "needs_corrections"
  | "in_review"
  | "approved"
  | "sent_to_partner"
  | "live"
  | "rejected"
  | "takedown_requested"
  | "taken_down";

const allowed: Record<ReleaseStatus, ReleaseStatus[]> = {
  draft: ["submitted"],
  submitted: ["in_review", "rejected", "needs_corrections"],
  needs_corrections: ["submitted"],
  in_review: ["approved", "rejected", "needs_corrections"],
  approved: ["sent_to_partner", "rejected", "takedown_requested"],
  sent_to_partner: ["live", "rejected", "takedown_requested"],
  live: ["takedown_requested"],
  rejected: ["needs_corrections"],
  takedown_requested: ["taken_down", "rejected"],
  taken_down: [],
};

export function canTransitionRelease(from: ReleaseStatus, to: ReleaseStatus) {
  return allowed[from].includes(to);
}

export function getAllowedReleaseTransitions(from: ReleaseStatus) {
  return allowed[from];
}
