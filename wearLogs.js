-- Supabase 대시보드 > SQL Editor 에 붙여넣고 Run

-- 1. 옷
create table clothes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  category text not null,
  image_url text,
  created_at timestamptz default now()
);

-- 2. 코디
create table outfits (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

-- 3. 코디에 들어간 옷 (코디 하나에 옷 여러 벌)
create table outfit_items (
  outfit_id bigint references outfits on delete cascade,
  clothes_id bigint references clothes on delete cascade,
  primary key (outfit_id, clothes_id)
);

-- 4. 입은 기록 (캘린더)
create table wear_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  outfit_id bigint not null references outfits on delete cascade,
  worn_on date not null
);

-- 브라우저에서 DB에 직접 접근하지 못하게 막기 (서버는 관리자 키라서 상관없음)
alter table clothes enable row level security;
alter table outfits enable row level security;
alter table outfit_items enable row level security;
alter table wear_logs enable row level security;

-- 옷 사진 저장소
insert into storage.buckets (id, name, public) values ('clothes', 'clothes', true);
