type QueryRange = { start: number; end: number };

export type GarmentQueryMention = QueryRange &
	(
		| { facet: "category" | "color" | "size"; words: string }
		| { facet: "maxPrice"; amount: number }
	);
