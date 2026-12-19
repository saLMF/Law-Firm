/** Tipe DTO bersama untuk dashboard admin (core /admin/*) dan situs publik (core public routes). */

export interface Admin { id: number; name: string; email: string }
export interface Paged<T> { data: T[]; page: number; limit: number; total: number; totalPages: number }

/* ---------- Dashboard (admin API) ---------- */
export interface DashboardArticle {
  id: number; title: string; slug: string; excerpt: string; content: string; coverImage: string;
  category: string; status: 'draft' | 'published'; publishedAt: string | null; createdAt: string;
}
export interface DashboardService {
  id: number; title: string; description: string; image: string; sortOrder: number; isActive: boolean;
}
export interface Message {
  id: number; name: string; email: string; phone: string; subject: string; message: string;
  isRead: boolean; emailSent: boolean; createdAt: string;
}
export interface SiteSettings {
  whatsappNumber: string; whatsappMessage: string; phone: string; email: string; address: string;
  mapUrl: string; notifyEmail: string;
}
export interface Stats {
  articles: { published: number; draft: number; total?: number; thisMonth?: number };
  messages: { unread: number; total: number; thisMonth?: number };
  services: number; newsletter?: number;
  categories?: { name: string; count: number }[];
  latestMessages: Message[];
}
export interface NewsletterSubscriber { id: number; email: string; createdAt: string }

/* ---------- Situs publik ---------- */
export interface PublicService { id: number; title: string; description: string; image: string }
export interface PublicArticleSummary {
  id: number; title: string; slug: string; excerpt: string; coverImage: string;
  category: string; publishedAt: string;
}
export interface PublicArticle extends PublicArticleSummary {
  content: string; author?: { name: string } | null;
}
export interface PublicSettings {
  whatsappNumber: string; whatsappMessage: string; phone: string; email: string; address: string; mapUrl: string;
}
