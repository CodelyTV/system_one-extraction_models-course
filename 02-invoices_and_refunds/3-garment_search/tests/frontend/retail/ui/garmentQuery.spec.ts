import { describe, expect, it } from "vitest";

import type { GarmentQueryPart } from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";
import {
	criteriaOf,
	partsStillWritten,
	refinedParts,
	refinementKey,
	segmentsOf,
} from "@/contexts/frontend/retail/ui/garmentQuery";

const query = "a black hoodie under 100 euros";
const color: GarmentQueryPart = {
	facet: "color",
	start: 2,
	end: 7,
	colors: ["Black"],
};
const category: GarmentQueryPart = {
	facet: "category",
	start: 8,
	end: 14,
	categories: ["Sweatshirts"],
};
const budget: GarmentQueryPart = {
	facet: "maxPrice",
	start: 15,
	end: 30,
	maxPrice: 100,
};

describe("garmentQuery should", () => {
	it("split the query into plain text and understood parts", () => {
		expect(segmentsOf(query, [color, category, budget])).toEqual([
			{ text: "a ", part: null },
			{ text: "black", part: color },
			{ text: " ", part: null },
			{ text: "hoodie", part: category },
			{ text: " ", part: null },
			{ text: "under 100 euros", part: budget },
		]);
	});

	it("keep the parts whose words are still written where they were understood", () => {
		expect(
			partsStillWritten(
				[color, category, budget],
				query,
				"a black jacket under 100 euros in M",
			),
		).toEqual([color, budget]);
	});

	it("drop the parts that no longer fit in a shorter query", () => {
		expect(
			partsStillWritten([color, category, budget], query, "a black"),
		).toEqual([color]);
	});

	it("replace a part with what the shopper refined for those words", () => {
		const refined: GarmentQueryPart = {
			...color,
			colors: ["Black", "Navy"],
		};

		expect(
			refinedParts(query, [color, category], {
				[refinementKey(query, color)]: refined,
			}),
		).toEqual([refined, category]);
	});

	it("turn the parts into search criteria", () => {
		expect(criteriaOf([color, category, budget])).toEqual({
			categories: ["Sweatshirts"],
			colors: ["Black"],
			sizes: [],
			maxPrice: 100,
		});
	});
});
