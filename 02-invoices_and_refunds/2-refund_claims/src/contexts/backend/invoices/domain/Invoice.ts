import { AggregateRoot } from "@/contexts/shared/domain/AggregateRoot";
import {
	InvoicePhoto,
	type InvoicePhotoPrimitives,
} from "@/contexts/shared/domain/InvoicePhoto";

import { InvoiceData, type InvoiceDataPrimitives } from "./InvoiceData";
import { InvoiceId } from "./InvoiceId";
import { InvoiceUploadedDomainEvent } from "./InvoiceUploadedDomainEvent";

export type InvoicePrimitives = {
	id: string;
	fileName: string;
	photo: InvoicePhotoPrimitives;
	data: InvoiceDataPrimitives;
	uploadedAt: string;
};

export class Invoice extends AggregateRoot {
	constructor(
		readonly id: InvoiceId,
		readonly fileName: string,
		readonly photo: InvoicePhoto,
		readonly data: InvoiceData,
		readonly uploadedAt: string,
	) {
		super();
	}

	static upload(
		id: string,
		fileName: string,
		photo: InvoicePhoto,
		data: InvoiceData,
		uploadedAt: string,
	): Invoice {
		const invoice = new Invoice(
			new InvoiceId(id),
			fileName,
			photo,
			data,
			uploadedAt,
		);

		invoice.record(
			new InvoiceUploadedDomainEvent(
				id,
				data.supplierName,
				data.number,
				data.total(),
				data.currency,
			),
		);

		return invoice;
	}

	static fromPrimitives(primitives: InvoicePrimitives): Invoice {
		return new Invoice(
			new InvoiceId(primitives.id),
			primitives.fileName,
			InvoicePhoto.fromPrimitives(primitives.photo),
			InvoiceData.fromPrimitives(primitives.data),
			primitives.uploadedAt,
		);
	}

	toPrimitives(): InvoicePrimitives {
		return {
			id: this.id.value,
			fileName: this.fileName,
			photo: this.photo.toPrimitives(),
			data: this.data.toPrimitives(),
			uploadedAt: this.uploadedAt,
		};
	}
}
