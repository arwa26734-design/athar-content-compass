import type { UserRole } from "./types";

const adminOnlyResources = new Set(["users", "settings"]);

export function canManageResource(role: UserRole, resource: string): boolean {
  return role === "admin" || !adminOnlyResources.has(resource);
}

export function canDeleteContent(role: UserRole): boolean {
  return role === "admin";
}
