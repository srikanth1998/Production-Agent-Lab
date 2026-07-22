# Production Agent Lab

**Build, test, and explore production-ready AI agents.**

A reusable web platform for publishing, demonstrating, and hosting interactive
AI agents focused on real-world engineering: cloud architecture, data
engineering, agent security, RAG, observability, APIs and tool calling, and
multi-agent orchestration.

This is the **Vite + React SPA** build of the platform, built to run natively
in [Lovable](https://lovable.dev) as well as any static host (Vercel, Netlify,
Cloudflare Pages, GitHub Pages). It is a client-rendered single-page app with
Supabase as its backend — there is no Node server.

---

## Highlights

- **Reusable, config-driven agents** — every agent renders from one dynamic
  route (`/agents/:slug`). Add an agent without writing a new page.
- **Interactive chat with structured responses** — risk levels, checklists,
  findings, recommendations, and production checklists rendered as cards.
- **Mock mode by default** — the entire platform runs with zero backend using
  a deterministic, agent-specific mock response engine that executes fully in
  the browser.
- **Provider-agnostic live mode** — a Supabase Edge Function (`agent-chat`)
  holds real LLM credentials server-side and can call OpenAI, Azure OpenAI, or
  Databricks; the browser never sees a provider API key or a system prompt.
- **Admin dashboard** — create, edit, publish, feature, and delete agents; view
  conversations, feedback, and usage stats (Supabase-backed, client-side auth).
- **Interactive 3D hero** — an agent orchestration network built with React
  Three Fiber, lazy-loaded and code-split, with reduced-motion and WebGL-error
  fallbacks.
- **Learning posts** — a LinkedIn learning series where each post links to a
  live agent.
- **Secure by design** — the system prompt and any live-provider credentials
  never reach the browser; anonymous writes (conversations, feedback) are
  narrowly scoped by Row Level Security to append-only.

---

## Tech stack

| Layer      | Technology                                                  |
| ---------- | ------------------------------------------------------------ |
| Framework  | Vite, React 18, TypeScript, React Router                     |
| Styling    | Tailwind CSS, shadcn-style components, Lucide icons           |
| 3D         | React Three Fiber + drei (Three.js)                           |
| Backend    | Supabase (Postgres, Auth, Row Level Security, Edge Functions) |
| AI (live)  | Supabase Edge Function calling OpenAI / Azure OpenAI / Databricks |
| Hosting    | Lovable, Vercel, Netlify, or any static host                  |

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

Open <http://localhost:8080>. With no configuration the app runs in **mock
mode**: every agent returns a deterministic structured response computed
entirely in the browser — no external services are called.

Useful scripts:

```bash
npm run dev        # start the dev server
npm run build      # production build (tsc -b && vite build)
npm run preview    # preview the production build locally
npm run typecheck  # TypeScript type checking
npm run lint       # ESLint
```

---

## Running in Lovable

1. In Lovable, create a project from this GitHub repository (or connect an
   existing Lovable project to it via the GitHub integration).
2. Lovable detects the Vite + React + Tailwind + shadcn setup automatically —
   no configuration needed to preview the site in mock mode.
3. To enable persistence, live chat, and admin auth, connect a Supabase
   project (Lovable has a built-in Supabase integration) and set the
   `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` project variables, then run
   the SQL migrations in `supabase/migrations/` (see below).

---

## Environment variables

Everything is optional — the app runs fully in mock mode with none of these
set. See [`.env.example`](./.env.example) for the full list.

> ⚠️ This is a **client-side** app: every `VITE_*` variable is bundled into the
> browser JavaScript and is publicly visible. Never put a real secret (LLM
> provider key, Supabase service role key) in a `VITE_*` variable — those
> belong in Supabase Edge Function secrets (see below), not here.

| Variable                          | Purpose                                                        |
| ---------------------------------- | --------------------------------------------------------------- |
| `VITE_SITE_URL`                    | Public base URL, used for canonical/OG tags. No trailing slash. |
| `VITE_LINKEDIN_URL` / `VITE_GITHUB_URL` | Profile links in the header/footer.                         |
| `VITE_AGENT_MODE`                  | `mock` (default) or `live`.                                     |
| `VITE_DEFAULT_AGENT_PROVIDER`      | Fallback provider when an agent doesn't pin one.                |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Enables the database, admin auth, and live chat.    |

---

## Agent modes

- **`mock`** (default) — `src/lib/ai/mock/response-engine.ts` produces
  deterministic, agent-specific structured responses via keyword detection
  (e.g. `refund`, `delete`, or `database update` raise the risk level of an API
  review). This runs entirely client-side, with no network call.
