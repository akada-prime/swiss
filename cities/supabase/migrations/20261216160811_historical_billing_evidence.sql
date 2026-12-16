-- Append-only later evidence. Frozen historical inputs/results are untouched.
create table public.chiffrage_historical_evidence (
 id uuid primary key default gen_random_uuid(),
 chiffrage_id uuid not null references public.chiffrages(id),
 evidence_key text not null unique,
 kind text not null check (kind in ('billing_export','lcm_confirmation')),
 observed_at timestamptz not null default now(),
 content jsonb not null check (jsonb_typeof(content)='object' and coalesce(content->>'schema_version'='1',false))
);
create index chiffrage_historical_evidence_quote on public.chiffrage_historical_evidence(chiffrage_id,observed_at desc);
alter table public.chiffrage_historical_evidence enable row level security;
revoke all on public.chiffrage_historical_evidence from public,anon,authenticated;
grant select,insert on public.chiffrage_historical_evidence to service_role;
create function public.chiffrage_evidence_guard() returns trigger
 language plpgsql set search_path=public,pg_temp as $$
begin
 if tg_op<>'INSERT' then raise exception 'Historical evidence locked' using errcode='55000';end if;
 if not exists(select 1 from public.chiffrages where id=new.chiffrage_id and source_kind='historical') then
  raise exception 'Historical quote required' using errcode='23514';
 end if;
 return new;
end $$;
create trigger chiffrage_evidence_guard before insert or update or delete
 on public.chiffrage_historical_evidence for each row execute function public.chiffrage_evidence_guard();
revoke all on function public.chiffrage_evidence_guard() from public,anon,authenticated;
