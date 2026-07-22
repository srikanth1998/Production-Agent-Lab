# Production Agent Lab

**Build, test, and explore production-ready AI agents.**

A reusable web platform for publishing, demonstrating, and hosting interactive
AI agents focused on real-world engineering: cloud architecture, data
engineering, agent security, RAG, observability, APIs and tool calling, and
multi-agent orchestration.

It is designed as a professional engineering lab — visitors can browse agents,
open an individual agent, interact with it through a focused chat interface,
read its architecture and limitations, and share a direct link. New agents are
added **from configuration**, so no custom page is built per agent.

---

## Highlights

- **Reusable, config-driven agents** — every agent renders from one dynamic page
  (`/agents/[slug]`). Add an agent without writing a new page.
- **Interactive chat with structured responses** — risk levels, checklists,
  findings, recommendations, and production checklists rendered as cards, not a
  wall of text.
- **Provider-agnostic AI layer** — a single `AgentProvider` interface abstracts
  Mock, OpenAI, Azure OpenAI, AWS Bedrock, and Databricks. Swap providers via
  environment variables without touching the frontend.
- **Mock mode by default** — the entire platform runs with zero external
  configuration using deterministic, agent-specific sample responses.
- **Admin dashboard** — create, edit, publish, feature, and delete agents; view
  conversations, feedback, and analytics (Supabase-backed).
- **Interactive 3D hero** — an agent orchestration network built with React
  Three Fiber, with reduced-motion and low-power static fallbacks.
- **Learning posts** — a LinkedIn learning series where each post links to a
  live agent.
- **Secure by design** — API keys and system prompts stay server-side, inputs
  are validated and sanitized, rate limiting and length caps are enforced, and
  Supabase Row Level Security protects the data.
- **SEO ready** — dynamic per-agent metadata, Open Graph / Twitter images,
  sitemap, robots, and canonical URLs.
- **Light & dark mode**, fully responsive (desktop, laptop, tablet, mobile),
  and built with accessibility in mind.

---

## Tech stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router), React 19, TypeScript                     |
| Styling    | Tailwind CSS, shadcn-style components, Lucide icons               |
| 3D         | React Three Fiber + drei (Three.js)                               |
| Backend    | Next.js route handlers & server actions                          |
| Data       | Supabase (Postgres, Auth, Storage) — optional in phase one        |
| AI         | Provider adapters: Mock, OpenAI, Azure OpenAI, Bedrock, Databricks |
| Hosting    | Vercel                                                             |

---

## Quick start

Requirements: **Node.js 20+**.

```bash
# 1. Install dependencies
npm install

# 2. (Optional) create a local env file — the app runs fully without it
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open <http://localhost:3000>. With no configuration the app runs in **mock
mode**: agents return deterministic structured responses and no external
services are called.

Useful scripts:

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run start      # run the production build
npm run typecheck  # TypeScript type checking
npm run lint       # ESLint
```

---

## Environment variables

Everything is optional in phase one. See [`.env.example`](./.env.example) for
the full list. The most relevant:

| Variable                         | Purpose                                                        |
| -------------------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | Public base URL (canonical, sitemap, OG). No trailing slash.   |
| `NEXT_PUBLIC_LINKEDIN_URL`       | Your LinkedIn profile (header/footer).                         |
| `NEXT_PUBLIC_GITHUB_URL`         | Your GitHub profile (header/footer).                           |
| `AGENT_MODE`                     | `mock` (default) or `live`.                                    |
| `DEFAULT_AGENT_PROVIDER`         | Fallback provider: `mock` / `openai` / `azure-openai` / `bedrock` / `databricks`. |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase project URL (enables DB + admin auth).                |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supabase anon key.                                             |
| `SUPABASE_SERVICE_ROLE_KEY`      | **Server-only.** Privileged writes + analytics ingestion.      |
| `OPENAI_API_KEY` etc.            | Provider credentials (server-only, only for `AGENT_MODE=live`). |

> ⚠️ Only variables prefixed with `NEXT_PUBLIC_` reach the browser. Never put a
> secret behind a `NEXT_PUBLIC_` name.

---

## Agent modes

The app has two runtime modes, controlled by `AGENT_MODE`:

- **`mock`** (default) — `lib/ai/mock/response-engine.ts` produces deterministic,
  agent-specific structured responses via keyword detection (e.g. words like
  `refund`, `delete`, or `database update` raise the risk level of an API
  review). No network calls. Ideal for building and demoing the interface.
- **`live`** — requests are routed to the provider configured for each agent
  (or `DEFAULT_AGENT_PROVIDER`). If a live provider is selected but not
  configured, the runner **degrades gracefully to mock** rather than erroring.

