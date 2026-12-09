import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { PageIntro } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/partners")({
  head: () => ({ meta: [
    { title: "شركاء أثر | نصنع الأثر معًا" },
    { name: "description", content: "شراكات أثر مع الحرفيين والفنانين والمؤسسات والمساحات الثقافية لصناعة منتجات ذات معنى." },
    { property: "og:title", content: "شركاء أثر | نصنع الأثر معًا" },
    { property: "og:description", content: "شراكات تتقاطع فيها الخبرات وتتسع فيها الحكاية." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: PartnersPage,
});

function PartnersPage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const partners = site.partners.filter((partner) => partner.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  return (
    <main>
      <PageIntro eyebrow="شركاؤنا" title="حين تتقاطع الخبرات، تتسع الحكاية" description="نؤمن أن المنتجات الأصيلة تولد من تعاون حقيقي مع الفنانين والحرفيين والجهات التي تشاركنا تقدير الثقافة والجودة." />
      <section className="site-container py-20 sm:py-28">
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((partner, index) => (
            <article key={partner.id} className="group bg-card p-8 transition-colors hover:bg-surface sm:p-10">
              <div className="flex items-start justify-between gap-4">
                {partner.logo_url ? <img src={partner.logo_url} alt={`شعار ${partner.name}`} loading="lazy" width={120} height={120} className="size-16 object-contain" /> : <span className="grid size-16 place-items-center rounded-full bg-secondary font-display text-3xl font-semibold text-primary">{partner.name.slice(0, 1)}</span>}
                <span className="font-display text-3xl text-secondary">٠{index + 1}</span>
              </div>
              <h2 className="mt-7 font-display text-3xl font-semibold text-primary">{partner.name}</h2>
              <p className="mt-3 min-h-14 text-sm leading-7 text-muted-foreground">{partner.description}</p>
              {partner.website_url ? <a href={partner.website_url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-sage">زيارة الموقع <ExternalLink className="size-3.5" /></a> : null}
            </article>
          ))}
        </div>
        {!partners.length ? <p className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">لم تُنشر بيانات الشركاء بعد.</p> : null}
      </section>
      <section className="site-container pb-24"><div className="rounded-[2rem] bg-accent/55 p-8 sm:p-12"><p className="section-eyebrow text-sage">شراكة جديدة</p><div className="mt-4 grid gap-6 md:grid-cols-[1fr_auto] md:items-center"><h2 className="max-w-2xl font-display text-4xl font-semibold leading-[1.4] text-primary">لديك حرفة أو فكرة أو مساحة تكمل أثرنا؟ يسعدنا أن نسمع منك.</h2><Link to="/contact" className="button-primary w-fit">لنتحدث <ArrowUpLeft className="size-4" /></Link></div></div></section>
    </main>
  );
}
