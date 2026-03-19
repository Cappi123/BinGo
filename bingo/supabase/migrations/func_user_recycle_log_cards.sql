DROP FUNCTION user_recycle_log_cards(integer,integer,text);

create or replace function public.user_recycle_log_cards(
  p_limit  int  default 5,
  p_offset int  default 0,
  p_tz     text default 'Asia/Singapore'
)
returns jsonb
set search_path = ''
language sql
as $$
  with page as (
    select
      rl.id as log_id,
      (rl.created_at at time zone p_tz)::date as day_local,
      b.name as bin_name,
      coalesce(rl.total_points, 0) as total_points,
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'waste_type_id', wt.id,
            'waste_type_name', wt.name,
            'quantity', re.quantity
          )
          order by wt.name
        ) filter (where re.id is not null),
        '[]'::jsonb
      ) as entries
    from public.recycling_logs rl
    left join public.bins_bin b on b.id = rl.bin_id
    left join public.recycling_entries re on re.recycling_log_id = rl.id
    left join public.bins_wastetype wt on wt.id = re.waste_type_id
    where rl.user_id = auth.uid()
    group by rl.id, b.name
    order by rl.created_at desc
    limit p_limit + 1
    offset p_offset
  )
  select jsonb_build_object(
    'items',  (select jsonb_agg(p2.* order by p2.day_local desc) from (select * from page limit p_limit) p2),
    'has_more', (select count(*) > p_limit from page)
  );
$$;