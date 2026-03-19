DROP FUNCTION get_active_bingo_card();

create or replace function public.get_active_bingo_card()
returns jsonb
language sql
security definer
set search_path = public
as $$
with 
active_card as (
  select
    ubc.id                as user_card_id,
    ubc.user_id,
    ubc.is_winner,
    ubc.total_progress,
    ubc.is_active         as user_card_is_active,
    bc.id                 as card_id,
    bc.title,
    bc.grid_size,
    bc.start_date,
    bc.end_date,
    bc.is_active          as card_is_active
  from user_bingo_cards ubc
  join bingo_cards bc
    on bc.id = ubc.card_id
  where ubc.user_id = auth.uid()
    and ubc.is_active = true
    and bc.is_active = true
  order by bc.start_date desc
  limit 1
),
squares as (
  select
    ubs.user_card_id,
    jsonb_build_object(
      'row',           bs.row,
      'column',        bs."column",
      'category',      bs.category,
      'subcategory',   bs.subcategory,
      'description',   bs.description,
      'isFreeSpace',   bs.is_free_space,
      'target',        bs.target,
      'progress',      ubs.progress,
      'isCompleted',   ubs.is_completed,
      'completedAt',   ubs.completed_at,
      'isActive',  ubs.is_active
    ) as square_json
  from user_bingo_square ubs
  join bingo_squares bs
    on bs.id = ubs.square_id
)
select
  to_jsonb(ac.*)
  || jsonb_build_object(
       'bingoCard',
       jsonb_build_object(
         'cardId',      ac.card_id,
         'title',       ac.title,
         'gridSize',    ac.grid_size,
         'startDate',   ac.start_date,
         'endDate',     ac.end_date,
         'isActive',    ac.card_is_active,
         'squares',
         (
           select coalesce(
             jsonb_agg(sq.square_json order by (sq.square_json->>'row')::int, (sq.square_json->>'column')::int),
             '[]'::jsonb
           )
           from squares sq
           where sq.user_card_id = ac.user_card_id
         )
       )
     )
  || jsonb_build_object(
       'userCardId',        ac.user_card_id,
       'isWinner',          ac.is_winner,
       'totalProgress',     ac.total_progress,
       'isActive',          ac.user_card_is_active
     )
  - 'user_card_id'
  - 'is_winner'
  - 'total_progress'
  - 'user_card_is_active'
  - 'card_id'
  - 'title'
  - 'grid_size'
  - 'start_date'
  - 'end_date'
  - 'card_is_active'
from active_card ac;
$$;
