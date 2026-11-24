import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import type { ClaimedPurchase } from "./ClaimedPurchase";

export abstract class ClaimedPurchaseExtractor {
	abstract extract(
		message: string,
		invoicePhoto: InvoicePhoto,
		receivedOn: string,
	): Promise<ClaimedPurchase>;
}
