import type { Size } from "../ProductVariant";

export type GarmentSearchCriteria = {
	categories: string[];
	colors: string[];
	sizes: Size[];
	maxPrice: number | null;
};
