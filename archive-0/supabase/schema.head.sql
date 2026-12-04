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
