-- DRAFT, NOT APPLIED (29 Nov 2026). Applying this to production needs Jay's own typed go, separate from any merge.
-- School demo requests from the unlisted page /schools/demo-request (Ali's Pakistan schools trip).
-- Written only by the server (service-role key) through /api/get-started with source "school-demo". No client or
-- anonymous path touches this table, so RLS is on and every public API grant is revoked, as for the other je_* tables
-- (see 20261029000003_revoke_public_api_table_grants.sql).
-- Referrer code = attribution only. It is a format-checked label, not a credential; ownership lives in the owner's ledger.
-- Rollback: 20261129000001_je_school_demo_requests_down.sql.

create table public.je_school_demo_requests (
  id                uuid        primary key default gen_random_uuid(),
  submission_id     text        not null unique,
  submitted_at      timestamptz not null,
  school_name       text        not null check (char_length(school_name) between 2 and 200),
  city              text        not null check (char_length(city) between 2 and 200),
  region            text        not null check (char_length(region) between 2 and 200),
  country           text        not null check (char_length(country) between 2 and 200),
  contact_name      text        not null check (char_length(contact_name) between 2 and 200),
  contact_role      text        check (contact_role in ('owner','principal','head_of_primary','academic_coordinator','teacher','other')),
  contact_email     text        not null,
  contact_phone     text,
  student_count     integer     not null check (student_count between 1 and 200000),
  grade_levels      text[]      not null check (cardinality(grade_levels) >= 1),
  products_interest text[]      not null default '{}',
  message           text,
  referrer_code     text        check (referrer_code ~ '^[A-Z0-9](?:[A-Z0-9]|-(?=[A-Z0-9])){2,15}$'),
  utm_source        text,
  utm_medium        text,
  utm_campaign      text,
  utm_content       text,
  consent_contact   boolean     not null check (consent_contact),
  status            text        not null default 'new' check (status in ('new','contacted','demo_given','quoted','won','lost','spam')),
  internal_notes    text,
  created_at        timestamptz not null default now()
);

alter table public.je_school_demo_requests enable row level security;
revoke all privileges on table public.je_school_demo_requests from anon, authenticated;

create index je_school_demo_referrer_idx  on public.je_school_demo_requests (referrer_code) where referrer_code is not null;
create index je_school_demo_region_idx    on public.je_school_demo_requests (region);
create index je_school_demo_submitted_idx on public.je_school_demo_requests (submitted_at desc);
