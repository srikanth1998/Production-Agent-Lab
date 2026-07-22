import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  MessagesSquare,
  Star,
  ThumbsUp,
} from "lucide-react";
import { getAllAgents } from "@/lib/data/agents";
import { getUsageStats } from "@/lib/analytics/track";
import { AnalyticsCards, type StatCard } from "@/components/admin/AnalyticsCards";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const [agents, stats] = await Promise.all([getAllAgents(), getUsageStats()]);

  const published = agents.filter((a) => a.published).length;
  const featured = agents.filter((a) => a.featured).length;

  const cards: StatCard[] = [
    { label: "Total agents", value: agents.length, icon: Bot },
    {
      label: "Published",
      value: published,
      icon: CheckCircle2,
      tone: "success",
    },
    { label: "Featured", value: featured, icon: Star, tone: "warning" },
    {
      label: "Conversations",
      value: stats.available ? stats.totalConversations : "—",
      icon: MessagesSquare,
      tone: "info",
      hint: stats.available ? undefined : "Requires Supabase",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Overview of your agents and platform activity.
        </p>
      </div>

      <AnalyticsCards stats={cards} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Manage agents</h2>
              <Bot className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Create, edit, publish, and feature agents. Each agent renders from
              configuration — no custom page needed.
            </p>
            <Button asChild className="mt-4">
              <Link href="/admin/agents">
                Go to agents
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Feedback & analytics</h2>
              <ThumbsUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {stats.available
                ? `${stats.totalFeedback} feedback entries • ${stats.totalMessages} messages recorded.`
                : "Connect Supabase to record conversations, feedback, and usage analytics."}
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin/analytics">
                View analytics
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
