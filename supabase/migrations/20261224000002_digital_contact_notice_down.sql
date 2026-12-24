-- Rollback of 20261224000002_digital_contact_notice.sql: the function as 20261224000001_digital_orders.sql made it. No data changes.
create or replace function public.set_digital_order_contact(p_code text, p_key_hash text, p_email text, p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_email is null or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid email' using errcode = '22023'; end if;
  update public.je_digital_orders set buyer_email = p_email, buyer_name = nullif(left(coalesce(p_name, ''), 120), '')
  where code = p_code and key_hash = p_key_hash and receipt_state = 'none';
  return jsonb_build_object('saved', found);
end $$;
