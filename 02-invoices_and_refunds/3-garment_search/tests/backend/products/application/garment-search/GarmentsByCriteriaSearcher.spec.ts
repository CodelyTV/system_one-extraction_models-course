import { describe, expect, it } from "vitest";

import { GarmentsByCriteriaSearcher } from "@/contexts/backend/products/application/garment-search/search/GarmentsByCriteriaSearcher";
import { toProductResponse } from "@/contexts/backend/products/application/ProductResponse";
import type { GarmentSearchCriteria } from "@/contexts/backend/products/domain/garment-search/GarmentSearchCriteria";
import type { ProductRepository } from "@/contexts/backend/products/domain/ProductRepository";

import { Mock } from "../../../../shared/Mock";
import { ProductMother } from "../../domain/ProductMother";
import { ProductVariantMother } from "../../domain/ProductVariantMother";

const anyGarment: GarmentSearchCriteria = {
	categories: [],
	colors: [],
	sizes: [],
	maxPrice: null,
};

describe("GarmentsByCriteriaSearcher should", () => {
	const repository = Mock.create<ProductRepository>();
	const searcher = new GarmentsByCriteriaSearcher(repository);

	const blackHoodie = ProductMother.create({
		category: "Sweatshirts",
		price: { amount: 95, currency: "EUR" },
		variants: [
			ProductVariantMother.createPrimitives({
				color: "Black",
				size: "M",
				onlineStock: 3,
			}),
			ProductVariantMother.createPrimitives({
				color: "Camel",
				size: "L",
				onlineStock: 0,
			}),
		],
	});
	const whiteTee = ProductMother.create({
		category: "T-shirts",
		price: { amount: 39, currency: "EUR" },
		variants: [
			ProductVariantMother.createPrimitives({
				color: "White",
				size: "M",
				onlineStock: 5,
			}),
		],
	});

	it("return every garment in stock when the criteria ask for nothing", async () => {
		repository.searchAllShouldReturn([blackHoodie, whiteTee]);

		expect(await searcher.search(anyGarment)).toEqual(
			[blackHoodie, whiteTee].map(toProductResponse),
		);
	});

	it("keep the garments of the requested categories within the budget", async () => {
		repository.searchAllShouldReturn([blackHoodie, whiteTee]);

		expect(
			await searcher.search({
				...anyGarment,
				categories: ["Sweatshirts", "T-shirts"],
				maxPrice: 50,
			}),
		).toEqual([toProductResponse(whiteTee)]);
	});

	it("keep the garments with a variant of the requested color and size", async () => {
		repository.searchAllShouldReturn([blackHoodie, whiteTee]);

		expect(
			await searcher.search({
				...anyGarment,
				colors: ["Black"],
				sizes: ["M"],
			}),
		).toEqual([toProductResponse(blackHoodie)]);
	});

	it("skip the garments whose requested variant is out of stock", async () => {
		repository.searchAllShouldReturn([blackHoodie, whiteTee]);

		expect(
			await searcher.search({ ...anyGarment, colors: ["Camel"] }),
		).toEqual([]);
	});
});
