import { describe, expect, it } from "vitest";

import {
	AllInvoicesSearcher,
	type InvoiceResponse,
} from "@/contexts/backend/invoices/application/search-all/AllInvoicesSearcher";
import { Invoice } from "@/contexts/backend/invoices/domain/Invoice";
import type { InvoiceDataPrimitives } from "@/contexts/backend/invoices/domain/InvoiceData";
import type { InvoiceRepository } from "@/contexts/backend/invoices/domain/InvoiceRepository";

import { InvoicePhotoMother } from "../../../../shared/domain/InvoicePhotoMother";
import { Mock } from "../../../../shared/Mock";
import { InvoiceDataMother } from "../../domain/InvoiceDataMother";

async function searchInvoiceWith(
	data: Partial<InvoiceDataPrimitives>,
): Promise<InvoiceResponse> {
	const repository = Mock.create<InvoiceRepository>();
	repository.searchAllShouldReturn([
		new Invoice(
			{ value: "invoice-1" },
			"invoice.png",
			InvoicePhotoMother.png(),
			InvoiceDataMother.create(data),
			"2026-11-23T18:00:00.000Z",
		),
	]);

	const [invoice] = await new AllInvoicesSearcher(repository).searchAll();

	return invoice;
}

describe("AllInvoicesSearcher should", () => {
	it("calculate the subtotal, the tax and the total from the extracted lines", async () => {
		const invoice = await searchInvoiceWith({});

		expect(invoice.amounts).toEqual({
			subtotal: 1517,
			taxAmount: 303.4,
			total: 1820.4,
			totalCheck: "matches",
		});
	});

	it("multiply quantity and unit price when a line has no printed amount", async () => {
		const invoice = await searchInvoiceWith({
			lines: [
				{
					description: "Cable",
					quantity: 3,
					unitPrice: 12.5,
					amount: null,
				},
			],
			taxRate: null,
			printedTotal: 37.5,
		});

		expect(invoice.amounts).toEqual({
			subtotal: 37.5,
			taxAmount: null,
			total: 37.5,
			totalCheck: "matches",
		});
	});

	it("flag a calculated total that does not match the printed one", async () => {
		const invoice = await searchInvoiceWith({ printedTotal: 1900 });

		expect(invoice.amounts.totalCheck).toBe("mismatch");
	});

	it("not calculate totals when a line cannot be priced", async () => {
		const invoice = await searchInvoiceWith({
			lines: [
				{
					description: "Cable",
					quantity: 3,
					unitPrice: null,
					amount: null,
				},
			],
		});

		expect(invoice.amounts).toEqual({
			subtotal: null,
			taxAmount: null,
			total: null,
			totalCheck: "unverifiable",
		});
	});
});
