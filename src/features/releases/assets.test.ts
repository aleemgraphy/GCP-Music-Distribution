import { describe, expect, it } from "vitest";
import { isReleaseAssetKeyOwnedBy, isValidReleaseAsset, releaseAssetKeyPrefix } from "./assets";

const owner = {
  releaseId: "11111111-1111-4111-8111-111111111111",
  artistId: "22222222-2222-4222-8222-222222222222",
  userId: "33333333-3333-4333-8333-333333333333",
};

describe("release asset rules", () => {
  it("accepts allowed media and rejects oversized or unsupported files", () => {
    expect(isValidReleaseAsset("audio", "audio/mpeg", 1024)).toBe(true);
    expect(isValidReleaseAsset("audio", "audio/mpeg", 2 * 1024 * 1024 * 1024)).toBe(false);
    expect(isValidReleaseAsset("audio", "application/octet-stream", 1024)).toBe(false);
    expect(isValidReleaseAsset("artwork", "image/png", 1024)).toBe(true);
    expect(isValidReleaseAsset("artwork", "image/svg+xml", 1024)).toBe(false);
  });

  it("accepts only UUID object keys scoped to the release, artist, user and asset type", () => {
    const key = `${releaseAssetKeyPrefix(owner.releaseId, owner.artistId, owner.userId, "audio")}aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`;
    expect(isReleaseAssetKeyOwnedBy({ ...owner, assetType: "audio", key })).toBe(true);
    expect(isReleaseAssetKeyOwnedBy({ ...owner, assetType: "artwork", key })).toBe(false);
    expect(isReleaseAssetKeyOwnedBy({ ...owner, releaseId: "44444444-4444-4444-8444-444444444444", assetType: "audio", key })).toBe(false);
    expect(isReleaseAssetKeyOwnedBy({ ...owner, assetType: "audio", key: `${key}/extra` })).toBe(false);
  });
});
