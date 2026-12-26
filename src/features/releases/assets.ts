export type ReleaseAssetType = "audio" | "artwork";

const MAX_AUDIO_BYTES = 2 * 1024 * 1024 * 1024 - 1;
const MAX_ARTWORK_BYTES = 50 * 1024 * 1024;
const AUDIO_MIME_TYPES = new Set([
  "audio/aac",
  "audio/flac",
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/x-flac",
  "audio/x-wav",
]);

export function isValidReleaseAsset(
  assetType: ReleaseAssetType,
  mimeType: string,
  sizeBytes: number,
) {
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) return false;
  if (assetType === "audio") return sizeBytes <= MAX_AUDIO_BYTES && AUDIO_MIME_TYPES.has(mimeType);
  return sizeBytes <= MAX_ARTWORK_BYTES && ["image/jpeg", "image/png"].includes(mimeType);
}

export function releaseAssetKeyPrefix(
  releaseId: string,
  artistId: string,
  userId: string,
  assetType: ReleaseAssetType,
) {
  return `gcp/releases/${releaseId}/${artistId}/${userId}/${assetType}/`;
}

export function isReleaseAssetKeyOwnedBy({
  key,
  releaseId,
  artistId,
  userId,
  assetType,
}: {
  key: string;
  releaseId: string;
  artistId: string;
  userId: string;
  assetType: ReleaseAssetType;
}) {
  const prefix = releaseAssetKeyPrefix(releaseId, artistId, userId, assetType);
  const objectId = key.startsWith(prefix) ? key.slice(prefix.length) : "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(objectId);
}
