DROP FUNCTION nearby_bins_paged(double precision,double precision,double precision,integer,integer);
create or replace function nearby_bins_paged(
  in_lat           float,
  in_long          float,
  max_distance_m   float default 1000,
  page_size        int   default 10,
  page_number      int   default 0

)
returns table (
  id            public.bins_bin.id%TYPE,
  name          public.bins_bin.name%TYPE,
  lat           float,
  long          float,
  dist_meters   float,
  waste_type_ids int8[],
  waste_types   varchar[]
)
set search_path = ''
language sql
as $$
  with q as (
    select
      b.id,
      b.name,
      extensions.st_y(b.location::extensions.geometry) as lat,
      extensions.st_x(b.location::extensions.geometry) as long,
      extensions.st_distance(
        b.location,
        extensions.st_point(in_long, in_lat)::extensions.geography
      ) as dist_meters
    from public.bins_bin b
    where extensions.st_dwithin(
      b.location,
      extensions.st_point(in_long, in_lat)::extensions.geography,
      max_distance_m
    )
    order by dist_meters asc, b.id
    limit page_size
    offset page_number * page_size
  )
  select
    q.id,
    q.name,
    q.lat,
    q.long,
    q.dist_meters,
    coalesce(wt_list.waste_type_ids, '{}')::int8[] as waste_type_ids,
    coalesce(wt_list.waste_types, '{}')::varchar[] as waste_types
  from q
  left join lateral (
    select
      array_agg(distinct wt.id order by wt.id)     as waste_type_ids,
      array_agg(distinct wt.name order by wt.name) as waste_types
    from public.bins_binwastetype bwt
    join public.bins_wastetype wt on wt.id = bwt.waste_type_id
    where bwt.bin_id = q.id
  ) wt_list on true
  order by q.dist_meters asc, q.id;
$$;
