-- Serena's Lens booking system: requests, schedule settings, studio admins.
-- Applied to project "serenas-lens" as migration 20261202104226 (booking_system).

create type public.booking_status as enum ('pending', 'confirmed', 'declined', 'completed');

-- ---------- tables ----------

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120 and email ~ '^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]{2,}$'),
  shoot_type text not null check (char_length(shoot_type) between 1 and 60),
  session_date date not null,
  session_time text not null check (session_time ~ '^([01]\d|2[0-3]):[0-5]\d$'),
  brief text not null default '' check (char_length(brief) <= 2000),
  status public.booking_status not null default 'pending',
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);

-- One active (pending or confirmed) request per slot — enforced even under simultaneous submits.
create unique index bookings_active_slot on public.bookings (session_date, session_time)
  where status in ('pending', 'confirmed');
create index bookings_created_at on public.bookings (created_at);
create index bookings_email_pending on public.bookings (lower(email)) where status = 'pending';

create table public.studio_settings (
  id smallint primary key default 1 check (id = 1),
  weekdays boolean[] not null default '{f,t,t,t,t,t,t}'::boolean[] check (array_length(weekdays, 1) = 7),
  slots text[] not null default '{09:00,11:00,14:00,16:30,18:00}'::text[]
    check (cardinality(slots) = 0 or array_to_string(slots, ',') ~ '^([01]\d|2[0-3]):[0-5]\d(,([01]\d|2[0-3]):[0-5]\d)*$'),
  blocked_dates date[] not null default '{}'::date[],
  lead_days integer not null default 2 check (lead_days between 0 and 60),
  horizon_days integer not null default 120 check (horizon_days between 7 and 365),
  updated_at timestamptz not null default now()
);
-- Tue–Sat to match the site defaults (index 0 = Sunday).
insert into public.studio_settings (weekdays) values ('{f,f,t,t,t,t,t}');

-- Only accounts listed here can manage bookings. No policies: managed from the dashboard/SQL only.
create table public.studio_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
alter table public.studio_settings enable row level security;
alter table public.studio_admins enable row level security;

-- ---------- helpers ----------

create function public.is_studio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.studio_admins where user_id = (select auth.uid()));
$$;

-- ---------- policies ----------

create policy "Studio admins manage bookings"
  on public.bookings for all to authenticated
  using ((select public.is_studio_admin()))
  with check ((select public.is_studio_admin()));

create policy "Anyone can read the schedule"
  on public.studio_settings for select to anon, authenticated
  using (true);

create policy "Studio admins update the schedule"
  on public.studio_settings for update to authenticated
  using ((select public.is_studio_admin()))
  with check ((select public.is_studio_admin()));

-- Belt and braces: visitors never touch the tables directly, only through the functions below.
revoke all on public.bookings from anon;
revoke all on public.studio_admins from anon, authenticated;
revoke insert, update, delete on public.studio_settings from anon;
revoke insert, delete on public.studio_settings from authenticated;

-- ---------- public functions ----------

-- Slots already held by a pending/confirmed request. Returns no client details.
create function public.taken_slots()
returns table (session_date date, session_time text)
language sql
stable
security definer
set search_path = ''
as $$
  select b.session_date, b.session_time
  from public.bookings b
  where b.status in ('pending', 'confirmed')
    and b.session_date >= (now() at time zone 'America/New_York')::date - 1;
$$;

-- The only way a visitor can create a booking. Re-checks every rule server-side and always
-- stores the request as 'pending'. Errors carry the form field in HINT so the UI can show them inline.
create function public.request_booking(
  p_name text,
  p_email text,
  p_shoot_type text,
  p_date date,
  p_time text,
  p_brief text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.studio_settings;
  today date := (now() at time zone 'America/New_York')::date;
  v_email text := lower(trim(coalesce(p_email, '')));
  v_id uuid;
begin
  select * into s from public.studio_settings where id = 1;

  if p_date is null
     or p_date < today + s.lead_days
     or p_date > today + s.horizon_days
     or not s.weekdays[extract(dow from p_date)::int + 1]
     or p_date = any (s.blocked_dates) then
    raise exception 'That date is no longer available.' using hint = 'date';
  end if;

  if p_time is null or not (p_time = any (s.slots)) then
    raise exception 'That time was just taken.' using hint = 'time';
  end if;

  -- Light flood protection: a few open requests per email, and a global hourly cap.
  if (select count(*) from public.bookings
      where status = 'pending' and lower(email) = v_email) >= 3 then
    raise exception 'You already have several requests waiting — Serena will be in touch soon.' using hint = 'email';
  end if;
  if (select count(*) from public.bookings where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'We are receiving a lot of requests right now. Please try again in a little while.' using hint = 'form';
  end if;

  begin
    insert into public.bookings (name, email, shoot_type, session_date, session_time, brief)
    values (trim(p_name), trim(p_email), trim(p_shoot_type), p_date, p_time, trim(coalesce(p_brief, '')))
    returning id into v_id;
  exception
    when unique_violation then
      raise exception 'That time was just taken.' using hint = 'time';
    when check_violation then
      raise exception 'Please check your details and try again.' using hint = 'form';
  end;

  return v_id;
end;
$$;

revoke execute on function public.is_studio_admin() from public, anon;
grant execute on function public.is_studio_admin() to authenticated;
revoke execute on function public.taken_slots() from public;
grant execute on function public.taken_slots() to anon, authenticated;
revoke execute on function public.request_booking(text, text, text, date, text, text) from public;
grant execute on function public.request_booking(text, text, text, date, text, text) to anon, authenticated;

-- Live updates in the studio dashboard (Realtime respects the RLS policies above).
alter publication supabase_realtime add table public.bookings;
