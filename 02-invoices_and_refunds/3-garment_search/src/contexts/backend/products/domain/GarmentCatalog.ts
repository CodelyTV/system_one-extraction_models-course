import { type CatalogFacets, catalogFacetsOf } from "./CatalogFacets";
import { colorsOfFamilies } from "./ColorFamily";
import type { GarmentQueryMention } from "./GarmentQueryMention";
import type { GarmentQueryPart } from "./GarmentQueryPart";
import type { Product } from "./Product";
import { type Size, sizeOrder } from "./ProductVariant";

const sizeNames: Record<Size, string[]> = {
	XS: ["xs", "extra small", "x-small"],
	S: ["s", "small"],
	M: ["m", "medium"],
	L: ["l", "large"],
	XL: ["xl", "extra large", "x-large"],
};

const shortestWordToMatchByPrefix = 4;

export class GarmentCatalog {
	private readonly facets: CatalogFacets;

	constructor(private readonly products: Product[]) {
		this.facets = catalogFacetsOf(products);
	}

	partFor(mention: GarmentQueryMention): GarmentQueryPart {
		const { start, end } = mention;

		switch (mention.facet) {
			case "category":
				return {
					facet: "category",
					start,
					end,
					categories: this.categoriesSelling(mention.words),
				};
			case "color":
				return {
					facet: "color",
					start,
					end,
					colors: this.colorsCalled(mention.words),
				};
			case "size":
				return {
					facet: "size",
					start,
					end,
					sizes: this.sizesCalled(mention.words),
				};
			case "maxPrice":
				return {
					facet: "maxPrice",
					start,
					end,
					maxPrice: mention.amount,
				};
		}
	}

	private categoriesSelling(garment: string): string[] {
		const garmentWords = wordsOf(garment);

		return this.facets.categories.filter(
			(category) =>
				mentionsAnyOf(garmentWords, category) ||
				this.products.some(
					(product) =>
						product.category === category &&
						mentionsAnyOf(
							garmentWords,
							`${product.name} ${product.description}`,
						),
				),
		);
	}

	private colorsCalled(color: string): string[] {
		const colorWords = wordsOf(color);
		const calledByName = this.facets.colors.filter((catalogColor) =>
			colorWords.includes(catalogColor.name.toLowerCase()),
		);
		const colors =
			calledByName.length > 0
				? calledByName
				: colorsOfFamilies(this.facets.colors, colorWords);

		return colors.map((catalogColor) => catalogColor.name);
	}

	private sizesCalled(size: string): Size[] {
		const written = size
			.toLowerCase()
			.replace(/\bsize\b/u, "")
			.trim();

		return sizeOrder.filter(
			(catalogSize) =>
				this.facets.sizes.includes(catalogSize) &&
				sizeNames[catalogSize].includes(written),
		);
	}
}

function wordsOf(text: string): string[] {
	return text
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter((word) => word !== "")
		.map((word) =>
			word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word,
		);
}

function mentionsAnyOf(garmentWords: string[], text: string): boolean {
	return wordsOf(text).some((word) =>
		garmentWords.some(
			(garmentWord) =>
				word === garmentWord ||
				(garmentWord.length >= shortestWordToMatchByPrefix &&
					word.startsWith(garmentWord)),
		),
	);
}
