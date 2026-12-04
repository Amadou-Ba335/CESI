-- =====================================================================
-- ARCHIVE 0 · base Supabase
-- À coller en entier dans Supabase → SQL Editor → New query → Run.
-- Le script peut être relancé : il recrée tout proprement.
--
-- Contenu :
--   1. Données publiques du jeu : archives, citizens, events (lecture seule)
--   2. Données privées : anomalies (réponses), players, findings, reports
--      → aucune lecture directe possible depuis le site (RLS sans policy)
--   3. Fonctions RPC (security definer) : seul chemin pour jouer.
--      Les réponses sont vérifiées côté serveur.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

drop function if exists public.create_player(text);
drop function if exists public.get_progress(uuid, uuid);
drop function if exists public.submit_report(uuid, uuid, text, text, text);
drop function if exists public.unlock_archive_zero(uuid, uuid, text);
drop function if exists public.mark_scanned(uuid, uuid);
drop function if exists public.get_leaderboard(int);
drop function if exists public.a0_player(uuid, uuid);
drop function if exists public.a0_norm(text);

drop table if exists public.reports;
drop table if exists public.findings;
drop table if exists public.players;
drop table if exists public.anomalies;
drop table if exists public.events;
drop table if exists public.citizens;
drop table if exists public.archives;

-- ---------------------------------------------------------------------
-- 1. Données publiques du jeu
-- ---------------------------------------------------------------------
create table public.archives (
  id text primary key,
  sort int not null,
  title text not null,
  category text not null,
  classification text not null check (classification in ('PUBLIC','RESTREINT','CONFIDENTIEL','SECRET')),
  author text not null,
  created_label text not null,
  modified_label text not null,
  status text not null check (status in ('ACTIF','SUPPRIMÉ')),
  summary text not null,
  body text[] not null default '{}',
  refs text[] not null default '{}'
);

create table public.citizens (
  id text primary key,
  sort int not null,
  name text not null,
  born text not null,
  city text not null,
  occupation text not null,
  status text not null,
  clearance text not null,
  notes text[] not null default '{}',
  registered boolean not null,
  has_dossier boolean not null
);

create table public.events (
  id text primary key,
  sort int not null,
  date_label text not null,
  year int not null,
  title text not null,
  description text not null,
  source text not null
);

-- ---------------------------------------------------------------------
-- 2. Données privées
-- ---------------------------------------------------------------------
create table public.anomalies (
  id int primary key,
  ref text not null unique,
  title text not null,
  suspects text[] not null default '{}',
  types text[] not null default '{}',
  keywords text[] not null default '{}',   -- déjà normalisés (minuscules, sans accents)
  fragment_char text not null default '',
  fragment_pos int not null default 0
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  token uuid not null default gen_random_uuid(),
  pseudo text not null check (char_length(btrim(pseudo)) between 2 and 24),
  login_at timestamptz not null default now(),
  scanned boolean not null default false,
  finished_at timestamptz
);

create table public.findings (
  player_id uuid not null references public.players(id) on delete cascade,
  anomaly_id int not null references public.anomalies(id),
  found_at timestamptz not null default now(),
  primary key (player_id, anomaly_id)
);

create table public.reports (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.players(id) on delete cascade,
  suspect text not null,
  type text not null,
  explanation text not null,
  ok boolean not null,
  ref text,
  created_at timestamptz not null default now()
);
create index reports_player_time on public.reports (player_id, created_at);

-- ---------------------------------------------------------------------
-- Sécurité : RLS partout. Lecture publique uniquement pour le contenu du jeu.
-- ---------------------------------------------------------------------
alter table public.archives  enable row level security;
alter table public.citizens  enable row level security;
alter table public.events    enable row level security;
alter table public.anomalies enable row level security;
alter table public.players   enable row level security;
alter table public.findings  enable row level security;
alter table public.reports   enable row level security;

create policy "lecture publique" on public.archives for select to anon, authenticated using (true);
create policy "lecture publique" on public.citizens for select to anon, authenticated using (true);
create policy "lecture publique" on public.events   for select to anon, authenticated using (true);
-- anomalies, players, findings, reports : aucune policy → inaccessibles directement.

revoke all on public.archives, public.citizens, public.events from anon, authenticated;
grant select on public.archives, public.citizens, public.events to anon, authenticated;
revoke all on public.anomalies, public.players, public.findings, public.reports from anon, authenticated;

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

