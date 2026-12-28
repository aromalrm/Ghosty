-- M3: connected social accounts, encrypted tokens, and approved posts waiting to publish.

-- Social accounts ----------------------------------------------------------
-- What users may see about a connection. The tokens live in social_account_tokens,
-- which no user role can read.

create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  network text not null check (network in ('linkedin', 'x')),
  external_id text not null check (char_length(external_id) between 1 and 200),
  display_name text not null default '' check (char_length(display_name) <= 200),
  -- active: ready to post. expired: the token can't be refreshed, so the user must reconnect.
  status text not null default 'active' check (status in ('active', 'expired')),
  scopes text not null default '' check (char_length(scopes) <= 500),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- One account per network in v1.
  unique (user_id, network)
);

create trigger social_accounts_set_updated_at
  before update on public.social_accounts
  for each row execute function public.set_updated_at();

alter table public.social_accounts enable row level security;
revoke all on public.social_accounts from anon;
-- Users read and disconnect their accounts. Connecting goes through save_social_account,
-- and only the publish job changes status.
revoke insert, update on public.social_accounts from authenticated;

create policy "Users can read their own social accounts"
  on public.social_accounts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can disconnect their own social accounts"
  on public.social_accounts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Tokens: AES-256-GCM ciphertext made in server code with TOKEN_ENCRYPTION_KEY. RLS is on
-- with no policies and every user role is revoked, so only the service role (the publish
-- job) can read them.

