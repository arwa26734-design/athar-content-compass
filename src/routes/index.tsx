import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpLeft, Box, Gift, Images, MoveLeft } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { contentImage } from "@/lib/image";
import { editorialImages } from "@/lib/starter-content";
import { formatArabicDate } from "@/lib/format";
import { SectionHeading } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "أثر | نحوّل الحكاية إلى أثرٍ يُقتنى" },
      { name: "description", content: "نبتكر منتجات فنية وثقافية من القصص والصور والحرفة، لتصبح الثقافة جزءًا من يومك ومساحتك." },
      { property: "og:title", content: "أثر | نحوّل الحكاية إلى أثرٍ يُقتنى" },
      { property: "og:description", content: "منتجات فنية وثقافية تحمل معنى القصة وجمال الحرفة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: editorialImages.hero },
      { name: "twitter:image", content: editorialImages.hero },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: HomePage,
});

const serviceIcons = [Box, Gift, Images];

function HomePage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const featuredNews = site.news.filter((item) => item.status === "published").slice(0, 3);
  const services = site.services.filter((item) => item.status === "published").sort((a, b) => a.sort_order - b.sort_order).slice(0, 3);

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-surface">
        <div className="pointer-events-none absolute inset-0 -z-10 paper-texture opacity-40" />
        <div className="site-container grid min-h-[690px] items-center gap-12 py-14 lg:grid-cols-[0.92fr_1.08fr] lg:py-20">
          <div className="relative z-10 animate-rise">
            <div className="mb-7 flex items-center gap-3 text-xs font-semibold text-sage">
              <span className="h-px w-10 bg-sage" />
              <span>فنٌ معاصر، جذورٌ حيّة</span>
            </div>
            <h1 className="max-w-2xl font-display text-[3.6rem] font-semibold leading-[1.18] tracking-tight text-primary sm:text-7xl lg:text-[5.4rem]">
              نحوّل الحكاية<br />إلى <span className="relative inline-block text-sky">أثرٍ<span className="absolute -bottom-2 right-0 -z-10 h-3 w-full rounded-full bg-accent/70" /></span> يُقتنى
            </h1>
            <p className="mt-7 max-w-lg text-lg font-light leading-9 text-muted-foreground">نستلهم من الفن والصور والقصص الثقافية، ونصنع منها قطعًا ومنتجات تحمل المعنى إلى يومك ومساحتك.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/services" className="button-primary">اكتشف ما نصنع <ArrowLeft className="size-4" /></Link>
              <Link to="/about" className="button-secondary">تعرّف على حكايتنا</Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-primary/10 pt-6 text-xs font-medium text-muted-foreground">
              <span>بحثٌ ثقافي</span><span className="size-1 rounded-full bg-sage" /><span>تصميمٌ أصيل</span><span className="size-1 rounded-full bg-sage" /><span>حرفةٌ بعناية</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl lg:mx-0">
            <div className="absolute -right-5 -top-5 h-[72%] w-[72%] rounded-t-[10rem] rounded-br-[3rem] border border-primary/20" />
            <div className="relative overflow-hidden rounded-t-[9rem] rounded-br-[3rem] rounded-bl-lg shadow-editorial">
              <img src={editorialImages.hero} alt="تكوين فني من الخزف والورق والحجر بألوان أثر" fetchPriority="high" width={1472} height={1104} className="aspect-[4/3] size-full object-cover" />
            </div>
            <div className="absolute -bottom-7 -right-3 max-w-[12rem] rounded-lg border border-border bg-card p-5 shadow-editorial sm:-right-8">
              <p className="font-display text-2xl font-semibold leading-relaxed text-primary">كل قطعةٍ<br />تبدأ بسؤال</p>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">ما الحكاية التي تستحق أن تبقى؟</p>
            </div>
            <svg viewBox="0 0 90 90" className="absolute -left-3 -top-8 size-20 animate-drift text-sage sm:-left-8" fill="none" aria-hidden="true"><path d="M45 4v82M4 45h82M16 16l58 58M74 16 16 74" stroke="currentColor" strokeWidth="1"/><circle cx="45" cy="45" r="21" stroke="currentColor"/><circle cx="45" cy="45" r="4" fill="currentColor"/></svg>
          </div>
        </div>
      </section>

      <section className="site-container py-24 sm:py-32">
        <SectionHeading eyebrow="ما نصنعه" title="من الفكرة إلى قطعةٍ لها روح" description="خدمات تجمع البحث والتصميم والإنتاج، لتصل القصة إلى يديك بصورتها الأجمل." action={<Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">جميع الخدمات <ArrowUpLeft className="size-4" /></Link>} />
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((service, index) => {
            const Icon = serviceIcons[index] ?? Box;
            return (
              <Link key={service.id} to="/services/$slug" params={{ slug: service.slug }} className="group flex flex-col border-t border-primary/20 pt-6">
                <div className="mb-7 flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-5" /></span>
                  <span className="font-display text-4xl text-lilac/60">٠{index + 1}</span>
                </div>
                <h3 className="font-display text-3xl font-semibold leading-snug text-primary">{service.title}</h3>
                <p className="mt-4 flex-1 text-sm leading-7 text-muted-foreground">{service.summary}</p>
                <span className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-sage">اكتشف الخدمة <MoveLeft className="size-4 transition-transform group-hover:-translate-x-1" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden bg-primary text-primary-foreground">
        <div className="site-container grid items-center gap-14 py-20 lg:grid-cols-2 lg:py-28">
          <div className="relative order-2 lg:order-1">
            <img src={editorialImages.craft} alt="تفاصيل عمل يدوي بالورق والأصباغ الطبيعية" loading="lazy" width={1104} height={1472} className="aspect-[4/4.5] w-full rounded-t-[7rem] rounded-br-[2rem] object-cover" />
            <div className="absolute -bottom-5 -left-4 rounded-lg bg-accent px-6 py-5 text-accent-foreground shadow-editorial"><p className="font-display text-2xl font-semibold">معنى يُرى</p><p className="text-sm">وجمالٌ يُلمس</p></div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="section-eyebrow text-primary-foreground/55">فلسفتنا في أثر</p>
            <h2 className="mt-5 font-display text-5xl font-semibold leading-[1.45]">لا نضيف زخرفةً<br />على السطح.</h2>
            <p className="mt-6 max-w-lg text-base font-light leading-9 text-primary-foreground/70">نبدأ من الأصل: من الصورة التي تحمل ذاكرة، والحكاية التي تستحق أن تُروى، والحرفة التي منحتها يدٌ ماهرة قيمتها.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="border-r border-primary-foreground/25 pr-5"><h3 className="font-display text-2xl">قصة قبل الشكل</h3><p className="mt-2 text-sm leading-7 text-primary-foreground/60">لكل تصميم مرجعية واضحة وصدق في الفكرة.</p></div>
              <div className="border-r border-primary-foreground/25 pr-5"><h3 className="font-display text-2xl">جودة تدوم</h3><p className="mt-2 text-sm leading-7 text-primary-foreground/60">مواد منتقاة وإنتاج متأنٍ وشراكات حرفية.</p></div>
            </div>
            <Link to="/about" className="mt-9 inline-flex items-center gap-2 border-b border-primary-foreground/40 pb-1 text-sm font-semibold">اعرف المزيد عنا <ArrowUpLeft className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section className="site-container py-24 sm:py-32">
        <SectionHeading eyebrow="دفتر أثر" title="قصص وأخبار من الاستوديو" description="ما الذي نبحث عنه، ونصنعه، ونحتفل به مع شركائنا ومجتمعنا." action={<Link to="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">كل الأخبار <ArrowUpLeft className="size-4" /></Link>} />
        <div className="grid gap-x-7 gap-y-12 md:grid-cols-3">
          {featuredNews.map((item) => (
            <article key={item.id} className="group">
              <Link to="/news/$slug" params={{ slug: item.slug }} className="block overflow-hidden rounded-lg bg-muted">
                <img src={contentImage(item.cover_url, "gallery")} alt="" loading="lazy" width={1792} height={1008} className="aspect-[4/3] size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </Link>
              <p className="mt-5 text-xs font-medium text-sage">{formatArabicDate(item.published_at)}</p>
              <h3 className="mt-2 font-display text-3xl font-semibold leading-snug text-primary"><Link to="/news/$slug" params={{ slug: item.slug }}>{item.title}</Link></h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface py-14">
        <div className="site-container flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div><p className="section-eyebrow text-sage">شراكات تصنع الفرق</p><h2 className="mt-2 font-display text-3xl font-semibold text-primary">نصنع الأثر معًا</h2></div>
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 lg:max-w-2xl lg:grid-cols-4">{site.partners.slice(0, 4).map((partner) => <p key={partner.id} className="text-center font-display text-xl font-semibold text-muted-foreground">{partner.name}</p>)}</div>
        </div>
      </section>

      <section className="site-container py-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-secondary px-7 py-14 sm:px-14 sm:py-16">
          <div className="absolute -left-16 -top-24 size-72 rounded-full border border-primary/10" />
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div><p className="section-eyebrow text-sage">لديك حكاية تستحق أن تُصنع؟</p><h2 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.4] text-primary sm:text-5xl">لنحوّل فكرتك القادمة<br />إلى أثرٍ لا يُنسى.</h2></div>
            <Link to="/contact" className="button-primary w-fit">ابدأ مشروعك معنا <ArrowLeft className="size-4" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
