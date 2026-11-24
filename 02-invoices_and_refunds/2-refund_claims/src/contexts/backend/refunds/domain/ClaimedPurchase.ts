export type ClaimedPurchasePrimitives = {
	productName: string | null;
	amount: number | null;
	currency: string | null;
	purchaseDate: string | null;
	invoiceNumber: string | null;
	customerLanguage: string | null;
};

export class ClaimedPurchase {
	constructor(
		readonly productName: string | null,
		readonly amount: number | null,
		readonly currency: string | null,
		readonly purchaseDate: string | null,
		readonly invoiceNumber: string | null,
		readonly customerLanguage: string | null,
	) {}

	static fromPrimitives(
		primitives: ClaimedPurchasePrimitives,
	): ClaimedPurchase {
		return new ClaimedPurchase(
			primitives.productName,
			primitives.amount,
			primitives.currency,
			primitives.purchaseDate,
			primitives.invoiceNumber,
			primitives.customerLanguage,
		);
	}

	missingFacts(): string[] {
		return [
			this.productName === null ? "product" : null,
			this.amount === null ? "amount" : null,
			this.purchaseDate === null ? "purchase date" : null,
		].filter((fact) => fact !== null);
	}

	toPrimitives(): ClaimedPurchasePrimitives {
		return {
			productName: this.productName,
			amount: this.amount,
			currency: this.currency,
			purchaseDate: this.purchaseDate,
			invoiceNumber: this.invoiceNumber,
			customerLanguage: this.customerLanguage,
		};
	}
}
