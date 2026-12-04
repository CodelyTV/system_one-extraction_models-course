import { APICallError } from "@ai-sdk/provider";
import { describe, expect, it, vi } from "vitest";

import { CloudflareClairicExtractionModel } from "@/contexts/backend/shared/infrastructure/cloudflare/CloudflareClairicExtractionModel";

function modelAnswering(
	status: number,
	body: unknown,
): {
	model: CloudflareClairicExtractionModel;
	fetch: ReturnType<typeof vi.fn<typeof globalThis.fetch>>;
} {
	const fetch = vi.fn<typeof globalThis.fetch>(async () =>
		Promise.resolve(new Response(JSON.stringify(body), { status })),
	);
	const model = new CloudflareClairicExtractionModel({
		accountId: "account-id",
		apiToken: "api-token",
		gatewayId: "codely-course",
		fetch,
	});

	return { model, fetch };
}

const options = {
	state: [
		{
			type: "file" as const,
			mediaType: "image/png",
			data: { type: "data" as const, data: new Uint8Array([1, 2, 3]) },
		},
	],
	fields: {
		total: {
			type: "number" as const,
			instructions: "The total",
			decimals: 2,
		},
		items: { type: "list" as const, items: "text" as const },
	},
	referenceDate: "2026-11-23",
};

describe("CloudflareClairicExtractionModel should", () => {
	it("send the photo, the fields and the reference date through the AI gateway", async () => {
		const { model, fetch } = modelAnswering(200, {
			success: true,
			result: {
				model: "clairic-27b",
				answers: {},
				truncated: false,
				usage: { input_tokens: 10, output_tokens: 1 },
			},
		});

		await model.doExtract(options);

		const [url, init] = fetch.mock.calls[0];
		expect(url).toBe(
			"https://api.cloudflare.com/client/v4/accounts/account-id/ai/run/@cf/cloudflare/clairic",
		);
		expect(init?.headers).toMatchObject({
			authorization: "Bearer api-token",
			"cf-aig-gateway-id": "codely-course",
		});
		expect(JSON.parse(String(init?.body))).toEqual({
			model: "@cf/cloudflare/clairic",
			state: "",
			images: [{ content_type: "image/png", base64: "AQID" }],
			documents: [],
			fields: {
				total: {
					type: "number",
					instructions: "The total",
					decimals: 2,
				},
				items: { type: "list", items: "text" },
			},
			reference_date: "2026-11-23",
		});
	});

	it("translate Clairic answers, nulls included, into extraction answers", async () => {
		const { model } = modelAnswering(200, {
			success: true,
			result: {
				model: "clairic-27b",
				answers: {
					total: {
						type: "number",
						value: null,
						p_null: 0.99,
						confidence: 0.99,
					},
					items: {
						type: "list",
						value: ["Chair", "Desk"],
						p_null: 0.01,
						confidence: 0.98,
						confidences: [0.99, 0.97],
					},
				},
				truncated: false,
				usage: {
					input_tokens: 124_090,
					output_tokens: 373,
					passes: 16,
				},
			},
		});

		const result = await model.doExtract(options);

		expect(result.answers).toEqual({
			total: {
				type: "number",
				value: null,
				pNull: 0.99,
				confidence: 0.99,
			},
			items: {
				type: "list",
				value: ["Chair", "Desk"],
				pNull: 0.01,
				confidence: 0.98,
				items: [{ confidence: 0.99 }, { confidence: 0.97 }],
			},
		});
		expect(result.usage).toEqual({
			inputTokens: 124_090,
			outputTokens: 373,
		});
	});

	it("fail with a retryable API call error when the spend limit is reached", async () => {
		const { model } = modelAnswering(429, {
			success: false,
			errors: [{ message: "Spend limit exceeded" }],
		});

		const error = await model
			.doExtract(options)
			.catch((thrown: unknown) => thrown);

		expect(APICallError.isInstance(error)).toBe(true);
		expect(error).toMatchObject({
			message: "Spend limit exceeded",
			statusCode: 429,
			isRetryable: true,
		});
	});

	it("report where in the text each value is written", async () => {
		const { model } = modelAnswering(200, {
			success: true,
			result: {
				model: "clairic-27b",
				answers: {
					color: { type: "text", value: "black", span: [2, 7] },
				},
				truncated: false,
				usage: { input_tokens: 10, output_tokens: 1 },
			},
		});

		const { answers } = await model.doExtract({
			state: [{ type: "text", text: "a black hoodie" }],
			fields: { color: { type: "text" } },
		});

		expect(answers.color).toMatchObject({
			value: "black",
			source: { type: "text", part: 0, start: 2, end: 7 },
		});
	});
});
