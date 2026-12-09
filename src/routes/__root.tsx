import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, useLocation, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/hooks/use-auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PreviewDataNotice } from "@/components/content-state";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="font-display text-8xl text-secondary">٤٠٤</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-primary">الصفحة غير موجودة</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p>
        <Link to="/" className="button-primary mt-6">العودة إلى الرئيسية</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl font-semibold text-primary">لم نتمكن من تحميل الصفحة</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">حدث خلل غير متوقع. يمكنك المحاولة مجددًا أو العودة إلى الرئيسية.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { void router.invalidate(); reset(); }} className="button-primary">حاول مجددًا</button>
          <Link to="/" className="button-secondary">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "أثر | الفنُ حكايةٌ تُقتنى" },
      { name: "description", content: "أثر شركة إبداعية تحوّل الفن والصور والقصص الثقافية إلى منتجات فنية ملموسة." },
      { name: "author", content: "ATHAR" },
      { property: "og:title", content: "أثر | الفنُ حكايةٌ تُقتنى" },
      { property: "og:description", content: "منتجات فنية مستوحاة من الثقافة والحكايات، مصممة لتكون جزءًا من الحياة اليومية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function SiteChrome({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const isAuth = pathname === "/login" || pathname === "/register";
  if (isAdmin || isAuth) return <>{children}<Toaster position="top-center" dir="rtl" richColors /></>;
  return (
    <>
      <SiteHeader />
      <PreviewDataNotice />
      {children}
      <SiteFooter />
      <Toaster position="top-center" dir="rtl" richColors />
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider><SiteChrome><Outlet /></SiteChrome></AuthProvider>
    </QueryClientProvider>
  );
}
