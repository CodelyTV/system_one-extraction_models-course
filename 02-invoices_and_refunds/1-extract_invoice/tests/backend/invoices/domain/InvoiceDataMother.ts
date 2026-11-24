import {
	InvoiceData,
	type InvoiceDataPrimitives,
} from "@/contexts/backend/invoices/domain/InvoiceData";

export class InvoiceDataMother {
	static create(params?: Partial<InvoiceDataPrimitives>): InvoiceData {
		return InvoiceData.fromPrimitives({
			number: "NW-2026-0418",
			issueDate: "2026-11-03",
			dueDate: "2026-12-03",
			supplierName: "Northwind Office Supplies Ltd.",
			supplierTaxId: "GB 284 1937 55",
			customerName: "Codely Learning S.L.",
			currency: "GBP",
			lines: [
				{
					description: "Ergonomic office chair",
					quantity: 4,
					unitPrice: 189,
					amount: 756,
				},
				{
					description: "Standing desk 140x70",
					quantity: 2,
					unitPrice: 349.5,
					amount: 699,
				},
				{
					description: "Whiteboard markers (box of 12)",
					quantity: 10,
					unitPrice: 6.2,
					amount: 62,
				},
			],
			taxRate: 20,
			printedTotal: 1820.4,
			...params,
		});
	}
}
