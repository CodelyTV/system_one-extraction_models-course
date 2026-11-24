import { billingContainer } from "@/contexts/backend/shared/infrastructure/BillingContainer";
import { RefundClaimsDesk } from "@/contexts/frontend/billing/sections/RefundClaimsDesk";

export const dynamic = "force-dynamic";

export default async function RefundClaimsPage() {
	const claims = await billingContainer.allRefundClaimsSearcher.searchAll();

	return <RefundClaimsDesk initialClaims={claims} />;
}
