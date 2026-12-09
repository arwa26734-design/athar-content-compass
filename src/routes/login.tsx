import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "@/components/auth-forms";
import { AdminConnectionState } from "@/components/content-state";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "دخول فريق أثر" },
    { name: "description", content: "تسجيل دخول فريق أثر إلى لوحة إدارة المحتوى." },
    { property: "og:title", content: "دخول فريق أثر" },
    { property: "og:description", content: "مساحة خاصة لإدارة موقع أثر." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex,nofollow" },
  ] }),
  component: LoginPage,
});

function LoginPage() {
  const { isConfigured } = useAuth();
  return isConfigured ? <LoginForm /> : <AdminConnectionState />;
}
