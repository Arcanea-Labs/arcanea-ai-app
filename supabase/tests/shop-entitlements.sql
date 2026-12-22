-- Disposable PostgreSQL fixture. Never run against the product database.
\set ON_ERROR_STOP on
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role bypassrls; end if;
end $$;
grant usage on schema public to anon,authenticated,service_role;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated,service_role;
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003'),('00000000-0000-0000-0000-000000000004');
\ir ../migrations/20261005000001_billing_kernel.sql
\ir ../migrations/20261010000001_billing_recovery.sql
\ir ../migrations/20261222000001_shop_entitlements.sql

do $$
declare
  a uuid := '00000000-0000-0000-0000-000000000001';
  b uuid := '00000000-0000-0000-0000-000000000002';
  c uuid := '00000000-0000-0000-0000-000000000003';
  d uuid := '00000000-0000-0000-0000-000000000004';
  r jsonb; r2 jsonb; ra jsonb; rb jsonb; rc jsonb; n integer; cert text;
begin
  -- Reservation hands out the lowest free number and is idempotent per buyer.
  ra := public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',2,a);
  rb := public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',2,b);
  if (ra->>'editionNo')::int <> 1 or (rb->>'editionNo')::int <> 2 then raise exception 'numbers not sequential'; end if;
  r := public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',2,a);
  if (r->>'editionNo')::int <> 1 or not (r->>'resumed')::boolean then raise exception 'reservation not idempotent'; end if;
  rc := public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',2,c);
  if rc->>'reason' <> 'sold_out' then raise exception 'cap not enforced on reserve: %', rc; end if;
  begin
    perform public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',3,c);
    raise exception 'cap change accepted';
  exception when sqlstate '22023' then null; end;

  -- Paid order consumes the reserved number and appends the register.
  r := public.billing_apply_event('evt_1','order.paid','{"o":1}'::jsonb, jsonb_build_array(jsonb_build_object(
    'kind','entitlement','userId',a,'sku','ARC-HOPE-ARCHIVE','workId','goh-01','tier','archive',
    'reference','polar:order:1','reservationId',ra->>'reservationId','cap',2,
    'licenseRefs',jsonb_build_array('arcanea.personal.v0'),'metadata','{}'::jsonb)));
  if (r->>'applied')::int <> 1 then raise exception 'entitlement not applied: %', r; end if;
  select edition_no, certificate_id into n, cert from public.shop_entitlements where order_ref='polar:order:1';
  if n <> 1 then raise exception 'wrong number %', n; end if;
  if (select count(*) from public.shop_register where sku='ARC-HOPE-ARCHIVE')<>1 then raise exception 'register row missing'; end if;

  -- Redelivery of the same event and of the same order under a new event id are both no-ops.
  r := public.billing_apply_event('evt_1','order.paid','{"o":1}'::jsonb, '[{"kind":"grant","userId":"00000000-0000-0000-0000-000000000001","amount":1,"grantKind":"grant","reference":"x"}]'::jsonb);
  if not (r->>'duplicate')::boolean then raise exception 'event not deduplicated'; end if;
  r := public.shop_grant_entitlement(a,'ARC-HOPE-ARCHIVE','goh-01','archive','polar:order:1',null,2,'{}','{}');
  if (r->>'applied')::boolean then raise exception 'order applied twice'; end if;
  if (select count(*) from public.shop_entitlements where order_ref='polar:order:1')<>1 then raise exception 'duplicate entitlement'; end if;

  -- Second buyer takes number 2. A third paid order has no number left: pending_refund, not an error.
  r := public.shop_grant_entitlement(b,'ARC-HOPE-ARCHIVE','goh-01','archive','polar:order:2',(rb->>'reservationId')::uuid,2,'{}','{}');
  if (r->>'editionNo')::int <> 2 or r->>'status' <> 'active' then raise exception 'second buyer wrong: %', r; end if;
  r := public.shop_grant_entitlement(c,'ARC-HOPE-ARCHIVE','goh-01','archive','polar:order:3',null,2,'{}','{}');
  if r->>'status' <> 'pending_refund' or r->'editionNo' <> 'null'::jsonb then raise exception 'oversell not parked: %', r; end if;
  if (select count(*) from public.shop_register where sku='ARC-HOPE-ARCHIVE')<>2 then raise exception 'register oversold'; end if;

  -- A buyer who already owns the work and pays again is parked for refund, not issued a second number.
  r := public.shop_grant_entitlement(a,'ARC-HOPE-ARCHIVE','goh-01','archive','polar:order:4',null,2,'{}','{}');
  if r->>'status' <> 'pending_refund' then raise exception 'double ownership issued: %', r; end if;
  r := public.shop_reserve_edition('ARC-HOPE-ARCHIVE','goh-01',2,a);
  if r->>'reason' <> 'already_owned' then raise exception 'owner can reserve again'; end if;

  -- Expired holds free their number.
  ra := public.shop_reserve_edition('ARC-HOPE-FOLIO','goh-02',3,a);
  update public.shop_reservations set expires_at = now() - interval '1 minute' where id = (ra->>'reservationId')::uuid;
  rb := public.shop_reserve_edition('ARC-HOPE-FOLIO','goh-02',3,b);
  if (rb->>'editionNo')::int <> 1 then raise exception 'expired hold not released: %', rb; end if;

  -- Kits issue no number and still dedupe on the order.
  r := public.shop_grant_entitlement(d,'ARC-WORLD-001','','kit','polar:order:5',null,null,'{arcanea.personal.v0}','{}');
  if r->'editionNo' <> 'null'::jsonb or r->>'status' <> 'active' then raise exception 'kit wrong: %', r; end if;

  -- Verification is public-safe: no owner, correct number and chain.
  r := public.shop_verify_certificate(cert);
  if not (r->>'found')::boolean or (r->>'editionNo')::int <> 1 then raise exception 'verify failed: %', r; end if;
  if r::text like '%' || a::text || '%' then raise exception 'verify leaks owner'; end if;
  if (public.shop_verify_certificate('cert_nope')->>'found')::boolean then raise exception 'unknown cert found'; end if;
  if (select prev_hash from public.shop_register where edition_no=2 and sku='ARC-HOPE-ARCHIVE')
     <> (select hash from public.shop_register where edition_no=1 and sku='ARC-HOPE-ARCHIVE') then raise exception 'hash chain broken'; end if;

  -- Existing intents still work after the replaced function.
  r := public.billing_apply_event('evt_g','order.paid','{"g":1}'::jsonb, jsonb_build_array(jsonb_build_object(
    'kind','grant','userId',a,'amount',500,'grantKind','purchase','reference','polar:order:g','metadata','{}'::jsonb)));
  if (r->>'applied')::int <> 1 then raise exception 'credit grant regressed'; end if;
  begin
    perform public.billing_apply_event('evt_bad','order.paid','{}'::jsonb,'[{"kind":"mint"}]'::jsonb);
    raise exception 'unknown intent accepted';
  exception when sqlstate '22023' then null; end;
end $$;

-- Register is append-only.
do $$ begin
  begin update public.shop_register set hash='x'; raise exception 'register updated'; exception when sqlstate '22023' then null; end;
  begin delete from public.shop_register; raise exception 'register deleted'; exception when sqlstate '22023' then null; end;
end $$;

-- Row security: owners read only their own entitlements; nobody else writes.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$ begin
  if (select count(*) from public.shop_entitlements) <> (select count(*) from public.shop_entitlements where user_id='00000000-0000-0000-0000-000000000001') then raise exception 'rls leak'; end if;
  begin insert into public.shop_entitlements(user_id,sku,tier,order_ref,certificate_id) values('00000000-0000-0000-0000-000000000001','X','t','o','c'); raise exception 'user wrote entitlement'; exception when insufficient_privilege then null; end;
  begin perform * from public.shop_register; raise exception 'user read register'; exception when insufficient_privilege then null; end;
  begin perform public.shop_grant_entitlement('00000000-0000-0000-0000-000000000001','S','','t','o',null,null,'{}','{}'); raise exception 'user called grant'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'shop entitlements ok' as result;
