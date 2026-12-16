-- Historical evidence has no catalog binding and must never be repriced.
alter table public.chiffrages
 add column source_kind text not null default 'native',
 add column historical_key text;
alter table public.chiffrages add constraint chiffrage_source_kind
 check (source_kind in ('native','historical'));
alter table public.chiffrages add constraint chiffrage_historical_identity
 check ((source_kind='native' and historical_key is null) or
 (source_kind='historical' and historical_key is not null and archived=true
  and archive_reason='won' and workflow_stage=2 and current_revision=1
  and catalog_versions='{}'::jsonb));
create unique index chiffrage_historical_key on public.chiffrages(historical_key)
 where historical_key is not null;

create function public.chiffrage_historical_guard() returns trigger
language plpgsql set search_path=public,pg_temp as $$
begin
 if tg_op='DELETE' then
  if old.source_kind='historical' then raise exception 'Historical quote locked' using errcode='55000';end if;
  return old;
 end if;
 if old.source_kind is distinct from new.source_kind or old.historical_key is distinct from new.historical_key
 or (old.source_kind='historical' and
   (to_jsonb(old)-array['title','updated_at']) is distinct from
   (to_jsonb(new)-array['title','updated_at'])) then
  raise exception 'Historical quote locked' using errcode='55000';
 end if;
 return new;
end $$;
create trigger chiffrage_historical_guard before update or delete on public.chiffrages
 for each row execute function public.chiffrage_historical_guard();

create function public.chiffrage_historical_revision_guard() returns trigger
language plpgsql set search_path=public,pg_temp as $$
declare parent public.chiffrages;
begin
 select * into parent from public.chiffrages where id=case when tg_op='DELETE' then old.chiffrage_id else new.chiffrage_id end for update;
 if parent.source_kind='historical' then
  if tg_op<>'INSERT' then raise exception 'Historical quote locked' using errcode='55000';end if;
  if new.revision<>1 or new.catalog_versions<>'{}'::jsonb
   or (new.input#>>'{historical,schema_version}') is distinct from '1'
   or (new.result->>'source') is distinct from 'historical_pdf'
   or exists(select 1 from public.chiffrage_revisions where chiffrage_id=parent.id) then
   raise exception 'Historical quote locked' using errcode='55000';
  end if;
 elsif tg_op='UPDATE' and old.chiffrage_id is distinct from new.chiffrage_id
 and exists(select 1 from public.chiffrages where id=old.chiffrage_id and source_kind='historical') then
  raise exception 'Historical quote locked' using errcode='55000';
 end if;
 return case when tg_op='DELETE' then old else new end;
end $$;
create trigger chiffrage_historical_revision_guard before insert or update or delete
 on public.chiffrage_revisions for each row execute function public.chiffrage_historical_revision_guard();
revoke all on function public.chiffrage_historical_guard() from public,anon,authenticated;
revoke all on function public.chiffrage_historical_revision_guard() from public,anon,authenticated;
