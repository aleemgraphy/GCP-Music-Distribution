import "server-only";
import * as Sentry from "@sentry/nextjs";
import { Resend } from "resend";

type ReleaseSubmissionConfirmation = {
  to: string;
  releaseId: string;
  releaseTitle: string;
};

export async function sendReleaseSubmissionConfirmation(
  input: ReleaseSubmissionConfirmation,
): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from || !input.to) return { sent: false };

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from,
      to: input.to,
      subject: "Release submission received",
      text: [
        `We received "${input.releaseTitle}" for review.`,
        "",
        "Our team will review the submission and follow up with any next steps.",
        `Release reference: ${input.releaseId}`,
      ].join("\n"),
    },
    { idempotencyKey: `release-submitted/${input.releaseId}` },
  );

  if (error) {
    Sentry.captureException(new Error(`Resend rejected a release confirmation email (${error.name})`), {
      tags: { integration: "resend" },
    });
    return { sent: false };
  }

  return { sent: Boolean(data?.id) };
}
