import type { Product } from "../Product";
import { type Size, sizeOrder } from "../ProductVariant";

import { type CatalogFacets, catalogFacetsOf } from "./CatalogFacets";
import { colorsOfFamilies } from "./ColorFamily";
import type { GarmentQueryMention } from "./GarmentQueryMention";
import type { GarmentQueryPart } from "./GarmentQueryPart";

const sizeNames: Record<Size, string[]> = {
	XS: ["xs", "extra small", "x-small"],
	S: ["s", "small"],
	M: ["m", "medium"],
	L: ["l", "large"],
	XL: ["xl", "extra large", "x-large"],
};

const shortestWordToMatchByPrefix = 4;

function wordsOf(text: string): string[] {
	return text
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter((word) => word !== "")
		.map((word) =>
			word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word,
		);
}

export class GarmentCatalog {
	private readonly catalogFacets: CatalogFacets;

	constructor(private readonly products: Product[]) {
		this.catalogFacets = catalogFacetsOf(products);
	}

	facets(): CatalogFacets {
		return this.catalogFacets;
	}

	partFor(mention: GarmentQueryMention): GarmentQueryPart {
		const { start, end } = mention;

		if (mention.facet === "maxPrice") {
			return { facet: "maxPrice", start, end, maxPrice: mention.amount };
		}

		if (mention.facet === "category") {
			return {
				facet: "category",
				start,
				end,
				categories: this.categoriesSelling(mention.words),
			};
		}

		if (mention.facet === "color") {
			return {
				facet: "color",
				start,
				end,
				colors: this.colorsCalled(mention.words),
			};
		}

		return {
			facet: "size",
			start,
			end,
			sizes: this.sizesCalled(mention.words),
		};
	}

	private categoriesSelling(garment: string): string[] {
		const garmentWords = wordsOf(garment);
		const isNamedIn = (text: string): boolean =>
			wordsOf(text).some((word) =>
				garmentWords.some(
					(garmentWord) =>
						word === garmentWord ||
						(garmentWord.length >= shortestWordToMatchByPrefix &&
							word.startsWith(garmentWord)),
				),
			);

		return this.catalogFacets.categories.filter(
			(category) =>
				isNamedIn(category) ||
				this.products.some(
					(product) =>
						product.category === category &&
						isNamedIn(`${product.name} ${product.description}`),
				),
		);
	}

	private colorsCalled(color: string): string[] {
		const colorWords = wordsOf(color);
		const calledByName = this.catalogFacets.colors.filter((catalogColor) =>
			colorWords.includes(catalogColor.name.toLowerCase()),
		);
		const colors =
			calledByName.length > 0
				? calledByName
				: colorsOfFamilies(this.catalogFacets.colors, colorWords);

		return colors.map((catalogColor) => catalogColor.name);
	}

	private sizesCalled(size: string): Size[] {
		const written = size
			.toLowerCase()
			.replace(/\bsize\b/u, "")
			.trim();

		return sizeOrder.filter(
			(catalogSize) =>
				this.catalogFacets.sizes.includes(catalogSize) &&
				sizeNames[catalogSize].includes(written),
		);
	}
}
