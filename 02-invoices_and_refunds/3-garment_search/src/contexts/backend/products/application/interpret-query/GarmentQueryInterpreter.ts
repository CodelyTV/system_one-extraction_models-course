import { GarmentCatalog } from "../../domain/GarmentCatalog";
import type { GarmentQueryMentionsExtractor } from "../../domain/GarmentQueryMentionsExtractor";
import type { GarmentQueryPart } from "../../domain/GarmentQueryPart";
import type { ProductRepository } from "../../domain/ProductRepository";

export class GarmentQueryInterpreter {
	constructor(
		private readonly repository: ProductRepository,
		private readonly extractor: GarmentQueryMentionsExtractor,
	) {}

	async interpret(query: string): Promise<GarmentQueryPart[]> {
		if (query.trim() === "") {
			return [];
		}

		const [mentions, products] = await Promise.all([
			this.extractor.extract(query),
			this.repository.searchAll(),
		]);

		const catalog = new GarmentCatalog(products);

		return mentions.map((mention) => catalog.partFor(mention));
	}
}
