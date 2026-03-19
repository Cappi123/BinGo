create or replace function public.backfill_user_bingo_progress(in_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_card_id uuid;
    v_card_start   timestamptz;
    v_card_end     timestamptz;

    v_points_gained numeric;
    v_events_attended numeric;
    v_minigame_score numeric;
    v_minigame_completions numeric;

    rec_recycle record; -- for looping recycling categories
begin
    -- 0. make sure the user has an active bingo card + squares
    perform ensure_user_bingo_card(in_user_id);

    -- 1. get that user's active bingo card and the active window
    select
        ubc.id,
        bc.start_date,
        bc.end_date
    into
        v_user_card_id,
        v_card_start,
        v_card_end
    from user_bingo_cards ubc
    join bingo_cards bc on bc.id = ubc.card_id
    where ubc.user_id   = in_user_id
      and ubc.is_active = true
      and bc.is_active  = true
      and now() >= bc.start_date
      and now() <  bc.end_date
    limit 1;

    if v_user_card_id is null then
        -- user has no active card, nothing to backfill
        return;
    end if;

    --------------------------------------------------------------------
    -- POINTS: category='points', subcategory='gained'
    -- sum of positive deltas in this card window
    --------------------------------------------------------------------
    select coalesce(sum(ph.points), 0)
    into v_points_gained
    from points_history ph
    where ph.user_id = in_user_id
      and ph.points > 0
      and ph.created_at >= v_card_start
      and ph.created_at <  v_card_end;

    if v_points_gained > 0 then
        perform update_bingo_progress(
            in_user_id,
            'points',
            'gained',
            v_points_gained
        );
    end if;

    --------------------------------------------------------------------
    -- EVENT ATTENDANCE: category='event', subcategory='attendance'
    -- count of events where attendance=true within window
    --------------------------------------------------------------------
    select coalesce(count(*), 0)
    into v_events_attended
    from events_eventregistration er
    where er.user_id = in_user_id
      and er.attendance = true
      and er.updated_at >= v_card_start
      and er.updated_at <  v_card_end;

    if v_events_attended > 0 then
        perform update_bingo_progress(
            in_user_id,
            'event',
            'attendance',
            v_events_attended
        );
    end if;

    --------------------------------------------------------------------
    -- MINIGAME SCORE: category='minigame', subcategory='score'
    -- total score in window
    --------------------------------------------------------------------
    select coalesce(sum(ms.score), 0)
    into v_minigame_score
    from minigame_session ms
    where ms.user_id = in_user_id
      and ms.created_at >= v_card_start
      and ms.created_at <  v_card_end;

    if v_minigame_score > 0 then
        perform update_bingo_progress(
            in_user_id,
            'minigame',
            'score',
            v_minigame_score
        );
    end if;

    --------------------------------------------------------------------
    -- MINIGAME COMPLETIONS: category='minigame', subcategory='completions'
    -- count of completed=true in window
    --------------------------------------------------------------------
    select coalesce(count(*), 0)
    into v_minigame_completions
    from minigame_session ms2
    where ms2.user_id = in_user_id
      and ms2.completed = true
      and ms2.created_at >= v_card_start
      and ms2.created_at <  v_card_end;

    if v_minigame_completions > 0 then
        perform update_bingo_progress(
            in_user_id,
            'minigame',
            'completions',
            v_minigame_completions
        );
    end if;

    --------------------------------------------------------------------
    -- RECYCLING: category='recycling'
    -- We need to aggregate by subcategory ('glass','metal','paper','plastic','lamps','e-waste','any')
    -- using your waste_type_id -> subcategory mapping.
    --
    -- Strategy:
    --   Build a per-subcategory sum of quantity
    --   Then loop through results and call update_bingo_progress for each.
    --------------------------------------------------------------------

    for rec_recycle in
        with entries_with_subcat as (
            select
                rl.user_id,
                re.quantity,
                case
                    when re.waste_type_id = 1 then 'glass'
                    when re.waste_type_id = 2 then 'metal'
                    when re.waste_type_id = 3 then 'paper'
                    when re.waste_type_id = 4 then 'plastic'
                    when re.waste_type_id = 7 then 'lamps'
                    when re.waste_type_id in (5,6,8,9,10,11) then 'e-waste'
                    else null
                end as subcat
            from recycling_entries re
            join recycling_logs rl
              on rl.id = re.recycling_log_id
            where rl.user_id = in_user_id
              and rl.created_at >= v_card_start
              and rl.created_at <  v_card_end
        ),
        agg_subcat as (
            -- sum quantity per subcategory
            select
                subcat,
                sum(coalesce(quantity,1))::numeric as total_qty
            from entries_with_subcat
            where subcat is not null
            group by subcat
        ),
        agg_any as (
            -- sum quantity overall, regardless of subcat
            select
                'any'::text as subcat,
                sum(coalesce(re.quantity,1))::numeric as total_qty
            from recycling_entries re
            join recycling_logs rl
              on rl.id = re.recycling_log_id
            where rl.user_id = in_user_id
              and rl.created_at >= v_card_start
              and rl.created_at <  v_card_end
        )
        select * from agg_subcat
        union all
        select * from agg_any
    loop
        if rec_recycle.total_qty > 0 then
            perform update_bingo_progress(
                in_user_id,
                'recycling',
                rec_recycle.subcat,
                rec_recycle.total_qty
            );
        end if;
    end loop;

end;
$$;
