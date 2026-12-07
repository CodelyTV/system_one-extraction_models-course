import { describe, expect, it } from "vitest";

import { catalogFacetsOf } from "@/contexts/backend/products/domain/CatalogFacets";
import { GarmentCatalog } from "@/contexts/backend/products/domain/GarmentCatalog";

import { ProductMother } from "./ProductMother";
import { ProductVariantMother } from "./ProductVariantMother";

const variant = (
	color: string,
	colorHex: string,
	size: "S" | "M" | "L",
): ReturnType<typeof ProductVariantMother.createPrimitives> =>
	ProductVariantMother.createPrimitives({ color, colorHex, size });

const products = [
	ProductMother.create({
		name: "Aggregate Hoodie",
		category: "Sweatshirts",
		description: "Hoodie with a brushed interior.",
		price: { amount: 95, currency: "EUR" },
		variants: [
			variant("Black", "#1a1a1a", "M"),
			variant("Navy", "#26364f", "L"),
		],
	}),
	ProductMother.create({
		name: "Merge Conflict Jeans",
		category: "Trousers",
		description: "Sturdy denim jeans with a straight cut.",
		price: { amount: 85, currency: "EUR" },
		variants: [
			variant("Sky", "#bcd6e8", "S"),
			variant("Moss", "#6d7a4f", "M"),
		],
	}),
];

const catalog = new GarmentCatalog(products);

const at = { start: 0, end: 5 };

describe("GarmentCatalog should", () => {
	it("list what the shopper can choose from", () => {
		expect(catalogFacetsOf(products)).toEqual({
			categories: ["Sweatshirts", "Trousers"],
			colors: [
				{ name: "Black", hex: "#1a1a1a" },
				{ name: "Moss", hex: "#6d7a4f" },
				{ name: "Navy", hex: "#26364f" },
				{ name: "Sky", hex: "#bcd6e8" },
			],
			sizes: ["S", "M", "L"],
			priceRange: { min: 85, max: 95 },
		});
	});

	it("find the category of a garment named in a product", () => {
		expect(
			catalog.partFor({ ...at, facet: "category", words: "jeans" }),
		).toEqual({ ...at, facet: "category", categories: ["Trousers"] });
	});

	it("find the category of a garment the shopper has not finished typing", () => {
		expect(
			catalog.partFor({ ...at, facet: "category", words: "hood" }),
		).toEqual({ ...at, facet: "category", categories: ["Sweatshirts"] });
	});

	it("leave the category open when the catalogue does not sell the garment", () => {
		expect(
			catalog.partFor({ ...at, facet: "category", words: "scarf" }),
		).toEqual({ ...at, facet: "category", categories: [] });
	});

	it("find the colors the shopper calls by their catalogue name", () => {
		expect(
			catalog.partFor({ ...at, facet: "color", words: "navy or black" }),
		).toEqual({ ...at, facet: "color", colors: ["Black", "Navy"] });
	});

	it("find every catalogue color of the family the shopper asks for", () => {
		expect(
			catalog.partFor({ ...at, facet: "color", words: "blue" }),
		).toEqual({
			...at,
			facet: "color",
			colors: ["Navy", "Sky"],
		});
	});

	it("keep only the dark colors of the family when the shopper asks so", () => {
		expect(
			catalog.partFor({ ...at, facet: "color", words: "dark blue" }),
		).toEqual({ ...at, facet: "color", colors: ["Navy"] });
	});

	it("find the size by its code or by its name", () => {
		expect(
			catalog.partFor({ ...at, facet: "size", words: "size M" }),
		).toEqual({
			...at,
			facet: "size",
			sizes: ["M"],
		});
		expect(
			catalog.partFor({ ...at, facet: "size", words: "large" }),
		).toEqual({
			...at,
			facet: "size",
			sizes: ["L"],
		});
	});

	it("keep the budget the shopper states", () => {
		expect(
			catalog.partFor({ ...at, facet: "maxPrice", amount: 90 }),
		).toEqual({
			...at,
			facet: "maxPrice",
			maxPrice: 90,
		});
	});
});
