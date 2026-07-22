-- =============================================================================
-- Production Agent Lab — initial schema
-- Postgres / Supabase. Run in the Supabase SQL editor or via the Supabase CLI.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Reusable updated_at trigger --------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- agents ----------------------------------------------------------------------
create table if not exists public.agents (
  id                 uuid primary key default gen_random_uuid(),
  slug               text unique not null,
  name               text not null,
  short_description  text not null,
  full_description   text not null,
  category           text not null,
  status             text not null default 'demo'
                       check (status in ('online','demo','beta','coming-soon')),
  icon               text not null default 'boxes',
  featured           boolean not null default false,
  system_prompt      text not null default '',
  welcome_message    text not null default '',
  input_description  text not null default '',
  output_description text not null default '',
  best_suited_for    text,
  capabilities       text[] not null default '{}',
  architecture_steps text[] not null default '{}',
  provider           text not null default 'mock'
                       check (provider in ('mock','openai','azure-openai','bedrock','databricks')),
  model_name         text,
  version            text not null default '0.1.0',
  published          boolean not null default false,
  linkedin_url       text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists agents_published_idx on public.agents (published);
create index if not exists agents_category_idx on public.agents (category);

create trigger agents_set_updated_at
  before update on public.agents
  for each row execute function public.set_updated_at();

-- agent_tags ------------------------------------------------------------------
create table if not exists public.agent_tags (
  id        uuid primary key default gen_random_uuid(),
  agent_id  uuid not null references public.agents (id) on delete cascade,
  tag       text not null
);
create index if not exists agent_tags_agent_idx on public.agent_tags (agent_id);

-- suggested_prompts -----------------------------------------------------------
create table if not exists public.suggested_prompts (
  id          uuid primary key default gen_random_uuid(),
  agent_id    uuid not null references public.agents (id) on delete cascade,
  prompt      text not null,
  sort_order  int not null default 0
);
create index if not exists suggested_prompts_agent_idx on public.suggested_prompts (agent_id);

-- use_cases -------------------------------------------------------------------
create table if not exists public.use_cases (
  id           uuid primary key default gen_random_uuid(),
  agent_id     uuid not null references public.agents (id) on delete cascade,
  title        text not null,
  description  text not null,
  sort_order   int not null default 0
);
create index if not exists use_cases_agent_idx on public.use_cases (agent_id);

-- agent_limitations -----------------------------------------------------------
create table if not exists public.agent_limitations (
  id           uuid primary key default gen_random_uuid(),
  agent_id     uuid not null references public.agents (id) on delete cascade,
  limitation   text not null,
  sort_order   int not null default 0
);
create index if not exists agent_limitations_agent_idx on public.agent_limitations (agent_id);

-- conversations ---------------------------------------------------------------
create table if not exists public.conversations (
  id          text primary key,
  agent_id    uuid not null references public.agents (id) on delete cascade,
  session_id  text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists conversations_agent_idx on public.conversations (agent_id);

-- messages --------------------------------------------------------------------
create table if not exists public.messages (
  id                  uuid primary key default gen_random_uuid(),
  conversation_id     text not null references public.conversations (id) on delete cascade,
  role                text not null check (role in ('user','assistant','system')),
  content             text not null,
  structured_response jsonb,
  token_usage         jsonb,
  latency_ms          int,
  created_at          timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id);

-- feedback --------------------------------------------------------------------
create table if not exists public.feedback (
  id               uuid primary key default gen_random_uuid(),
  agent_id         uuid not null references public.agents (id) on delete cascade,
  conversation_id  text references public.conversations (id) on delete set null,
  message_id       uuid references public.messages (id) on delete set null,
  rating           text not null check (rating in ('up','down')),
  comment          text,
  created_at       timestamptz not null default now()
);
create index if not exists feedback_agent_idx on public.feedback (agent_id);

-- learning_posts --------------------------------------------------------------
create table if not exists public.learning_posts (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  slug            text unique not null,
  summary         text not null,
  topic           text,
  tags            text[] not null default '{}',
  linkedin_url    text not null,
  agent_id        uuid references public.agents (id) on delete set null,
  published_date  date not null default current_date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger learning_posts_set_updated_at
  before update on public.learning_posts
  for each row execute function public.set_updated_at();
