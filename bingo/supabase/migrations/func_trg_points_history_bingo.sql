create or replace function public.trg_points_history_bingo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if NEW.points > 0 then
        perform update_bingo_progress(
            NEW.user_id,
            'points',
            'gained',
            NEW.points
        );
    end if;

    return NEW;
end;
$$;

create trigger points_history_bingo_tg
after insert on public.points_history
for each row
execute function public.trg_points_history_bingo();
