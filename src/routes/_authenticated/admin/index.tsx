import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpLeft, Images, Mail, Newspaper, Shapes, Users, UsersRound } from "lucide-react";
import { fetchDashboard } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { formatArabicDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [
    { title: "نظرة عامة | إدارة أثر" }, { name: "description", content: "نظرة عامة على محتوى موقع أثر ورسائله." },
    { property: "og:title", content: "نظرة عامة | إدارة أثر" }, { property: "og:description", content: "لوحة إدارة موقع أثر." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex,nofollow" },
  ] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "dashboard"], queryFn: fetchDashboard, enabled: Boolean(user) });
  const cards = [
    { label: "الخدمات", value: data?.services, icon: Shapes, resource: "services" },
    { label: "الأخبار", value: data?.news, icon: Newspaper, resource: "news" },
    { label: "الشركاء", value: data?.partners, icon: UsersRound, resource: "partners" },
    { label: "الرسائل الجديدة", value: data?.unread_messages, icon: Mail, resource: "messages" },
    { label: "ملفات الوسائط", value: data?.media, icon: Images, resource: "media" },
    ...(user?.role === "admin" ? [{ label: "أعضاء الفريق", value: data?.users, icon: Users, resource: "users" }] : []),
  ];
  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="section-eyebrow text-sage">لوحة الإدارة</p><h1 className="mt-2 font-display text-4xl font-semibold text-primary">مرحبًا، {user?.name}</h1><p className="mt-2 text-sm text-muted-foreground">هذه نظرة سريعة على محتوى الموقع وما يحتاج إلى متابعتك.</p></div><Link to="/admin/$resource" params={{ resource: "news" }} className="button-primary w-fit">إدارة الأخبار <ArrowUpLeft className="size-4" /></Link></div>
        {error ? <p role="alert" className="mt-7 rounded-md bg-destructive/10 p-4 text-sm text-destructive">{error.message}</p> : null}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => <Link key={card.resource} to="/admin/$resource" params={{ resource: card.resource }} className="group rounded-xl border border-border bg-card p-6 transition-transform hover:-translate-y-1"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-full bg-secondary text-primary"><card.icon className="size-5" /></span><ArrowUpLeft className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-1" /></div><p className="mt-7 font-display text-4xl font-semibold text-primary">{isLoading ? "—" : (card.value ?? 0).toLocaleString("ar-SA")}</p><p className="mt-1 text-sm text-muted-foreground">{card.label}</p></Link>)}
        </div>
        <section className="mt-9 rounded-xl border border-border bg-card p-6"><div className="flex items-center justify-between"><div><p className="section-eyebrow text-sage">صندوق الوارد</p><h2 className="mt-2 font-display text-2xl font-semibold text-primary">أحدث الرسائل</h2></div><Link to="/admin/$resource" params={{ resource: "messages" }} className="text-xs font-semibold text-primary">عرض الكل</Link></div><div className="mt-5 divide-y divide-border">{data?.recent_messages.length ? data.recent_messages.map((message) => <Link key={message.id} to="/admin/$resource" params={{ resource: "messages" }} className="grid gap-2 py-4 sm:grid-cols-[0.6fr_1.4fr_auto] sm:items-center"><p className="text-sm font-semibold">{message.name}</p><p className="text-sm text-muted-foreground">{message.subject}</p><p className="text-xs text-muted-foreground">{formatArabicDate(message.created_at)}</p></Link>) : <p className="py-8 text-center text-sm text-muted-foreground">{isLoading ? "جارٍ تحميل الرسائل..." : "لا توجد رسائل حديثة."}</p>}</div></section>
      </div>
    </main>
  );
}