---

## Supabase setup (optional)

The platform works without Supabase using the built-in registry in
`lib/data/sample-agents.ts`. Connect Supabase to persist agents, capture
conversations and feedback, enable analytics, and protect the admin dashboard.

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run the migrations in order:
   - `supabase/migrations/0001_init.sql` — tables, indexes, triggers.
   - `supabase/migrations/0002_rls.sql` — Row Level Security policies.
3. (Optional) run `supabase/seed.sql` to load the sample agents and posts.
4. Copy your project URL and keys into `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
5. Create an admin user in **Authentication → Users**. Any authenticated
   Supabase user can access the admin dashboard in phase one — tighten this to
   an allowlist or a role claim in `lib/auth/admin.ts` before production.

Data model (see the migrations for full detail): `agents`, `agent_tags`,
`suggested_prompts`, `use_cases`, `agent_limitations`, `conversations`,
`messages`, `feedback`, `learning_posts`. Admin identities are managed by
Supabase Auth.

### Security model (RLS)

- **Anonymous visitors**: read-only access to *published* agents, their child
  records, and learning posts.
- **Authenticated admins**: full access.
- **Conversations / messages / feedback**: written server-side with the service
  role (which bypasses RLS) and readable only by admins.

---

## Adding a new agent

**Option A — Admin dashboard (with Supabase):** go to `/admin/agents → New
agent`, fill in the configuration, and publish. The agent immediately gets its
own page at `/agents/<slug>`.

**Option B — Code (no database):** add an `AgentConfig` object to
`lib/data/sample-agents.ts`. That's it — the directory, dynamic page, chat,
tabs, and SEO all render from the configuration.

Each agent is described by the `AgentConfig` type (`types/agent.ts`): identity,
category, tags, status, system prompt, welcome message, suggested prompts,
input/output descriptions, capabilities, limitations, architecture steps,
provider, and version.

---

## Connecting a real LLM / tools

The AI layer lives in `lib/ai/`:

```
lib/ai/
  providers/
    mock.ts          # deterministic demo provider (default)
    openai.ts        # OpenAI (REST)
    azure-openai.ts  # Azure OpenAI (REST)
    bedrock.ts       # AWS Bedrock (scaffold)
    databricks.ts    # Databricks Model Serving (OpenAI-compatible)
    index.ts         # provider registry
  agent-runner.ts    # resolves provider + applies safety limits
  tool-registry.ts   # allowlisted, validated, approval-gated tools
  mock/              # mock response engine
```

To go live: set `AGENT_MODE=live`, choose a provider (per-agent `provider` field
or `DEFAULT_AGENT_PROVIDER`), and set the provider's credentials. All calls are
server-side.

**Tools** are registered in `lib/ai/tool-registry.ts`. Every tool declares a Zod
input schema, a risk level, and whether it requires approval. Execution is
enforced through an allowlist + input validation + approval check — public demo
agents ship with only read-only, advisory tools and cannot perform high-impact
actions.

---

## Project structure

```
app/
  (site)/            # public site (shares header/footer)
    page.tsx         # home
    agents/          # directory + dynamic [slug] page + OG image
    posts/           # learning posts + [slug]
    about/ privacy/ terms/
  admin/             # protected dashboard (agents, conversations, feedback, …)
  api/               # chat, feedback, agents route handlers
  opengraph-image.tsx, sitemap.ts, robots.ts, layout.tsx
components/
  layout/ hero/ agents/ chat/ posts/ admin/ shared/ ui/ theme/
lib/
  ai/                # providers, agent-runner, tool-registry, mock engine
  data/              # sample data + Supabase-backed data access
  supabase/ auth/ analytics/ security/ validation/ admin/
types/               # agent, chat, post, database
supabase/            # SQL migrations + seed
```

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com) — it auto-detects Next.js.
3. Add the environment variables from `.env.example` in **Project Settings →
   Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your production URL).
4. Deploy. The app builds and runs in mock mode even with no variables set.

---

## Security & safety notes

- API keys and **system prompts are never exposed to the browser** — the public
  agent projection strips `systemPrompt`.
- All chat input is validated (Zod) and sanitized; message length, conversation
  length, and request timeouts are capped.
- In-memory rate limiting protects the chat and feedback endpoints (swap for
  Redis/Upstash for multi-instance production).
- Internal errors are never surfaced to visitors.
- A visible disclaimer reminds users not to enter confidential data.
- Public demo agents are **advisory only** — they do not process payments,
  delete records, deploy infrastructure, modify production systems, send
  communications, or run unrestricted queries.

---

## License

Provided as a starting point for your own production agent lab. Adapt freely.
