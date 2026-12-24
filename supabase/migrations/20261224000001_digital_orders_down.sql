-- Rollback of 20261224000001_digital_orders.sql. DROPS the order records: export them first if any order was delivered.
-- The storage bucket is left in place (private); remove it by hand after its files.
drop function if exists public.finish_digital_receipt(text, boolean);
drop function if exists public.claim_digital_receipt(text, text, timestamptz);
drop function if exists public.get_digital_order(text, text, text);
drop function if exists public.record_digital_payment(text, text, integer, timestamptz);
drop function if exists public.set_digital_order_contact(text, text, text, text);
drop function if exists public.register_digital_order(text, text, integer, text);
drop table if exists public.je_digital_orders;
