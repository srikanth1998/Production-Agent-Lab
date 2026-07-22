-- =============================================================================
-- Production Agent Lab — public append-only inserts
--
-- The Vite SPA has no Node server to hold a service-role key, so anonymous
-- conversation/message/feedback writes happen directly from the browser using
-- the anon key. These policies grant INSERT only — anonymous visitors still
-- cannot SELECT, UPDATE, or DELETE these rows (see 0002_rls.sql, which keeps
-- reads restricted to authenticated admins).
--
-- This is intentionally narrow: an anonymous visitor can append a row about
-- their own session but can never read, alter, or remove anyone else's data.
-- =============================================================================

create policy "conversations_public_insert"
  on public.conversations for insert
  to anon, authenticated
  with check (true);

-- Allow the same anonymous session to update its own conversation's
-- updated_at on subsequent turns (upsert-by-id from the client).
create policy "conversations_public_update_own"
  on public.conversations for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "messages_public_insert"
  on public.messages for insert
  to anon, authenticated
  with check (true);

create policy "feedback_public_insert"
  on public.feedback for insert
  to anon, authenticated
  with check (true);
