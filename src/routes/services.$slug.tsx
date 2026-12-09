import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { contentImage } from "@/lib/image";
import { editorialImages } from "@/lib/starter-content";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/services/$slug")({
  head: () => ({ meta: [
    { title: "تفاصيل الخدمة | أثر" },
    { name: "description", content: "اكتشف تفاصيل الخدمات الفنية والثقافية التي تقدمها أثر للأفراد والجهات." },
    { property: "og:title", content: "تفاصيل الخدمة | أثر" },
    { property: "og:description", content: "خدمة فنية تبدأ من القصة وتنتهي بقطعة متقنة." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: editorialImages.hero },
    { name: "twitter:image", content: editorialImages.hero },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { slug } = Route.useParams();
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const service = site.services.find((item) => item.slug === slug && item.status === "published");
  if (!service) throw notFound();
  return (
    <main>
      <section className="site-container py-10 sm:py-16">
        <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"><ArrowRight className="size-4" />العودة إلى الخدمات</Link>
        <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <p className="section-eyebrow text-sage">خدمة من أثر</p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.3] text-primary sm:text-6xl">{service.title}</h1>
            <p className="mt-6 text-lg leading-9 text-muted-foreground">{service.summary}</p>
            <Link to="/contact" className="button-primary mt-8">ناقش مشروعك معنا <ArrowLeft className="size-4" /></Link>
          </div>
          <img src={contentImage(service.image_url)} alt={service.title} fetchPriority="high" width={1472} height={1104} className="aspect-[4/3] w-full rounded-t-[6rem] rounded-bl-[2rem] object-cover shadow-editorial" />
        </div>
      </section>
      <section className="bg-surface py-20">
        <div className="site-container grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div><p className="section-eyebrow text-sage">ماذا تتضمن؟</p><h2 className="mt-4 font-display text-4xl font-semibold leading-relaxed text-primary">مسار عمل واضح،<br />ونتيجة تحمل بصمتك.</h2></div>
          <div><p className="text-base leading-9 text-muted-foreground">{service.description}</p><ul className="mt-8 grid gap-4 sm:grid-cols-2">{["جلسة فهم وبحث في الفكرة", "اتجاه بصري ومراجع واضحة", "تطوير ونمذجة ومراجعات", "تنسيق الإنتاج وضبط الجودة"].map((item) => <li key={item} className="flex items-start gap-3 border-t border-border pt-4 text-sm leading-7"><Check className="mt-1 size-4 shrink-0 text-sage" />{item}</li>)}</ul></div>
        </div>
      </section>
    </main>
  );
}
