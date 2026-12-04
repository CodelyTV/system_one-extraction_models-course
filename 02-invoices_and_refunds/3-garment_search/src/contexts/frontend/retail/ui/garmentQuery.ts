import type { GarmentQueryPart } from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";
import type { GarmentSearchCriteria } from "@/contexts/backend/products/domain/garment-search/GarmentSearchCriteria";

export type QuerySegment = { text: string; part: GarmentQueryPart | null };

export type Refinements = Partial<Record<string, GarmentQueryPart>>;

export function partsStillWritten(
	parts: GarmentQueryPart[],
	interpretedQuery: string,
	query: string,
): GarmentQueryPart[] {
	return parts.filter(
		(part) =>
			part.end <= query.length &&
			query.slice(part.start, part.end) ===
				interpretedQuery.slice(part.start, part.end),
	);
}

export function segmentsOf(
	query: string,
	parts: GarmentQueryPart[],
): QuerySegment[] {
	const segments: QuerySegment[] = [];
	let cursor = 0;

	for (const part of parts) {
		if (part.start > cursor) {
			segments.push({
				text: query.slice(cursor, part.start),
				part: null,
			});
		}

		segments.push({ text: query.slice(part.start, part.end), part });
		cursor = part.end;
	}

	if (cursor < query.length) {
		segments.push({ text: query.slice(cursor), part: null });
	}

	return segments;
}

export function refinementKey(query: string, part: GarmentQueryPart): string {
	return `${part.facet}:${query.slice(part.start, part.end).toLowerCase()}`;
}

export function refinedParts(
	query: string,
	parts: GarmentQueryPart[],
	refinements: Refinements,
): GarmentQueryPart[] {
	return parts.map((part) => {
		const refined = refinements[refinementKey(query, part)];

		return refined
			? { ...refined, start: part.start, end: part.end }
			: part;
	});
}

export function criteriaOf(parts: GarmentQueryPart[]): GarmentSearchCriteria {
	const criteria: GarmentSearchCriteria = {
		categories: [],
		colors: [],
		sizes: [],
		maxPrice: null,
	};

	for (const part of parts) {
		if (part.facet === "category") {
			criteria.categories = part.categories;
		} else if (part.facet === "color") {
			criteria.colors = part.colors;
		} else if (part.facet === "size") {
			criteria.sizes = part.sizes;
		} else {
			criteria.maxPrice = part.maxPrice;
		}
	}

	return criteria;
}
