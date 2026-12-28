-- =====================================================================
-- قاعدة بيانات نظام تسجيل حضور موظفي قسم تربية الحجاج (Supabase)
-- شغّل هذا الكود مرة واحدة داخل: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

create table if not exists public.hajjaj_attendance_store (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- تفعيل الصلاحيات للواجهة عبر المفتاح العام (Anon Key)
alter table public.hajjaj_attendance_store enable row level security;

drop policy if exists "Allow anon read hajjaj_store" on public.hajjaj_attendance_store;
create policy "Allow anon read hajjaj_store"
  on public.hajjaj_attendance_store
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert hajjaj_store" on public.hajjaj_attendance_store;
create policy "Allow anon insert hajjaj_store"
  on public.hajjaj_attendance_store
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update hajjaj_store" on public.hajjaj_attendance_store;
create policy "Allow anon update hajjaj_store"
  on public.hajjaj_attendance_store
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- ملاحظة أمنية: احتفظ برابط المشروع والمفتاح العام داخل إعدادات وحدة المتابعة،
-- وغيّر كلمة مرور المسؤول الافتراضية (admin) فور أول تسجيل دخول.
