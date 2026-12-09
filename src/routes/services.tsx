import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpLeft } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { contentImage } from "@/lib/image";
import { editorialImages } from "@/lib/starter-content";
import { PageIntro } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/services")({
  head: () => ({ meta: [
    { title: "خدمات أثر | منتجات فنية وهدايا ومساحات" },
    { name: "description", content: "تطوير منتجات فنية، هدايا مؤسسية ذات معنى، وتنسيق المساحات بأعمال مستوحاة من الثقافة." },
    { property: "og:title", content: "خدمات أثر | منتجات فنية وهدايا ومساحات" },
    { property: "og:description", content: "من الفكرة والقصة إلى منتج فني يحمل معناه إلى الحياة اليومية." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: editorialImages.hero },
    { name: "twitter:image", content: editorialImages.hero },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ServicesPage,
});

function ServicesPage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const services = site.services.filter((service) => service.status === "published").sort((a, b) => a.sort_order - b.sort_order);
  return (
    <main>
      <PageIntro eyebrow="خدماتنا" title="نمنح الفكرة شكلًا، والقصة مادةً، والمكان أثرًا" description="حلول فنية وثقافية متكاملة للأفراد والجهات، تبدأ من فهم ما تريد قوله وتنتهي بقطعة متقنة تقوله بجمال." />
      <section className="site-container space-y-20 py-20 sm:py-28">
        {services.map((service, index) => (
          <article key={service.id} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Link to="/services/$slug" params={{ slug: service.slug }} className={`group overflow-hidden rounded-t-[5rem] rounded-br-[2rem] bg-muted ${index % 2 ? "lg:order-2" : ""}`}>
              <img src={contentImage(service.image_url, index === 1 ? "craft" : index === 2 ? "gallery" : "hero")} alt={service.title} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} width={1472} height={1104} className="aspect-[4/3] size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </Link>
            <div className={index % 2 ? "lg:order-1" : ""}>
              <span className="font-display text-6xl text-secondary">٠{index + 1}</span>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-snug text-primary">{service.title}</h2>
              <p className="mt-5 text-base leading-8 text-muted-foreground">{service.summary}</p>
              <Link to="/services/$slug" params={{ slug: service.slug }} className="mt-7 inline-flex items-center gap-2 border-b border-primary/30 pb-1 text-sm font-semibold text-primary">تفاصيل الخدمة <ArrowUpLeft className="size-4" /></Link>
            </div>
          </article>
        ))}
        {!services.length ? <p className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">لم تُنشر خدمات بعد. يمكن للفريق إضافتها من لوحة الإدارة.</p> : null}
      </section>
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="site-container flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-primary-foreground/60">مشروع مختلف؟</p><h2 className="mt-2 font-display text-4xl font-semibold">نحب الأفكار التي تبدأ بسؤال جديد.</h2></div><Link to="/contact" className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-foreground px-6 py-3 text-sm font-semibold text-primary">احكِ لنا عنها <ArrowUpLeft className="size-4" /></Link></div>
      </section>
    </main>
  );
}