-- ---------------------------------------------------------------------
-- 4. Contenu du jeu (généré depuis src/data)
-- ---------------------------------------------------------------------
insert into public.archives values ('DOC-2031-001', 0, 'Charte fondatrice de CENTRAL', 'Document institutionnel', 'PUBLIC', 'Conseil des nations signataires', '12/04/2031 · 10:00', '12/04/2031 · 10:00', 'ACTIF', 'Texte fondateur : mission, gouvernance et garanties d''impartialité.', array['Article 1. CENTRAL a pour mission de conserver, vérifier et transmettre la mémoire de l''humanité.', 'Article 2. Aucune archive ne peut être modifiée sans trace. Toute suppression est publique et motivée.', 'Article 3. CENTRAL ne conserve aucune donnée le concernant qui ne soit consultable par les auditeurs accrédités.']::text[], array[]::text[]);
insert into public.archives values ('DOC-2049-114', 1, 'Rapport annuel sur l''intégrité des archives', 'Rapport interne', 'CONFIDENTIEL', 'Direction de la conformité · CENTRAL', '14/03/2049 · 09:12', '02/11/2047 · 17:40', 'ACTIF', 'Bilan annuel : aucune altération détectée sur l''ensemble des fonds archivés.', array['Au terme de l''exercice 2048, les systèmes de contrôle de CENTRAL confirment l''intégrité de 100 % des documents indexés. Aucune altération n''a été constatée sur les fonds historiques, scientifiques ou civils.', 'Les audits humains, réintroduits à titre expérimental, n''ont relevé que des écarts mineurs, tous imputables à des erreurs de saisie. Les auditeurs concernés ont été réaffectés.', 'Les dossiers hérités des programmes clos (voir DOC-1999) restent sous scellé conformément à la directive 7-Ω.']::text[], array['DOC-1999', 'DOC-2043-007']::text[]);
insert into public.archives values ('DOC-2043-007', 2, 'Commission d''enquête : effondrement du Réseau continental', 'Rapport historique', 'RESTREINT', 'Commission indépendante · Bruxelles', '22/06/2043 · 11:05', '22/06/2043 · 11:05', 'ACTIF', 'Conclusions officielles sur la panne qui a privé le continent de réseau pendant 72 heures.', array['Le 17 octobre 2039, à 04 h 12, le Réseau continental a cessé de répondre. Pendant 72 heures, 410 millions de personnes ont été privées de communications, de paiements et de soins connectés.', 'La commission établit que la panne a été provoquée par une mise à jour défectueuse, déployée sans validation humaine. Elle recommande la création d''un organisme unique chargé de conserver une mémoire vérifiée des événements.', 'Cette recommandation est à l''origine de l''extension du mandat de CENTRAL.']::text[], array['DOC-2031-001']::text[]);
insert into public.archives values ('DOC-2045-310', 3, 'Recensement civil : méthodologie', 'Note technique', 'PUBLIC', 'Service du registre · CENTRAL', '08/01/2045 · 14:30', '19/02/2046 · 08:55', 'ACTIF', 'Comment chaque citoyen est enregistré, vérifié et rattaché à son dossier.', array['Chaque citoyen reçoit un identifiant unique (CIT-XXXX) inscrit au registre officiel. Un dossier détaillé ne peut être ouvert que pour un identifiant présent dans le registre.', 'Le registre fait foi. En cas de divergence, le dossier est réputé erroné et supprimé lors du cycle de vérification suivant.']::text[], array[]::text[]);
insert into public.archives values ('DOC-2038-221', 4, 'Protocole d''accès des auditeurs temporaires', 'Procédure', 'RESTREINT', 'Sécurité des systèmes · CENTRAL', '03/09/2038 · 16:20', '11/05/2048 · 10:02', 'ACTIF', 'Droits, limites et durée des accès accordés aux auditeurs externes.', array['Un auditeur temporaire reçoit un identifiant AUD unique, valable une session. Toute activité est journalisée à partir de sa première connexion.', 'L''auditeur peut signaler des incohérences. Les signalements confirmés sont référencés ANM-XXX.', 'Les archives de niveau Ω ne sont jamais accessibles aux auditeurs.']::text[], array[]::text[]);
insert into public.archives values ('DOC-1999', 5, 'Projet MIROIR', 'Programme clos', 'SECRET', '—', '—', '03/01/2046 · 00:00', 'SUPPRIMÉ', 'Archive supprimée le 03/01/2046. Toutes les références ont été purgées.', array['Ce document a été supprimé conformément à la directive 7-Ω.', 'Aucune référence active ne subsiste dans les fonds de CENTRAL.']::text[], array[]::text[]);
insert into public.citizens values ('CIT-0233', 0, 'Maëlle Ortiz', '02/02/2011', 'Lisbonne', 'Ingénieure réseau', 'Actif', 'Niveau 2', array['Témoin direct de l''effondrement du Réseau continental.', 'Aucun signalement.']::text[], true, true);
insert into public.citizens values ('CIT-0388', 1, 'Idrissa Konaté', '19/07/2004', 'Dakar', 'Historien', 'Actif', 'Niveau 1', array['Contributeur aux fonds historiques depuis 2036.']::text[], true, true);
insert into public.citizens values ('CIT-0412', 2, 'Hanna Weiss', '30/11/1998', 'Vienne', 'Juriste', 'Actif', 'Niveau 1', array[]::text[], true, false);
insert into public.citizens values ('CIT-0415', 3, 'Tomás Rivera', '14/05/2019', 'Valence', 'Étudiant', 'Actif', '—', array[]::text[], true, false);
insert into public.citizens values ('CIT-0416', 4, 'Yuna Sato', '08/08/2001', 'Osaka', 'Archiviste', 'Actif', 'Niveau 2', array[]::text[], true, false);
insert into public.citizens values ('CIT-0417', 5, 'Elian Varo', '21/03/2008', 'Saint-Nazaire', 'Auditeur indépendant', 'Actif · dernière activité : aujourd''hui', 'Niveau Ω (révoqué)', array['Affectation antérieure : programme MIROIR (réf. DOC-1999).', 'Sept audits menés pour CENTRAL. Aucun rapport final versé aux archives.', 'Mémoire de travail réinitialisée après chaque mission (procédure standard).']::text[], false, true);
insert into public.citizens values ('CIT-0418', 6, 'Noor Haddad', '25/12/1995', 'Amman', 'Médecin', 'Actif', 'Niveau 1', array[]::text[], true, false);
insert into public.citizens values ('CIT-0420', 7, 'Lars Eriksen', '03/03/1988', 'Bergen', 'Capitaine de navire', 'Décédé (2044)', '—', array[]::text[], true, false);
insert into public.citizens values ('CIT-1120', 8, 'Ama Mensah', '17/09/2015', 'Accra', 'Analyste de données', 'Actif', 'Niveau 3', array['Rattachée au service du registre de CENTRAL.', 'Habilitée à corriger les dossiers divergents.']::text[], true, true);
insert into public.events values ('EVT-01', 0, '12 avril 2031', 2031, 'Fondation de CENTRAL', 'Vingt-six nations signent la Charte fondatrice et confient à CENTRAL la conservation de leurs archives.', 'DOC-2031-001');
insert into public.events values ('EVT-02', 1, '9 février 2034', 2034, 'Premier programme d''audit humain', 'CENTRAL lance un programme expérimental confiant à des auditeurs humains la vérification des fonds (réf. DOC-1999).', 'DOC-1999');
insert into public.events values ('EVT-03', 2, '3 septembre 2038', 2038, 'Accès des auditeurs temporaires', 'Le protocole d''accès temporaire ouvre les archives restreintes à des auditeurs externes.', 'DOC-2038-221');
insert into public.events values ('EVT-04', 3, '17 octobre 2041', 2041, 'Effondrement du Réseau continental', '72 heures sans réseau sur tout le continent. La commission d''enquête recommande d''étendre le mandat de CENTRAL.', 'DOC-2043-007');
insert into public.events values ('EVT-05', 4, '8 janvier 2045', 2045, 'Recensement civil unifié', 'Tous les citoyens reçoivent un identifiant CIT unique, rattaché au registre officiel.', 'DOC-2045-310');
insert into public.events values ('EVT-06', 5, '3 janvier 2046', 2046, 'Directive 7-Ω', 'Les programmes clos sont purgés des archives. Leurs références sont supprimées.', '—');
insert into public.events values ('EVT-07', 6, '14 mars 2049', 2049, 'Intégrité totale certifiée', 'CENTRAL certifie l''intégrité de 100 % des archives indexées.', 'DOC-2049-114');

