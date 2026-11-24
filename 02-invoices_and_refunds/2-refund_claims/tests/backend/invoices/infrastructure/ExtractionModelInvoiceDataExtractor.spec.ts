import type {
	Experimental_ExtractionModelV4 as ExtractionModelV4,
	Experimental_ExtractionModelV4Answer as ExtractionAnswer,
	Experimental_ExtractionModelV4CallOptions as ExtractionCallOptions,
	Experimental_ExtractionModelV4Result as ExtractionResult,
} from "@ai-sdk/provider";
import { describe, expect, it } from "vitest";

import { InvoiceData } from "@/contexts/backend/invoices/domain/InvoiceData";
import { InvoiceLine } from "@/contexts/backend/invoices/domain/InvoiceLine";
import {
	ExtractionModelInvoiceDataExtractor,
	invoiceFields,
} from "@/contexts/backend/invoices/infrastructure/ExtractionModelInvoiceDataExtractor";

import { InvoicePhotoMother } from "../../../shared/domain/InvoicePhotoMother";

type FieldName = keyof typeof invoiceFields;

class FakeExtractionModel implements ExtractionModelV4 {
	readonly specificationVersion = "v4";
	readonly provider = "fake";
	readonly modelId = "fake-extraction";
	readonly supportedFieldTypes = ["text", "number", "date", "list"] as const;
	lastCall: ExtractionCallOptions | null = null;

	constructor(
		private readonly answers: Record<FieldName, ExtractionAnswer>,
	) {}

	async doExtract(options: ExtractionCallOptions): Promise<ExtractionResult> {
		this.lastCall = options;

		return { answers: this.answers, warnings: [] };
	}
}

const found = <T>(type: string, value: T): ExtractionAnswer =>
	({ type, value }) as ExtractionAnswer;
const missing = (type: string): ExtractionAnswer =>
	({ type, value: null }) as ExtractionAnswer;

describe("ExtractionModelInvoiceDataExtractor should", () => {
	it("ask for every invoice field with the photo and the reference date", async () => {
		const model = new FakeExtractionModel(
			Object.fromEntries(
				Object.entries(invoiceFields).map(([name, field]) => [
					name,
					missing(field.type),
				]),
			) as Record<FieldName, ExtractionAnswer>,
		);
		const photo = InvoicePhotoMother.png();

		await new ExtractionModelInvoiceDataExtractor(model).extract(
			photo,
			"2026-11-23T18:00:00.000Z",
		);

		expect(model.lastCall?.referenceDate).toBe("2026-11-23");
		expect(Object.keys(model.lastCall?.fields ?? {})).toEqual(
			Object.keys(invoiceFields),
		);
		expect(model.lastCall?.state).toMatchObject([
			{ type: "file", mediaType: "image/png" },
		]);
	});

	it("zip the line lists into lines and keep null for what the invoice does not show", async () => {
		const model = new FakeExtractionModel({
			invoice_number: found("text", "PF-88213"),
			issue_date: found("date", "2026-11-21"),
			due_date: missing("date"),
			supplier_name: found("text", "PIXELFIX"),
			supplier_tax_id: missing("text"),
			customer_name: missing("text"),
			currency: missing("text"),
			line_descriptions: found("list", [
				"Screen replacement",
				"USB-C cable",
			]),
			line_quantities: found("list", [1, 2]),
			line_unit_prices: missing("list"),
			line_amounts: found("list", [129, 25, 35]),
			tax_rate: missing("number"),
			printed_total: found("number", 189),
		});

		const data = await new ExtractionModelInvoiceDataExtractor(
			model,
		).extract(InvoicePhotoMother.png(), "2026-11-23T18:00:00.000Z");

		expect(data).toEqual(
			new InvoiceData(
				"PF-88213",
				"2026-11-21",
				null,
				"PIXELFIX",
				null,
				null,
				null,
				[
					new InvoiceLine("Screen replacement", 1, null, 129),
					new InvoiceLine("USB-C cable", 2, null, 25),
					new InvoiceLine(null, null, null, 35),
				],
				null,
				189,
			),
		);
	});
});
