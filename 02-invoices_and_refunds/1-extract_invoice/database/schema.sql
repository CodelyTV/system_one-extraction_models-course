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
