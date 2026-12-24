-- DRAFT, NOT APPLIED (24 Dec 2026). Applying this to production needs Jay's own typed go, separate from any merge.
-- Paid digital orders that are delivered automatically (ADR-20261224-BUILD-LEADCAPTURE). First product: PR1B.
-- One row per payment code. The browser that made the order proves itself with its random submission key; an email link
-- proves itself with a random token. Neither opens a file: a file needs a grant, and a grant needs a one-time code sent to the
-- purchase email. Access lasts 24 hours from that email. Only SHA-256 hashes of keys, tokens, codes, grants and tickets are kept.
-- The server reaches this table only through the definer functions below: no role has table privileges.
-- Rollback: 20261224000001_digital_orders_down.sql.

create table public.je_digital_orders (
  code            text        primary key check (code ~ '^PR[A-Z0-9]{2}-[A-Z0-9]{6}$'),
  product         text        not null check (product ~ '^[a-z0-9-]{3,80}$'),
  amount_vnd      integer     not null check (amount_vnd > 0),
  key_hash        text        check (key_hash ~ '^[0-9a-f]{64}$'),
  token_hashes    text[]      not null default '{}',
  buyer_email     text        check (char_length(buyer_email) between 3 and 254),
  buyer_name      text        check (char_length(buyer_name) <= 120),
  paid_at         timestamptz,
  receipt_state   text        not null default 'none' check (receipt_state in ('none','sending','sent')),
  receipt_claimed timestamptz,
  receipt_sent_at timestamptz,
  access_until    timestamptz,
  otp_hash        text        check (otp_hash ~ '^[0-9a-f]{64}$'),
  otp_expires     timestamptz,
  otp_tries       integer     not null default 0,
  checked_at      timestamptz,
  alerted_receipt timestamptz,
  alerted_download timestamptz,
  created_at      timestamptz not null default now()
);
-- Proof that a buyer entered the right code: opens the file list until access ends.
create table public.je_digital_grants (
  grant_hash text primary key check (grant_hash ~ '^[0-9a-f]{64}$'),
  code       text not null references public.je_digital_orders (code) on delete cascade,
  expires    timestamptz not null
);
create index je_digital_grants_code on public.je_digital_grants (code);
-- One file, five minutes. Three uses, because phones may ask for the same file again.
create table public.je_digital_tickets (
  ticket_hash text primary key check (ticket_hash ~ '^[0-9a-f]{64}$'),
  code        text not null references public.je_digital_orders (code) on delete cascade,
  file        integer not null check (file between 0 and 19),
  expires     timestamptz not null,
  uses        integer not null default 0,
  created_at  timestamptz not null default now()
);
create index je_digital_tickets_code on public.je_digital_tickets (code, created_at);
-- What happened to each order. Holds the order code, never an email, name, code, token or address.
create table public.je_digital_events (
  id      bigint generated always as identity primary key,
  code    text not null references public.je_digital_orders (code) on delete cascade,
  at      timestamptz not null default now(),
  kind    text not null check (kind in ('receipt','code_request','code_email','code_check','file')),
  file    integer,
  outcome text not null check (outcome ~ '^[a-z_]{2,30}$')
);
create index je_digital_events_code on public.je_digital_events (code, at);

