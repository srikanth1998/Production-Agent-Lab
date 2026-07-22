import type { Metadata } from "next";
import { DATA_DISCLAIMER, siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${siteConfig.name} handles data for its interactive agent demos.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="container max-w-2xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
      <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert">
        <p>
          {siteConfig.name} is a demonstration platform for production-focused AI
          agents. This page explains, in plain terms, how data is handled.
        </p>
        <h2>What you enter into agents</h2>
        <p>
          Messages you send to an agent are processed to generate a response. In
          the default demo mode, responses are produced by a deterministic mock
          engine and no external AI provider is contacted. When a real provider
          is configured, your message is sent to that provider to generate a
          response.
        </p>
        <p>
          <strong>{DATA_DISCLAIMER}</strong>
        </p>
        <h2>Conversation and feedback data</h2>
        <p>
          When a database is connected, conversations, messages, and feedback may
          be stored to measure and improve the agents. This data is not sold and
          is used only to operate and improve the platform. Sensitive personal
          information is not requested and should not be entered.
        </p>
        <h2>Analytics</h2>
        <p>
          Aggregate, non-identifying usage metrics (such as which agents are used
          and response latency) may be collected to understand platform usage.
        </p>
        <h2>Contact</h2>
        <p>
          For any privacy question, reach out through the LinkedIn or GitHub
          links in the footer.
        </p>
      </div>
    </div>
  );
}
