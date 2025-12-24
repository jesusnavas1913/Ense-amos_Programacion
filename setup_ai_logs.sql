create table if not exists public.ai_logs (
    id uuid default gen_random_uuid() primary key,
    user_id uuid,
    username text,
    module_id int,
    prompt_tokens int,
    response_tokens int,
    total_tokens int,
    created_at timestamptz default now()
);

alter table public.ai_logs enable row level security;

-- Allow everyone to insert logs (needed for the app to log usage)
create policy "Enable insert for all"
on public.ai_logs for insert
with check (true);

-- Allow everyone to read logs (for Admin Dashboard to fetch them easily)
create policy "Enable select for all"
on public.ai_logs for select
using (true);
