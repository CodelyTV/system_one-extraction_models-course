import type { CatalogFacets } from "../../../domain/garment-search/CatalogFacets";
import { GarmentCatalog } from "../../../domain/garment-search/GarmentCatalog";
import type { ProductRepository } from "../../../domain/ProductRepository";

export class CatalogFacetsLister {
	constructor(private readonly repository: ProductRepository) {}

	async list(): Promise<CatalogFacets> {
		return new GarmentCatalog(await this.repository.searchAll()).facets();
	}
}
