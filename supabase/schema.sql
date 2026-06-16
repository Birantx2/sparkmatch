-- sparkmatch backend schema. Apply in the Supabase SQL editor (or: supabase db push).
-- Three tables: pairs (who), forecasts (cache + the unfolding arc), events (k-factor).

create table if not exists pairs (
  pair_key   text primary key,            -- "11-5|7-7" (a.month-a.day|b.month-b.day)
  person_a   jsonb not null,              -- { name, month, day }
  person_b   jsonb not null,
  created_by text,                        -- device/ref of the creator (attribution)
  created_at timestamptz default now()
);

-- forecasts doubles as the cache (PK lookup) AND the arc (yesterday = date - 1).
create table if not exists forecasts (
  pair_key   text not null,
  date       date not null,
  body       text not null,
  share_line text,
  signal     text,                        -- the real sky string the forecast hinged on
  score      int,
  source     text,                        -- 'groq' (we only persist real generations)
  created_at timestamptz default now(),
  primary key (pair_key, date)
);
create index if not exists forecasts_pair_date on forecasts (pair_key, date desc);

-- events: the k-factor funnel. share_sent -> teaser_view -> install_attributed.
create table if not exists events (
  id        bigint generated always as identity primary key,
  type      text not null,                -- share_sent | teaser_view | install_attributed | forecast_served
  pair_key  text,
  ref_code  text,                         -- ties a share to the install it produced
  device    text,
  ts        timestamptz default now()
);
create index if not exists events_type_ts on events (type, ts desc);
create index if not exists events_ref      on events (ref_code);

-- Lock down direct client access. The edge function uses the service role, which
-- bypasses RLS. With RLS on and no policies, anon/auth clients get nothing, so the
-- birthdays and forecasts are never readable straight from the app.
alter table pairs     enable row level security;
alter table forecasts enable row level security;
alter table events    enable row level security;

-- k-factor read (run manually or from a dashboard):
--   select
--     count(*) filter (where type = 'share_sent')          as shares,
--     count(*) filter (where type = 'install_attributed')  as installs,
--     round(
--       count(*) filter (where type = 'install_attributed')::numeric
--       / nullif(count(*) filter (where type = 'share_sent'), 0), 3
--     ) as k_factor
--   from events;

-- ---------------------------------------------------------------------------
-- Rate limiting for the PUBLIC edge functions (forecast, log-event).
-- Per-IP fixed window. The functions call rate_limit_hit() which atomically
-- upserts the counter and returns whether the request is allowed. The edge
-- helper fails OPEN if this is missing, so deploying the functions before this
-- SQL is applied is safe (just unlimited until applied).
create table if not exists rate_limits (
  bucket       text primary key,        -- "<ip>|<fn>"
  count        int not null default 0,
  window_start timestamptz not null default now()
);
alter table rate_limits enable row level security;  -- service-role only

-- Atomic increment + window roll in a single upsert. Returns true when allowed.
create or replace function rate_limit_hit(p_bucket text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
as $$
declare
  v_count int;
begin
  insert into rate_limits (bucket, count, window_start)
    values (p_bucket, 1, now())
    on conflict (bucket) do update
      set count = case
            when rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
            then 1 else rate_limits.count + 1 end,
          window_start = case
            when rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
            then now() else rate_limits.window_start end
    returning count into v_count;
  return v_count <= p_limit;
end;
$$;
