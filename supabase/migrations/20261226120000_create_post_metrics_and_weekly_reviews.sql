-- M4: results for published posts, and the weekly review written from them.

-- Post metrics -------------------------------------------------------------
-- One row per reading. X readings come from the API (source x_api, written by the job);
-- LinkedIn readings are typed in or imported from a CSV by the user.

create table public.post_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  scheduled_post_id uuid not null references public.scheduled_posts (id) on delete cascade,
  captured_at timestamptz not null default now(),
  impressions integer check (impressions >= 0),
  likes integer check (likes >= 0),
  comments integer check (comments >= 0),
  shares integer check (shares >= 0),
  source text not null check (source in ('x_api', 'manual', 'csv')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index post_metrics_scheduled_post_id_captured_at_idx on public.post_metrics (scheduled_post_id, captured_at desc);
create index post_metrics_user_id_idx on public.post_metrics (user_id);

create trigger post_metrics_set_updated_at
  before update on public.post_metrics
  for each row execute function public.set_updated_at();

alter table public.post_metrics enable row level security;
revoke all on public.post_metrics from anon;

create policy "Users can read their own post metrics"
  on public.post_metrics for select to authenticated
  using ((select auth.uid()) = user_id);
-- Users add numbers only for their own published posts, and never as API readings.
create policy "Users can add metrics to their own published posts"
  on public.post_metrics for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and source in ('manual', 'csv')
    and exists (
      select 1 from public.scheduled_posts sp
      where sp.id = post_metrics.scheduled_post_id
        and sp.user_id = (select auth.uid())
        and sp.status = 'published'
    )
  );
create policy "Users can delete metrics they entered"
  on public.post_metrics for delete to authenticated
  using ((select auth.uid()) = user_id and source in ('manual', 'csv'));

-- Weekly reviews -----------------------------------------------------------
-- Saved so a review isn't paid for twice. `facts` holds the numbers it was written from.

create table public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start date not null,
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  facts jsonb not null check (jsonb_typeof(facts) = 'object'),
  prompt_version text not null check (char_length(prompt_version) between 1 and 64),
  model text not null check (char_length(model) between 1 and 128),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create trigger weekly_reviews_set_updated_at
  before update on public.weekly_reviews
  for each row execute function public.set_updated_at();

alter table public.weekly_reviews enable row level security;
revoke all on public.weekly_reviews from anon;

create policy "Users can read their own weekly reviews"
  on public.weekly_reviews for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can save their own weekly reviews"
  on public.weekly_reviews for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can replace their own weekly reviews"
  on public.weekly_reviews for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own weekly reviews"
  on public.weekly_reviews for delete to authenticated
  using ((select auth.uid()) = user_id);
