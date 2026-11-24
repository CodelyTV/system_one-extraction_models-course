import { randomUUID } from "node:crypto";

import { billingContainer } from "@/contexts/backend/shared/infrastructure/BillingContainer";
import { CodelyError } from "@/contexts/shared/domain/CodelyError";

import { isModelError, plainModelErrorMessage } from "../modelErrors";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
	const photo = (await request.formData()).get("photo");

	if (!(photo instanceof File)) {
		return Response.json(
			{ error: "Send the invoice photo in the photo field" },
			{ status: 400 },
		);
	}

	const id = randomUUID();

	try {
		await billingContainer.invoiceUploader.upload(
			id,
			photo.name,
			photo.type,
			new Uint8Array(await photo.arrayBuffer()),
		);
	} catch (error) {
		if (CodelyError.is(error)) {
			return Response.json({ error: error.message }, { status: 400 });
		}

		if (isModelError(error)) {
			return Response.json(
				{ error: plainModelErrorMessage(error) },
				{ status: 502 },
			);
		}

		throw error;
	}

	const invoices = await billingContainer.allInvoicesSearcher.searchAll();

	return Response.json(
		{ invoice: invoices.find((invoice) => invoice.id === id) },
		{ status: 201 },
	);
}
