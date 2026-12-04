import type { Product, ProductColor } from "../Product";
import { type Size, sizeOrder } from "../ProductVariant";

export type CatalogFacets = {
	categories: string[];
	colors: ProductColor[];
	sizes: Size[];
	priceRange: { min: number; max: number };
};

export function catalogFacetsOf(products: Product[]): CatalogFacets {
	const colors = new Map<string, ProductColor>();
	const sizes = new Set<Size>();

	for (const product of products) {
		for (const color of product.colors()) {
			if (!colors.has(color.name)) {
				colors.set(color.name, color);
			}
		}

		for (const variant of product.variants) {
			sizes.add(variant.size);
		}
	}

	const prices = products.map((product) => product.price.amount);

	return {
		categories: [
			...new Set(products.map((product) => product.category)),
		].sort(),
		colors: [...colors.values()].sort((a, b) =>
			a.name.localeCompare(b.name),
		),
		sizes: sizeOrder.filter((size) => sizes.has(size)),
		priceRange: {
			min: prices.length > 0 ? Math.min(...prices) : 0,
			max: prices.length > 0 ? Math.max(...prices) : 0,
		},
	};
}
