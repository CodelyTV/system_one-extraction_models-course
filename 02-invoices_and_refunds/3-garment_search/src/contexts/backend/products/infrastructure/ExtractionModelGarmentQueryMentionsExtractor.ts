import {
	experimental_extract as extract,
	type Experimental_ExtractionField as ExtractionField,
	type Experimental_ExtractionModel as ExtractionModel,
} from "ai";

import type { GarmentQueryMention } from "../domain/garment-search/GarmentQueryMention";
import { GarmentQueryMentionsExtractor } from "../domain/garment-search/GarmentQueryMentionsExtractor";

export const garmentQueryFields = {
	garment: {
		type: "text",
		instructions: "The kind of garment the shopper is looking for.",
	},
	color: {
		type: "text",
		instructions: "The color the shopper wants the garment in.",
	},
	size: {
		type: "text",
		instructions: "The size the shopper wants the garment in.",
	},
	max_price: {
		type: "number",
		decimals: 0,
		instructions: "The most the shopper wants to pay for the garment.",
	},
} as const satisfies Record<string, ExtractionField>;

type Answer<Value> = {
	value: Value | null;
	source?: { type: "text"; start: number; end: number } | { type: "file" };
};

type Written<Value> = { value: Value; start: number; end: number };

export class ExtractionModelGarmentQueryMentionsExtractor extends GarmentQueryMentionsExtractor {
	constructor(private readonly model: ExtractionModel) {
		super();
	}

	async extract(query: string): Promise<GarmentQueryMention[]> {
		const { answers } = await extract({
			model: this.model,
			state: query,
			fields: garmentQueryFields,
			maxRetries: 0,
		});

		const garment = this.writtenInQuery(answers.garment);
		const color = this.writtenInQuery(answers.color);
		const size = this.writtenInQuery(answers.size);
		const maxPrice = this.writtenInQuery(answers.max_price);

		const mentions: GarmentQueryMention[] = [];

		if (garment) {
			mentions.push({
				facet: "category",
				start: garment.start,
				end: garment.end,
				words: garment.value,
			});
		}

		if (color) {
			mentions.push({
				facet: "color",
				start: color.start,
				end: color.end,
				words: color.value,
			});
		}

		if (size) {
			mentions.push({
				facet: "size",
				start: size.start,
				end: size.end,
				words: size.value,
			});
		}

		if (maxPrice) {
			mentions.push({
				facet: "maxPrice",
				start: maxPrice.start,
				end: maxPrice.end,
				amount: maxPrice.value,
			});
		}

		return this.withoutOverlaps(mentions);
	}

	private writtenInQuery<Value>(
		answer: Answer<Value>,
	): Written<Value> | null {
		if (answer.value === null || answer.source?.type !== "text") {
			return null;
		}

		return {
			value: answer.value,
			start: answer.source.start,
			end: answer.source.end,
		};
	}

	private withoutOverlaps(
		mentions: GarmentQueryMention[],
	): GarmentQueryMention[] {
		const kept: GarmentQueryMention[] = [];

		for (const mention of [...mentions].sort((a, b) => a.start - b.start)) {
			const previous = kept.at(-1);

			if (!previous || mention.start >= previous.end) {
				kept.push(mention);
			}
		}

		return kept;
	}
}
