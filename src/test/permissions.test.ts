import { describe, expect, it } from "vitest";
import { canDeleteContent, canManageResource } from "@/lib/permissions";

describe("ATHAR admin permissions", () => {
  it("lets editors manage content but not users or settings", () => {
    expect(canManageResource("editor", "news")).toBe(true);
    expect(canManageResource("editor", "services")).toBe(true);
    expect(canManageResource("editor", "users")).toBe(false);
    expect(canManageResource("editor", "settings")).toBe(false);
  });

  it("reserves deletion and full management for administrators", () => {
    expect(canDeleteContent("admin")).toBe(true);
    expect(canDeleteContent("editor")).toBe(false);
    expect(canManageResource("admin", "users")).toBe(true);
    expect(canManageResource("admin", "settings")).toBe(true);
  });
});
