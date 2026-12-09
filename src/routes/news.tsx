import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpLeft } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { contentImage } from "@/lib/image";
import { formatArabicDate } from "@/lib/format";
import { editorialImages } from "@/lib/starter-content";
import { PageIntro } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/news")({
  head: () => ({ meta: [
    { title: "دفتر أثر | الأخبار والقصص والفعاليات" },
    { name: "description", content: "آخر أخبار أثر وفعالياتها وقصص الإصدارات والمواد والحرفيين من داخل الاستوديو." },
    { property: "og:title", content: "دفتر أثر | الأخبار والقصص والفعاليات" },
    { property: "og:description", content: "ما الذي نبحث عنه، ونصنعه، ونحتفل به مع شركائنا ومجتمعنا." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: editorialImages.gallery },
    { name: "twitter:image", content: editorialImages.gallery },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: NewsPage,
});

function NewsPage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const news = site.news.filter((item) => item.status === "published").sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
  const [featured, ...rest] = news;
  return (
    <main>
      <PageIntro eyebrow="دفتر أثر" title="أخبارٌ وقصص من خلف كل قطعة" description="نشارك رحلة البحث والتجارب والشراكات، لأن قيمة العمل تكتمل حين تُعرف حكايته." />
      <section className="site-container py-20 sm:py-28">
        {featured ? (
          <article className="grid items-center gap-10 border-b border-border pb-16 lg:grid-cols-[1.15fr_0.85fr]">
            <Link to="/news/$slug" params={{ slug: featured.slug }} className="group overflow-hidden rounded-lg bg-muted"><img src={contentImage(featured.cover_url, "gallery")} alt="" fetchPriority="high" width={1792} height={1008} className="aspect-[16/10] size-full object-cover transition-transform duration-700 group-hover:scale-105" /></Link>
            <div><p className="text-xs font-semibold text-sage">أحدث القصص • {formatArabicDate(featured.published_at)}</p><h2 className="mt-4 font-display text-4xl font-semibold leading-[1.4] text-primary sm:text-5xl">{featured.title}</h2><p className="mt-5 leading-8 text-muted-foreground">{featured.excerpt}</p><Link to="/news/$slug" params={{ slug: featured.slug }} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary">اقرأ القصة <ArrowUpLeft className="size-4" /></Link></div>
          </article>
        ) : null}
        <div className="mt-14 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((item) => (
            <article key={item.id} className="group border-t border-border pt-5">
              <Link to="/news/$slug" params={{ slug: item.slug }} className="block overflow-hidden rounded-md bg-muted"><img src={contentImage(item.cover_url, "gallery")} alt="" loading="lazy" width={1792} height={1008} className="aspect-[4/3] size-full object-cover transition-transform duration-700 group-hover:scale-105" /></Link>
              <p className="mt-5 text-xs font-medium text-sage">{formatArabicDate(item.published_at)}</p><h2 className="mt-2 font-display text-3xl font-semibold text-primary"><Link to="/news/$slug" params={{ slug: item.slug }}>{item.title}</Link></h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.excerpt}</p>
            </article>
          ))}
        </div>
        {!news.length ? <p className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">لا توجد أخبار منشورة حاليًا.</p> : null}
      </section>
    </main>
  );
}
