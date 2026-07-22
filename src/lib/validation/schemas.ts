import { z } from "zod";
import { safetyLimits } from "@/lib/config";

/** Chat request validation — enforces message + conversation length limits. */
export const chatRequestSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Invalid agent slug"),
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(
      safetyLimits.maxMessageLength,
      `Message exceeds ${safetyLimits.maxMessageLength} characters`,
    ),
  conversationId: z.string().max(120).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string().max(safetyLimits.maxMessageLength),
      }),
    )
    .max(safetyLimits.maxConversationMessages)
    .optional(),
});

export const feedbackRequestSchema = z.object({
  agentSlug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  conversationId: z.string().max(120).optional(),
  messageId: z.string().max(120).optional(),
  rating: z.enum(["up", "down"]),
  comment: z.string().trim().max(1000).optional(),
});

/** Admin agent form validation. */
export const agentFormSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase, numbers, and dashes only"),
  name: z.string().min(2).max(120),
  shortDescription: z.string().min(10).max(280),
  fullDescription: z.string().min(10).max(4000),
  category: z.string().min(1).max(60),
  status: z.enum(["online", "demo", "beta", "coming-soon"]),
  icon: z.string().min(1).max(60),
  featured: z.boolean(),
  systemPrompt: z.string().min(1).max(8000),
  welcomeMessage: z.string().min(1).max(1000),
  inputDescription: z.string().min(1).max(1000),
  outputDescription: z.string().min(1).max(1000),
  bestSuitedFor: z.string().max(500).optional().default(""),
  provider: z.enum(["mock", "openai", "azure-openai", "bedrock", "databricks"]),
  modelName: z.string().max(120).optional(),
  version: z.string().min(1).max(40),
  published: z.boolean(),
  linkedinUrl: z.string().url().max(500).optional().or(z.literal("")),
  tags: z.array(z.string().max(60)).max(20),
  suggestedPrompts: z.array(z.string().max(280)).max(12),
  capabilities: z.array(z.string().max(280)).max(20),
  limitations: z.array(z.string().max(280)).max(20),
  architectureSteps: z.array(z.string().max(280)).max(20),
});

export type AgentFormValues = z.infer<typeof agentFormSchema>;
