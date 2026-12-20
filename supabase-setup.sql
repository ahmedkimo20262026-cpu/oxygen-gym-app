/* =========================================================
   إعداد جدول المزامنة — الصق هذا كله في Supabase ← SQL Editor ← Run
   ( مرة واحدة فقط بعد إنشاء المشروع )
========================================================= */

create table if not exists public.gym_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  device_id text
);

alter table public.gym_state enable row level security;

drop policy if exists "sync_rw" on public.gym_state;
create policy "sync_rw" on public.gym_state
  for all to authenticated using (true) with check (true);

/* تحقق: لازم يرجع صف فاضي (مش خطأ) */
select id, updated_at from public.gym_state;
