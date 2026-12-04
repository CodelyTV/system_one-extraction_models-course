import {
	APICallError,
	type Experimental_DecisionModelV4StatePart as StatePart,
	type Experimental_ExtractionModelV4 as ExtractionModelV4,
	type Experimental_ExtractionModelV4Answer as ExtractionAnswer,
	type Experimental_ExtractionModelV4CallOptions as ExtractionCallOptions,
	type Experimental_ExtractionModelV4Field as ExtractionField,
	type Experimental_ExtractionModelV4Result as ExtractionResult,
	UnsupportedFunctionalityError,
} from "@ai-sdk/provider";

export type CloudflareClairicSettings = {
	accountId: string;
	apiToken: string;
	gatewayId: string;
	fetch?: typeof fetch;
};

type ClairicFile = { content_type: string; base64: string };

type ClairicAnswer = {
	type: string;
	value: unknown;
	guess?: unknown;
	p_null?: number;
	confidence?: number;
	confidences?: number[];
	span?: [number, number] | null;
};

type ClairicResponse = {
	success: boolean;
	errors?: { message: string }[];
	result?: {
		model: string;
		answers: Record<string, ClairicAnswer>;
		truncated: boolean;
		usage: { input_tokens: number; output_tokens: number; passes?: number };
	};
};

export class CloudflareClairicExtractionModel implements ExtractionModelV4 {
	readonly specificationVersion = "v4";
	readonly provider = "cloudflare.workers-ai";
	readonly modelId = "@cf/cloudflare/clairic";
	readonly supportedFieldTypes = [
		"text",
		"number",
		"date",
		"time",
		"datetime",
		"duration",
		"list",
	] as const;

	constructor(private readonly settings: CloudflareClairicSettings) {}

	async doExtract(options: ExtractionCallOptions): Promise<ExtractionResult> {
		const url = `https://api.cloudflare.com/client/v4/accounts/${this.settings.accountId}/ai/run/${this.modelId}`;
		const body = {
			model: this.modelId,
			state: this.textOf(options.state),
			images: this.filesOf(options.state, (type) =>
				type.startsWith("image/"),
			),
			documents: this.filesOf(
				options.state,
				(type) => type === "application/pdf",
			),
			fields: Object.fromEntries(
				Object.entries(options.fields).map(([name, field]) => [
					name,
					this.toClairicField(field),
				]),
			),
			reference_date: options.referenceDate,
		};

		const response = await (this.settings.fetch ?? fetch)(url, {
			method: "POST",
			headers: {
				authorization: `Bearer ${this.settings.apiToken}`,
				"content-type": "application/json",
				"cf-aig-gateway-id": this.settings.gatewayId,
				...options.headers,
			},
			body: JSON.stringify(body),
			signal: options.abortSignal,
		});

		const responseBody = await response.text();
		const json = this.parse(responseBody);

		if (!response.ok || !json?.success || !json.result) {
			throw new APICallError({
				message: json?.errors?.length
					? json.errors.map((error) => error.message).join(", ")
					: `Clairic answered with HTTP ${response.status}`,
				url,
				requestBodyValues: { ...body, images: [], documents: [] },
				statusCode: response.status,
				responseBody,
				isRetryable: response.status === 429 || response.status >= 500,
			});
		}

		const { result } = json;

		return {
			answers: Object.fromEntries(
				Object.entries(result.answers).map(([name, answer]) => [
					name,
					this.toAnswer(answer, this.onlyTextPartOf(options.state)),
				]),
			),
			usage: {
				inputTokens: result.usage.input_tokens,
				outputTokens: result.usage.output_tokens,
			},
			warnings: result.truncated
				? [
						{
							type: "other",
							message:
								"Clairic could not complete every answer (truncated)",
						},
					]
				: [],
			providerMetadata: {
				cloudflare: { passes: result.usage.passes ?? null },
			},
			response: { modelId: result.model, body: result },
		};
	}

	private textOf(state: readonly StatePart[]): string {
		return state
			.map((part) => {
				if (part.type === "text") {
					return part.text;
				}

				return part.type === "json" ? JSON.stringify(part.value) : "";
			})
			.filter((text) => text !== "")
			.join("\n\n");
	}

	private filesOf(
		state: readonly StatePart[],
		accepts: (mediaType: string) => boolean,
	): ClairicFile[] {
		return state
			.filter((part) => part.type === "file" && accepts(part.mediaType))
			.map((part) => {
				if (part.type !== "file" || part.data.type !== "data") {
					throw new UnsupportedFunctionalityError({
						functionality: "Clairic only reads inline file data",
					});
				}

				const { data } = part.data;

				return {
					content_type: part.mediaType,
					base64:
						typeof data === "string"
							? data
							: Buffer.from(data).toString("base64"),
				};
			});
	}

	private toClairicField(field: ExtractionField): Record<string, unknown> {
		const { instructions, ...rest } = field;

		if (instructions !== undefined && typeof instructions !== "string") {
			throw new UnsupportedFunctionalityError({
				functionality: "Clairic only accepts text instructions",
			});
		}

		return instructions ? { ...rest, instructions } : rest;
	}

	private onlyTextPartOf(state: readonly StatePart[]): number | null {
		const textParts = state
			.map((part, index) => ({ part, index }))
			.filter(({ part }) => part.type !== "file");

		return textParts.length === 1 && textParts[0].part.type === "text"
			? textParts[0].index
			: null;
	}

	private toAnswer(
		answer: ClairicAnswer,
		textPart: number | null,
	): ExtractionAnswer {
		if (answer.type === "list") {
			return {
				type: "list",
				value: answer.value as string[] | number[] | null,
				pNull: answer.p_null,
				confidence: answer.confidence,
				items: answer.confidences?.map((confidence) => ({
					confidence,
				})),
			};
		}

		return {
			type: answer.type,
			value: answer.value,
			guess: answer.guess ?? undefined,
			pNull: answer.p_null,
			confidence: answer.confidence,
			source:
				answer.span && textPart !== null
					? {
							type: "text",
							part: textPart,
							start: answer.span[0],
							end: answer.span[1],
						}
					: undefined,
		} as ExtractionAnswer;
	}

	private parse(body: string): ClairicResponse | null {
		try {
			return JSON.parse(body) as ClairicResponse;
		} catch {
			return null;
		}
	}
}
