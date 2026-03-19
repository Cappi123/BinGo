
DROP FUNCTION IF EXISTS add_points_history_generic() CASCADE;

CREATE OR REPLACE FUNCTION add_points_history_generic()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
  DECLARE
    points_value INT;
    action_type VARCHAR;
    description_text TEXT;
    event_points INT;
    event_name_var VARCHAR;
  BEGIN
    -- Determine points and action type based on which table triggered this
    CASE TG_TABLE_NAME
      WHEN 'recycling_logs' THEN
        points_value := NEW.total_points;
        action_type := 'recycling_log';
        description_text := 'Points awarded for recycling';
        
      WHEN 'events_eventregistration' THEN
        -- Only proceed if attendance is TRUE
        IF NEW.attendance = TRUE THEN
          -- Get points from event table
          SELECT points_awarded, name
          INTO event_points, event_name_var
          FROM events_event
          WHERE id = NEW.event_id;
          
          points_value := event_points;
          action_type := 'event_attendance';
          description_text := 'Points awarded for attending event: ' || COALESCE(event_name_var, 'Unknown Event');
        ELSE
          RETURN NEW;  -- Exit if attendance is not true
        END IF;
        
      WHEN 'minigame_sessions' THEN
        points_value := NEW.points_awarded;
        action_type := 'minigame_completion';
        description_text := 'Points awarded for completing minigame';
        
      ELSE
        RAISE EXCEPTION 'Unexpected table: %', TG_TABLE_NAME;
    END CASE;
    
    -- Insert into points_history
    INSERT INTO points_history (
      user_id,
      points,
      action,
      related_object_id,
      description,
      created_at,
      updated_at,
      is_active
    )
    VALUES (
      NEW.user_id,
      points_value,
      action_type,
      NEW.id::text,
      description_text,
      NOW(),
      NOW(),
      TRUE
    );
    
    RETURN NEW;
  END;
$$;

-- Create triggers using the generic function
DROP TRIGGER IF EXISTS trg_points_recycling ON recycling_logs;
CREATE TRIGGER trg_points_recycling
AFTER INSERT ON recycling_logs
FOR EACH ROW
EXECUTE FUNCTION add_points_history_generic();

DROP TRIGGER IF EXISTS trg_points_event_insert ON events_eventregistration;
CREATE TRIGGER trg_points_event_insert
AFTER INSERT ON events_eventregistration
FOR EACH ROW
EXECUTE FUNCTION add_points_history_generic();

DROP TRIGGER IF EXISTS trg_points_event_update ON events_eventregistration;
CREATE TRIGGER trg_points_event_update
AFTER UPDATE OF attendance ON events_eventregistration
FOR EACH ROW
WHEN (OLD.attendance = FALSE AND NEW.attendance = TRUE)
EXECUTE FUNCTION add_points_history_generic();

DROP TRIGGER IF EXISTS trg_points_minigame ON minigame_sessions;
CREATE TRIGGER trg_points_minigame
AFTER INSERT ON minigame_sessions
FOR EACH ROW
EXECUTE FUNCTION add_points_history_generic();
