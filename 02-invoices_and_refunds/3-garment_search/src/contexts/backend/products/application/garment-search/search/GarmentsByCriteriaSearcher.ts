import type { GarmentSearchCriteria } from "../../../domain/garment-search/GarmentSearchCriteria";
import type { ProductRepository } from "../../../domain/ProductRepository";
import { type ProductResponse, toProductResponse } from "../../ProductResponse";

export class GarmentsByCriteriaSearcher {
	constructor(private readonly repository: ProductRepository) {}

	async search(criteria: GarmentSearchCriteria): Promise<ProductResponse[]> {
		const products = await this.repository.searchAll();

		return products
			.filter((product) => product.isAvailableFor(criteria))
			.map(toProductResponse);
	}
}
