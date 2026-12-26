import "server-only";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { releaseAssetKeyPrefix, type ReleaseAssetType } from "@/features/releases/assets";

export function createR2Client() {
  const endpoint =
    process.env.R2_ENDPOINT ??
    (process.env.R2_ACCOUNT_ID
      ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
      : undefined);
  if (
    !endpoint ||
    !process.env.R2_ACCESS_KEY_ID ||
    !process.env.R2_SECRET_ACCESS_KEY ||
    !process.env.R2_BUCKET_NAME
  ) {
    throw new Error("R2_NOT_CONFIGURED");
  }
  return new S3Client({
    region: "auto",
    endpoint,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
}

export async function createPrivateUploadUrl(
  assetType: ReleaseAssetType,
  owner: { releaseId: string; artistId: string; userId: string },
  mimeType: string,
  sizeBytes: number,
) {
  const client = createR2Client();
  const key = `${releaseAssetKeyPrefix(owner.releaseId, owner.artistId, owner.userId, assetType)}${randomUUID()}`;
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    ContentType: mimeType,
    ContentLength: sizeBytes,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 900 });
  return { key, uploadUrl };
}

export async function inspectPrivateObject(key: string) {
  const client = createR2Client();
  return client.send(new HeadObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
  }));
}
