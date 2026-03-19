do $$
declare
    r_user_id uuid;
begin
    for r_user_id in
        with active_card as (
            select id, start_date, end_date
            from bingo_cards
            where is_active = true
              and now() >= start_date
              and now() <  end_date
            limit 1
        ),
        users_from_points as (
            select distinct ph.user_id
            from points_history ph, active_card ac
            where ph.created_at >= ac.start_date
              and ph.created_at <  ac.end_date
        ),
        users_from_events as (
            select distinct er.user_id
            from events_eventregistration er, active_card ac
            where er.updated_at >= ac.start_date
              and er.updated_at <  ac.end_date
        ),
        users_from_recycling as (
            select distinct rl.user_id
            from recycling_logs rl, active_card ac
            where rl.created_at >= ac.start_date
              and rl.created_at <  ac.end_date
        ),
        union_all_users as (
            select user_id from users_from_points
            union
            select user_id from users_from_events
            union
            select user_id from users_from_recycling
        )
        select user_id from union_all_users
    loop
        RAISE NOTICE 'Backfilling bingo for user_id: %', r_user_id;
        perform backfill_user_bingo_progress(r_user_id);
    end loop;
end $$;
