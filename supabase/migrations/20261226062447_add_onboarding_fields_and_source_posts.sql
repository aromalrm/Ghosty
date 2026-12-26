-- M1: what onboarding collects. Off-limits topics go on the profile; past posts the user
-- pastes in go in source_posts, so the voice profile can learn from them.
-- Embeddings for source_posts come later, with memory search in M2.

alter table public.profiles
  add column off_limits_topics text not null default '';

create table public.source_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  network text not null default 'linkedin' check (network in ('linkedin', 'x', 'other')),
  content text not null check (char_length(content) between 1 and 10000),
  posted_at timestamptz,
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index source_posts_user_id_created_at_idx on public.source_posts (user_id, created_at);

create trigger source_posts_set_updated_at
  before update on public.source_posts
  for each row execute function public.set_updated_at();

-- Row-level security: a signed-in user can only see and change their own posts.
alter table public.source_posts enable row level security;

revoke all on public.source_posts from anon;

create policy "Users can read their own source posts"
  on public.source_posts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own source posts"
  on public.source_posts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own source posts"
  on public.source_posts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Unlike profiles, users can delete a pasted post (Brain: view, edit and delete).
create policy "Users can delete their own source posts"
  on public.source_posts for delete
  to authenticated
  using ((select auth.uid()) = user_id);
