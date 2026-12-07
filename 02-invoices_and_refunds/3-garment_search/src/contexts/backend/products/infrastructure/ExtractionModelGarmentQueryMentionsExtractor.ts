import {
	experimental_extract as extract,
	type Experimental_ExtractionField as ExtractionField,
	type Experimental_ExtractionModel as ExtractionModel,
} from "ai";

import type {
	GarmentQueryMention,
	GarmentQueryRange,
} from "../domain/GarmentQueryMention";
import { GarmentQueryMentionsExtractor } from "../domain/GarmentQueryMentionsExtractor";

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

		const mentions = [
			this.mentionOf(answers.garment, (words, range) => ({
				facet: "category",
				words,
				...range,
			})),
			this.mentionOf(answers.color, (words, range) => ({
				facet: "color",
				words,
				...range,
			})),
			this.mentionOf(answers.size, (words, range) => ({
				facet: "size",
				words,
				...range,
			})),
			this.mentionOf(answers.max_price, (amount, range) => ({
				facet: "maxPrice",
				amount,
				...range,
			})),
		].filter((mention) => mention !== null);

		return this.withoutOverlaps(mentions);
	}

	private mentionOf<Value>(
		answer: Answer<Value>,
		toMention: (
			value: Value,
			range: GarmentQueryRange,
		) => GarmentQueryMention,
	): GarmentQueryMention | null {
		if (answer.value === null || answer.source?.type !== "text") {
			return null;
		}

		return toMention(answer.value, {
			start: answer.source.start,
			end: answer.source.end,
		});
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
