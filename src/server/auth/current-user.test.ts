import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  findUser: vi.fn(),
  findRole: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({
  auth: mocks.auth,
  clerkClient: vi.fn(),
}));
vi.mock("@/server/db", () => ({
  db: {
    query: {
      users: { findFirst: mocks.findUser },
      userRoles: { findFirst: mocks.findRole },
    },
  },
}));

import { requireAdmin } from "./current-user";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test");
  vi.stubEnv("CLERK_SECRET_KEY", "sk_test");
  mocks.auth.mockResolvedValue({ userId: "clerk-user-1" });
  mocks.findUser.mockResolvedValue({ id: "user-1", email: "admin@example.invalid" });
  mocks.findRole.mockResolvedValue({ role: "admin" });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("requireAdmin", () => {
  it("rejects signed-in users without the admin role", async () => {
    mocks.findRole.mockResolvedValue(null);

    await expect(requireAdmin()).rejects.toThrow("FORBIDDEN");
  });

  it("returns the authenticated user when they have the admin role", async () => {
    await expect(requireAdmin()).resolves.toMatchObject({ id: "user-1" });
  });

  it("fails closed when Clerk is not configured", async () => {
    vi.stubEnv("CLERK_SECRET_KEY", "");

    await expect(requireAdmin()).rejects.toThrow("AUTH_NOT_CONFIGURED");
    expect(mocks.auth).not.toHaveBeenCalled();
  });
});
