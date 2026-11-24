import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

export type InvoiceUploadedDomainEventPrimitives = {
	id: string;
	supplierName: string | null;
	number: string | null;
	total: number | null;
	currency: string | null;
};

export class InvoiceUploadedDomainEvent extends DomainEvent {
	static readonly eventName = "codely.billing.invoice.uploaded";

	constructor(
		readonly id: string,
		readonly supplierName: string | null,
		readonly number: string | null,
		readonly total: number | null,
		readonly currency: string | null,
		eventId?: string,
		occurredOn?: string,
	) {
		super(InvoiceUploadedDomainEvent.eventName, id, eventId, occurredOn);
	}

	toPrimitives(): InvoiceUploadedDomainEventPrimitives {
		return {
			id: this.id,
			supplierName: this.supplierName,
			number: this.number,
			total: this.total,
			currency: this.currency,
		};
	}
}
