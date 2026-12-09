export type UserRole = "admin" | "editor";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "disabled";
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  image_url: string;
  icon: string;
  featured: boolean;
  status: "published" | "draft";
  sort_order: number;
}

export interface PartnerItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  website_url: string;
  logo_url: string;
  status: "published" | "draft";
  sort_order: number;
}

export interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  published_at: string;
  status: "published" | "draft";
  featured: boolean;
}

export interface PageItem {
  id: number;
  title: string;
  slug: string;
  eyebrow: string;
  summary: string;
  content: string;
  status: "published" | "draft";
  sort_order: number;
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  location: string;
  instagram: string;
  twitter: string;
}

export interface SiteContent {
  settings: SiteSettings;
  services: ServiceItem[];
  partners: PartnerItem[];
  news: NewsItem[];
  pages: PageItem[];
  source: "mysql" | "starter";
}

export interface ContactInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export type AdminRecord = Record<string, unknown> & { id: number };

export interface DashboardStats {
  services: number;
  partners: number;
  news: number;
  messages: number;
  unread_messages: number;
  users: number;
  media: number;
  recent_messages: Array<{
    id: number;
    name: string;
    subject: string;
    status: string;
    created_at: string;
  }>;
}
