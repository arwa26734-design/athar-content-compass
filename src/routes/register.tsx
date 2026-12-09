import { createFileRoute } from "@tanstack/react-router";
import { RegisterForm } from "@/components/auth-forms";
import { AdminConnectionState } from "@/components/content-state";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "إنشاء حساب محرّر | أثر" },
    { name: "description", content: "إنشاء حساب محرّر في فريق أثر باستخدام رمز دعوة." },
    { property: "og:title", content: "إنشاء حساب محرّر | أثر" },
    { property: "og:description", content: "انضمام آمن إلى فريق محتوى أثر." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex,nofollow" },
  ] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { isConfigured } = useAuth();
  return isConfigured ? <RegisterForm /> : <AdminConnectionState />;
}
