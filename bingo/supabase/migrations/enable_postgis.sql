-- Enable PostGIS extension (schema name is extensions because i did it on the supabase UI at first and now we're stuck with it)
create schema if not exists "extensions";
create extension postgis with schema "extensions";
