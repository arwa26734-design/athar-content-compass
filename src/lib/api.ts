import { queryOptions } from "@tanstack/react-query";
import { starterContent } from "./starter-content";
import type { AdminRecord, ContactInput, DashboardStats, SiteContent, User, UserRole } from "./types";

const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";
export const isApiConfigured = Boolean(API_URL);

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as { message?: string } & T;
  if (!response.ok) {
    throw new ApiError(payload.message ?? "تعذّر إكمال الطلب. حاول مرة أخرى.", response.status);
  }
  return payload;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiError("لم يُضبط عنوان خادم MySQL بعد.", 503);
  }
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
  return parseResponse<T>(response);
}

export async function fetchPublicSite(signal?: AbortSignal): Promise<SiteContent> {
  if (!isApiConfigured) return starterContent;
  const response = await fetch(`${API_URL}/api/public/site`, signal ? { signal } : {});
  const payload = await parseResponse<Omit<SiteContent, "source">>(response);
  return { ...payload, source: "mysql" };
}

export const publicSiteQueryOptions = () =>
  queryOptions({
    queryKey: ["public-site"],
    queryFn: ({ signal }) => fetchPublicSite(signal),
    staleTime: 60_000,
  });

export async function getCurrentUser(): Promise<User | null> {
  if (!isApiConfigured) return null;
  const response = await fetch(`${API_URL}/api/auth/me`, { credentials: "include" });
  if (response.status === 401) return null;
  const payload = await parseResponse<{ user: User | null }>(response);
  return payload.user;
}

export async function loginUser(email: string, password: string): Promise<User> {
  const payload = await request<{ user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return payload.user;
}

export async function registerUser(name: string, email: string, password: string, invitationCode: string): Promise<User> {
  const payload = await request<{ user: User }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, invitationCode }),
  });
  return payload.user;
}

export async function logoutUser(): Promise<void> {
  await request<{ ok: boolean }>("/api/auth/logout", { method: "POST", body: JSON.stringify({}) });
}

export async function sendContactMessage(input: ContactInput): Promise<void> {
  await request<{ ok: boolean }>("/api/public/messages", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function fetchDashboard(): Promise<DashboardStats> {
  return request<DashboardStats>("/api/admin/dashboard");
}

export async function fetchAdminList(resource: string): Promise<AdminRecord[]> {
  const payload = await request<{ items: AdminRecord[] }>(`/api/admin/${resource}`);
  return payload.items;
}

export async function createAdminRecord(resource: string, values: Record<string, unknown>): Promise<AdminRecord> {
  const payload = await request<{ item: AdminRecord }>(`/api/admin/${resource}`, {
    method: "POST",
    body: JSON.stringify(values),
  });
  return payload.item;
}

export async function updateAdminRecord(resource: string, id: number, values: Record<string, unknown>): Promise<AdminRecord> {
  const payload = await request<{ item: AdminRecord }>(`/api/admin/${resource}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
  return payload.item;
}

export async function deleteAdminRecord(resource: string, id: number): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/${resource}/${id}`, { method: "DELETE" });
}

export async function uploadMedia(file: File, altText: string): Promise<AdminRecord> {
  const body = new FormData();
  body.append("file", file);
  body.append("alt_text", altText);
  const payload = await request<{ item: AdminRecord }>("/api/admin/media/upload", { method: "POST", body });
  return payload.item;
}

export function assertRoleForResource(role: UserRole, resource: string): void {
  if (role !== "admin" && (resource === "users" || resource === "settings")) {
    throw new ApiError("هذه الصفحة متاحة لمدير النظام فقط.", 403);
  }
}
