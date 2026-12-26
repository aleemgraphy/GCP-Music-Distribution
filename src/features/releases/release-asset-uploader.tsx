"use client";

import { useState } from "react";
import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import type { ReleaseAssetType } from "./assets";
import { submitDraftRelease } from "./submit-release";

type UploadResult = { key: string; uploadUrl: string };

async function readResponse(response: Response) {
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
      ? payload.error
      : "The request failed.";
    throw new Error(message);
  }
  return payload;
}

export function ReleaseAssetUploader({
  releaseId,
  existingAssets = [],
}: {
  releaseId: string;
  existingAssets?: ReleaseAssetType[];
}) {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [uploaded, setUploaded] = useState<Set<ReleaseAssetType>>(() => new Set(existingAssets));
  const [uploading, setUploading] = useState<ReleaseAssetType | null>(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [state, formAction, pending] = useActionState(submitDraftRelease, initialActionState);

  async function uploadAsset(assetType: ReleaseAssetType) {
    const file = assetType === "audio" ? audioFile : artworkFile;
    if (!file) {
      setUploadMessage(`Choose an ${assetType === "audio" ? "audio" : "artwork"} file first.`);
      return;
    }

    setUploading(assetType);
    setUploadMessage("");
    try {
      const intentResponse = await fetch("/api/upload-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ releaseId, assetType, sizeBytes: file.size, mimeType: file.type }),
      });
      const intent = await readResponse(intentResponse) as UploadResult;
      if (typeof intent.key !== "string" || typeof intent.uploadUrl !== "string") {
        throw new Error("Storage returned an invalid upload address.");
      }

      const uploadResponse = await fetch(intent.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadResponse.ok) throw new Error("The file could not be uploaded to private storage.");

      await readResponse(await fetch("/api/upload-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ releaseId, assetType, key: intent.key }),
      }));
      setUploaded((current) => new Set(current).add(assetType));
      setUploadMessage(`${assetType === "audio" ? "Audio" : "Artwork"} uploaded and verified.`);
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setUploading(null);
    }
  }

  const canSubmit = uploaded.has("audio") && uploaded.has("artwork");

  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="block font-semibold" htmlFor={`audio-${releaseId}`}>Audio track (MP3, WAV, FLAC or AAC; up to 2 GB)</label>
          <input id={`audio-${releaseId}`} className="mt-2 block w-full text-sm" type="file" accept="audio/mpeg,audio/wav,audio/x-wav,audio/flac,audio/x-flac,audio/aac,audio/mp4" onChange={(event) => setAudioFile(event.currentTarget.files?.[0] ?? null)} />
          <button className="mt-3 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60" type="button" disabled={uploading !== null || !audioFile} onClick={() => void uploadAsset("audio")}>
            {uploading === "audio" ? "Uploading…" : uploaded.has("audio") ? "Replace audio" : "Upload audio"}
          </button>
          {uploaded.has("audio") && <span className="ml-3 text-sm text-green-700">Verified</span>}
        </div>
        <div>
          <label className="block font-semibold" htmlFor={`artwork-${releaseId}`}>Cover artwork (JPG or PNG; up to 50 MB)</label>
          <input id={`artwork-${releaseId}`} className="mt-2 block w-full text-sm" type="file" accept="image/jpeg,image/png" onChange={(event) => setArtworkFile(event.currentTarget.files?.[0] ?? null)} />
          <button className="mt-3 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60" type="button" disabled={uploading !== null || !artworkFile} onClick={() => void uploadAsset("artwork")}>
            {uploading === "artwork" ? "Uploading…" : uploaded.has("artwork") ? "Replace artwork" : "Upload artwork"}
          </button>
          {uploaded.has("artwork") && <span className="ml-3 text-sm text-green-700">Verified</span>}
        </div>
      </div>
      {uploadMessage && <p className="text-sm text-slate-600" role="status">{uploadMessage}</p>}
      <form action={formAction}>
        <input type="hidden" name="releaseId" value={releaseId} />
        <button className="rounded-lg bg-[#f28b24] px-5 py-3 font-bold text-white disabled:opacity-60" type="submit" disabled={!canSubmit || pending}>
          {pending ? "Submitting…" : "Submit for review"}
        </button>
        {!canSubmit && <p className="mt-2 text-sm text-slate-500">Upload and verify one audio file and one artwork image before submitting.</p>}
        {state.message && <p className="mt-2 text-sm text-slate-600" role="status">{state.message}</p>}
      </form>
    </div>
  );
}
