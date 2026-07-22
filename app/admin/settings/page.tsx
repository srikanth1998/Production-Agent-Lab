import { CheckCircle2, XCircle } from "lucide-react";
import { agentRuntimeConfig, isSupabaseConfigured } from "@/lib/config";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={
        ok
          ? "inline-flex items-center gap-1.5 rounded-full bg-success-muted px-2.5 py-0.5 text-xs font-medium text-success"
          : "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
      }
    >
      {ok ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <XCircle className="h-3.5 w-3.5" />
      )}
      {label}
    </span>
  );
}

export default function AdminSettingsPage() {
  const supabase = isSupabaseConfigured();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Runtime configuration for this deployment.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="font-semibold">Environment</h2>
          <dl className="divide-y divide-border/60">
            <div className="flex items-center justify-between py-3">
              <dt className="text-sm text-muted-foreground">Agent mode</dt>
              <dd>
                <Badge
                  variant={agentRuntimeConfig.mode === "live" ? "success" : "info"}
                >
                  {agentRuntimeConfig.mode}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-sm text-muted-foreground">Default provider</dt>
              <dd className="text-sm font-medium">
                {agentRuntimeConfig.defaultProvider}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-sm text-muted-foreground">Supabase</dt>
              <dd>
                <StatusPill
                  ok={supabase}
                  label={supabase ? "Connected" : "Not configured"}
                />
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-6">
          <h2 className="font-semibold">Configuration is environment-based</h2>
          <p className="text-sm text-muted-foreground">
            These values are controlled by environment variables (see the README
            and <code className="rounded bg-muted px-1 py-0.5">.env.example</code>).
            Credentials are never stored in the app or exposed to the browser.
            Update them in your hosting provider (e.g. Vercel) and redeploy.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
