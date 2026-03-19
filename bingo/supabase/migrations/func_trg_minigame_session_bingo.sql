create or replace function public.trg_minigame_session_bingo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    -- total score accumulation
    if NEW.score is not null and NEW.score > 0 then
        perform update_bingo_progress(
            NEW.user_id,
            'minigame',
            'score',
            NEW.score
        );
        perform update_bingo_progress(
            NEW.user_id,
            'minigame',
            'completions',
            1
        );
    end if;


    return NEW;
end;
$$;

create trigger minigame_session_bingo_tg
after insert on public.minigame_sessions
for each row
execute function public.trg_minigame_session_bingo();
