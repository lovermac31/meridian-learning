-- DRAFT, NOT APPLIED (24 Dec 2026). Applying this to production needs Jay's own typed go, separate from any merge.
-- A buyer who sends another email after the receipt has gone was thanked as if it had been saved. The answer now also says that
-- the order holds a different email, and only to the browser that owns the order. No table, right or stored value changes.
-- Safe in either order with the code: the old code ignores the new field, the new code treats a missing field as "no difference".
-- Rollback: 20261224000002_digital_contact_notice_down.sql.
create or replace function public.set_digital_order_contact(p_code text, p_key_hash text, p_email text, p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_saved boolean;
begin
  if p_email is null or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid email' using errcode = '22023'; end if;
  update public.je_digital_orders set buyer_email = p_email, buyer_name = nullif(left(coalesce(p_name, ''), 120), '')
  where code = p_code and key_hash = p_key_hash and receipt_state = 'none';
  v_saved := found;
  return jsonb_build_object('saved', v_saved, 'other_email', not v_saved and exists (
    select 1 from public.je_digital_orders where code = p_code and key_hash = p_key_hash and lower(buyer_email) <> lower(p_email)));
end $$;
