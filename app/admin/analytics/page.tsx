import {
  Gauge,
  MessagesSquare,
  Percent,
  ThumbsUp,
} from "lucide-react";
import { getUsageStats } from "@/lib/analytics/track";
import { AnalyticsCards, type StatCard } from "@/components/admin/AnalyticsCards";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminAnalyticsPage() {
  const stats = await getUsageStats();

  const satisfaction =
    stats.totalFeedback > 0
      ? Math.round((stats.positiveFeedback / stats.totalFeedback) * 100)
      : 0;

  const cards: StatCard[] = [
    {
      label: "Conversations",
      value: stats.available ? stats.totalConversations : "—",
      icon: MessagesSquare,
    },
    {
      label: "Messages",
      value: stats.available ? stats.totalMessages : "—",
      icon: Gauge,
      tone: "info",
    },
    {
      label: "Feedback",
      value: stats.available ? stats.totalFeedback : "—",
      icon: ThumbsUp,
      tone: "success",
    },
    {
      label: "Satisfaction",
      value: stats.available ? `${satisfaction}%` : "—",
      icon: Percent,
      tone: "warning",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-muted-foreground">
          Platform usage across all agents.
        </p>
      </div>

      <AnalyticsCards stats={cards} />

      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">What is tracked</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            When Supabase is connected, the platform records the following signals
            (without storing unnecessary personal data):
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {[
              "Agent selected",
              "Number of conversations",
              "Number of messages",
              "Response latency",
              "Model provider and model",
              "Token usage",
              "Errors",
              "User feedback (thumbs up/down)",
              "Most-used suggested prompts",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
          {!stats.available && (
            <p className="mt-5 rounded-lg border border-warning/30 bg-warning-muted/40 px-4 py-2.5 text-sm text-foreground/90">
              Analytics require a connected Supabase project. See the README to
              configure it.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
