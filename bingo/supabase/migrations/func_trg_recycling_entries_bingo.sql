create or replace function public.trg_recycling_entries_bingo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid;
    v_qty int4;
    v_subcat text;
begin
    select rl.user_id
    into v_user_id
    from recycling_logs rl
    where rl.id = NEW.recycling_log_id;

    if v_user_id is null then
        return NEW;
    end if;

    v_qty := coalesce(NEW.quantity, 1);

    v_subcat := case
        when NEW.waste_type_id = 1 then 'glass'
        when NEW.waste_type_id = 2 then 'metal'
        when NEW.waste_type_id = 3 then 'paper'
        when NEW.waste_type_id = 4 then 'plastic'
        when NEW.waste_type_id = 7 then 'lamps'

        -- e-waste bucket: 5,6,8,9,10,11
        when NEW.waste_type_id in (5,6,8,9,10,11) then 'e-waste'

        else null
    end;

    if v_subcat is not null then
        perform update_bingo_progress(
            v_user_id,
            'recycling',
            v_subcat,
            v_qty
        );
    end if;

    perform update_bingo_progress(
        v_user_id,
        'recycling',
        'any',
        v_qty
    );

    return NEW;
end;
$$;

create trigger recycling_entries_bingo_tg
after insert on public.recycling_entries
for each row
execute function public.trg_recycling_entries_bingo();
