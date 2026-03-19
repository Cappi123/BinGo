select
  cron.schedule(
    'create-bingo-card',
    '0 0 1 * *', -- every first of the month
    $$
    select
      net.http_post(
          url:= (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/create-monthly-bingo-templ',
          headers:=jsonb_build_object(
            'Content-type', 'application/json',
            'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'publishable_key'),
            'x-cron-key', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_key')
          ),
          body:=concat('{"time": "', now(), '"}')::jsonb
      ) as request_id;
    $$
  );