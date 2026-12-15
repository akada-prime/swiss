-- Preserve archived snapshots and reject writes from stale editor tabs.
CREATE OR REPLACE FUNCTION public.chiffrage_write_v2(
 p_id uuid,p_expected_revision integer,p_bfs_id integer,p_commune_name text,
 p_canton text,p_population integer,p_title text,p_catalog_versions jsonb,
 p_input jsonb,p_result jsonb,p_manual_save boolean DEFAULT false
) RETURNS jsonb LANGUAGE plpgsql SET search_path TO 'public','pg_temp'
AS $function$
declare v_result jsonb;v_number integer;v_stage smallint;v_archived boolean;
begin
 if p_expected_revision is not null then
  select workflow_stage,archived into v_stage,v_archived from public.chiffrages where id=p_id for update;
  if v_archived then raise exception 'Quote archived' using errcode='55000';end if;
  if v_stage=2 then raise exception 'Quote finalized' using errcode='55000';end if;
 end if;
 v_result:=public.chiffrage_write(p_id,p_expected_revision,p_bfs_id,p_commune_name,p_canton,
   p_population,p_title,false,p_catalog_versions,p_input,p_result);
 update public.chiffrages set save_number=save_number+case when p_manual_save then 1 else 0 end
  where id=p_id returning save_number,workflow_stage into v_number,v_stage;
 return v_result||jsonb_build_object('save_number',v_number,'workflow_stage',v_stage);
end $function$;
