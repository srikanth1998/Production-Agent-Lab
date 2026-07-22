-- =============================================================================
-- Production Agent Lab — Row Level Security
--
-- Model:
--   * anon (public visitors): read-only access to PUBLISHED agents, their
--     child records, and learning posts. No access to conversations, messages,
--     or feedback.
--   * authenticated (admins): full access to everything.
--   * service_role (server-side writes for chat/feedback/analytics) bypasses
--     RLS automatically and is used by the app's admin client.
-- =============================================================================

alter table public.agents            enable row level security;
alter table public.agent_tags        enable row level security;
alter table public.suggested_prompts enable row level security;
alter table public.use_cases         enable row level security;
alter table public.agent_limitations enable row level security;
alter table public.conversations     enable row level security;
alter table public.messages          enable row level security;
alter table public.feedback          enable row level security;
alter table public.learning_posts    enable row level security;

-- agents ----------------------------------------------------------------------
create policy "agents_public_read_published"
  on public.agents for select
  to anon, authenticated
  using (published = true or auth.role() = 'authenticated');

create policy "agents_admin_write"
  on public.agents for all
  to authenticated
  using (true) with check (true);

-- Helper pattern for child tables: readable when the parent agent is published,
-- or by any authenticated admin. Writable only by authenticated admins.
create policy "agent_tags_public_read"
  on public.agent_tags for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.agents a
      where a.id = agent_tags.agent_id
        and (a.published = true or auth.role() = 'authenticated')
    )
  );
create policy "agent_tags_admin_write"
  on public.agent_tags for all to authenticated
  using (true) with check (true);

create policy "suggested_prompts_public_read"
  on public.suggested_prompts for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.agents a
      where a.id = suggested_prompts.agent_id
        and (a.published = true or auth.role() = 'authenticated')
    )
  );
create policy "suggested_prompts_admin_write"
  on public.suggested_prompts for all to authenticated
  using (true) with check (true);

create policy "use_cases_public_read"
  on public.use_cases for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.agents a
      where a.id = use_cases.agent_id
        and (a.published = true or auth.role() = 'authenticated')
    )
  );
create policy "use_cases_admin_write"
  on public.use_cases for all to authenticated
  using (true) with check (true);

create policy "agent_limitations_public_read"
  on public.agent_limitations for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.agents a
      where a.id = agent_limitations.agent_id
        and (a.published = true or auth.role() = 'authenticated')
    )
  );
create policy "agent_limitations_admin_write"
  on public.agent_limitations for all to authenticated
  using (true) with check (true);

-- conversations / messages / feedback ----------------------------------------
-- No anon policies: these are written server-side with the service role (which
-- bypasses RLS) and are readable only by authenticated admins.
create policy "conversations_admin_read"
  on public.conversations for select to authenticated using (true);

create policy "messages_admin_read"
  on public.messages for select to authenticated using (true);

create policy "feedback_admin_read"
  on public.feedback for select to authenticated using (true);

-- learning_posts --------------------------------------------------------------
create policy "learning_posts_public_read"
  on public.learning_posts for select
  to anon, authenticated
  using (true);

create policy "learning_posts_admin_write"
  on public.learning_posts for all to authenticated
  using (true) with check (true);
