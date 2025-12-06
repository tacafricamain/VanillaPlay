-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  display_name text not null,
  photo_url text,
  preferences jsonb default '{
    "theme": "auto",
    "audio_quality": "high",
    "download_quality": "medium",
    "autoplay": true,
    "notifications": true
  }'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_login timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Playlists table
create table public.playlists (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  description text,
  songs text[] default array[]::text[],
  cover_image text,
  is_public boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Favorites table
create table public.favorites (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  song_id text not null,
  song_title text not null,
  song_artist text not null,
  song_thumbnail text,
  added_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, song_id)
);

-- Listening history table
create table public.listening_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  song_id text not null,
  song_title text not null,
  song_artist text not null,
  played_at timestamp with time zone default timezone('utc'::text, now()) not null,
  duration integer not null,
  completed boolean default false
);

-- Search history table
create table public.search_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  query text not null,
  searched_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for better query performance
create index playlists_user_id_idx on public.playlists(user_id);
create index favorites_user_id_idx on public.favorites(user_id);
create index listening_history_user_id_idx on public.listening_history(user_id);
create index listening_history_played_at_idx on public.listening_history(played_at desc);
create index search_history_user_id_idx on public.search_history(user_id);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.playlists enable row level security;
alter table public.favorites enable row level security;
alter table public.listening_history enable row level security;
alter table public.search_history enable row level security;

-- RLS Policies for users table
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- RLS Policies for playlists table
create policy "Users can view own playlists"
  on public.playlists for select
  using (auth.uid() = user_id or is_public = true);

create policy "Users can create own playlists"
  on public.playlists for insert
  with check (auth.uid() = user_id);

create policy "Users can update own playlists"
  on public.playlists for update
  using (auth.uid() = user_id);

create policy "Users can delete own playlists"
  on public.playlists for delete
  using (auth.uid() = user_id);

-- RLS Policies for favorites table
create policy "Users can view own favorites"
  on public.favorites for select
  using (auth.uid() = user_id);

create policy "Users can create own favorites"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own favorites"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- RLS Policies for listening_history table
create policy "Users can view own listening history"
  on public.listening_history for select
  using (auth.uid() = user_id);

create policy "Users can create own listening history"
  on public.listening_history for insert
  with check (auth.uid() = user_id);

-- RLS Policies for search_history table
create policy "Users can view own search history"
  on public.search_history for select
  using (auth.uid() = user_id);

create policy "Users can create own search history"
  on public.search_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own search history"
  on public.search_history for delete
  using (auth.uid() = user_id);
