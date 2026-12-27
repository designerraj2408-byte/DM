-- Tables for the Meta test. Safe to run more than once.
create table if not exists public.dm_test_settings (
  id smallint primary key default 1 check (id = 1),
  keyword text not null default '',
  message text not null default '',
  -- null = off. Comments made before this moment are never answered.
  active_since timestamptz
);
insert into public.dm_test_settings (id) values (1) on conflict do nothing;

create table if not exists public.dm_test_comments (
  -- The primary key is what guarantees one DM per comment.
  comment_id text primary key,
  source text not null check (source in ('webhook', 'check')),
  username text,
  comment_text text not null default '',
  status text not null check (status in ('ignored', 'queued', 'sending', 'sent', 'failed', 'unknown')),
  detail text,
  received_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists dm_test_comments_status on public.dm_test_comments (status);
create index if not exists dm_test_comments_received on public.dm_test_comments (received_at desc);

create table if not exists public.dm_test_login_failures (
  id bigint generated always as identity primary key,
  failed_at timestamptz not null default now()
);

-- Block Supabase's public keys completely. Only the server's secret key gets in.
alter table public.dm_test_settings enable row level security;
alter table public.dm_test_comments enable row level security;
alter table public.dm_test_login_failures enable row level security;
revoke all on public.dm_test_settings, public.dm_test_comments, public.dm_test_login_failures from anon, authenticated;
grant all on public.dm_test_settings, public.dm_test_comments, public.dm_test_login_failures to service_role;

notify pgrst, 'reload schema';
