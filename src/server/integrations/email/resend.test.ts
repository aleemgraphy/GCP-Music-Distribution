import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  captureException: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mocks.send };

    constructor(_apiKey: string) {}
  },
}));
vi.mock("@sentry/nextjs", () => ({
  captureException: mocks.captureException,
}));

import { sendReleaseSubmissionConfirmation } from "./resend";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("release submission email", () => {
  it("does not attempt delivery until sender credentials are configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");

    await expect(
      sendReleaseSubmissionConfirmation({
        to: "artist@example.com",
        releaseId: "release-123",
        releaseTitle: "First single",
      }),
    ).resolves.toEqual({ sent: false });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("sends an idempotent confirmation and reports provider failures", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "G-C-P <music@example.com>");
    mocks.send.mockResolvedValueOnce({ data: { id: "email-123" }, error: null });

    await expect(
      sendReleaseSubmissionConfirmation({
        to: "artist@example.com",
        releaseId: "release-123",
        releaseTitle: "First single",
      }),
    ).resolves.toEqual({ sent: true });
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "G-C-P <music@example.com>",
        to: "artist@example.com",
        subject: "Release submission received",
      }),
      { idempotencyKey: "release-submitted/release-123" },
    );

    mocks.send.mockResolvedValueOnce({
      data: null,
      error: { name: "validation_error" },
    });
    await expect(
      sendReleaseSubmissionConfirmation({
        to: "artist@example.com",
        releaseId: "release-456",
        releaseTitle: "Second single",
      }),
    ).resolves.toEqual({ sent: false });
    expect(mocks.captureException).toHaveBeenCalledOnce();
  });
});
