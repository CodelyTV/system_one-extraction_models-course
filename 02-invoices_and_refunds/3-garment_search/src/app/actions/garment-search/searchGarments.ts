"use server";

import type { ProductResponse } from "@/contexts/backend/products/application/ProductResponse";
import type { GarmentSearchCriteria } from "@/contexts/backend/products/domain/garment-search/GarmentSearchCriteria";
import {
	type Size,
	sizeOrder,
} from "@/contexts/backend/products/domain/ProductVariant";
import { retailContainer } from "@/contexts/backend/shared/infrastructure/RetailContainer";

function textsOf(value: unknown): string[] {
	return Array.isArray(value)
		? value.filter((item): item is string => typeof item === "string")
		: [];
}

export async function searchGarments(
	criteria: GarmentSearchCriteria,
): Promise<ProductResponse[]> {
	return retailContainer.garmentsByCriteriaSearcher.search({
		categories: textsOf(criteria.categories),
		colors: textsOf(criteria.colors),
		sizes: textsOf(criteria.sizes).filter((size): size is Size =>
			sizeOrder.includes(size as Size),
		),
		maxPrice:
			typeof criteria.maxPrice === "number" &&
			Number.isFinite(criteria.maxPrice)
				? criteria.maxPrice
				: null,
	});
}
