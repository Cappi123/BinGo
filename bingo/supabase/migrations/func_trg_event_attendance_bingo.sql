create or replace function public.trg_event_attendance_bingo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    -- Give +1 for attending one event
    perform update_bingo_progress(
        NEW.user_id,
        'event',
        'attendance',
        1
    );

    return NEW;
end;
$$;

create trigger event_attendance_bingo_tg
after update on public.events_eventregistration
for each row
when (
    NEW.attendance = true
    and coalesce(OLD.attendance, false) = false
)
execute function public.trg_event_attendance_bingo();
