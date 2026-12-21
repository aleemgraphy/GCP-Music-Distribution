import { describe, expect, it } from "vitest";
import { canTransitionRelease } from "./status";

describe("release status transitions", () => {
  it("allows submitted releases to enter review", () => {
    expect(canTransitionRelease("submitted", "in_review")).toBe(true);
  });

  it("prevents artists or staff from marking an unapproved release live", () => {
    expect(canTransitionRelease("draft", "live")).toBe(false);
    expect(canTransitionRelease("submitted", "live")).toBe(false);
  });

  it("allows correction requests and resubmission", () => {
    expect(canTransitionRelease("in_review", "needs_corrections")).toBe(true);
    expect(canTransitionRelease("needs_corrections", "submitted")).toBe(true);
  });
});
