import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import type { InvoiceData } from "./InvoiceData";

export abstract class InvoiceDataExtractor {
	abstract extract(
		photo: InvoicePhoto,
		uploadedAt: string,
	): Promise<InvoiceData>;
}
