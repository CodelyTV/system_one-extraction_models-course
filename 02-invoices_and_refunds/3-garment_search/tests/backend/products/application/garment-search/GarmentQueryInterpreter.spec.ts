import { describe, expect, it } from "vitest";

import { GarmentQueryInterpreter } from "@/contexts/backend/products/application/garment-search/interpret/GarmentQueryInterpreter";
import type { GarmentQueryMentionsExtractor } from "@/contexts/backend/products/domain/garment-search/GarmentQueryMentionsExtractor";
import type { ProductRepository } from "@/contexts/backend/products/domain/ProductRepository";

import { Mock } from "../../../../shared/Mock";
import { ProductMother } from "../../domain/ProductMother";
import { ProductVariantMother } from "../../domain/ProductVariantMother";

describe("GarmentQueryInterpreter should", () => {
	const repository = Mock.create<ProductRepository>();
	const extractor = Mock.create<GarmentQueryMentionsExtractor>();
	const interpreter = new GarmentQueryInterpreter(repository, extractor);

	it("turn what the shopper mentions into what the catalogue offers", async () => {
		repository.searchAllShouldReturn([
			ProductMother.create({
				name: "Aggregate Hoodie",
				category: "Sweatshirts",
				variants: [
					ProductVariantMother.createPrimitives({
						color: "Black",
						colorHex: "#1a1a1a",
						size: "M",
					}),
				],
			}),
		]);
		extractor.extractShouldReturn([
			{ facet: "color", start: 2, end: 7, words: "black" },
			{ facet: "category", start: 8, end: 14, words: "hoodie" },
			{ facet: "size", start: 18, end: 24, words: "medium" },
			{ facet: "maxPrice", start: 31, end: 34, amount: 100 },
		]);

		expect(
			await interpreter.interpret("a black hoodie in medium under 100"),
		).toEqual([
			{ facet: "color", start: 2, end: 7, colors: ["Black"] },
			{
				facet: "category",
				start: 8,
				end: 14,
				categories: ["Sweatshirts"],
			},
			{ facet: "size", start: 18, end: 24, sizes: ["M"] },
			{ facet: "maxPrice", start: 31, end: 34, maxPrice: 100 },
		]);
	});

	it("find no parts in a blank query without asking the extractor", async () => {
		expect(await interpreter.interpret("   ")).toEqual([]);
		extractor.expectExtractNotToHaveBeenCalled();
	});
});
