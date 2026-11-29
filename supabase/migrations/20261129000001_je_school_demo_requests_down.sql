-- Rollback for 20261129000001_je_school_demo_requests.sql. Drops the table and every row in it:
-- export the rows first if any real requests were taken.
drop table if exists public.je_school_demo_requests;
