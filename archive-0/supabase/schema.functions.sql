
-- ---------------------------------------------------------------------
-- 3. Fonctions
-- ---------------------------------------------------------------------

-- Normalise un texte : minuscules, sans accents, Ω → omega
create function public.a0_norm(t text) returns text
language sql immutable set search_path = public as $$
  select translate(
    replace(replace(lower(coalesce(t, '')), 'ω', 'omega'), 'œ', 'oe'),
    'àâäáãéèêëíìîïóòôöõúùûüçñ',
    'aaaaaeeeeiiiiooooouuuucn'
  );
$$;

-- Vérifie la session d'un joueur (id + jeton secret)
create function public.a0_player(p_player uuid, p_token uuid) returns public.players
language plpgsql stable security definer set search_path = public as $$
declare v public.players;
begin
  select * into v from public.players where id = p_player and token = p_token;
  if not found then
    raise exception 'Session invalide' using errcode = '28000';
  end if;
  return v;
end $$;

-- Ouvre une session d'auditeur
create function public.create_player(p_pseudo text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare v public.players;
begin
  insert into public.players (pseudo) values (left(btrim(coalesce(p_pseudo, '')), 24)) returning * into v;
  return json_build_object('id', v.id, 'token', v.token, 'pseudo', v.pseudo, 'login_at', v.login_at);
end $$;

-- Progression d'un joueur
create function public.get_progress(p_player uuid, p_token uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare v public.players;
begin
  v := public.a0_player(p_player, p_token);
  return json_build_object(
    'pseudo', v.pseudo,
    'login_at', v.login_at,
    'scanned', v.scanned,
    'finished_at', v.finished_at,
    'found', coalesce((select array_agg(anomaly_id order by anomaly_id) from public.findings where player_id = v.id), '{}')
  );
end $$;

-- Vérifie un signalement côté serveur
create function public.submit_report(p_player uuid, p_token uuid, p_suspect text, p_type text, p_explanation text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  v public.players;
  a public.anomalies;
  txt text := public.a0_norm(p_explanation);
  reason text;
begin
  v := public.a0_player(p_player, p_token);

  -- Anti-abus : 20 signalements par minute au maximum
  if (select count(*) from public.reports where player_id = v.id and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Trop de signalements, patientez une minute' using errcode = '54000';
  end if;

  select * into a from public.anomalies where p_suspect = any(suspects) limit 1;

  if not found then
    reason := 'suspect';
  elsif exists (select 1 from public.findings where player_id = v.id and anomaly_id = a.id) then
    reason := 'already';
  elsif not (p_type = any(a.types)) then
    reason := 'type';
  elsif length(btrim(txt)) < 12 or not exists (select 1 from unnest(a.keywords) k where position(k in txt) > 0) then
    reason := 'explanation';
  end if;

  insert into public.reports (player_id, suspect, type, explanation, ok, ref)
  values (v.id, left(coalesce(p_suspect, ''), 40), left(coalesce(p_type, ''), 40), left(coalesce(p_explanation, ''), 2000), reason is null, case when reason is null then a.ref end);

  if reason is not null then
    return json_build_object('ok', false, 'reason', reason, 'anomaly_id', case when reason = 'already' then a.id end);
  end if;

  insert into public.findings (player_id, anomaly_id) values (v.id, a.id) on conflict do nothing;
  return json_build_object('ok', true, 'anomaly_id', a.id, 'ref', a.ref, 'title', a.title, 'char', a.fragment_char, 'position', a.fragment_pos);
end $$;

-- Identifiant d'accès d'ARCHIVE 0 (vérifié côté serveur)
create function public.unlock_archive_zero(p_player uuid, p_token uuid, p_code text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  v public.players;
  expected text;
begin
  v := public.a0_player(p_player, p_token);
  select keywords[1] into expected from public.anomalies where id = 8;
  if regexp_replace(public.a0_norm(p_code), '[^a-z0-9]', '', 'g') <> expected then
    insert into public.reports (player_id, suspect, type, explanation, ok) values (v.id, 'ARC-000', 'code', left(coalesce(p_code, ''), 40), false);
    return json_build_object('ok', false);
  end if;
  insert into public.findings (player_id, anomaly_id) values (v.id, 8) on conflict do nothing;
  update public.players set finished_at = coalesce(finished_at, now()) where id = v.id;
  return json_build_object('ok', true);
end $$;

-- La vérification d'intégrité a été lancée (anomalie 6)
create function public.mark_scanned(p_player uuid, p_token uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
declare v public.players;
begin
  v := public.a0_player(p_player, p_token);
  update public.players set scanned = true where id = v.id;
end $$;

-- Classement public : pseudo, anomalies trouvées, durée
create function public.get_leaderboard(p_limit int default 10)
returns table (rank bigint, pseudo text, found int, finished boolean, duration_seconds int)
language sql stable security definer set search_path = public as $$
  select
    row_number() over (order by count(f.anomaly_id) desc, coalesce(p.finished_at, max(f.found_at)) - p.login_at asc),
    p.pseudo,
    count(f.anomaly_id)::int,
    p.finished_at is not null,
    extract(epoch from coalesce(p.finished_at, max(f.found_at)) - p.login_at)::int
  from public.players p
  join public.findings f on f.player_id = p.id
  group by p.id
  order by 1
  limit least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

revoke all on function public.a0_norm(text) from public, anon, authenticated;
revoke all on function public.a0_player(uuid, uuid) from public, anon, authenticated;
revoke all on function public.create_player(text) from public;
revoke all on function public.get_progress(uuid, uuid) from public;
revoke all on function public.submit_report(uuid, uuid, text, text, text) from public;
revoke all on function public.unlock_archive_zero(uuid, uuid, text) from public;
revoke all on function public.mark_scanned(uuid, uuid) from public;
revoke all on function public.get_leaderboard(int) from public;
grant execute on function public.create_player(text) to anon, authenticated;
grant execute on function public.get_progress(uuid, uuid) to anon, authenticated;
grant execute on function public.submit_report(uuid, uuid, text, text, text) to anon, authenticated;
grant execute on function public.unlock_archive_zero(uuid, uuid, text) to anon, authenticated;
grant execute on function public.mark_scanned(uuid, uuid) to anon, authenticated;
grant execute on function public.get_leaderboard(int) to anon, authenticated;
