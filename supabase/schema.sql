-- PawCare — Phòng Khám Thú Y: schema Supabase
-- Chạy trong Supabase SQL Editor, sau đó chạy seed.sql (tùy chọn).
--
-- CHÍNH SÁCH RLS:
-- - services, doctors: công khai ĐỌC (anon select) để trang khách hiển thị.
-- - appointments: anon được INSERT (đặt lịch) nhưng KHÔNG đọc/sửa — tra cứu/hủy
--   đi qua API route phía server kiểm mã + SĐT rồi dùng service role.
-- - customers, pets, medical_records, vaccinations, settings: không mở cho anon.
-- - Mọi thao tác admin + đặt lịch thật đi qua API routes dùng SUPABASE_SERVICE_ROLE_KEY
--   (service role bỏ qua RLS). Tuyệt đối không lộ service role key ra trình duyệt.

create table if not exists services (
  id text primary key, name text not null, price int not null default 0,
  duration_min int not null default 30, description text default '',
  icon text default '🩺', active boolean not null default true
);
create table if not exists doctors (
  id text primary key, name text not null, specialty text default '',
  experience_years int not null default 0, bio text default '',
  color text default '#0d9488', active boolean not null default true,
  avatar text default '', gender text default 'nu' check (gender in ('nu','nam'))
);
-- Nâng cấp database cũ đã chạy schema trước đó:
alter table doctors add column if not exists avatar text default '';
alter table doctors add column if not exists gender text default 'nu';
create table if not exists customers (
  id text primary key, name text not null, phone text not null unique,
  email text, address text, created_at date not null default current_date
);
create table if not exists pets (
  id text primary key, customer_id text not null references customers(id) on delete cascade,
  name text not null, species text not null check (species in ('cho','meo','khac')),
  breed text default '', age_years numeric not null default 0,
  weight_kg numeric not null default 0, note text
);
create table if not exists appointments (
  id text primary key, code text not null unique,
  customer_id text not null references customers(id),
  pet_id text not null references pets(id),
  service_id text not null references services(id),
  doctor_id text not null references doctors(id),
  date date not null, time text not null,
  status text not null default 'cho_duyet'
    check (status in ('cho_duyet','da_duyet','hoan_thanh','da_huy')),
  symptoms text default '', created_at date not null default current_date
);
-- Chặn trùng slot ở tầng database: một bác sĩ một khung giờ chỉ một lịch còn hiệu lực.
create unique index if not exists appointments_doctor_slot_unique
  on appointments (doctor_id, date, time) where status <> 'da_huy';

create table if not exists medical_records (
  id text primary key,
  appointment_id text references appointments(id) on delete set null,
  pet_id text not null references pets(id) on delete cascade,
  doctor_id text references doctors(id),
  date date not null default current_date,
  diagnosis text not null, prescription text default '',
  care_guide text default '', summary text
);
create table if not exists vaccinations (
  id text primary key, pet_id text not null references pets(id) on delete cascade,
  vaccine text not null, date date not null, next_date date not null,
  done boolean not null default false
);
create table if not exists settings (
  key text primary key, value jsonb not null default '{}'::jsonb
);

alter table services enable row level security;
alter table doctors enable row level security;
alter table customers enable row level security;
alter table pets enable row level security;
alter table appointments enable row level security;
alter table medical_records enable row level security;
alter table vaccinations enable row level security;
alter table settings enable row level security;

drop policy if exists "public read services" on services;
create policy "public read services" on services for select using (true);
drop policy if exists "public read doctors" on doctors;
create policy "public read doctors" on doctors for select using (true);
drop policy if exists "public insert appointments" on appointments;
create policy "public insert appointments" on appointments for insert with check (true);
-- Các bảng còn lại: không tạo policy cho anon/authenticated => chỉ service role truy cập.

-- Nâng cấp: lịch sử đổi lịch + thanh toán/hóa đơn
alter table appointments add column if not exists history jsonb not null default '[]'::jsonb;
create table if not exists payments (
  id text primary key,
  appointment_id text not null references appointments(id) on delete cascade,
  invoice_code text not null unique,
  amount int not null check (amount > 0),
  method text not null check (method in ('tien_mat','chuyen_khoan','vietqr')),
  note text,
  paid_at date not null default current_date
);
alter table payments enable row level security;
-- payments: không policy cho anon => chỉ service role (admin API) truy cập.
