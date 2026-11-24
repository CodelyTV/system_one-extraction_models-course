import { billingContainer } from "@/contexts/backend/shared/infrastructure/BillingContainer";
import { InvoiceInbox } from "@/contexts/frontend/billing/sections/InvoiceInbox";

export const dynamic = "force-dynamic";

export default async function PurchaseInvoicesPage() {
	const invoices = await billingContainer.allInvoicesSearcher.searchAll();

	return <InvoiceInbox initialInvoices={invoices} />;
}