create table public.social_account_tokens (
  social_account_id uuid primary key references public.social_accounts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  access_token_encrypted text not null,
  refresh_token_encrypted text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index social_account_tokens_user_id_idx on public.social_account_tokens (user_id);

create trigger social_account_tokens_set_updated_at
  before update on public.social_account_tokens
  for each row execute function public.set_updated_at();

alter table public.social_account_tokens enable row level security;
revoke all on public.social_account_tokens from anon, authenticated;

-- Saves a connection for the signed-in user. The caller passes tokens already encrypted;
-- the user id always comes from the session, never from an argument.
create function public.save_social_account(
  p_network text,
  p_external_id text,
  p_display_name text,
  p_scopes text,
  p_expires_at timestamptz,
  p_access_token_encrypted text,
  p_refresh_token_encrypted text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  insert into public.social_accounts (user_id, network, external_id, display_name, scopes, expires_at, status)
  values (v_user, p_network, p_external_id, coalesce(p_display_name, ''), coalesce(p_scopes, ''), p_expires_at, 'active')
  on conflict (user_id, network) do update
    set external_id = excluded.external_id,
        display_name = excluded.display_name,
        scopes = excluded.scopes,
        expires_at = excluded.expires_at,
        status = 'active'
  returning id into v_id;

  insert into public.social_account_tokens (social_account_id, user_id, access_token_encrypted, refresh_token_encrypted)
  values (v_id, v_user, p_access_token_encrypted, p_refresh_token_encrypted)
  on conflict (social_account_id) do update
    set access_token_encrypted = excluded.access_token_encrypted,
        refresh_token_encrypted = excluded.refresh_token_encrypted;

  return v_id;
end;
$$;

revoke all on function public.save_social_account(text, text, text, text, timestamptz, text, text) from public, anon;
grant execute on function public.save_social_account(text, text, text, text, timestamptz, text, text) to authenticated;

-- Scheduled posts ----------------------------------------------------------
-- One row per approval. It points at the exact draft version the user approved, so an
-- edit can never slip into what gets posted.

create table public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  draft_id uuid not null references public.drafts (id) on delete cascade,
  draft_version_id uuid not null,
  network text not null check (network in ('linkedin', 'x')),
  social_account_id uuid references public.social_accounts (id) on delete set null,
  run_at timestamptz not null,
  status text not null default 'scheduled' check (
    status in ('scheduled', 'publishing', 'published', 'failed', 'cancelled', 'needs_check')
  ),
  approved_at timestamptz not null default now(),
  -- Sent with the publish call and kept for good, so the same approval is never posted twice.
  idempotency_key uuid not null default gen_random_uuid() unique,
  attempts integer not null default 0 check (attempts >= 0),
  claimed_at timestamptz,
  published_at timestamptz,
  external_post_id text check (char_length(external_post_id) <= 200),
  external_url text check (char_length(external_url) <= 500),
  error text check (char_length(error) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- The version must belong to this draft.
  foreign key (draft_version_id, draft_id) references public.draft_versions (id, draft_id) on delete cascade
);

-- A draft has at most one approval in flight.
create unique index scheduled_posts_one_active_per_draft
  on public.scheduled_posts (draft_id)
  where status in ('scheduled', 'publishing', 'needs_check');
create index scheduled_posts_due_idx on public.scheduled_posts (run_at) where status = 'scheduled';
create index scheduled_posts_user_id_run_at_idx on public.scheduled_posts (user_id, run_at);
create index scheduled_posts_social_account_id_idx on public.scheduled_posts (social_account_id);
create index scheduled_posts_draft_version_idx on public.scheduled_posts (draft_version_id, draft_id);

create trigger scheduled_posts_set_updated_at
  before update on public.scheduled_posts
  for each row execute function public.set_updated_at();

alter table public.scheduled_posts enable row level security;
revoke all on public.scheduled_posts from anon;
-- Users may set only these columns. Status, attempts, results and the idempotency key are
-- left to their defaults and to the publish job.
revoke insert, update on public.scheduled_posts from authenticated;
grant insert (user_id, draft_id, draft_version_id, network, social_account_id, run_at) on public.scheduled_posts to authenticated;
grant update (status) on public.scheduled_posts to authenticated;

create policy "Users can read their own scheduled posts"
  on public.scheduled_posts for select to authenticated
  using ((select auth.uid()) = user_id);

-- Approval: only the draft's current version, only the user's own draft and account, and
-- only a time in the future.
create policy "Users can approve the current version of their own drafts"
  on public.scheduled_posts for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and run_at > now()
    and exists (
      select 1 from public.drafts d
      where d.id = scheduled_posts.draft_id
        and d.user_id = (select auth.uid())
        and d.current_version_id = scheduled_posts.draft_version_id
        and d.network = scheduled_posts.network
    )
    and (
      social_account_id is null
      or exists (
        select 1 from public.social_accounts a
        where a.id = scheduled_posts.social_account_id and a.user_id = (select auth.uid()) and a.network = scheduled_posts.network
      )
    )
  );

-- Users can only cancel a post that hasn't started publishing.
create policy "Users can cancel their own scheduled posts"
  on public.scheduled_posts for update to authenticated
  using ((select auth.uid()) = user_id and status = 'scheduled')
  with check ((select auth.uid()) = user_id and status = 'cancelled');

-- After an unclear publish, the user checks the network and says what happened.
create function public.resolve_needs_check(p_scheduled_post_id uuid, p_went_out boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_draft uuid;
begin
  update public.scheduled_posts
     set status = case when p_went_out then 'published' else 'failed' end,
         published_at = case when p_went_out then coalesce(published_at, now()) else published_at end,
         error = case when p_went_out then null else 'You checked: it did not post.' end
   where id = p_scheduled_post_id
     and user_id = auth.uid()
     and status = 'needs_check'
  returning draft_id into v_draft;

  if v_draft is null then
    raise exception 'nothing to resolve' using errcode = 'P0002';
  end if;

  update public.drafts
     set status = case when p_went_out then 'published' else 'draft' end
   where id = v_draft and user_id = auth.uid();
end;
$$;

revoke all on function public.resolve_needs_check(uuid, boolean) from public, anon;
grant execute on function public.resolve_needs_check(uuid, boolean) to authenticated;

-- The publish job's atomic claim. Rows move from scheduled to publishing in one statement
-- with SKIP LOCKED, so two overlapping runs can never take the same post. It also:
--   - marks rows stuck in publishing for 15 minutes as needs_check (a run died mid-call),
--   - cancels rows whose approved version is no longer the draft's current one,
--   - skips accounts that must reconnect, leaving their posts paused.
create function public.claim_due_posts(p_limit integer default 20)
returns setof public.scheduled_posts
language plpgsql
security definer
set search_path = ''
as $$
begin
  with stuck as (
    update public.scheduled_posts
       set status = 'needs_check', error = 'The publish didn''t finish. Check the network before trying again.'
     where status = 'publishing' and claimed_at < now() - interval '15 minutes'
    returning draft_id
  )
  update public.drafts d set status = 'needs_check' from stuck where d.id = stuck.draft_id;

  update public.scheduled_posts sp
     set status = 'cancelled', error = 'The draft changed after approval.'
    from public.drafts d
   where sp.status = 'scheduled' and d.id = sp.draft_id and d.current_version_id is distinct from sp.draft_version_id;

  return query
  with due as (
    select sp.id
      from public.scheduled_posts sp
      left join public.social_accounts a on a.id = sp.social_account_id
     where sp.status = 'scheduled'
       and sp.run_at <= now()
       and (sp.social_account_id is null or a.status = 'active')
     order by sp.run_at
     limit p_limit
     for update of sp skip locked
  ),
  claimed as (
    update public.scheduled_posts sp
       set status = 'publishing', attempts = sp.attempts + 1, claimed_at = now()
      from due
     where sp.id = due.id
    returning sp.*
  ),
  marked as (
    update public.drafts d set status = 'publishing' from claimed where d.id = claimed.draft_id
  )
  select * from claimed;
end;
$$;

revoke all on function public.claim_due_posts(integer) from public, anon, authenticated;
grant execute on function public.claim_due_posts(integer) to service_role;