- **`live`** — the browser calls the `agent-chat` Supabase Edge Function, which
  looks up the agent's system prompt and provider from the database and calls
  the real LLM server-side. If Supabase or the Edge Function isn't reachable,
  the client degrades gracefully back to mock rather than failing the demo.

---

## Supabase setup (optional)

The platform works without Supabase using the built-in registry in
`src/lib/data/sample-agents.ts`. Connect Supabase to persist agents, capture
conversations and feedback, enable live-mode chat, and protect the admin
dashboard.

1. Create a project at [supabase.com](https://supabase.com) (or use Lovable's
   built-in Supabase integration).
2. In the **SQL Editor**, run the migrations in order:
   - `supabase/migrations/0001_init.sql` — tables, indexes, triggers.
   - `supabase/migrations/0002_rls.sql` — Row Level Security (admin-only reads
     on agents/conversations/messages/feedback; public reads on published
     agents and learning posts).
   - `supabase/migrations/0003_public_insert.sql` — narrow, append-only INSERT
     policies so anonymous visitors can log their own conversation/feedback
     without a server in between.
3. (Optional) run `supabase/seed.sql` to load the sample agents and posts.
4. Copy your project URL and anon key into `.env.local`:
   ```bash
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Create an admin user in **Authentication → Users**. Any authenticated
   Supabase user can access the admin dashboard in phase one — tighten this to
   an allowlist or role claim in `src/lib/auth/useAdminAuth.ts` before a real
   production launch.

### Enabling live-mode chat (Edge Function)

Live LLM calls run in `supabase/functions/agent-chat`, the only place real
provider credentials exist:

```bash
# Deploy the function
supabase functions deploy agent-chat

# Set provider secrets (only the ones you use)
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set AZURE_OPENAI_API_KEY=... AZURE_OPENAI_ENDPOINT=... AZURE_OPENAI_DEPLOYMENT=...
supabase secrets set DATABRICKS_HOST=... DATABRICKS_TOKEN=... DATABRICKS_SERVING_ENDPOINT=...
```

Then set `VITE_AGENT_MODE=live` and pick a `provider` on the agent (via the
admin form). AWS Bedrock is scaffolded in the Edge Function but not fully
implemented (it needs SigV4-signed requests) — see the comment in
`supabase/functions/agent-chat/index.ts`.

### Security model (RLS)

- **Anonymous visitors**: read-only on *published* agents, their child
  records, and learning posts; append-only INSERT on conversations, messages,
  and feedback (no read/update/delete of that data).
- **Authenticated admins**: full read/write access to everything.
- The system prompt is stored in `agents.system_prompt` and is only ever read
  server-side by the `agent-chat` Edge Function using the service-role key —
  it is stripped from every value sent to the browser (see
  `types/agent.ts#toPublicAgent`).

---

## Adding a new agent

**Option A — Admin dashboard (with Supabase):** go to `/admin/agents → New
agent`, fill in the configuration, and publish. The agent immediately gets its
own page at `/agents/<slug>`.

**Option B — Code (no database):** add an `AgentConfig` object to
`src/lib/data/sample-agents.ts`. That's it — the directory, dynamic page,
chat, tabs, and SEO all render from the configuration.

---

## Project structure

```
src/
  pages/             # route components (Home, Agents, Agent[slug], Posts, …)
    admin/           # admin dashboard routes
  layouts/           # SiteLayout (header/footer + <Outlet/>)
  components/
    layout/ hero/ agents/ chat/ posts/ admin/ shared/ ui/ theme/
  lib/
    ai/              # mock engine, tool-registry, client-side agent-runner
    data/            # sample data + Supabase-backed data access
    supabase/ auth/ analytics/ security/ validation/ admin/
  types/             # agent, chat, post, database
  App.tsx            # React Router route table
  main.tsx           # entry point
supabase/
  migrations/        # SQL schema + RLS
  functions/agent-chat/  # live-mode Edge Function
  seed.sql
```

---

## Security & safety notes

- The system prompt and any live-provider API keys **never reach the
  browser** — they live in the database (read only by the Edge Function's
  service-role key) and in Supabase Function secrets, respectively.
- Chat input is length-capped and sanitized client-side; the `agent-chat`
  Edge Function applies its own independent validation, sanitization, and
  rate limiting — never trust the client alone.
- Anonymous writes are scoped to append-only INSERT via RLS; no anonymous
  session can read, alter, or delete another visitor's data.
- A visible disclaimer reminds users not to enter confidential data.
- Public demo agents are **advisory only** — they do not process payments,
  delete records, deploy infrastructure, modify production systems, send
  communications, or run unrestricted queries.

---

## License

Provided as a starting point for your own production agent lab. Adapt freely.
