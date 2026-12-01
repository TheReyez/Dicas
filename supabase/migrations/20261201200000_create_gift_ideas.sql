create extension if not exists pgcrypto;

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  management_token_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index participants_name_ci_uidx
  on public.participants (lower(btrim(name)));

create table public.gift_ideas (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  gift_name text not null check (char_length(btrim(gift_name)) between 1 and 200),
  gift_url text check (
    gift_url is null
    or (
      char_length(gift_url) <= 2048
      and gift_url ~* '^https?://[^[:space:]]+$'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gift_ideas_participant_id_idx
  on public.gift_ideas (participant_id);

create index participants_name_idx
  on public.participants (name);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger participants_set_updated_at
before update on public.participants
for each row execute function public.set_updated_at();

create trigger gift_ideas_set_updated_at
before update on public.gift_ideas
for each row execute function public.set_updated_at();

create or replace function public.register_participant(
  p_name text,
  p_management_token_hash text,
  p_gifts jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_participant_id uuid;
begin
  if jsonb_typeof(p_gifts) <> 'array' then
    raise exception 'Gift ideas must be an array';
  end if;

  insert into public.participants (name, management_token_hash)
  values (btrim(p_name), p_management_token_hash)
  returning id into v_participant_id;

  insert into public.gift_ideas (participant_id, gift_name, gift_url)
  select
    v_participant_id,
    btrim(idea.gift_name),
    nullif(btrim(idea.gift_url), '')
  from jsonb_to_recordset(p_gifts) as idea(gift_name text, gift_url text);

  return jsonb_build_object('id', v_participant_id);
end;
$$;

revoke all on function public.register_participant(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.register_participant(text, text, jsonb) to service_role;

alter table public.participants enable row level security;
alter table public.gift_ideas enable row level security;

revoke all on public.participants from anon, authenticated;
revoke all on public.gift_ideas from anon, authenticated;
grant select, insert, update, delete on public.participants, public.gift_ideas to service_role;
