begin;

create schema if not exists conceptlab_private;
revoke all on schema conceptlab_private from public;
grant usage on schema conceptlab_private to authenticated;

create table if not exists conceptlab_private.study_daily_usage (
  usage_day date not null,
  bucket text not null,
  request_count integer not null check (request_count > 0),
  last_request timestamptz not null,
  primary key (usage_day, bucket)
);
alter table conceptlab_private.study_daily_usage enable row level security;
revoke all on table conceptlab_private.study_daily_usage from public, anon, authenticated;

-- Reserve an attempt in one transaction. Every caller must take the same
-- day lock before reading or incrementing either counter.
create or replace function conceptlab_private.reserve_study_request()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  now_at timestamptz := pg_catalog.statement_timestamp();
  utc_day date := (now_at at time zone 'UTC')::date;
  resets_in integer := greatest(1, ceil(extract(epoch from ((utc_day + 1)::timestamp - (now_at at time zone 'UTC'))))::integer);
  total integer;
  personal integer;
  previous_attempt timestamptz;
  cooldown integer;
begin
  if uid is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    raise exception 'A signed-in student is required' using errcode = '42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(22817, utc_day - date '2000-01-01');
  select request_count into total
    from conceptlab_private.study_daily_usage where usage_day = utc_day and bucket = 'all';
  if total >= 100 then return resets_in; end if;

  select request_count, last_request into personal, previous_attempt
    from conceptlab_private.study_daily_usage where usage_day = utc_day and bucket = uid::text;
  if personal >= 8 then return resets_in; end if;
  cooldown := ceil(extract(epoch from (previous_attempt + interval '10 seconds' - now_at)))::integer;
  if cooldown > 0 then return least(10, cooldown); end if;

  if total is null then
    delete from conceptlab_private.study_daily_usage where usage_day < utc_day - 1;
  end if;
  insert into conceptlab_private.study_daily_usage as usage (usage_day, bucket, request_count, last_request)
    values (utc_day, 'all', 1, now_at), (utc_day, uid::text, 1, now_at)
    on conflict (usage_day, bucket) do update
    set request_count = usage.request_count + 1, last_request = greatest(usage.last_request, excluded.last_request);
  return 0;
end;
$$;
revoke execute on function conceptlab_private.reserve_study_request() from public, anon;
grant execute on function conceptlab_private.reserve_study_request() to authenticated;

create or replace function public.reserve_study_request()
returns integer
language sql
security invoker
set search_path = ''
as $$
  select conceptlab_private.reserve_study_request();
$$;
revoke execute on function public.reserve_study_request() from public, anon;
grant execute on function public.reserve_study_request() to authenticated;

commit;
