/**
 * Central, typed access to runtime configuration.
 *
 * This is a client-side single-page app (Vite) — every value here ships to the
 * browser bundle. Only non-secret configuration belongs in this file. Real
 * secrets (LLM provider API keys, the Supabase service role key) must live as
 * Supabase Edge Function secrets, never as `VITE_*` variables.
 */

import type { AgentProviderKey } from "@/types/agent";

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const env = import.meta.env;

export const siteConfig = {
  name: "Production Agent Lab",
  tagline: "Build, test, and explore production-ready AI agents.",
  description:
    "A public engineering workspace for building and demonstrating production-focused AI agents across cloud, data, and enterprise systems.",
  url: (env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
    "http://localhost:8080",
  linkedinUrl:
    (env.VITE_LINKEDIN_URL as string | undefined) ||
    "https://www.linkedin.com/in/production-agent-lab",
  githubUrl:
    (env.VITE_GITHUB_URL as string | undefined) ||
    "https://github.com/production-agent-lab",
} as const;

export const agentRuntimeConfig = {
  mode: (env.VITE_AGENT_MODE === "live" ? "live" : "mock") as "mock" | "live",
  defaultProvider: ((env.VITE_DEFAULT_AGENT_PROVIDER as AgentProviderKey) ||
    "mock") as AgentProviderKey,
} as const;

export const safetyLimits = {
  maxMessageLength: num(env.VITE_MAX_MESSAGE_LENGTH as string, 4000),
  maxConversationMessages: num(
    env.VITE_MAX_CONVERSATION_MESSAGES as string,
    40,
  ),
  requestTimeoutMs: 25_000,
} as const;

/** Whether a Supabase connection is configured. */
export function isSupabaseConfigured(): boolean {
  return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
}

export const publicFlags = {
  supabaseConfigured: isSupabaseConfigured(),
} as const;

export const DATA_DISCLAIMER =
  "Do not enter confidential, personal, or production credentials. These are advisory demo agents — responses are illustrative and must not be treated as a security sign-off.";
