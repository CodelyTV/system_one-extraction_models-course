import { PostgresRepository } from "@/contexts/backend/shared/infrastructure/PostgresRepository";
import type { InvoicePhotoMediaType } from "@/contexts/shared/domain/InvoicePhoto";

import { Invoice } from "../domain/Invoice";
import type { InvoiceLinePrimitives } from "../domain/InvoiceLine";
import type { InvoiceRepository } from "../domain/InvoiceRepository";

type InvoiceRow = {
	id: string;
	file_name: string;
	photo_media_type: InvoicePhotoMediaType;
	photo: Buffer;
	number: string | null;
	issue_date: string | null;
	due_date: string | null;
	supplier_name: string | null;
	supplier_tax_id: string | null;
	customer_name: string | null;
	currency: string | null;
	tax_rate: number | null;
	printed_total: number | null;
	uploaded_at: Date;
	lines: InvoiceLinePrimitives[];
};

export class PostgresInvoiceRepository
	extends PostgresRepository
	implements InvoiceRepository
{
	async save(invoice: Invoice): Promise<void> {
		const { id, fileName, data, uploadedAt } = invoice.toPrimitives();
		const lines = data.lines.map((line, position) => ({
			invoice_id: id,
			position,
			description: line.description,
			quantity: line.quantity,
			unit_price: line.unitPrice,
			amount: line.amount,
		}));

		await this.sql.begin(async (sql) => {
			await sql`
				insert into invoices (
					id, file_name, photo_media_type, photo, number, issue_date, due_date,
					supplier_name, supplier_tax_id, customer_name, currency, tax_rate,
					printed_total, uploaded_at
				)
				values (
					${id},
					${fileName},
					${invoice.photo.mediaType},
					${Buffer.from(invoice.photo.bytes)},
					${data.number},
					${data.issueDate},
					${data.dueDate},
					${data.supplierName},
					${data.supplierTaxId},
					${data.customerName},
					${data.currency},
					${data.taxRate},
					${data.printedTotal},
					${uploadedAt}
				)
				on conflict (id) do update set
					file_name = excluded.file_name,
					photo_media_type = excluded.photo_media_type,
					photo = excluded.photo,
					number = excluded.number,
					issue_date = excluded.issue_date,
					due_date = excluded.due_date,
					supplier_name = excluded.supplier_name,
					supplier_tax_id = excluded.supplier_tax_id,
					customer_name = excluded.customer_name,
					currency = excluded.currency,
					tax_rate = excluded.tax_rate,
					printed_total = excluded.printed_total,
					uploaded_at = excluded.uploaded_at
			`;

			await sql`delete from invoice_lines where invoice_id = ${id}`;

			if (lines.length > 0) {
				await sql`insert into invoice_lines ${sql(lines)}`;
			}
		});
	}

	async searchAll(): Promise<Invoice[]> {
		const rows = await this.sql<InvoiceRow[]>`
			select
				i.id,
				i.file_name,
				i.photo_media_type,
				i.photo,
				i.number,
				i.issue_date::text as issue_date,
				i.due_date::text as due_date,
				i.supplier_name,
				i.supplier_tax_id,
				i.customer_name,
				i.currency,
				i.tax_rate::float8 as tax_rate,
				i.printed_total::float8 as printed_total,
				i.uploaded_at,
				coalesce(
					json_agg(
						json_build_object(
							'description', l.description,
							'quantity', l.quantity::float8,
							'unitPrice', l.unit_price::float8,
							'amount', l.amount::float8
						)
						order by l.position
					) filter (where l.invoice_id is not null),
					'[]'
				) as lines
			from invoices i
			left join invoice_lines l on l.invoice_id = i.id
			group by i.id
			order by i.uploaded_at desc
		`;

		return rows.map((row) => this.toInvoice(row));
	}

	private toInvoice(row: InvoiceRow): Invoice {
		return Invoice.fromPrimitives({
			id: row.id,
			fileName: row.file_name,
			photo: {
				mediaType: row.photo_media_type,
				base64: row.photo.toString("base64"),
			},
			data: {
				number: row.number,
				issueDate: row.issue_date,
				dueDate: row.due_date,
				supplierName: row.supplier_name,
				supplierTaxId: row.supplier_tax_id,
				customerName: row.customer_name,
				currency: row.currency,
				lines: row.lines,
				taxRate: row.tax_rate,
				printedTotal: row.printed_total,
			},
			uploadedAt: row.uploaded_at.toISOString(),
		});
	}
}
