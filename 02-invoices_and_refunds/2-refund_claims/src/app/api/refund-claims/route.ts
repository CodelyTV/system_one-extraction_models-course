import { randomUUID } from "node:crypto";

import { billingContainer } from "@/contexts/backend/shared/infrastructure/BillingContainer";
import { CodelyError } from "@/contexts/shared/domain/CodelyError";

export const dynamic = "force-dynamic";

function textField(form: FormData, name: string): string {
	const value = form.get(name);

	return typeof value === "string" ? value : "";
}

export async function POST(request: Request): Promise<Response> {
	const form = await request.formData();
	const invoice = form.get("invoice");

	if (!(invoice instanceof File)) {
		return Response.json(
			{ error: "Attach the invoice photo in the invoice field" },
			{ status: 400 },
		);
	}

	const id = randomUUID();

	try {
		await billingContainer.refundClaimCreator.create(
			id,
			textField(form, "customerName"),
			textField(form, "message"),
			textField(form, "receivedOn"),
			invoice.type,
			new Uint8Array(await invoice.arrayBuffer()),
		);
	} catch (error) {
		if (CodelyError.is(error)) {
			return Response.json({ error: error.message }, { status: 400 });
		}

		throw error;
	}

	return Response.json(
		{ claim: await billingContainer.refundClaimFinder.find(id) },
		{ status: 202 },
	);
}
