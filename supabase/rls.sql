-- Supabase RLS policies (recommended)
-- Apply these in Supabase SQL Editor.
--
-- Assumptions:
-- - Tables have a `user_id uuid` column that stores auth.uid()
-- - You are using Supabase Auth

-- Enable RLS
alter table public.employees enable row level security;
alter table public.shifts enable row level security;
alter table public.hour_cycles enable row level security;
alter table public.shift_templates enable row level security;

-- Employees
create policy "employees_select_own"
on public.employees for select
using (auth.uid() = user_id);

create policy "employees_insert_own"
on public.employees for insert
with check (auth.uid() = user_id);

create policy "employees_update_own"
on public.employees for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "employees_delete_own"
on public.employees for delete
using (auth.uid() = user_id);

-- Shifts
create policy "shifts_select_own"
on public.shifts for select
using (auth.uid() = user_id);

create policy "shifts_insert_own"
on public.shifts for insert
with check (auth.uid() = user_id);

create policy "shifts_update_own"
on public.shifts for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "shifts_delete_own"
on public.shifts for delete
using (auth.uid() = user_id);

-- Hour cycles
create policy "hour_cycles_select_own"
on public.hour_cycles for select
using (auth.uid() = user_id);

create policy "hour_cycles_insert_own"
on public.hour_cycles for insert
with check (auth.uid() = user_id);

create policy "hour_cycles_update_own"
on public.hour_cycles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "hour_cycles_delete_own"
on public.hour_cycles for delete
using (auth.uid() = user_id);

-- Shift templates
create policy "shift_templates_select_own"
on public.shift_templates for select
using (auth.uid() = user_id);

create policy "shift_templates_insert_own"
on public.shift_templates for insert
with check (auth.uid() = user_id);

create policy "shift_templates_update_own"
on public.shift_templates for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "shift_templates_delete_own"
on public.shift_templates for delete
using (auth.uid() = user_id);

