create or replace function public.ensure_user_bingo_card(in_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    current_card_id uuid;
    existing_user_card_id uuid;
begin
    -- 1. get the current active bingo card for this month
    select bc.id
    into current_card_id
    from bingo_cards bc
    where bc.is_active = true
      and now() >= bc.start_date
      and now() <  bc.end_date
    order by bc.start_date desc
    limit 1;

    if current_card_id is null then
        raise exception 'No active bingo card found for current time';
    end if;

    -- 2. see if the user already has a user_bingo_cards row for this card
    select ubc.id
    into existing_user_card_id
    from user_bingo_cards ubc
    where ubc.user_id = in_user_id
      and ubc.card_id = current_card_id
      and ubc.is_active = true
    limit 1;

    if existing_user_card_id is not null then
        -- already provisioned for this month, just return it
        return existing_user_card_id;
    end if;

    -- 3. create the user_bingo_cards row
    insert into user_bingo_cards (
        is_active,
        enrolled_at,
        total_progress,
        is_winner,
        card_id,
        user_id,
        points_awarded
    )
    values (
        true,
        now(),
        0,
        false,
        current_card_id,
        in_user_id,
        0
    )
    returning id
    into existing_user_card_id;

    -- 4. create 1 row in user_bingo_square per bingo_squares template row
    insert into user_bingo_square (
        is_active,
        progress,
        is_completed,
        completed_at,
        square_id,
        user_card_id,
        target,
        row,
        "column"
    )
    select
        true                   as is_active,
        0                      as progress,
        false                  as is_completed,
        null                   as completed_at,
        bs.id                  as square_id,
        existing_user_card_id  as user_card_id,
        bs.target              as target,
        bs.row                 as row,
        bs."column"            as "column"
    from bingo_squares bs
    where bs.card_id = current_card_id
    order by bs.row, bs.column;

    -- 4b. mark the free square as completed
    update user_bingo_square ubs
    set
        is_completed = true,
        progress = target,
        completed_at = now()
    where
        ubs.user_card_id = existing_user_card_id
        and ubs.row = 3
        and ubs."column" = 3;

    -- 5. return the new user card id
    return existing_user_card_id;
end;
$$;

-- Allow calling it from the client (optional, depends on RLS)
grant execute on function public.ensure_user_bingo_card(uuid) to anon, authenticated;
