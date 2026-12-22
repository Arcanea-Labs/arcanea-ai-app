-- =============================================================================
-- Arcanea Shop Entitlements — numbered editions, owner entitlements, a public
-- hash-chained edition register and certificate verification.
--
-- Builds on the billing kernel: a paid order arrives as one 'entitlement'
-- intent inside billing_apply_event, so the signed-event receipt, the
-- entitlement, the register row and any credit grant share one transaction.
--
-- Invariants enforced here, not in application code:
--   * an edition cap is set once and can never change
--   * an edition number is held or issued to at most one order
--   * (sku, work) is owned at most once per user
--   * a paid order is recorded exactly once, keyed by '<provider>:order:<id>'
--   * a paid order that cannot receive a number is kept as 'pending_refund',
--     never retried forever and never silently dropped
--   * register rows are append-only and hash-chained
--   * users read only their own entitlements; only the service role writes
-- Apply after 20261005000001_billing_kernel and 20261010000001_billing_recovery.
-- =============================================================================

create table if not exists public.shop_editions (
  sku text not null check (length(sku) between 3 and 80),
  work_id text not null default '' check (length(work_id) <= 80),
  cap integer check (cap is null or cap > 0),
  sealed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (sku, work_id)
);

comment on table public.shop_editions is
  'One row per sellable edition series. cap is null for an open edition that is sealed by hand. cap never changes after creation.';

