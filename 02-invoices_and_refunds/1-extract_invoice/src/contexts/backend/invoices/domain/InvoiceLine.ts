import { Money } from "./Money";

export type InvoiceLinePrimitives = {
	description: string | null;
	quantity: number | null;
	unitPrice: number | null;
	amount: number | null;
};

export class InvoiceLine {
	constructor(
		readonly description: string | null,
		readonly quantity: number | null,
		readonly unitPrice: number | null,
		readonly amount: number | null,
	) {}

	static fromPrimitives(primitives: InvoiceLinePrimitives): InvoiceLine {
		return new InvoiceLine(
			primitives.description,
			primitives.quantity,
			primitives.unitPrice,
			primitives.amount,
		);
	}

	total(): number | null {
		if (this.amount !== null) {
			return this.amount;
		}

		if (this.quantity === null || this.unitPrice === null) {
			return null;
		}

		return Money.round(this.quantity * this.unitPrice);
	}

	toPrimitives(): InvoiceLinePrimitives {
		return {
			description: this.description,
			quantity: this.quantity,
			unitPrice: this.unitPrice,
			amount: this.amount,
		};
	}
}
