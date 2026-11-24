import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";
import { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { Invoice } from "../../domain/Invoice";
import type { InvoiceDataExtractor } from "../../domain/InvoiceDataExtractor";
import type { InvoiceRepository } from "../../domain/InvoiceRepository";

export class InvoiceUploader {
	constructor(
		private readonly repository: InvoiceRepository,
		private readonly extractor: InvoiceDataExtractor,
		private readonly clock: Clock,
		private readonly eventBus: EventBus,
	) {}

	async upload(
		id: string,
		fileName: string,
		mediaType: string,
		bytes: Uint8Array,
	): Promise<void> {
		const photo = new InvoicePhoto(mediaType, bytes);

		const now = this.clock.now();

		const invoiceData = await this.extractor.extract(photo, now);

		const invoice = Invoice.upload(id, fileName, photo, invoiceData, now);

		await this.repository.save(invoice);
		await this.eventBus.publish(invoice.pullDomainEvents());
	}
}
