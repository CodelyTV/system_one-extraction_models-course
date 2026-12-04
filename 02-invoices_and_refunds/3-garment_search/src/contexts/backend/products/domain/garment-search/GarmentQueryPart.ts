import type { Size } from "../ProductVariant";

type QueryRange = { start: number; end: number };

export type GarmentQueryPart = QueryRange &
	(
		| { facet: "category"; categories: string[] }
		| { facet: "color"; colors: string[] }
		| { facet: "size"; sizes: Size[] }
		| { facet: "maxPrice"; maxPrice: number | null }
	);

export type GarmentQueryFacet = GarmentQueryPart["facet"];
