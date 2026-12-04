-- The Headlight - Supabase Schema
-- Run this in the Supabase SQL editor: https://app.supabase.com > SQL Editor

-- Articles
create table if not exists articles (
  id uuid default gen_random_uuid() primary key,
  title text not null default '',
  excerpt text default '',
  body text default '',
  image text default '',
  image_alt text default '',
  category text default 'General',
  status text default 'Draft',
  writers text[] default '{}',
  editors text[] default '{}',
  copy_editors text[] default '{}',
  artists text[] default '{}',
  author_email text default '',
  views integer default 0,
  word_count integer default 0,
  checklist_enabled boolean default false,
  checklist jsonb default '[]',
  drive_doc_url text default '',
  google_doc_id text default '',
  google_doc_link text default '',
  sheets_sync_status text default 'pending',
  sheets_sync_error text,
  submitted_at timestamp with time zone,
  submitted_by text,
  approved_by text,
  rejected_at timestamp with time zone,
  rejected_by text,
  rejection_reason text,
  published_at timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Users / profiles (linked to Supabase auth.users)
create table if not exists users (
  id uuid references auth.users on delete cascade primary key,
  email text,
  display_name text,
  photo_url text,
  role text default 'reader',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  last_login timestamp with time zone default now()
);

-- Staff directory
create table if not exists staff (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text default '',
  pronouns text default '',
  roles text[] default '{}',
  bio text default '',
  grade text default '',
  profile_image text default '',
  created_at timestamp with time zone default now()
);

-- Site settings (single row)
create table if not exists settings (
  id text primary key default 'site',
  announcement text default '',
  tagline text default '',
  accent_color text default '',
  show_ticker boolean default true,
  hero_style text default 'standard'
);
insert into settings (id) values ('site') on conflict do nothing;

-- Comments
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  article_id uuid references articles on delete cascade,
  author_id uuid references auth.users,
  author_email text,
  author_name text,
  body text not null,
  created_at timestamp with time zone default now()
);

-- Tips (anonymous tip line)
create table if not exists tips (
  id uuid default gen_random_uuid() primary key,
  name text default 'Anonymous',
  contact text default '',
  category text default 'Other',
  message text not null,
  status text default 'new',
  submitted_at timestamp with time zone default now(),
  created_at timestamp with time zone default now()
);

-- Notifications
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  type text,
  title text,
  message text,
  recipient_email text,
  article_id uuid,
  doc_url text default '',
  read boolean default false,
  created_at timestamp with time zone default now()
);

-- Polls
create table if not exists polls (
  id uuid default gen_random_uuid() primary key,
  question text not null,
  options jsonb default '[]',
  votes jsonb default '{}',
  created_at timestamp with time zone default now()
);

-- Google Docs linked articles
create table if not exists gdoc_articles (
  id uuid default gen_random_uuid() primary key,
  title text not null default '',
  author_email text default '',
  status text default 'draft',
  google_doc_id text default '',
  google_doc_link text default '',
  google_doc_title text default '',
  last_synced text default '',
  content text default '',
  created_at timestamp with time zone default now()
);

-- RPC: increment article views atomically
create or replace function increment_views(article_id uuid)
returns void language sql security definer as $$
  update articles set views = views + 1 where id = article_id;
$$;

-- ── Row Level Security ──────────────────────────────────────────────

alter table articles enable row level security;
alter table users enable row level security;
alter table staff enable row level security;
alter table settings enable row level security;
alter table comments enable row level security;
alter table tips enable row level security;
alter table notifications enable row level security;
alter table polls enable row level security;

-- Helper: get calling user's role
create or replace function get_user_role()
returns text language sql security definer stable as $$
  select coalesce((select role from users where id = auth.uid()), 'reader');
$$;

-- Articles
create policy "Public read published" on articles for select using (status = 'published' or auth.uid() is not null);
create policy "Writers can insert" on articles for insert with check (auth.uid() is not null);
create policy "Writers can update" on articles for update using (auth.uid() is not null);
create policy "Editors can delete" on articles for delete using (get_user_role() in ('editor', 'admin'));

-- Users
create policy "Auth can read users" on users for select using (auth.uid() is not null);
create policy "Own user insert" on users for insert with check (auth.uid() = id);
create policy "Own user update" on users for update using (auth.uid() = id or get_user_role() = 'admin');

-- Staff
create policy "Anyone can read staff" on staff for select using (true);
create policy "Editors can write staff" on staff for insert with check (get_user_role() in ('editor', 'admin'));
create policy "Editors can update staff" on staff for update using (get_user_role() in ('editor', 'admin'));
create policy "Admins can delete staff" on staff for delete using (get_user_role() = 'admin');

-- Settings
create policy "Anyone can read settings" on settings for select using (true);
create policy "Admins can write settings" on settings for update using (get_user_role() = 'admin');

-- Comments
create policy "Anyone can read comments" on comments for select using (true);
create policy "Auth can insert comments" on comments for insert with check (auth.uid() is not null);
create policy "Own comment update" on comments for update using (auth.uid() = author_id or get_user_role() in ('editor', 'admin'));
create policy "Editors can delete comments" on comments for delete using (get_user_role() in ('editor', 'admin'));

-- Tips
create policy "Anyone can submit tips" on tips for insert with check (true);
create policy "Editors can read tips" on tips for select using (get_user_role() in ('editor', 'admin'));

-- Notifications
create policy "Own notifications" on notifications for select using (
  auth.uid() is not null and (
    recipient_email = (select email from users where id = auth.uid())
    or get_user_role() = 'admin'
  )
);
create policy "Auth can insert notifications" on notifications for insert with check (auth.uid() is not null);
create policy "Own notification update" on notifications for update using (
  recipient_email = (select email from users where id = auth.uid())
);

-- Polls
create policy "Anyone can read polls" on polls for select using (true);
create policy "Anyone can vote" on polls for update using (true);
create policy "Editors can create polls" on polls for insert with check (get_user_role() in ('editor', 'admin'));
create policy "Admins can delete polls" on polls for delete using (get_user_role() = 'admin');

-- gdoc_articles
alter table gdoc_articles enable row level security;
create policy "Auth can read gdoc_articles" on gdoc_articles for select using (auth.uid() is not null);
create policy "Auth can insert gdoc_articles" on gdoc_articles for insert with check (auth.uid() is not null);
create policy "Auth can update gdoc_articles" on gdoc_articles for update using (auth.uid() is not null);
create policy "Editors can delete gdoc_articles" on gdoc_articles for delete using (get_user_role() in ('editor', 'admin'));
