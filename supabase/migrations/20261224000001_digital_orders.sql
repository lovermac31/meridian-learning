-- DRAFT, NOT APPLIED (24 Dec 2026). Applying this to production needs Jay's own typed go, separate from any merge.
-- Paid digital orders that are delivered automatically (ADR-20261224-BUILD-LEADCAPTURE). First product: PR1B.
-- One row per payment code. The browser that made the order proves itself with its random submission key; an email link
-- proves itself with a random token. Only SHA-256 hashes of both are stored here.
-- The server reaches this table only through the definer functions below: no role has table privileges.
-- Rollback: 20261224000001_digital_orders_down.sql.

create table public.je_digital_orders (
  code            text        primary key check (code ~ '^PR[A-Z0-9]{2}-[A-Z0-9]{6}$'),
  product         text        not null check (product ~ '^[a-z0-9-]{3,80}$'),
  amount_vnd      integer     not null check (amount_vnd > 0),
  key_hash        text        check (key_hash ~ '^[0-9a-f]{64}$'),
  token_hashes    text[]      not null default '{}',
  token_expires   timestamptz,
  buyer_email     text        check (char_length(buyer_email) between 3 and 254),
  buyer_name      text        check (char_length(buyer_name) <= 120),
  paid_at         timestamptz,
  receipt_state   text        not null default 'none' check (receipt_state in ('none','sending','sent')),
  receipt_claimed timestamptz,
  receipt_sent_at timestamptz,
  created_at      timestamptz not null default now()
);
alter table public.je_digital_orders enable row level security;
revoke all privileges on table public.je_digital_orders from public, anon, authenticated, service_role;

-- Bind a code to the browser key that made it. The first key wins; a different key is refused.
create function public.register_digital_order(p_code text, p_product text, p_amount integer, p_key_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_hash text;
begin
  if p_key_hash is null or p_key_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid key' using errcode = '22023'; end if;
  insert into public.je_digital_orders as o (code, product, amount_vnd, key_hash)
  values (p_code, p_product, p_amount, p_key_hash)
  on conflict (code) do update set key_hash = coalesce(o.key_hash, excluded.key_hash)
  returning o.key_hash into v_hash;
  return jsonb_build_object('bound', v_hash = p_key_hash);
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

-- Record an exact, confirmed payment. The row is created when the buyer's browser never registered it. The first time wins.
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

-- What the download page may know. No email or name is ever returned here, only whether one is held.
create function public.get_digital_order(p_code text, p_key_hash text, p_token_hash text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', o.code, 'product', o.product, 'amount', o.amount_vnd, 'paid_at', o.paid_at,
    'has_email', o.buyer_email is not null, 'receipt_state', o.receipt_state)
  from public.je_digital_orders o
  where (p_code is not null and p_key_hash is not null and o.code = p_code and o.key_hash = p_key_hash)
     or (p_token_hash is not null and p_token_hash = any (o.token_hashes) and o.token_expires > now())
  limit 1;
$$;

-- Take the right to send the receipt. One caller at a time; a claim that was never finished is free again after two minutes.
create function public.claim_digital_receipt(p_code text, p_token_hash text, p_token_expires timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.je_digital_orders;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' or p_token_expires is null then raise exception 'invalid token' using errcode = '22023'; end if;
  update public.je_digital_orders o
  set receipt_state = 'sending', receipt_claimed = now(), token_expires = p_token_expires,
      token_hashes = (array_prepend(p_token_hash, o.token_hashes))[1:20]
  where o.code = p_code and o.paid_at is not null and o.buyer_email is not null
    and (o.receipt_state = 'none' or (o.receipt_state = 'sending' and o.receipt_claimed < now() - interval '2 minutes'))
  returning o.* into r;
  if not found then return null; end if;
  return jsonb_build_object('email', r.buyer_email, 'name', r.buyer_name, 'product', r.product, 'amount', r.amount_vnd, 'paid_at', r.paid_at);
end $$;

create function public.finish_digital_receipt(p_code text, p_sent boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update public.je_digital_orders
  set receipt_state = case when p_sent then 'sent' else 'none' end, receipt_sent_at = case when p_sent then now() end
  where code = p_code and receipt_state = 'sending';
  return jsonb_build_object('updated', found);
end $$;

do $$ declare f text; begin
  foreach f in array array[
    'register_digital_order(text,text,integer,text)', 'set_digital_order_contact(text,text,text,text)',
    'record_digital_payment(text,text,integer,timestamptz)', 'get_digital_order(text,text,text)',
    'claim_digital_receipt(text,text,timestamptz)', 'finish_digital_receipt(text,boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- Private file store. No storage policy is added, so only the server key can read it, and buyers get short signed links.
insert into storage.buckets (id, name, public) values ('je-digital-orders', 'je-digital-orders', false)
on conflict (id) do update set public = false;
