import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpLeft, LayoutDashboard, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "./brand";

const links = [
  { to: "/", label: "الرئيسية" },
  { to: "/about", label: "عن أثر" },
  { to: "/services", label: "خدماتنا" },
  { to: "/news", label: "الأخبار" },
  { to: "/partners", label: "الشركاء" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="site-container flex h-20 items-center justify-between gap-5">
        <Logo />
        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.to === "/" }}
              activeProps={{ className: "text-primary after:scale-x-100" }}
              className="relative py-2 text-sm font-medium text-muted-foreground transition-colors after:absolute after:bottom-0 after:right-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-primary after:transition-transform hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/admin" className="hidden items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary sm:inline-flex">
              <LayoutDashboard className="size-4" aria-hidden="true" />
              لوحة التحكم
            </Link>
          ) : (
            <Link to="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary sm:block">دخول الفريق</Link>
          )}
          <Link to="/contact" className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 sm:inline-flex">
            لنصنع أثرًا
            <ArrowUpLeft className="size-4" aria-hidden="true" />
          </Link>
          <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "إغلاق القائمة" : "فتح القائمة"} className="grid size-11 place-items-center rounded-full border border-border text-primary lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-navigation" aria-label="التنقل على الجوال" className="border-t border-border bg-background px-6 pb-6 pt-3 lg:hidden">
          {links.map((link) => (
            <Link key={link.to} to={link.to} activeOptions={{ exact: link.to === "/" }} className="block border-b border-border/70 py-4 font-medium text-foreground">{link.label}</Link>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link to={user ? "/admin" : "/login"} className="rounded-full border border-border px-4 py-3 text-center text-sm font-semibold text-primary">{user ? "لوحة التحكم" : "دخول الفريق"}</Link>
            <Link to="/contact" className="rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">تواصل معنا</Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
