create or replace function public.monthly_recycle_day_counts(
  p_year int,
  p_month int,
  p_tz text default 'UTC'
)
returns table (
  day_local date,
  total_items int
)
set search_path = ''
language sql
as $$
  with bounds as (
    select
      (date_trunc(
        'month',
        make_timestamptz(p_year, p_month, 1, 0, 0, 0) at time zone p_tz
      ) at time zone 'UTC') as start_utc,

      ((date_trunc(
        'month',
        make_timestamptz(p_year, p_month, 1, 0, 0, 0) at time zone p_tz
      ) + interval '1 month') at time zone 'UTC') as end_utc
  )

  select
    (date_trunc('day', rl.created_at at time zone p_tz))::date as day_local,
    coalesce(sum(re.quantity), 0)::int                          as total_items
  from public.recycling_logs rl
  join public.recycling_entries re
    on re.recycling_log_id = rl.id
  cross join bounds b
  where rl.user_id = auth.uid()
    and rl.created_at >= b.start_utc
    and rl.created_at <  b.end_utc
  group by day_local
  order by day_local;
$$;