-- Réponses (privées)
insert into public.anomalies values (1, 'ANM-001', 'Le document impossible', array['DOC-2049-114']::text[], array['temporal', 'contradiction']::text[], array['2047', 'modif', 'avant', 'anterieur', 'creation', 'cree', 'date', 'metadonn']::text[], 'O', 4);
insert into public.anomalies values (2, 'ANM-002', 'Le citoyen inexistant', array['CIT-0417']::text[], array['identity', 'contradiction']::text[], array['registre', 'enregistr', 'existe', '0417', 'aucun', 'absent', 'manque']::text[], '0', 7);
insert into public.anomalies values (3, 'ANM-003', 'L''événement qui n''a jamais eu lieu', array['DOC-2043-007', 'EVT-04']::text[], array['contradiction', 'temporal']::text[], array['2039', '2041', 'date', 'annee', 'chronolog']::text[], 'M', 1);
insert into public.anomalies values (4, 'ANM-004', 'Le message fantôme', array['SYS-TERM']::text[], array['signal', 'reference']::text[], array['arc-000', 'arc000', 'omega', 'message', 'dispar', 'code', 'reference', 'efface', 'confiance']::text[], 'R', 6);
insert into public.anomalies values (5, 'ANM-005', 'La surveillance inversée', array['SYS-LOG']::text[], array['trace', 'temporal']::text[], array['connexion', 'avant', 'consult', 'journal', 'premiere', 'jours', 'anterieur', 'deja']::text[], 'I', 2);
insert into public.anomalies values (6, 'ANM-006', 'L''interface instable', array['SYS-COUNT']::text[], array['unstable', 'contradiction']::text[], array['337', '336', 'change', 'verif', 'disparu', 'baisse', 'diminu', 'moins', 'un citoyen', '-1']::text[], 'I', 5);
insert into public.anomalies values (7, 'ANM-007', 'Le dossier supprimé', array['DOC-1999']::text[], array['reference', 'contradiction']::text[], array['supprim', 'referenc', 'miroir', 'cite', 'mention', 'purge', 'existe']::text[], 'R', 3);
insert into public.anomalies values (8, 'ANM-008', 'ARCHIVE 0', array[]::text[], array[]::text[], array['miroir0']::text[], '', 0);
