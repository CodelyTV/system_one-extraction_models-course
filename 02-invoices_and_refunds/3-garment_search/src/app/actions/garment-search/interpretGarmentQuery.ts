"use server";

import type { GarmentQueryPart } from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";
import { retailContainer } from "@/contexts/backend/shared/infrastructure/RetailContainer";

const maxQueryLength = 200;

export async function interpretGarmentQuery(
	query: string,
): Promise<GarmentQueryPart[]> {
	if (typeof query !== "string" || query.length > maxQueryLength) {
		throw new Error("query must be a text of at most 200 characters");
	}

	return retailContainer.garmentQueryInterpreter.interpret(query);
}
