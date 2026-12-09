import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpLeft, Mail, MapPin, Phone } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { Logo } from "./brand";

export function SiteFooter() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="site-container py-16 sm:py-20">
        <div className="grid gap-12 border-b border-primary-foreground/15 pb-14 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr]">
          <div>
            <Logo inverse />
            <p className="mt-6 max-w-md font-display text-3xl font-medium leading-[1.6]">{site.settings.tagline}</p>
            <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/65">{site.settings.description}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-primary-foreground/60">استكشف أثر</h2>
            <nav aria-label="روابط التذييل" className="mt-5 grid gap-3 text-sm">
              <Link className="w-fit transition-opacity hover:opacity-65" to="/about">عن الشركة</Link>
              <Link className="w-fit transition-opacity hover:opacity-65" to="/services">الخدمات الفنية</Link>
              <Link className="w-fit transition-opacity hover:opacity-65" to="/news">الأخبار والفعاليات</Link>
              <Link className="w-fit transition-opacity hover:opacity-65" to="/partners">شركاؤنا</Link>
              <Link className="w-fit transition-opacity hover:opacity-65" to="/contact">التواصل والدعم</Link>
            </nav>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-primary-foreground/60">ابقَ على تواصل</h2>
            <div className="mt-5 space-y-4 text-sm text-primary-foreground/85">
              <a href={`mailto:${site.settings.email}`} className="flex items-center gap-3 transition-opacity hover:opacity-65"><Mail className="size-4 shrink-0" />{site.settings.email}</a>
              <a href={`tel:${site.settings.phone}`} className="flex items-center gap-3 transition-opacity hover:opacity-65" dir="ltr"><Phone className="size-4 shrink-0" />{site.settings.phone}</a>
              <p className="flex items-center gap-3"><MapPin className="size-4 shrink-0" />{site.settings.location}</p>
            </div>
            <Link to="/contact" className="mt-7 inline-flex items-center gap-2 border-b border-primary-foreground/40 pb-1 text-sm font-semibold">ابدأ مشروعك معنا <ArrowUpLeft className="size-4" /></Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} أثر. جميع الحقوق محفوظة.</p>
          <p>الفنُ ذاكرةٌ تُرى وتُلمس.</p>
        </div>
      </div>
    </footer>
  );
}
