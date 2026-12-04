import type {
	Experimental_ExtractionModelV4 as ExtractionModelV4,
	Experimental_ExtractionModelV4Answer as ExtractionAnswer,
	Experimental_ExtractionModelV4CallOptions as ExtractionCallOptions,
	Experimental_ExtractionModelV4Result as ExtractionResult,
} from "@ai-sdk/provider";
import { describe, expect, it } from "vitest";

import {
	ExtractionModelGarmentQueryMentionsExtractor,
	type garmentQueryFields,
} from "@/contexts/backend/products/infrastructure/ExtractionModelGarmentQueryMentionsExtractor";

type FieldName = keyof typeof garmentQueryFields;

class FakeExtractionModel implements ExtractionModelV4 {
	readonly specificationVersion = "v4";
	readonly provider = "fake";
	readonly modelId = "fake-extraction";
	readonly supportedFieldTypes = ["text", "number"] as const;
	lastCall: ExtractionCallOptions | null = null;

	constructor(
		private readonly answers: Record<FieldName, ExtractionAnswer>,
	) {}

	async doExtract(options: ExtractionCallOptions): Promise<ExtractionResult> {
		this.lastCall = options;

		return { answers: this.answers, warnings: [] };
	}
}

const written = <T>(
	type: string,
	value: T,
	start: number,
	end: number,
): ExtractionAnswer =>
	({
		type,
		value,
		source: { type: "text", part: 0, start, end },
	}) as ExtractionAnswer;

const missing = (type: string): ExtractionAnswer =>
	({ type, value: null }) as ExtractionAnswer;

describe("ExtractionModelGarmentQueryMentionsExtractor should", () => {
	it("return what the shopper mentions with where each mention is written", async () => {
		const query = "a dark blue hoodie in size M under 100 euros";
		const model = new FakeExtractionModel({
			garment: written("text", "hoodie", 12, 18),
			color: written("text", "dark blue", 2, 11),
			size: written("text", "M", 27, 28),
			max_price: written("number", 100, 35, 38),
		});

		const mentions = await new ExtractionModelGarmentQueryMentionsExtractor(
			model,
		).extract(query);

		expect(model.lastCall?.state).toEqual([{ type: "text", text: query }]);
		expect(mentions).toEqual([
			{ facet: "color", start: 2, end: 11, words: "dark blue" },
			{ facet: "category", start: 12, end: 18, words: "hoodie" },
			{ facet: "size", start: 27, end: 28, words: "M" },
			{ facet: "maxPrice", start: 35, end: 38, amount: 100 },
		]);
	});

	it("skip what the shopper does not mention", async () => {
		const model = new FakeExtractionModel({
			garment: written("text", "jeans", 0, 5),
			color: missing("text"),
			size: missing("text"),
			max_price: missing("number"),
		});

		const mentions = await new ExtractionModelGarmentQueryMentionsExtractor(
			model,
		).extract("jeans");

		expect(mentions).toEqual([
			{ facet: "category", start: 0, end: 5, words: "jeans" },
		]);
	});

	it("skip a value the model could not place in the query", async () => {
		const model = new FakeExtractionModel({
			garment: missing("text"),
			color: missing("text"),
			size: missing("text"),
			max_price: { type: "number", value: 50 } as ExtractionAnswer,
		});

		const mentions = await new ExtractionModelGarmentQueryMentionsExtractor(
			model,
		).extract("something cheap");

		expect(mentions).toEqual([]);
	});
});
