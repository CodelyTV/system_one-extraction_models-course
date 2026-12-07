import type {
	Experimental_ExtractionModelV4 as ExtractionModelV4,
	Experimental_ExtractionModelV4Answer as ExtractionAnswer,
	Experimental_ExtractionModelV4CallOptions as ExtractionCallOptions,
	Experimental_ExtractionModelV4Result as ExtractionResult,
} from "@ai-sdk/provider";
import { describe, expect, it } from "vitest";

import { ClaimedPurchase } from "@/contexts/backend/refunds/domain/ClaimedPurchase";
import {
	claimedPurchaseFields,
	ExtractionModelClaimedPurchaseExtractor,
} from "@/contexts/backend/refunds/infrastructure/ExtractionModelClaimedPurchaseExtractor";

import { InvoicePhotoMother } from "../../../shared/domain/InvoicePhotoMother";

type FieldName = keyof typeof claimedPurchaseFields;

class FakeExtractionModel implements ExtractionModelV4 {
	readonly specificationVersion = "v4";
	readonly provider = "fake";
	readonly modelId = "fake-extraction";
	readonly supportedFieldTypes = ["text", "number", "date"] as const;
	lastCall: ExtractionCallOptions | null = null;

	constructor(
		private readonly answers: Record<FieldName, ExtractionAnswer>,
	) {}

	async doExtract(options: ExtractionCallOptions): Promise<ExtractionResult> {
		this.lastCall = options;

		return {
			answers: this.answers,
			warnings: [],
			providerMetadata: { cloudflare: { costUsd: 0.004 } },
		};
	}
}

const found = <T>(type: string, value: T): ExtractionAnswer =>
	({ type, value }) as ExtractionAnswer;

describe("ExtractionModelClaimedPurchaseExtractor should", () => {
	it("extract the claimed purchase from the claim message and the invoice photo", async () => {
		const model = new FakeExtractionModel({
			product_name: found("text", "USB-C cable"),
			amount: found("number", 25),
			currency: found("text", "USD"),
			purchase_date: found("date", "2026-11-21"),
			invoice_number: found("text", "PF-88213"),
			customer_language: found("text", "en"),
		});

		const purchase = await new ExtractionModelClaimedPurchaseExtractor(
			model,
		).extract(
			"Both USB-C cables stopped charging.",
			InvoicePhotoMother.png(),
			"2026-11-25",
		);

		expect(model.lastCall?.referenceDate).toBe("2026-11-25");
		expect(JSON.stringify(model.lastCall?.state)).toContain(
			"Both USB-C cables stopped charging.",
		);
		expect(model.lastCall?.state.at(-1)).toMatchObject({
			type: "file",
			mediaType: "image/png",
		});
		expect(purchase).toEqual({
			result: new ClaimedPurchase(
				"USB-C cable",
				25,
				"USD",
				"2026-11-21",
				"PF-88213",
				"en",
			),
			costUsd: 0.004,
		});
	});
});