create table if not exists public.shop_reservations (
  id uuid primary key default gen_random_uuid(),
  sku text not null,
  work_id text not null default '',
  user_id uuid not null references auth.users(id) on delete cascade,
  edition_no integer not null check (edition_no > 0),
  status text not null default 'held'
    check (status in ('held', 'finalized', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  foreign key (sku, work_id) references public.shop_editions(sku, work_id)
);

create unique index if not exists shop_reservations_number_idx
  on public.shop_reservations (sku, work_id, edition_no)
  where status in ('held', 'finalized');

create index if not exists shop_reservations_user_idx
  on public.shop_reservations (user_id, sku, work_id);

create table if not exists public.shop_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null,
  work_id text not null default '',
  tier text not null check (length(tier) between 1 and 40),
  edition_no integer check (edition_no is null or edition_no > 0),
  order_ref text not null unique,
  status text not null default 'active'
    check (status in ('active', 'pending_refund', 'revoked')),
  license_refs text[] not null default '{}',
  certificate_id text not null unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- One live entitlement per user per work. Refunded or revoked rows do not block a repurchase.
create unique index if not exists shop_entitlements_owner_once_idx
  on public.shop_entitlements (user_id, sku, work_id)
  where status = 'active';

create index if not exists shop_entitlements_user_idx
  on public.shop_entitlements (user_id, created_at desc);

create table if not exists public.shop_register (
  seq bigint generated always as identity primary key,
  sku text not null,
  work_id text not null default '',
  edition_no integer not null,
  entitlement_id uuid not null references public.shop_entitlements(id),
  prev_hash text not null,
  hash text not null unique,
  created_at timestamptz not null default now()
);

create unique index if not exists shop_register_number_idx
  on public.shop_register (sku, work_id, edition_no);

comment on table public.shop_register is
  'Append-only, hash-chained register of issued edition numbers. hash = sha256(prev_hash|sku|work|number|entitlement|seq-time).';

alter table public.shop_editions enable row level security;
alter table public.shop_reservations enable row level security;
alter table public.shop_entitlements enable row level security;
alter table public.shop_register enable row level security;

-- Owners read their own entitlements. Everything else is service-role only.
drop policy if exists shop_entitlements_owner_select on public.shop_entitlements;
create policy shop_entitlements_owner_select on public.shop_entitlements
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.shop_editions, public.shop_reservations,
  public.shop_entitlements, public.shop_register from anon, authenticated;
grant select on public.shop_entitlements to authenticated;

-- Append-only register: no update or delete, even by accident.
create or replace function public.shop_register_immutable()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'shop_register is append-only' using errcode = '22023';
end $$;

drop trigger if exists shop_register_no_change on public.shop_register;
create trigger shop_register_no_change
  before update or delete on public.shop_register
  for each row execute function public.shop_register_immutable();

-- An edition cap is set once.
create or replace function public.shop_editions_cap_fixed()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.cap is distinct from old.cap or new.sku <> old.sku or new.work_id <> old.work_id then
    raise exception 'edition cap is fixed' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists shop_editions_cap_fixed on public.shop_editions;
create trigger shop_editions_cap_fixed
  before update on public.shop_editions
  for each row execute function public.shop_editions_cap_fixed();

-- ---------------------------------------------------------------------------
-- Reserve an edition number for checkout (15 minute hold by default).
-- ---------------------------------------------------------------------------
create or replace function public.shop_reserve_edition(
  p_sku text, p_work text, p_cap integer, p_user uuid, p_ttl_seconds integer default 900)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ed public.shop_editions;
  v_res public.shop_reservations;
  v_no integer;
begin
  if p_sku is null or p_user is null or p_ttl_seconds < 60 or p_ttl_seconds > 3600 then
    raise exception 'invalid reservation' using errcode = '22023';
  end if;
  p_work := coalesce(p_work, '');
  insert into public.shop_editions(sku, work_id, cap) values (p_sku, p_work, p_cap)
    on conflict do nothing;
  select * into v_ed from public.shop_editions where sku = p_sku and work_id = p_work for update;
  if v_ed.cap is distinct from p_cap then
    raise exception 'edition cap conflict' using errcode = '22023';
  end if;
  if v_ed.sealed_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'sealed');
  end if;
  if exists (select 1 from public.shop_entitlements
             where user_id = p_user and sku = p_sku and work_id = p_work and status = 'active') then
    return jsonb_build_object('ok', false, 'reason', 'already_owned');
  end if;

  update public.shop_reservations set status = 'expired'
    where sku = p_sku and work_id = p_work and status = 'held' and expires_at <= now();

  select * into v_res from public.shop_reservations
    where sku = p_sku and work_id = p_work and user_id = p_user and status = 'held'
    order by created_at desc limit 1;
  if found then
    update public.shop_reservations set expires_at = now() + make_interval(secs => p_ttl_seconds)
      where id = v_res.id returning * into v_res;
    return jsonb_build_object('ok', true, 'reservationId', v_res.id, 'editionNo', v_res.edition_no,
      'expiresAt', v_res.expires_at, 'resumed', true);
  end if;

  if v_ed.cap is null then
    select coalesce(max(edition_no), 0) + 1 into v_no from (
      select edition_no from public.shop_reservations
        where sku = p_sku and work_id = p_work and status in ('held', 'finalized')
      union all
      select edition_no from public.shop_register where sku = p_sku and work_id = p_work
    ) used;
  else
    select n into v_no from generate_series(1, v_ed.cap) n
      where not exists (select 1 from public.shop_reservations r
                        where r.sku = p_sku and r.work_id = p_work and r.edition_no = n
                          and r.status in ('held', 'finalized'))
        and not exists (select 1 from public.shop_register g
                        where g.sku = p_sku and g.work_id = p_work and g.edition_no = n)
      order by n limit 1;
    if v_no is null then
      return jsonb_build_object('ok', false, 'reason', 'sold_out');
    end if;
  end if;

  insert into public.shop_reservations(sku, work_id, user_id, edition_no, expires_at)
    values (p_sku, p_work, p_user, v_no, now() + make_interval(secs => p_ttl_seconds))
    returning * into v_res;
  return jsonb_build_object('ok', true, 'reservationId', v_res.id, 'editionNo', v_res.edition_no,
    'expiresAt', v_res.expires_at, 'resumed', false);
end $$;

-- ---------------------------------------------------------------------------
-- Public availability for one series (counts only, never buyers).
-- ---------------------------------------------------------------------------
create or replace function public.shop_edition_availability(p_sku text, p_work text, p_cap integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_issued integer; v_held integer; v_sealed timestamptz;
begin
  p_work := coalesce(p_work, '');
  select count(*) into v_issued from public.shop_register where sku = p_sku and work_id = p_work;
  select count(*) into v_held from public.shop_reservations
    where sku = p_sku and work_id = p_work and status = 'held' and expires_at > now();
  select sealed_at into v_sealed from public.shop_editions where sku = p_sku and work_id = p_work;
  return jsonb_build_object('issued', v_issued, 'held', v_held, 'cap', p_cap,
    'sealed', v_sealed is not null,
    'remaining', case when p_cap is null then null else greatest(p_cap - v_issued - v_held, 0) end);
end $$;

-- ---------------------------------------------------------------------------
-- Record one paid order. Idempotent on p_order_ref.
-- ---------------------------------------------------------------------------
create or replace function public.shop_grant_entitlement(
  p_user uuid, p_sku text, p_work text, p_tier text, p_order_ref text, p_reservation uuid,
  p_cap integer, p_licenses text[], p_metadata jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_existing public.shop_entitlements;
  v_ed public.shop_editions;
  v_res public.shop_reservations;
  v_no integer;
  v_status text := 'active';
  v_ent public.shop_entitlements;
  v_prev text;
  v_hash text;
  v_cert text;
  v_next_seq bigint;
begin
  if p_user is null or p_sku is null or p_order_ref is null or length(p_order_ref) = 0 or p_tier is null then
    raise exception 'invalid entitlement' using errcode = '22023';
  end if;
  p_work := coalesce(p_work, '');
  select * into v_existing from public.shop_entitlements where order_ref = p_order_ref;
  if found then
    return jsonb_build_object('applied', false, 'entitlementId', v_existing.id,
      'editionNo', v_existing.edition_no, 'status', v_existing.status,
      'certificateId', v_existing.certificate_id);
  end if;

  insert into public.shop_editions(sku, work_id, cap) values (p_sku, p_work, p_cap) on conflict do nothing;
  select * into v_ed from public.shop_editions where sku = p_sku and work_id = p_work for update;
  if v_ed.cap is distinct from p_cap then
    raise exception 'edition cap conflict' using errcode = '22023';
  end if;

  -- A numbered or open edition issues a number; a kit or license has none.
  if p_cap is not null or exists (select 1 from public.shop_reservations where sku = p_sku and work_id = p_work) then
    if p_reservation is not null then
      select * into v_res from public.shop_reservations
        where id = p_reservation and user_id = p_user and sku = p_sku and work_id = p_work
          and status in ('held', 'expired');
      if found and not exists (
        select 1 from public.shop_register g
          where g.sku = p_sku and g.work_id = p_work and g.edition_no = v_res.edition_no
      ) and not exists (
        select 1 from public.shop_reservations r
          where r.sku = p_sku and r.work_id = p_work and r.edition_no = v_res.edition_no
            and r.status in ('held', 'finalized') and r.id <> v_res.id
      ) then
        v_no := v_res.edition_no;
        update public.shop_reservations set status = 'finalized' where id = v_res.id;
      end if;
    end if;
    if v_no is null then
      if p_cap is null then
        select coalesce(max(edition_no), 0) + 1 into v_no from public.shop_register
          where sku = p_sku and work_id = p_work;
      else
        select n into v_no from generate_series(1, p_cap) n
          where not exists (select 1 from public.shop_reservations r
                            where r.sku = p_sku and r.work_id = p_work and r.edition_no = n
                              and r.status in ('held', 'finalized'))
            and not exists (select 1 from public.shop_register g
                            where g.sku = p_sku and g.work_id = p_work and g.edition_no = n)
          order by n limit 1;
      end if;
    end if;
    if v_no is null or v_ed.sealed_at is not null then
      -- Paid but no number is left: keep the order for a human refund, never retry forever.
      v_no := null;
      v_status := 'pending_refund';
    end if;
  end if;

  -- An already-owned work paid twice also goes to refund rather than failing the webhook.
  if v_status = 'active' and exists (
    select 1 from public.shop_entitlements
      where user_id = p_user and sku = p_sku and work_id = p_work and status = 'active') then
    v_status := 'pending_refund';
    v_no := null;
  end if;

  v_cert := 'cert_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 24);
  insert into public.shop_entitlements(user_id, sku, work_id, tier, edition_no, order_ref, status,
      license_refs, certificate_id, metadata)
    values (p_user, p_sku, p_work, p_tier, v_no, p_order_ref, v_status,
      coalesce(p_licenses, '{}'), v_cert, coalesce(p_metadata, '{}'::jsonb))
    returning * into v_ent;

  if v_no is not null then
    perform pg_advisory_xact_lock(hashtextextended('shop_register', 0));
    select hash into v_prev from public.shop_register order by seq desc limit 1;
    v_prev := coalesce(v_prev, repeat('0', 64));
    select coalesce(max(seq), 0) + 1 into v_next_seq from public.shop_register;
    v_hash := encode(sha256(convert_to(
      v_prev || '|' || p_sku || '|' || p_work || '|' || v_no::text || '|' || v_ent.id::text || '|' || v_next_seq::text,
      'UTF8')), 'hex');
    insert into public.shop_register(sku, work_id, edition_no, entitlement_id, prev_hash, hash)
      values (p_sku, p_work, v_no, v_ent.id, v_prev, v_hash);
  end if;

  return jsonb_build_object('applied', true, 'entitlementId', v_ent.id, 'editionNo', v_no,
    'status', v_status, 'certificateId', v_cert);
end $$;

-- ---------------------------------------------------------------------------
-- Public-safe certificate lookup. Never returns the owner.
-- ---------------------------------------------------------------------------
create or replace function public.shop_verify_certificate(p_certificate text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_ent public.shop_entitlements; v_reg public.shop_register;
begin
  select * into v_ent from public.shop_entitlements where certificate_id = p_certificate;
  if not found then return jsonb_build_object('found', false); end if;
  select * into v_reg from public.shop_register where entitlement_id = v_ent.id;
  return jsonb_build_object(
    'found', true, 'certificateId', v_ent.certificate_id, 'sku', v_ent.sku, 'workId', v_ent.work_id,
    'tier', v_ent.tier, 'editionNo', v_ent.edition_no, 'status', v_ent.status,
    'licenseRefs', to_jsonb(v_ent.license_refs), 'issuedAt', v_ent.created_at,
    'registerHash', v_reg.hash, 'registerPrevHash', v_reg.prev_hash, 'registerSeq', v_reg.seq);
end $$;

-- ---------------------------------------------------------------------------
-- billing_apply_event: unchanged body plus an 'entitlement' intent.
-- Replaces the function defined in 20261010000001_billing_recovery.sql.
-- ---------------------------------------------------------------------------
create or replace function public.billing_apply_event(p_id text,p_type text,p_payload jsonb,p_intents jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event public.billing_events; v_intent jsonb; v_count integer := 0;
  v_user uuid; v_at timestamptz; v_account public.billing_accounts;
begin
  if p_id is null or length(p_id)=0 or length(p_id)>200 or p_intents is null or jsonb_typeof(p_intents) <> 'array' then
    raise exception 'invalid event' using errcode='22023';
  end if;
  if (p_type='order.paid' or p_type like 'subscription.%') and jsonb_array_length(p_intents)=0 then
    raise exception 'required fulfillment intent missing' using errcode='22023';
  end if;
  if p_type='order.refunded' then raise exception 'refund reconciliation required' using errcode='22023'; end if;
  insert into public.billing_events(id,type,payload) values(p_id,p_type,p_payload) on conflict do nothing;
  select * into v_event from public.billing_events where id=p_id for update;
  if v_event.type <> p_type or v_event.payload <> p_payload then raise exception 'event identity conflict' using errcode='22023'; end if;
  if v_event.processed_at is not null and v_event.error is null then return jsonb_build_object('duplicate',true,'applied',0); end if;
  for v_intent in select value from jsonb_array_elements(p_intents) loop
    if v_intent->>'kind'='grant' then
      perform public.billing_grant_credits((v_intent->>'userId')::uuid,(v_intent->>'amount')::integer,
        v_intent->>'grantKind',v_intent->>'reference',coalesce(v_intent->'metadata','{}'::jsonb));
    elsif v_intent->>'kind'='entitlement' then
      perform public.shop_grant_entitlement((v_intent->>'userId')::uuid, v_intent->>'sku', v_intent->>'workId',
        v_intent->>'tier', v_intent->>'reference', nullif(v_intent->>'reservationId','')::uuid,
        nullif(v_intent->>'cap','')::integer,
        coalesce(array(select jsonb_array_elements_text(coalesce(v_intent->'licenseRefs','[]'::jsonb))), '{}'),
        coalesce(v_intent->'metadata','{}'::jsonb));
    elsif v_intent->>'kind'='setPlan' then
      v_user := (v_intent->>'userId')::uuid;
      v_at := (v_intent->>'occurredAt')::timestamptz;
      if v_at is null then raise exception 'event version missing' using errcode='22023'; end if;
      insert into public.billing_accounts(user_id) values(v_user) on conflict do nothing;
      select * into v_account from public.billing_accounts where user_id=v_user for update;
      if v_account.polar_event_at is not null and v_at <= v_account.polar_event_at then continue; end if;
      if v_account.polar_subscription_id is not null and v_account.polar_subscription_id <> v_intent->>'polarSubscriptionId' then
        raise exception 'subscription identity requires reconciliation' using errcode='22023';
      end if;
      perform public.billing_set_plan((v_intent->>'userId')::uuid,v_intent->>'plan',v_intent->>'status',
        v_intent->>'polarCustomerId',v_intent->>'polarSubscriptionId',v_intent->>'polarProductId',
        (v_intent->>'currentPeriodEnd')::timestamptz,coalesce((v_intent->>'cancelAtPeriodEnd')::boolean,false));
      update public.billing_accounts set polar_event_at=v_at where user_id=v_user;
    else raise exception 'unknown intent' using errcode='22023'; end if;
    v_count := v_count+1;
  end loop;
  update public.billing_events set processed_at=now(),error=null where id=p_id;
  return jsonb_build_object('duplicate',false,'applied',v_count);
end $$;

revoke all on function public.shop_reserve_edition(text,text,integer,uuid,integer),
  public.shop_edition_availability(text,text,integer),
  public.shop_grant_entitlement(uuid,text,text,text,text,uuid,integer,text[],jsonb),
  public.shop_verify_certificate(text),
  public.billing_apply_event(text,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.shop_reserve_edition(text,text,integer,uuid,integer),
  public.shop_edition_availability(text,text,integer),
  public.shop_grant_entitlement(uuid,text,text,text,text,uuid,integer,text[],jsonb),
  public.shop_verify_certificate(text),
  public.billing_apply_event(text,text,jsonb,jsonb) to service_role;
