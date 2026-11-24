import type { InvoiceData } from "./InvoiceData";
import type { InvoicePhoto } from "./InvoicePhoto";

export abstract class InvoiceDataExtractor {
	abstract extract(
		photo: InvoicePhoto,
		uploadedAt: string,
	): Promise<InvoiceData>;
}
