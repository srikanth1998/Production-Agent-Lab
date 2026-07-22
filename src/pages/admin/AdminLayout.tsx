import { Outlet } from "react-router-dom";
import { Info } from "lucide-react";
import { useAdminAuth } from "@/lib/auth/useAdminAuth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { LoginForm } from "@/components/admin/LoginForm";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { Skeleton } from "@/components/ui/skeleton";
import { Seo } from "@/components/shared/Seo";

export function AdminLayout() {
  const auth = useAdminAuth();

  if (auth.status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/20">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  // A real Supabase session is required to access the dashboard. When Supabase
  // is not configured, the dashboard opens in read-only preview mode.
  if (auth.status === "unauthenticated") {
    return <LoginForm />;
  }

  const previewMode = auth.status === "not-configured";

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Seo title="Admin" />
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b bg-card px-5 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {previewMode
                ? "Preview mode"
                : `Signed in${auth.status === "authenticated" && auth.email ? ` as ${auth.email}` : ""}`}
            </p>
          </div>
          {auth.status === "authenticated" && <SignOutButton />}
        </header>

        {previewMode && (
          <div className="flex items-start gap-2 border-b border-warning/30 bg-warning-muted/40 px-5 py-3 text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <p className="text-foreground/90">
              Supabase is not configured, so the admin dashboard is in read-only
              preview mode over the built-in sample agents. Connect Supabase (see
              the README) to enable authentication and persist changes.
            </p>
          </div>
        )}

        <main className="flex-1 overflow-x-hidden bg-muted/20 p-5 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
