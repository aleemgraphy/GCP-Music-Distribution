import { ReleaseSubmissionForm } from "@/features/releases/release-submission-form";

export default function NewReleasePage() {
  return (
    <div>
      <h1 className="text-3xl font-black">Submit a release</h1>
      <p className="mt-2 text-slate-600">
        Save accurate metadata and confirm all required rights declarations.
      </p>
      <ReleaseSubmissionForm />
    </div>
  );
}
