create or replace function public.update_bingo_progress(
    in_user_id      uuid,
    in_category     text,
    in_subcategory  text,
    in_value        numeric  -- how much to add
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_card_id uuid;
begin
    perform ensure_user_bingo_card(in_user_id);

    select ubc.id
    into v_user_card_id
    from user_bingo_cards ubc
    join bingo_cards bc on bc.id = ubc.card_id
    where ubc.user_id   = in_user_id
      and ubc.is_active = true
      and bc.is_active  = true
      and now() >= bc.start_date
      and now() <  bc.end_date
    limit 1;

    if v_user_card_id is null then
        return;
    end if;

    update user_bingo_square ubs
    set
        progress = least(
            ubs.target,
            coalesce(ubs.progress, 0) + in_value
        ),
        is_completed = coalesce(ubs.is_completed, false)
            or (coalesce(ubs.progress, 0) + in_value) >= ubs.target
    from bingo_squares bs
    where ubs.user_card_id = v_user_card_id
      and ubs.square_id    = bs.id
      and bs.category      = in_category
      and bs.subcategory   = in_subcategory
      and ubs.is_completed = false;
end;
$$;
