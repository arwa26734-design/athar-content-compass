import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { FileText, Images, LayoutDashboard, LogOut, Mail, Menu, Newspaper, PanelsTopLeft, Settings, Shapes, Users, UsersRound, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { canManageResource } from "@/lib/permissions";
import { LoginForm } from "./auth-forms";
import { AdminConnectionState } from "./content-state";
import { Logo } from "./brand";

const navigation = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, resource: "dashboard" },
  { to: "/admin/$resource", params: { resource: "pages" }, label: "الصفحات والمحتوى", icon: PanelsTopLeft, resource: "pages" },
  { to: "/admin/$resource", params: { resource: "services" }, label: "الخدمات", icon: Shapes, resource: "services" },
  { to: "/admin/$resource", params: { resource: "news" }, label: "الأخبار والفعاليات", icon: Newspaper, resource: "news" },
  { to: "/admin/$resource", params: { resource: "partners" }, label: "الشركاء", icon: UsersRound, resource: "partners" },
  { to: "/admin/$resource", params: { resource: "messages" }, label: "رسائل التواصل", icon: Mail, resource: "messages" },
  { to: "/admin/$resource", params: { resource: "media" }, label: "مكتبة الوسائط", icon: Images, resource: "media" },
  { to: "/admin/$resource", params: { resource: "users" }, label: "المستخدمون", icon: Users, resource: "users" },
  { to: "/admin/$resource", params: { resource: "settings" }, label: "إعدادات الموقع", icon: Settings, resource: "settings" },
] as const;

export function AdminShell() {
  const { user, isLoading, isConfigured, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!isConfigured) return <AdminConnectionState />;
  if (isLoading) return <main className="grid min-h-screen place-items-center bg-background"><div className="text-center"><span className="mx-auto block size-8 animate-spin rounded-full border-2 border-secondary border-t-primary" /><p className="mt-4 text-sm text-muted-foreground">جارٍ التحقق من الجلسة...</p></div></main>;
  if (!user) return <main className="min-h-screen bg-surface px-6 py-10"><Logo /><div className="mx-auto mt-12 max-w-md rounded-xl border border-border bg-card p-8 shadow-editorial"><p className="section-eyebrow text-sage">لوحة إدارة أثر</p><h1 className="mt-3 font-display text-3xl font-semibold text-primary">سجّل الدخول للمتابعة</h1><p className="mb-7 mt-2 text-sm text-muted-foreground">هذه المساحة مخصصة لفريق العمل.</p><LoginForm embedded /></div></main>;

  async function signOut() {
    await logout();
    setMenuOpen(false);
    await navigate({ to: "/login" });
  }

  const visibleNavigation = navigation.filter((item) => canManageResource(user.role, item.resource));
  return (
    <div className="min-h-screen bg-muted/45">
      <aside className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-sidebar p-5 text-sidebar-foreground transition-transform lg:translate-x-0 ${menuOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><Logo inverse /><button type="button" onClick={() => setMenuOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-sidebar-accent lg:hidden" aria-label="إغلاق قائمة الإدارة"><X className="size-5" /></button></div>
        <nav aria-label="قائمة لوحة الإدارة" className="mt-9 flex-1 space-y-1 overflow-y-auto">
          {visibleNavigation.map((item) => {
            const active = item.resource === "dashboard" ? location.pathname === "/admin" || location.pathname === "/admin/" : location.pathname === `/admin/${item.resource}`;
            const className = `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${active ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"}`;
            if (item.resource === "dashboard") return <Link key={item.resource} to="/admin" onClick={() => setMenuOpen(false)} className={className}><item.icon className="size-4" />{item.label}</Link>;
            return <Link key={item.resource} to="/admin/$resource" params={{ resource: item.resource }} onClick={() => setMenuOpen(false)} className={className}><item.icon className="size-4" />{item.label}</Link>;
          })}
        </nav>
        <div className="border-t border-sidebar-border pt-5">
          <div className="flex items-center gap-3 px-2"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sidebar-accent font-semibold">{user.name.slice(0, 1)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-sidebar-foreground/55">{user.role === "admin" ? "مدير النظام" : "محرّر محتوى"}</p></div></div>
          <button type="button" onClick={() => void signOut()} className="mt-4 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-foreground"><LogOut className="size-4" />تسجيل الخروج</button>
          <Link to="/" className="mt-1 flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-foreground"><FileText className="size-4" />عرض الموقع</Link>
        </div>
      </aside>
      {menuOpen ? <button className="fixed inset-0 z-40 bg-primary/35 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" /> : null}
      <div className="lg:mr-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur-xl sm:px-8">
          <button type="button" onClick={() => setMenuOpen(true)} className="grid size-10 place-items-center rounded-full border border-border text-primary lg:hidden" aria-label="فتح قائمة الإدارة"><Menu className="size-5" /></button>
          <div className="hidden sm:block"><p className="text-xs text-muted-foreground">موقع أثر</p><p className="mt-1 text-sm font-semibold text-primary">إدارة المحتوى والتجربة</p></div>
          <div className="mr-auto flex items-center gap-3 text-left lg:mr-0"><div><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-muted-foreground" dir="ltr">{user.email}</p></div><span className="grid size-10 place-items-center rounded-full bg-secondary font-semibold text-primary">{user.name.slice(0, 1)}</span></div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}
