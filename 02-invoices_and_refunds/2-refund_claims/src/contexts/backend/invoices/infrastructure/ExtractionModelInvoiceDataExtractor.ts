import {
	experimental_extract as extract,
	type Experimental_ExtractionField as ExtractionField,
	type Experimental_ExtractionModel as ExtractionModel,
} from "ai";

import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { InvoiceData } from "../domain/InvoiceData";
import { InvoiceDataExtractor } from "../domain/InvoiceDataExtractor";
import { InvoiceLine } from "../domain/InvoiceLine";

export const invoiceFields = {
	invoice_number: {
		type: "text",
		instructions: "The invoice or receipt number.",
	},
	issue_date: {
		type: "date",
		instructions: "The date the invoice was issued.",
	},
	due_date: {
		type: "date",
		instructions:
			"The date the payment is due. Null when the document does not print one.",
	},
	supplier_name: {
		type: "text",
		instructions: "The company that issued the invoice.",
	},
	supplier_tax_id: {
		type: "text",
		instructions: "The tax or VAT identification number of the supplier.",
	},
	customer_name: {
		type: "text",
		instructions: "The company or person the invoice is billed to.",
	},
	currency: {
		type: "text",
		instructions:
			"ISO 4217 currency code of the amounts, e.g. EUR, GBP or USD.",
	},
	line_descriptions: {
		type: "list",
		items: "text",
		instructions: "The description of every line item, in order.",
	},
	line_quantities: {
		type: "list",
		items: "number",
		instructions: "The quantity of every line item, in the same order.",
	},
	line_unit_prices: {
		type: "list",
		items: "number",
		instructions:
			"The unit price of every line item, in the same order. Null when not printed.",
	},
	line_amounts: {
		type: "list",
		items: "number",
		instructions: "The total amount of every line item, in the same order.",
	},
	tax_rate: {
		type: "number",
		unit: "percent",
		instructions: "The tax (VAT/IVA) rate applied, as a percentage.",
	},
	printed_total: {
		type: "number",
		decimals: 2,
		instructions:
			"The grand total printed on the document, taxes included.",
	},
} as const satisfies Record<string, ExtractionField>;

export class ExtractionModelInvoiceDataExtractor extends InvoiceDataExtractor {
	constructor(private readonly model: ExtractionModel) {
		super();
	}

	async extract(
		photo: InvoicePhoto,
		uploadedAt: string,
	): Promise<InvoiceData> {
		const { answers } = await extract({
			model: this.model,
			state: [
				{ type: "file", mediaType: photo.mediaType, data: photo.bytes },
			],
			fields: invoiceFields,
			referenceDate: uploadedAt.slice(0, 10),
			maxRetries: 0,
		});

		const descriptions = answers.line_descriptions.value ?? [];
		const quantities = answers.line_quantities.value ?? [];
		const unitPrices = answers.line_unit_prices.value ?? [];
		const amounts = answers.line_amounts.value ?? [];
		const lineCount = Math.max(
			descriptions.length,
			quantities.length,
			unitPrices.length,
			amounts.length,
		);

		return new InvoiceData(
			answers.invoice_number.value,
			answers.issue_date.value,
			answers.due_date.value,
			answers.supplier_name.value,
			answers.supplier_tax_id.value,
			answers.customer_name.value,
			answers.currency.value,
			Array.from(
				{ length: lineCount },
				(_, index) =>
					new InvoiceLine(
						descriptions.at(index) ?? null,
						quantities.at(index) ?? null,
						unitPrices.at(index) ?? null,
						amounts.at(index) ?? null,
					),
			),
			answers.tax_rate.value,
			answers.printed_total.value,
		);
	}
}
