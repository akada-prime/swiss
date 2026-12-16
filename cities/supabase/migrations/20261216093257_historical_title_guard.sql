-- A title is presentation metadata, including on client and historical dossiers.
create or replace function public.chiffrage_final_guard() returns trigger
language plpgsql set search_path=public,pg_temp as $$
begin
 if old.workflow_stage=2 and (
   new.current_revision is distinct from old.current_revision or
   new.catalog_versions is distinct from old.catalog_versions or
   new.bfs_id is distinct from old.bfs_id or new.commune_name is distinct from old.commune_name or
   new.canton is distinct from old.canton or new.population is distinct from old.population or
   new.save_number is distinct from old.save_number) then
  raise exception 'Quote finalized' using errcode='55000';
 end if;
 return new;
end $$;
-- Run evidence protection before the generic client-state guard.
alter trigger chiffrage_historical_guard on public.chiffrages rename to chiffrage_0_historical_guard;
