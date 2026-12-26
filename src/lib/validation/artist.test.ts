import { describe, expect, it } from "vitest";
import { artistProfileSchema, supportRequestSchema } from "./artist";

describe("artist and support validation", () => {
  it("trims profile values and requires a two-letter country code", () => {
    expect(artistProfileSchema.safeParse({
      artistName: "  Stage Name ",
      country: "UG",
    }).success).toBe(true);
    expect(artistProfileSchema.safeParse({
      artistName: "Stage Name",
      country: "Uganda",
    }).success).toBe(false);
  });

  it("requires non-empty support messages and known categories", () => {
    expect(supportRequestSchema.safeParse({
      category: "release",
      subject: "Release issue",
      message: "Please help.",
    }).success).toBe(true);
    expect(supportRequestSchema.safeParse({
      category: "unknown",
      subject: "Release issue",
      message: "Please help.",
    }).success).toBe(false);
  });
});
