DROP FUNCTION IF EXISTS public.fetch_events_range_days_paginated(
  p_limit int,
  p_offset int,
  p_days_past int,
  p_days_future int
);

CREATE OR REPLACE FUNCTION public.fetch_events_range_days_paginated(
  p_limit int DEFAULT 10,
  p_offset int DEFAULT 0,
  p_days_past int DEFAULT 7,
  p_days_future int DEFAULT 30
)
RETURNS jsonb
LANGUAGE sql
AS $$
WITH page AS (
    SELECT e.*,
           COUNT(r.id) AS current_participants
    FROM events_event e
    LEFT JOIN events_eventregistration r ON r.event_id = e.id
    WHERE
      -- Expired events in the past week
      (e.end_date IS NOT NULL AND e.end_date >= now() - (p_days_past || ' days')::interval AND e.end_date < now())
      -- Ongoing events
      OR (e.start_date <= now() AND e.end_date >= now())
      -- Upcoming events within next p_days_future
      OR (e.start_date >= now() AND e.start_date <= now() + (p_days_future || ' days')::interval)
    GROUP BY e.id
    ORDER BY e.start_date
    LIMIT p_limit + 1
    OFFSET p_offset
)
SELECT jsonb_build_object(
    'items',  (SELECT jsonb_agg(p2.* ORDER BY start_date) FROM (SELECT * FROM page LIMIT p_limit) p2),
    'has_more', (SELECT count(*) > p_limit FROM page)
);
$$;
