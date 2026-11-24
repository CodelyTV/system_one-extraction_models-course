import { InvoiceLine, type InvoiceLinePrimitives } from "./InvoiceLine";
import { Money } from "./Money";

export type InvoiceDataPrimitives = {
	number: string | null;
	issueDate: string | null;
	dueDate: string | null;
	supplierName: string | null;
	supplierTaxId: string | null;
	customerName: string | null;
	currency: string | null;
	lines: InvoiceLinePrimitives[];
	taxRate: number | null;
	printedTotal: number | null;
};

export type InvoiceTotalCheck = "matches" | "mismatch" | "unverifiable";

export type InvoiceAmountsPrimitives = {
	subtotal: number | null;
	taxAmount: number | null;
	total: number | null;
	totalCheck: InvoiceTotalCheck;
};

export class InvoiceData {
	constructor(
		readonly number: string | null,
		readonly issueDate: string | null,
		readonly dueDate: string | null,
		readonly supplierName: string | null,
		readonly supplierTaxId: string | null,
		readonly customerName: string | null,
		readonly currency: string | null,
		readonly lines: InvoiceLine[],
		readonly taxRate: number | null,
		readonly printedTotal: number | null,
	) {}

	static fromPrimitives(primitives: InvoiceDataPrimitives): InvoiceData {
		return new InvoiceData(
			primitives.number,
			primitives.issueDate,
			primitives.dueDate,
			primitives.supplierName,
			primitives.supplierTaxId,
			primitives.customerName,
			primitives.currency,
			primitives.lines.map((line) => InvoiceLine.fromPrimitives(line)),
			primitives.taxRate,
			primitives.printedTotal,
		);
	}

	subtotal(): number | null {
		const totals = this.lines.map((line) => line.total());

		if (totals.length === 0 || totals.includes(null)) {
			return null;
		}

		return Money.round(
			totals.reduce<number>((sum, total) => sum + (total ?? 0), 0),
		);
	}

	taxAmount(): number | null {
		const subtotal = this.subtotal();

		if (subtotal === null || this.taxRate === null) {
			return null;
		}

		return Money.round((subtotal * this.taxRate) / 100);
	}

	total(): number | null {
		const subtotal = this.subtotal();

		if (subtotal === null) {
			return null;
		}

		return Money.round(subtotal + (this.taxAmount() ?? 0));
	}

	totalCheck(): InvoiceTotalCheck {
		const total = this.total();

		if (total === null || this.printedTotal === null) {
			return "unverifiable";
		}

		return Money.sameAmount(total, this.printedTotal)
			? "matches"
			: "mismatch";
	}

	amounts(): InvoiceAmountsPrimitives {
		return {
			subtotal: this.subtotal(),
			taxAmount: this.taxAmount(),
			total: this.total(),
			totalCheck: this.totalCheck(),
		};
	}

	toPrimitives(): InvoiceDataPrimitives {
		return {
			number: this.number,
			issueDate: this.issueDate,
			dueDate: this.dueDate,
			supplierName: this.supplierName,
			supplierTaxId: this.supplierTaxId,
			customerName: this.customerName,
			currency: this.currency,
			lines: this.lines.map((line) => line.toPrimitives()),
			taxRate: this.taxRate,
			printedTotal: this.printedTotal,
		};
	}
}
