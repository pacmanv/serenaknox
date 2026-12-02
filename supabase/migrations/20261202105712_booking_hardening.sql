-- Review follow-ups: tighter table grants, and friendly errors for missing fields.
-- Applied to project "serenas-lens" as migration 20261202105712 (booking_hardening).

revoke all on public.studio_settings from anon;
grant select on public.studio_settings to anon;
revoke truncate, references, trigger on public.bookings, public.studio_settings from authenticated;

create or replace function public.request_booking(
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
    values (trim(coalesce(p_name, '')), trim(coalesce(p_email, '')), trim(coalesce(p_shoot_type, '')),
            p_date, p_time, trim(coalesce(p_brief, '')))
    returning id into v_id;
  exception
    when unique_violation then
      raise exception 'That time was just taken.' using hint = 'time';
    when check_violation or not_null_violation then
      raise exception 'Please check your details and try again.' using hint = 'form';
  end;

  return v_id;
end;
$$;

revoke execute on function public.request_booking(text, text, text, date, text, text) from public;
grant execute on function public.request_booking(text, text, text, date, text, text) to anon, authenticated;
