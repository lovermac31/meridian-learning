-- Rollback of 20261224000001_digital_orders.sql. DROPS the order records: export them first if any order was delivered.
-- The storage bucket is left in place (private); remove it by hand after its files.
drop function if exists public.mark_digital_alert(text, text[]);
drop function if exists public.take_unpaid_digital_orders(integer);
drop function if exists public.digital_orders_due();
drop function if exists public.digital_order_log(integer);
drop function if exists public.log_digital_event(text, text, integer, text);
drop function if exists public.use_digital_ticket(text);
drop function if exists public.create_digital_ticket(text, integer, text);
drop function if exists public.open_digital_grant(text);
drop function if exists public.check_digital_code(text, text, text, text, text, text);
drop function if exists public.request_digital_code(text, text, text, text, text);
drop function if exists public.finish_digital_receipt(text, boolean);
drop function if exists public.claim_digital_receipt(text, text);
drop function if exists public.get_digital_order(text, text, text);
drop function if exists public.digital_order_of(text, text, text, text);
drop function if exists public.record_digital_payment(text, text, integer, timestamptz);
drop function if exists public.set_digital_order_contact(text, text, text, text);
drop function if exists public.register_digital_order(text, text, integer, text, text);
drop function if exists public.note_digital_refusal(text, text, text);
drop table if exists public.je_digital_events;
drop table if exists public.je_digital_tickets;
drop table if exists public.je_digital_grants;
drop table if exists public.je_digital_orders;
