-- Supabase 데이터베이스 스키마 설정
-- 이 파일을 Supabase SQL 에디터에서 실행하세요

-- 1. profiles 테이블 생성
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  nickname text not null,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. RLS (Row Level Security) 활성화
alter table public.profiles enable row level security;

-- 3. 정책 설정
-- 자신의 프로필만 조회 가능
create policy "사용자는 자신의 프로필만 조회할 수 있습니다" on public.profiles
  for select using (auth.uid() = id);

-- 자신의 프로필만 업데이트 가능
create policy "사용자는 자신의 프로필만 업데이트할 수 있습니다" on public.profiles
  for update using (auth.uid() = id);

-- 자신의 프로필만 삽입 가능
create policy "사용자는 자신의 프로필만 생성할 수 있습니다" on public.profiles
  for insert with check (auth.uid() = id);

-- 자신의 프로필만 삭제 가능
create policy "사용자는 자신의 프로필만 삭제할 수 있습니다" on public.profiles
  for delete using (auth.uid() = id);

-- 4. 프로필 자동 생성 함수
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nickname)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- 5. 회원가입 시 자동으로 프로필 생성하는 트리거
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. 업데이트 시간 자동 갱신 함수
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 7. profiles 테이블 업데이트 시 자동으로 updated_at 갱신하는 트리거
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- 8. todos 테이블 생성 (기존 투두 기능과 연동)
create table public.todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  tag text,
  completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. todos 테이블 RLS 활성화
alter table public.todos enable row level security;

-- 10. todos 테이블 정책 설정
create policy "사용자는 자신의 투두만 조회할 수 있습니다" on public.todos
  for select using (auth.uid() = user_id);

create policy "사용자는 자신의 투두만 생성할 수 있습니다" on public.todos
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 투두만 업데이트할 수 있습니다" on public.todos
  for update using (auth.uid() = user_id);

create policy "사용자는 자신의 투두만 삭제할 수 있습니다" on public.todos
  for delete using (auth.uid() = user_id);

-- 11. todos 테이블에도 updated_at 자동 갱신 트리거 적용
create trigger on_todos_updated
  before update on public.todos
  for each row execute procedure public.handle_updated_at();