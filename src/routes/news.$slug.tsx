import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { contentImage } from "@/lib/image";
import { excerptParagraphs, formatArabicDate } from "@/lib/format";
import { editorialImages } from "@/lib/starter-content";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/news/$slug")({
  head: () => ({ meta: [
    { title: "من دفتر أثر" },
    { name: "description", content: "قصة من أخبار أثر وفعالياتها وتجاربها في الفن والثقافة والمنتجات." },
    { property: "og:title", content: "من دفتر أثر" },
    { property: "og:description", content: "قصة من داخل استوديو أثر." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: editorialImages.gallery },
    { name: "twitter:image", content: editorialImages.gallery },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: NewsDetailPage,
});

function NewsDetailPage() {
  const { slug } = Route.useParams();
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const item = site.news.find((entry) => entry.slug === slug && entry.status === "published");
  if (!item) throw notFound();
  const more = site.news.filter((entry) => entry.slug !== slug && entry.status === "published").slice(0, 2);
  return (
    <main>
      <article>
        <header className="site-container max-w-5xl py-12 text-center sm:py-20">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowRight className="size-4" />العودة إلى دفتر أثر</Link>
          <p className="mt-10 text-xs font-semibold text-sage">{formatArabicDate(item.published_at)}</p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.35] text-primary sm:text-6xl">{item.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-9 text-muted-foreground">{item.excerpt}</p>
        </header>
        <div className="site-container max-w-6xl"><img src={contentImage(item.cover_url, "gallery")} alt="" fetchPriority="high" width={1792} height={1008} className="aspect-[16/9] w-full rounded-lg object-cover shadow-editorial" /></div>
        <div className="site-container max-w-3xl py-16 sm:py-20">{excerptParagraphs(item.content).map((paragraph, index) => <p key={index} className="mb-6 text-lg leading-10 text-foreground/85">{paragraph}</p>)}</div>
      </article>
      {more.length ? <section className="border-t border-border bg-surface py-16"><div className="site-container"><h2 className="font-display text-3xl font-semibold text-primary">قصص أخرى</h2><div className="mt-8 grid gap-6 md:grid-cols-2">{more.map((entry) => <Link key={entry.id} to="/news/$slug" params={{ slug: entry.slug }} className="border-t border-primary/20 pt-5"><p className="text-xs text-sage">{formatArabicDate(entry.published_at)}</p><h3 className="mt-2 font-display text-2xl font-semibold text-primary">{entry.title}</h3></Link>)}</div></div></section> : null}
    </main>
  );
}
