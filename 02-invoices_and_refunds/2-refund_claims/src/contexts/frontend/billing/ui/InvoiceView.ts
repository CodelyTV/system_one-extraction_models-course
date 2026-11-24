export type InvoiceLineView = {
	description: string | null;
	quantity: number | null;
	unitPrice: number | null;
	amount: number | null;
};

export type InvoiceView = {
	id: string;
	fileName: string;
	photo: { mediaType: string; base64: string };
	uploadedAt: string;
	data: {
		number: string | null;
		issueDate: string | null;
		dueDate: string | null;
		supplierName: string | null;
		supplierTaxId: string | null;
		customerName: string | null;
		currency: string | null;
		lines: InvoiceLineView[];
		taxRate: number | null;
		printedTotal: number | null;
	};
	amounts: {
		subtotal: number | null;
		taxAmount: number | null;
		total: number | null;
		totalCheck: "matches" | "mismatch" | "unverifiable";
	};
};

export type ExtractionType = "text" | "date" | "number" | "list";

export type InvoiceFieldView = {
	label: string;
	type: ExtractionType;
	value: string | null;
};

export function photoUrl(invoice: InvoiceView): string {
	return `data:${invoice.photo.mediaType};base64,${invoice.photo.base64}`;
}

export function formatDate(isoDate: string | null): string | null {
	if (isoDate === null) {
		return null;
	}

	return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

export function formatNumber(value: number | null): string | null {
	if (value === null) {
		return null;
	}

	return value.toLocaleString("en-GB", { maximumFractionDigits: 2 });
}

export function formatMoney(
	amount: number | null,
	currency: string | null,
): string | null {
	if (amount === null) {
		return null;
	}

	const digits = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

	if (currency === null) {
		return amount.toLocaleString("en-GB", digits);
	}

	try {
		return amount.toLocaleString("en-GB", {
			style: "currency",
			currency,
			...digits,
		});
	} catch {
		return `${amount.toLocaleString("en-GB", digits)} ${currency}`;
	}
}

export function documentFields(invoice: InvoiceView): InvoiceFieldView[] {
	const { data } = invoice;

	return [
		{ label: "Invoice number", type: "text", value: data.number },
		{
			label: "Issue date",
			type: "date",
			value: formatDate(data.issueDate),
		},
		{ label: "Due date", type: "date", value: formatDate(data.dueDate) },
		{ label: "Currency", type: "text", value: data.currency },
	];
}

export function partyFields(invoice: InvoiceView): InvoiceFieldView[] {
	const { data } = invoice;

	return [
		{ label: "Supplier", type: "text", value: data.supplierName },
		{ label: "Supplier tax ID", type: "text", value: data.supplierTaxId },
		{ label: "Customer", type: "text", value: data.customerName },
	];
}

export function extractedTotalFields(invoice: InvoiceView): InvoiceFieldView[] {
	const { data } = invoice;

	return [
		{
			label: "Tax rate",
			type: "number",
			value:
				data.taxRate === null
					? null
					: `${formatNumber(data.taxRate)} %`,
		},
		{
			label: "Printed total",
			type: "number",
			value: formatMoney(data.printedTotal, data.currency),
		},
	];
}

export function missingFieldsCount(invoice: InvoiceView): number {
	const fields = [
		...documentFields(invoice),
		...partyFields(invoice),
		...extractedTotalFields(invoice),
	];

	return (
		fields.filter((field) => field.value === null).length +
		(invoice.data.lines.length === 0 ? 1 : 0)
	);
}
