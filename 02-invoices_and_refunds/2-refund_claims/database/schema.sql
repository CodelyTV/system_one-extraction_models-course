drop table if exists refund_claims;
drop table if exists invoice_lines;
drop table if exists invoices;

create table invoices (
	id uuid primary key,
	file_name text not null,
	photo_media_type text not null check (photo_media_type in ('image/png', 'image/jpeg', 'image/webp')),
	photo bytea not null,
	number text,
	issue_date date,
	due_date date,
	supplier_name text,
	supplier_tax_id text,
	customer_name text,
	currency text,
	tax_rate numeric,
	printed_total numeric,
	uploaded_at timestamptz not null
);

create index invoices_uploaded_at_idx on invoices (uploaded_at desc);

create table invoice_lines (
	invoice_id uuid not null references invoices(id) on delete cascade,
	position integer not null,
	description text,
	quantity numeric,
	unit_price numeric,
	amount numeric,
	primary key (invoice_id, position)
);

create table refund_claims (
	id uuid primary key,
	customer_name text not null,
	message text not null,
	received_on date not null,
	invoice_photo_media_type text not null check (invoice_photo_media_type in ('image/png', 'image/jpeg', 'image/webp')),
	invoice_photo bytea not null,
	submitted_at timestamptz not null,
	status text not null check (status in ('created', 'purchase_extracted', 'eligibility_checked', 'decided', 'resolved', 'failed')),
	product_name text,
	amount numeric,
	currency text,
	purchase_date date,
	invoice_number text,
	customer_language text,
	days_since_purchase integer,
	is_within_window boolean,
	is_within_automatic_limit boolean,
	missing_facts text[],
	outcome text check (outcome in ('approve', 'deny', 'escalate')),
	reason text,
	decided_by text check (decided_by in ('policy', 'decision_model')),
	confidence numeric,
	reply text,
	extraction_ms integer,
	decision_ms integer,
	reply_ms integer,
	extraction_cost_usd numeric,
	decision_cost_usd numeric,
	reply_cost_usd numeric,
	failed_step text check (failed_step in ('extract', 'decide', 'write')),
	failure_message text,
	resolved_at timestamptz
);
create index refund_claims_submitted_at_idx on refund_claims (submitted_at desc);
