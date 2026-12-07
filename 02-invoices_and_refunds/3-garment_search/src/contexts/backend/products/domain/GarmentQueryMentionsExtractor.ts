import type { GarmentQueryMention } from "./GarmentQueryMention";

export abstract class GarmentQueryMentionsExtractor {
	abstract extract(query: string): Promise<GarmentQueryMention[]>;
}
