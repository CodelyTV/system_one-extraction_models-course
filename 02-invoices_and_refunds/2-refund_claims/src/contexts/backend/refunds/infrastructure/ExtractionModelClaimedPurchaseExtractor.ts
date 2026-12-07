import {
	experimental_extract as extract,
	type Experimental_ExtractionField as ExtractionField,
	type Experimental_ExtractionModel as ExtractionModel,
} from "ai";

import { modelCostUsd } from "@/contexts/backend/shared/infrastructure/modelCostUsd";
import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { ClaimedPurchase } from "../domain/ClaimedPurchase";
import { ClaimedPurchaseExtractor } from "../domain/ClaimedPurchaseExtractor";
import type { CostedResult } from "../domain/CostedResult";

export const claimedPurchaseFields = {
	product_name: {
		type: "text",
		instructions:
			"The product or service the customer asks to refund, written as it appears on the invoice. Null when the claim names nothing that is on the invoice.",
	},
	amount: {
		type: "number",
		decimals: 2,
		instructions:
			"The amount the invoice charges for the claimed product: the total of its line, or only the claimed units when the customer asks to refund part of the line.",
	},
	currency: {
		type: "text",
		instructions:
			"ISO 4217 currency code of the invoice amounts, e.g. EUR, GBP or USD.",
	},
	purchase_date: {
		type: "date",
		instructions: "The date of the invoice or receipt.",
	},
	invoice_number: {
		type: "text",
		instructions: "The invoice or receipt number.",
	},
	customer_language: {
		type: "text",
		instructions:
			"ISO 639-1 code of the language the customer wrote the claim in, e.g. en or es.",
	},
} as const satisfies Record<string, ExtractionField>;

export class ExtractionModelClaimedPurchaseExtractor extends ClaimedPurchaseExtractor {
	constructor(private readonly model: ExtractionModel) {
		super();
	}

	async extract(
		message: string,
		invoicePhoto: InvoicePhoto,
		receivedOn: string,
	): Promise<CostedResult<ClaimedPurchase>> {
		const { answers, providerMetadata } = await extract({
			model: this.model,
			state: [
				{
					type: "text",
					text: `Refund claim written by the customer:\n${message}\n\nThe attached image is the invoice of the purchase.`,
				},
				{
					type: "file",
					mediaType: invoicePhoto.mediaType,
					data: invoicePhoto.bytes,
				},
			],
			fields: claimedPurchaseFields,
			referenceDate: receivedOn,
			maxRetries: 0,
		});

		return {
			result: new ClaimedPurchase(
				answers.product_name.value,
				answers.amount.value,
				answers.currency.value,
				answers.purchase_date.value,
				answers.invoice_number.value,
				answers.customer_language.value,
			),
			costUsd: modelCostUsd(providerMetadata),
		};
	}
}
