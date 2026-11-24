import { RefundClaimNotFoundError } from "@/contexts/backend/refunds/domain/errors/RefundClaimNotFoundError";
import { billingContainer } from "@/contexts/backend/shared/infrastructure/BillingContainer";

export const dynamic = "force-dynamic";

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ id: string }> },
): Promise<Response> {
	const { id } = await params;

	try {
		return Response.json({
			claim: await billingContainer.refundClaimFinder.find(id),
		});
	} catch (error) {
		if (error instanceof RefundClaimNotFoundError) {
			return Response.json({ error: error.message }, { status: 404 });
		}

		throw error;
	}
}
