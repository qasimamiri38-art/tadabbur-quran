alter table public.prayer_push_devices
  add column if not exists prayer_schedule jsonb not null default '{}'::jsonb;

comment on column public.prayer_push_devices.prayer_schedule is
  'Date-keyed prayer times only (YYYY-MM-DD => five prayer times); no coordinates are stored.';
