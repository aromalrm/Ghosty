-- Enforces the draft lock in the database, not only in app code. A draft that is
-- publishing, published or needs_check may already be live, so its row can't be changed
-- or deleted and it can't get new versions. Users also can't move a draft into one of
-- those statuses themselves: only the publish job (service role) and the
-- security-definer functions claim_due_posts and resolve_needs_check do that.

drop policy "Users can update their own drafts" on public.drafts;
create policy "Users can update their own unlocked drafts"
  on public.drafts for update to authenticated
  using (
    (select auth.uid()) = user_id
    and status not in ('publishing', 'published', 'needs_check')
  )
  with check (
    (select auth.uid()) = user_id
    and status not in ('publishing', 'published', 'needs_check')
    and (
      conversation_id is null
      or exists (
        select 1 from public.conversations c
        where c.id = conversation_id and c.user_id = (select auth.uid())
      )
    )
  );

drop policy "Users can delete their own drafts" on public.drafts;
create policy "Users can delete their own unlocked drafts"
  on public.drafts for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and status not in ('publishing', 'published', 'needs_check')
  );

drop policy "Users can add versions to their own drafts" on public.draft_versions;
create policy "Users can add versions to their own unlocked drafts"
  on public.draft_versions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.drafts d
      where d.id = draft_id
        and d.user_id = (select auth.uid())
        and d.status not in ('publishing', 'published', 'needs_check')
    )
  );
