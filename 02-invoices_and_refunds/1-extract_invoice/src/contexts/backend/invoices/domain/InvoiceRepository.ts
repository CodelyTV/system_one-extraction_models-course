import type { Invoice } from "./Invoice";

export abstract class InvoiceRepository {
	abstract save(invoice: Invoice): Promise<void>;

	abstract searchAll(): Promise<Invoice[]>;
}
