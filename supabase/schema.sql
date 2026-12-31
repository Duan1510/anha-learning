-- =====================================================================
-- Vương Quốc Khu Vườn Phép Màu — Supabase PostgreSQL Schema & RLS
-- Chạy toàn bộ file này trong: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Bảng hồ sơ các bé (1 tài khoản phụ huynh quản lý nhiều bé)
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  avatar text not null default '👑',
  birth_year int,
  stars int not null default 3,
  total_stars_earned int not null default 3,
  daily_limit_min int not null default 20,
  voice_enabled boolean not null default true,
  sfx_enabled boolean not null default true,
  placed_stickers jsonb not null default '[
    {"emoji":"🌈","x":24,"y":34},
    {"emoji":"🌸","x":76,"y":76},
    {"emoji":"⭐","x":78,"y":26}
  ]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_children_user_id on public.children(user_id);

-- 2. Bảng sticker đã mở khóa của từng bé
create table if not exists public.child_stickers (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  sticker_id text not null,
  unlocked_at timestamptz not null default now(),
  unique (child_id, sticker_id)
);

create index if not exists idx_child_stickers_child on public.child_stickers(child_id);

-- 3. Bảng tiến độ từng bài học (nhớ bài đã học / đã thuộc)
-- category: letter | syllable | reading | story | math | fact | coloring | song | memory
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  category text not null,
  item_key text not null,
  attempts int not null default 0,
  correct_count int not null default 0,
  last_seen_at timestamptz not null default now(),
  mastered_at timestamptz,
  unique (child_id, category, item_key)
);

create index if not exists idx_lesson_progress_child_cat on public.lesson_progress(child_id, category);

-- 4. Nhật ký học theo từng ngày (biết hôm qua học gì & báo cáo 7 ngày)
create table if not exists public.study_logs (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  study_date date not null default current_date,
  category text not null,
  item_key text not null,
  is_correct boolean not null default true,
  stars_earned int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_study_logs_child_date on public.study_logs(child_id, study_date desc);

-- 5. Kế hoạch "Nhiệm vụ hôm nay" (tránh lặp bài hôm qua)
create table if not exists public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  plan_date date not null default current_date,
  tasks_json jsonb not null default '[]'::jsonb,
  completed_count int not null default 0,
  created_at timestamptz not null default now(),
  unique (child_id, plan_date)
);

create index if not exists idx_daily_plans_child_date on public.daily_plans(child_id, plan_date desc);

-- =====================================================================
-- Trigger tự cập nhật updated_at trên bảng children
-- =====================================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_children_updated_at on public.children;
create trigger trg_children_updated_at
  before update on public.children
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Bật Row Level Security (RLS) — Mỗi phụ huynh chỉ xem/sửa dữ liệu con mình
-- =====================================================================
alter table public.children enable row level security;
alter table public.child_stickers enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.study_logs enable row level security;
alter table public.daily_plans enable row level security;

-- Policies cho children
drop policy if exists "children_own_all" on public.children;
create policy "children_own_all" on public.children
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Helper kiểm tra quyền sở hữu child_id
create or replace function public.owns_child(target_child_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.children c
    where c.id = target_child_id and c.user_id = auth.uid()
  );
$$ language sql security definer stable;

-- Policies cho child_stickers
drop policy if exists "child_stickers_own_all" on public.child_stickers;
create policy "child_stickers_own_all" on public.child_stickers
  for all using (public.owns_child(child_id))
  with check (public.owns_child(child_id));

-- Policies cho lesson_progress
drop policy if exists "lesson_progress_own_all" on public.lesson_progress;
create policy "lesson_progress_own_all" on public.lesson_progress
  for all using (public.owns_child(child_id))
  with check (public.owns_child(child_id));

-- Policies cho study_logs
drop policy if exists "study_logs_own_all" on public.study_logs;
create policy "study_logs_own_all" on public.study_logs
  for all using (public.owns_child(child_id))
  with check (public.owns_child(child_id));

-- Policies cho daily_plans
drop policy if exists "daily_plans_own_all" on public.daily_plans;
create policy "daily_plans_own_all" on public.daily_plans
  for all using (public.owns_child(child_id))
  with check (public.owns_child(child_id));

-- =====================================================================
-- Cấp quyền truy cập bảng & hàm cho vai trò authenticated (tránh lỗi permission denied)
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table
  public.children,
  public.child_stickers,
  public.lesson_progress,
  public.study_logs,
  public.daily_plans
to authenticated;

grant execute on function public.owns_child(uuid) to authenticated;

notify pgrst, 'reload schema';
