create or replace function public.bins_in_bbox(
  min_lat double precision,
  max_lat double precision,
  min_long double precision,
  max_long double precision,
  user_lat double precision default null,
  user_long double precision default null
)
returns table (
  dist_meters double precision,
  id uuid,
  lat double precision,
  long double precision,
  name text,
  waste_type_ids int8[],
  waste_types text[]
)
language sql stable
as $$
  with bbox as (
    select
      min_lat,
      max_lat,
      min_long,
      max_long,
      (min_lat + max_lat) / 2.0 as center_lat,
      (min_long + max_long) / 2.0 as center_long
  ),
  base as (
    select
      b.id,
      b.latitude    as lat,
      b.longitude   as long,
      b.name,
      b.location,
      bw.waste_type_id,
      w.name        as waste_type_name
    from bins_bin b
    left join bins_binwastetype bw
      on b.id = bw.bin_id
    left join bins_wastetype w
      on bw.waste_type_id = w.id
    cross join bbox bb
    where
      b.is_active = true
      and b.latitude  between bb.min_lat  and bb.max_lat
      and b.longitude between bb.min_long and bb.max_long
  ),
  grouped as (
    select
      base.id,
      base.lat,
      base.long,
      base.name,
      base.location,
      array_agg(distinct base.waste_type_id)    as waste_type_ids,
      array_agg(distinct base.waste_type_name)  as waste_types
    from base
    group by base.id, base.lat, base.long, base.name, base.location
  ),
  with_distance as (
    select
      ST_DistanceSphere(
        -- Use bin coordinates (if location column isn’t a geometry)
        ST_MakePoint(g.long, g.lat),
        -- Fallback to bbox center if user_lat/user_long are null
        ST_MakePoint(
          coalesce(user_long, bb.center_long),
          coalesce(user_lat,  bb.center_lat)
        )
      ) as dist_meters,
      g.id,
      g.lat,
      g.long,
      g.name,
      g.waste_type_ids,
      g.waste_types
    from grouped g
    cross join bbox bb
  )
  select
    dist_meters,
    id,
    lat,
    long,
    name,
    coalesce(waste_type_ids, '{}')  as waste_type_ids,
    coalesce(waste_types,   '{}')   as waste_types
  from with_distance
  order by dist_meters
  limit 2000;
$$;