do $$ declare t text; begin
  foreach t in array array['je_digital_orders', 'je_digital_grants', 'je_digital_tickets', 'je_digital_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all privileges on table public.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;

-- Record at most ten events of one kind and outcome for an order in 24 hours, so repeated refusals cannot fill the log.
create function public.note_digital_refusal(p_code text, p_kind text, p_outcome text)
returns void language sql security definer set search_path = '' as $$
  insert into public.je_digital_events (code, kind, outcome)
  select o.code, p_kind, p_outcome from public.je_digital_orders o where o.code = p_code
    and (select count(*) from public.je_digital_events e
         where e.code = p_code and e.kind = p_kind and e.outcome = p_outcome and e.at > now() - interval '24 hours') < 10;
$$;

-- Save a new order with the browser key that made it and the email for the receipt, before any payment code is shown.
-- Only a new code can be bound. A row that already exists keeps its key: another key is refused, and a row made by a payment
-- (no key) is never bound to anyone, because knowing a code does not prove who paid. The owner handles that order by hand.
create function public.register_digital_order(p_code text, p_product text, p_amount integer, p_key_hash text, p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_key_hash is null or p_key_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid key' using errcode = '22023'; end if;
  if p_email is null or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid email' using errcode = '22023'; end if;
  insert into public.je_digital_orders (code, product, amount_vnd, key_hash, buyer_email)
  values (p_code, p_product, p_amount, p_key_hash, p_email) on conflict (code) do nothing;
  if found then return jsonb_build_object('bound', true); end if;
  update public.je_digital_orders set buyer_email = p_email where code = p_code and key_hash = p_key_hash and paid_at is null;
  return jsonb_build_object('bound', exists (select 1 from public.je_digital_orders where code = p_code and key_hash = p_key_hash));
end $$;

-- Save where the receipt goes. Only the browser that owns the order may set it, and not after the receipt has gone.
create function public.set_digital_order_contact(p_code text, p_key_hash text, p_email text, p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_email is null or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid email' using errcode = '22023'; end if;
  update public.je_digital_orders set buyer_email = p_email, buyer_name = nullif(left(coalesce(p_name, ''), 120), '')
  where code = p_code and key_hash = p_key_hash and receipt_state = 'none';
  return jsonb_build_object('saved', found);
end $$;

-- Record an exact, confirmed payment. A code that was never registered gets a row without a key,
-- which nobody can bind later. The first time wins.
create function public.record_digital_payment(p_code text, p_product text, p_amount integer, p_paid_at timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_first boolean; v_amount integer; v_product text;
begin
  if p_paid_at is null then raise exception 'invalid payment time' using errcode = '22023'; end if;
  insert into public.je_digital_orders (code, product, amount_vnd) values (p_code, p_product, p_amount) on conflict (code) do nothing;
  select o.paid_at is null, o.amount_vnd, o.product into v_first, v_amount, v_product
  from public.je_digital_orders o where o.code = p_code for update;
  if v_amount <> p_amount or v_product <> p_product then return jsonb_build_object('status', 'mismatch'); end if;
  if v_first then update public.je_digital_orders set paid_at = p_paid_at where code = p_code; end if;
  return jsonb_build_object('status', case when v_first then 'paid' else 'already_paid' end);
end $$;

-- Which order a proof belongs to. Exactly one kind of proof counts; order code plus purchase email is the last one.
create function public.digital_order_of(p_code text, p_key_hash text, p_token_hash text, p_email text)
returns text language sql stable security definer set search_path = '' as $$
  select o.code from public.je_digital_orders o
  where case when p_token_hash is not null then p_token_hash = any (o.token_hashes)
             when p_key_hash is not null then o.code = p_code and o.key_hash = p_key_hash
             else o.code = p_code and lower(o.buyer_email) = lower(p_email) end
  limit 1;
$$;

-- What the order page may know. No email or name is ever returned here, only whether one is held.
create function public.get_digital_order(p_code text, p_key_hash text, p_token_hash text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', o.code, 'product', o.product, 'amount', o.amount_vnd, 'paid_at', o.paid_at,
    'has_email', o.buyer_email is not null, 'receipt_state', o.receipt_state, 'access_open', coalesce(o.access_until > now(), false))
  from public.je_digital_orders o
  where o.code = public.digital_order_of(p_code, p_key_hash, p_token_hash, null);
$$;

-- Take the right to send the receipt. One caller at a time; a claim that was never finished is free again after two minutes.
-- The first 24 hours of access start here. When nothing is claimed, the answer says why: sent, sending, no_email, unpaid or unknown.
create function public.claim_digital_receipt(p_code text, p_token_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.je_digital_orders;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid token' using errcode = '22023'; end if;
  update public.je_digital_orders o
  set receipt_state = 'sending', receipt_claimed = now(), access_until = now() + interval '24 hours',
      token_hashes = (array_prepend(p_token_hash, o.token_hashes))[1:20]
  where o.code = p_code and o.paid_at is not null and o.buyer_email is not null
    and (o.receipt_state = 'none' or (o.receipt_state = 'sending' and o.receipt_claimed < now() - interval '2 minutes'))
  returning o.* into r;
  if not found then
    return jsonb_build_object('state', coalesce((select case when o.receipt_state <> 'none' then o.receipt_state when o.paid_at is null then 'unpaid'
      when o.buyer_email is null then 'no_email' else 'sending' end from public.je_digital_orders o where o.code = p_code), 'unknown'));
  end if;
  return jsonb_build_object('state', 'claimed', 'email', r.buyer_email, 'product', r.product, 'amount', r.amount_vnd, 'paid_at', r.paid_at, 'access_until', r.access_until);
end $$;

create function public.finish_digital_receipt(p_code text, p_sent boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_done boolean;
begin
  update public.je_digital_orders
  set receipt_state = case when p_sent then 'sent' else 'none' end, receipt_sent_at = case when p_sent then now() end
  where code = p_code and receipt_state = 'sending';
  v_done := found;
  if v_done then insert into public.je_digital_events (code, kind, outcome) values (p_code, 'receipt', case when p_sent then 'sent' else 'failed' end); end if;
  return jsonb_build_object('updated', v_done);
end $$;

-- A one-time code for the purchase email. When access has ended, or ends within 15 minutes, this opens 24 new hours.
-- At most one code in 45 seconds, five in an hour and ten in a day for each order. Null: no paid order with an email for this proof.
create function public.request_digital_code(p_code text, p_key_hash text, p_token_hash text, p_email text, p_otp_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.je_digital_orders; v_last timestamptz; v_hour integer; v_day integer;
begin
  if p_otp_hash is null or p_otp_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid code' using errcode = '22023'; end if;
  select o.* into r from public.je_digital_orders o where o.code = public.digital_order_of(p_code, p_key_hash, p_token_hash, p_email) for update;
  if not found then
    -- Someone has the order code but not the purchase email: keep a record of the attempt.
    if p_key_hash is null and p_token_hash is null then
      perform public.note_digital_refusal(p_code, 'code_request', 'wrong_email');
    end if;
    return null;
  end if;
  if r.paid_at is null or r.buyer_email is null then return null; end if;
  select max(e.at), count(*) filter (where e.at > now() - interval '1 hour'), count(*) into v_last, v_hour, v_day
  from public.je_digital_events e where e.code = r.code and e.kind = 'code_request' and e.outcome = 'accepted' and e.at > now() - interval '24 hours';
  if v_last > now() - interval '45 seconds' or v_hour >= 5 or v_day >= 10 then
    perform public.note_digital_refusal(r.code, 'code_request', 'limited');
    return jsonb_build_object('limited', true);
  end if;
  update public.je_digital_orders o set otp_hash = encode(sha256(convert_to(o.code || ':' || p_otp_hash, 'UTF8')), 'hex'),
    otp_expires = now() + interval '10 minutes', otp_tries = 0,
    access_until = case when o.access_until > now() + interval '15 minutes' then o.access_until else now() + interval '24 hours' end
  where o.code = r.code returning o.* into r;
  insert into public.je_digital_events (code, kind, outcome) values (r.code, 'code_request', 'accepted');
  return jsonb_build_object('email', r.buyer_email, 'code', r.code, 'product', r.product, 'access_until', r.access_until);
end $$;

-- Five tries for each code; a right code works once and gives a grant that ends when access ends.
create function public.check_digital_code(p_code text, p_key_hash text, p_token_hash text, p_email text, p_otp_hash text, p_grant_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.je_digital_orders; v_result text;
begin
  select o.* into r from public.je_digital_orders o where o.code = public.digital_order_of(p_code, p_key_hash, p_token_hash, p_email) for update;
  if not found or r.paid_at is null then return null; end if;
  if r.otp_hash is null or r.otp_expires <= now() or r.access_until <= now() then v_result := 'expired';
  elsif r.otp_tries >= 5 then v_result := 'locked';
  elsif r.otp_hash = encode(sha256(convert_to(r.code || ':' || p_otp_hash, 'UTF8')), 'hex') then v_result := 'ok';
  else v_result := 'wrong'; end if;
  if v_result = 'ok' then
    delete from public.je_digital_grants g where g.code = r.code and g.expires <= now();
    insert into public.je_digital_grants (grant_hash, code, expires) values (p_grant_hash, r.code, r.access_until);
    update public.je_digital_orders set otp_hash = null, otp_expires = null where code = r.code;
  elsif v_result = 'wrong' then
    update public.je_digital_orders set otp_tries = otp_tries + 1 where code = r.code;
  end if;
  if v_result in ('expired', 'locked') then perform public.note_digital_refusal(r.code, 'code_check', v_result);
  else insert into public.je_digital_events (code, kind, outcome) values (r.code, 'code_check', v_result); end if;
  return jsonb_build_object('result', v_result);
end $$;

create function public.open_digital_grant(p_grant_hash text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', o.code, 'product', o.product, 'amount', o.amount_vnd, 'paid_at', o.paid_at, 'until', g.expires)
  from public.je_digital_grants g join public.je_digital_orders o using (code)
  where g.grant_hash = p_grant_hash and g.expires > now();
$$;

create function public.create_digital_ticket(p_grant_hash text, p_file integer, p_ticket_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  select o.code into v_code from public.je_digital_grants g join public.je_digital_orders o using (code)
  where g.grant_hash = p_grant_hash and g.expires > now() for update of o;
  if v_code is null then return null; end if;
  delete from public.je_digital_tickets t where t.code = v_code and t.created_at < now() - interval '24 hours';
  if (select count(*) from public.je_digital_tickets t where t.code = v_code) >= 60 then
    perform public.note_digital_refusal(v_code, 'file', 'limited');
    return jsonb_build_object('limited', true);
  end if;
  insert into public.je_digital_tickets (ticket_hash, code, file, expires) values (p_ticket_hash, v_code, p_file, now() + interval '5 minutes');
  return jsonb_build_object('created', true);
end $$;

-- The purchase email is returned to the server only, to be printed on the pages.
create function public.use_digital_ticket(p_ticket_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_file integer; r public.je_digital_orders;
begin
  update public.je_digital_tickets t set uses = t.uses + 1 where t.ticket_hash = p_ticket_hash and t.expires > now() and t.uses < 3
  returning t.code, t.file into v_code, v_file;
  if not found then return null; end if;
  select o.* into r from public.je_digital_orders o where o.code = v_code;
  insert into public.je_digital_events (code, kind, file, outcome) values (v_code, 'file', v_file, 'started');
  return jsonb_build_object('code', v_code, 'product', r.product, 'file', v_file, 'email', r.buyer_email);
end $$;

create function public.log_digital_event(p_code text, p_kind text, p_file integer, p_outcome text)
returns jsonb language sql security definer set search_path = '' as $$
  insert into public.je_digital_events (code, kind, file, outcome) values (p_code, p_kind, p_file, p_outcome) returning jsonb_build_object('logged', true);
$$;

-- The owner's view: newest paid orders with everything that happened. No email or name.
create function public.digital_order_log(p_limit integer)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', o.code, 'product', o.product, 'amount', o.amount_vnd, 'paid_at', o.paid_at, 'has_email', o.buyer_email is not null,
    'receipt_state', o.receipt_state, 'receipt_sent_at', o.receipt_sent_at, 'access_until', o.access_until,
    'events', (select coalesce(jsonb_agg(jsonb_build_object('at', e.at, 'kind', e.kind, 'file', e.file, 'outcome', e.outcome) order by e.id desc), '[]'::jsonb)
               from (select * from public.je_digital_events x where x.code = o.code order by x.id desc limit 200) e)) order by o.paid_at desc), '[]'::jsonb)
  from (select * from public.je_digital_orders where paid_at is not null order by paid_at desc limit least(greatest(p_limit, 1), 200)) o;
$$;

-- What needs a person or another try: paid orders with no receipt after five
-- minutes, and receipts sent over 24 hours ago with no finished download. Each order is reported once for each reason.
create function public.digital_orders_due()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'no_receipt', (select coalesce(jsonb_agg(jsonb_build_object('code', o.code, 'has_email', o.buyer_email is not null)), '[]'::jsonb) from public.je_digital_orders o
      where o.paid_at < now() - interval '5 minutes' and o.receipt_state <> 'sent' and o.alerted_receipt is null
        and (o.receipt_state = 'none' or o.receipt_claimed < now() - interval '2 minutes')),
    'not_downloaded', (select coalesce(jsonb_agg(jsonb_build_object('code', o.code)), '[]'::jsonb) from public.je_digital_orders o
      where o.receipt_sent_at < now() - interval '24 hours' and o.alerted_download is null
        and not exists (select 1 from public.je_digital_events e where e.code = o.code and e.kind = 'file' and e.outcome = 'completed')));
$$;

-- Unpaid orders whose payment notice may be missing, one batch at a time, longest unchecked first. An order comes back after
-- ten minutes at the earliest, so asking until the answer is empty reaches every order of the last 48 hours.
create function public.take_unpaid_digital_orders(p_limit integer)
returns jsonb language sql security definer set search_path = '' as $$
  with taken as (
    update public.je_digital_orders o set checked_at = now() where o.code in (
      select x.code from public.je_digital_orders x where x.paid_at is null and x.created_at > now() - interval '48 hours'
        and (x.checked_at is null or x.checked_at < now() - interval '10 minutes')
      order by x.checked_at nulls first, x.created_at limit least(greatest(p_limit, 1), 100) for update skip locked)
    returning o.code, o.product)
  select coalesce(jsonb_agg(jsonb_build_object('code', t.code, 'product', t.product)), '[]'::jsonb) from taken t;
$$;

create function public.mark_digital_alert(p_reason text, p_codes text[])
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_reason = 'no_receipt' then update public.je_digital_orders set alerted_receipt = now() where code = any (p_codes);
  elsif p_reason = 'not_downloaded' then update public.je_digital_orders set alerted_download = now() where code = any (p_codes);
  else raise exception 'invalid reason' using errcode = '22023'; end if;
  return jsonb_build_object('marked', true);
end $$;

revoke all on function public.digital_order_of(text,text,text,text) from public, anon, authenticated, service_role;
revoke all on function public.note_digital_refusal(text,text,text) from public, anon, authenticated, service_role;
do $$ declare f text; begin
  foreach f in array array[
    'register_digital_order(text,text,integer,text,text)', 'set_digital_order_contact(text,text,text,text)',
    'record_digital_payment(text,text,integer,timestamptz)', 'get_digital_order(text,text,text)',
    'claim_digital_receipt(text,text)', 'finish_digital_receipt(text,boolean)',
    'request_digital_code(text,text,text,text,text)', 'check_digital_code(text,text,text,text,text,text)', 'open_digital_grant(text)',
    'create_digital_ticket(text,integer,text)', 'use_digital_ticket(text)', 'log_digital_event(text,text,integer,text)',
    'digital_order_log(integer)', 'digital_orders_due()', 'take_unpaid_digital_orders(integer)', 'mark_digital_alert(text,text[])'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- Private file store. No storage policy is added, so only the server key can read it. Buyers never get a storage link:
-- the site reads the file, prints the purchase email and order code on every page, and sends it.
insert into storage.buckets (id, name, public) values ('je-digital-orders', 'je-digital-orders', false)
on conflict (id) do update set public = false;
