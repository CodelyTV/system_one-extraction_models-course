import type { InvoicePrimitives } from "../../domain/Invoice";
import type { InvoiceAmountsPrimitives } from "../../domain/InvoiceData";
import type { InvoiceRepository } from "../../domain/InvoiceRepository";

export type InvoiceResponse = InvoicePrimitives & {
	amounts: InvoiceAmountsPrimitives;
};

export class AllInvoicesSearcher {
	constructor(private readonly repository: InvoiceRepository) {}

	async searchAll(): Promise<InvoiceResponse[]> {
		const invoices = await this.repository.searchAll();

		return invoices.map((invoice) => ({
			...invoice.toPrimitives(),
			amounts: invoice.data.amounts(),
		}));
	}
}
