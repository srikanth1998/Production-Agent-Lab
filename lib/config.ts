/**
 * Central, typed access to runtime configuration. Reads env once and exposes
 * safe defaults so the app runs with zero configuration in mock mode.
 *
 * Only NEXT_PUBLIC_* values are safe to read in client components. Everything
 * else here is intended for server contexts (route handlers, server actions).
 */

import type { AgentProviderKey } from "@/types/agent";

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const siteConfig = {
  name: "Production Agent Lab",
  tagline: "Build, test, and explore production-ready AI agents.",
  description:
    "A public engineering workspace for building and demonstrating production-focused AI agents across cloud, data, and enterprise systems.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000",
  linkedinUrl:
    process.env.NEXT_PUBLIC_LINKEDIN_URL ||
    "https://www.linkedin.com/in/production-agent-lab",
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL ||
    "https://github.com/production-agent-lab",
} as const;

export const agentRuntimeConfig = {
  mode: (process.env.AGENT_MODE === "live" ? "live" : "mock") as
    | "mock"
    | "live",
  defaultProvider: (process.env.DEFAULT_AGENT_PROVIDER ||
    "mock") as AgentProviderKey,
} as const;

export const safetyLimits = {
  rateLimitMaxRequests: num(process.env.RATE_LIMIT_MAX_REQUESTS, 20),
  rateLimitWindowSeconds: num(process.env.RATE_LIMIT_WINDOW_SECONDS, 60),
  maxMessageLength: num(process.env.MAX_MESSAGE_LENGTH, 4000),
  maxConversationMessages: num(process.env.MAX_CONVERSATION_MESSAGES, 40),
  requestTimeoutMs: 25_000,
} as const;

/** Whether a Supabase connection is configured. */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/** Public flag safe to expose to the browser. */
export const publicFlags = {
  supabaseConfigured: isSupabaseConfigured(),
} as const;

export const DATA_DISCLAIMER =
  "Do not enter confidential, personal, or production credentials. These are advisory demo agents — responses are illustrative and must not be treated as a security sign-off.";
