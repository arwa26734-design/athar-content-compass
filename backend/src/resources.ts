import { z } from "zod";

export type Role = "admin" | "editor";

const slug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(190);
const publishStatus = z.enum(["published", "draft"]);
const requiredText = z.string().trim().min(1).max(65_000);
const optionalUrl = z.union([z.string().url().max(2048), z.literal("")]);
const booleanValue = z.union([z.boolean(), z.literal(0), z.literal(1)]).transform(Boolean);

export const resourceTables: Record<string, string> = {
  pages: "pages",
  services: "services",
  partners: "partners",
  news: "news",
  messages: "contact_messages",
  users: "users",
  settings: "site_settings",
  media: "media",
};

export const resourceSchemas: Record<string, z.ZodObject<Record<string, z.ZodTypeAny>>> = {
  pages: z.object({ title: z.string().trim().min(1).max(255), slug, eyebrow: z.string().max(255).default(""), summary: requiredText, content: requiredText, status: publishStatus.default("draft"), sort_order: z.number().int().min(0).default(0) }),
  services: z.object({ title: z.string().trim().min(1).max(255), slug, summary: requiredText, description: requiredText, image_url: optionalUrl.default(""), icon: z.string().max(100).default(""), featured: booleanValue.default(false), status: publishStatus.default("draft"), sort_order: z.number().int().min(0).default(0) }),
  partners: z.object({ name: z.string().trim().min(1).max(255), slug, description: requiredText, website_url: optionalUrl.default(""), logo_url: optionalUrl.default(""), status: publishStatus.default("draft"), sort_order: z.number().int().min(0).default(0) }),
  news: z.object({ title: z.string().trim().min(1).max(255), slug, excerpt: requiredText, content: requiredText, cover_url: optionalUrl.default(""), published_at: z.string().min(10).max(40), status: publishStatus.default("draft"), featured: booleanValue.default(false) }),
  messages: z.object({ status: z.enum(["new", "in_progress", "closed"]) }),
  users: z.object({ name: z.string().trim().min(1).max(255), email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()), role: z.enum(["admin", "editor"]), status: z.enum(["active", "disabled"]), password: z.string().min(8).max(200).optional() }),
  settings: z.object({ setting_key: z.string().trim().regex(/^[a-z0-9_]+$/).max(190), setting_value: z.string().max(65_000), description: z.string().max(500).default("") }),
  media: z.object({ alt_text: z.string().max(500).default(""), caption: z.string().max(1000).default("") }),
};

export function canWriteResource(role: Role, resource: string): boolean {
  return Boolean(resourceTables[resource]) && (role === "admin" || (resource !== "users" && resource !== "settings"));
}

export function canDeleteResource(role: Role, resource: string): boolean {
  return role === "admin" && Boolean(resourceTables[resource]);
}

export function publicResourceName(resource: string): string | null {
  return resourceTables[resource] ?? null;
}
