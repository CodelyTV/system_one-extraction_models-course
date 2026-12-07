import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import type { ClaimedPurchase } from "./ClaimedPurchase";
import type { CostedResult } from "./CostedResult";

export abstract class ClaimedPurchaseExtractor {
	abstract extract(
		message: string,
		invoicePhoto: InvoicePhoto,
		receivedOn: string,
	): Promise<CostedResult<ClaimedPurchase>>;
}
