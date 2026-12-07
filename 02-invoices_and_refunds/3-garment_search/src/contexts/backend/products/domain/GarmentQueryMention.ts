export type GarmentQueryRange = { start: number; end: number };

export type GarmentQueryMention = GarmentQueryRange &
	(
		| { facet: "category" | "color" | "size"; words: string }
		| { facet: "maxPrice"; amount: number }
	);
