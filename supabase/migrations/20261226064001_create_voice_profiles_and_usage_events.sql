-- M1: the voice profile, and a record of every AI call's tokens and cost.

-- One voice profile per user. `version` goes up by one each time it is saved, and
-- `prompt_version` names the prompt that wrote it (lib/ai/prompts).
create table public.voice_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  summary text not null default '' check (char_length(summary) <= 2000),
  -- A list of { "text": string, "evidence": string | null }.
  rules jsonb not null default '[]'::jsonb check (jsonb_typeof(rules) = 'array'),
  do_examples text[] not null default '{}',
  dont_examples text[] not null default '{}',
  version integer not null default 1 check (version >= 1),
  prompt_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger voice_profiles_set_updated_at
  before update on public.voice_profiles
  for each row execute function public.set_updated_at();

alter table public.voice_profiles enable row level security;

revoke all on public.voice_profiles from anon;

create policy "Users can read their own voice profile"
  on public.voice_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own voice profile"
  on public.voice_profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own voice profile"
  on public.voice_profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- One row per AI call. Per-user limits are counted from these rows.
-- Rows are only ever added: users get no update or delete, and the checks stop
-- negative numbers that could be used to get around a limit.
create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 64),
  model text not null check (char_length(model) between 1 and 128),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  cost_usd numeric(12, 6) not null default 0 check (cost_usd >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index usage_events_user_id_kind_created_at_idx
  on public.usage_events (user_id, kind, created_at);

create trigger usage_events_set_updated_at
  before update on public.usage_events
  for each row execute function public.set_updated_at();

alter table public.usage_events enable row level security;

revoke all on public.usage_events from anon;

create policy "Users can read their own usage"
  on public.usage_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can record their own usage"
  on public.usage_events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
