import type { GarmentQueryRange } from "./GarmentQueryMention";
import type { Size } from "./ProductVariant";

export type GarmentQueryPart = GarmentQueryRange &
	(
		| { facet: "category"; categories: string[] }
		| { facet: "color"; colors: string[] }
		| { facet: "size"; sizes: Size[] }
		| { facet: "maxPrice"; maxPrice: number | null }
	);

export type GarmentQueryFacet = GarmentQueryPart["facet"];
