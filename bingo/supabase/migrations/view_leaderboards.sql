-- create leaderboard views

-- all time
CREATE OR REPLACE VIEW leaderboard_all_time WITH (security_invoker = true) AS
SELECT
  user_id,
  SUM(points) AS total_points,
  RANK() OVER (ORDER BY SUM(points) DESC) as rank
FROM points_history
WHERE deleted_at IS NULL  -- skip soft-deleted records
GROUP BY user_id
ORDER BY total_points DESC;

-- monthly
CREATE OR REPLACE VIEW leaderboard_monthly WITH (security_invoker = true) AS
SELECT
  user_id,
  date_trunc('month', created_at) AS month,
  SUM(points) AS total_points,
  RANK() OVER (ORDER BY SUM(points) DESC) as rank
FROM points_history
WHERE deleted_at IS NULL
  AND created_at >= date_trunc('month', NOW())
GROUP BY user_id, date_trunc('month', created_at)
ORDER BY total_points DESC;

-- annual
CREATE OR REPLACE VIEW leaderboard_annual WITH (security_invoker = true) AS
SELECT
  user_id,
  date_trunc('year', created_at) AS year,
  SUM(points) AS total_points,
  RANK() OVER (ORDER BY SUM(points) DESC) as rank
FROM points_history
WHERE deleted_at IS NULL
  AND created_at >= date_trunc('year', NOW())
GROUP BY user_id, date_trunc('year', created_at)
ORDER BY total_points DESC;
