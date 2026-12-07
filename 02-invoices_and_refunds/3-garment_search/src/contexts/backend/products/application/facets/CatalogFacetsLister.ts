import {
	type CatalogFacets,
	catalogFacetsOf,
} from "../../domain/CatalogFacets";
import type { ProductRepository } from "../../domain/ProductRepository";

export class CatalogFacetsLister {
	constructor(private readonly repository: ProductRepository) {}

	async list(): Promise<CatalogFacets> {
		return catalogFacetsOf(await this.repository.searchAll());
	}
}
