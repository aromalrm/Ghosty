-- M2: chat history, drafts with versions, memories, and word search over posts and memories.

-- Conversations ------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'New chat' check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index conversations_user_id_updated_at_idx on public.conversations (user_id, updated_at desc);

create trigger conversations_set_updated_at
  before update on public.conversations
  for each row execute function public.set_updated_at();

alter table public.conversations enable row level security;
revoke all on public.conversations from anon;

create policy "Users can read their own conversations"
  on public.conversations for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own conversations"
  on public.conversations for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own conversations"
  on public.conversations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own conversations"
  on public.conversations for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Messages -----------------------------------------------------------------
-- Stored in the AI SDK's UI message format: `parts` is the message's parts array, and
-- `ui_message_id` is the id the SDK gave it, so saving the same message twice updates it.

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  ui_message_id text not null check (char_length(ui_message_id) between 1 and 128),
  role text not null check (role in ('user', 'assistant')),
  parts jsonb not null check (jsonb_typeof(parts) = 'array'),
  token_usage jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (conversation_id, ui_message_id)
);

create index messages_conversation_id_created_at_idx on public.messages (conversation_id, created_at);
create index messages_user_id_idx on public.messages (user_id);

create trigger messages_set_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

alter table public.messages enable row level security;
revoke all on public.messages from anon;

-- A message can only be added to, or moved into, a conversation the user owns.
create policy "Users can read their own messages"
  on public.messages for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can add messages to their own conversations"
  on public.messages for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy "Users can update their own messages"
  on public.messages for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy "Users can delete their own messages"
  on public.messages for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Drafts and versions ------------------------------------------------------
-- A draft is one post for one network. Every change, by the user or the agent, adds a
-- version; `current_version_id` points at the one shown and, later, approved.

create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete set null,
  network text not null check (network in ('linkedin', 'x')),
  title text not null default 'Untitled draft' check (char_length(title) between 1 and 120),
  status text not null default 'draft' check (
    status in ('draft', 'approved', 'scheduled', 'publishing', 'published', 'failed', 'cancelled', 'needs_check')
  ),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index drafts_user_id_updated_at_idx on public.drafts (user_id, updated_at desc);
create index drafts_conversation_id_idx on public.drafts (conversation_id);

create trigger drafts_set_updated_at
  before update on public.drafts
  for each row execute function public.set_updated_at();

create table public.draft_versions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  draft_id uuid not null references public.drafts (id) on delete cascade,
  version integer not null check (version >= 1),
  content text not null check (char_length(content) between 1 and 10000),
  author text not null check (author in ('user', 'agent')),
  prompt_version text check (prompt_version is null or char_length(prompt_version) between 1 and 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (draft_id, version),
  -- Lets drafts point at a version only of the same draft (see the foreign key below).
  unique (id, draft_id)
);

create index draft_versions_user_id_idx on public.draft_versions (user_id);

create trigger draft_versions_set_updated_at
  before update on public.draft_versions
  for each row execute function public.set_updated_at();

alter table public.drafts
  add constraint drafts_current_version_fkey
  foreign key (current_version_id, id) references public.draft_versions (id, draft_id);

alter table public.drafts enable row level security;
alter table public.draft_versions enable row level security;
revoke all on public.drafts from anon;
revoke all on public.draft_versions from anon;

create policy "Users can read their own drafts"
  on public.drafts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own drafts"
  on public.drafts for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      conversation_id is null
      or exists (
        select 1 from public.conversations c
        where c.id = conversation_id and c.user_id = (select auth.uid())
      )
    )
  );
create policy "Users can update their own drafts"
  on public.drafts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      conversation_id is null
      or exists (
        select 1 from public.conversations c
        where c.id = conversation_id and c.user_id = (select auth.uid())
      )
    )
  );
create policy "Users can delete their own drafts"
  on public.drafts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Versions are a history: they can be added and read, never edited.
create policy "Users can read their own draft versions"
  on public.draft_versions for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can add versions to their own drafts"
  on public.draft_versions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.drafts d
      where d.id = draft_id and d.user_id = (select auth.uid())
    )
  );

-- Memories -----------------------------------------------------------------
-- Facts about the user that the head of content should keep in mind. Archived ones are
-- kept but no longer used.

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  source text not null default 'user' check (source in ('user', 'agent')),
  archived_at timestamptz,
  search tsvector generated always as (to_tsvector('english', content)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index memories_user_id_created_at_idx on public.memories (user_id, created_at);
create index memories_search_idx on public.memories using gin (search);

create trigger memories_set_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

alter table public.memories enable row level security;
revoke all on public.memories from anon;

create policy "Users can read their own memories"
  on public.memories for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own memories"
  on public.memories for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own memories"
  on public.memories for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own memories"
  on public.memories for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Word search over pasted posts (decided 26 Dec 2026: Postgres text search, no embeddings).

alter table public.source_posts
  add column search tsvector generated always as (to_tsvector('english', content)) stored;

create index source_posts_search_idx on public.source_posts using gin (search);
