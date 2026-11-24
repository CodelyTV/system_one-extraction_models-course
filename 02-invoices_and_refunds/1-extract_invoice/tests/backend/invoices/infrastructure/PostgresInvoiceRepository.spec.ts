import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { Invoice } from "@/contexts/backend/invoices/domain/Invoice";
import type { InvoiceDataPrimitives } from "@/contexts/backend/invoices/domain/InvoiceData";
import { InvoicePhoto } from "@/contexts/backend/invoices/domain/InvoicePhoto";
import { PostgresInvoiceRepository } from "@/contexts/backend/invoices/infrastructure/PostgresInvoiceRepository";
import { PostgresConnection } from "@/contexts/backend/shared/infrastructure/PostgresConnection";

import { BillingEnvironmentArranger } from "../../shared/infrastructure/BillingEnvironmentArranger";
import { describeWithEnvironmentArranger } from "../../shared/infrastructure/describeWithEnvironmentArranger";
import { InvoiceDataMother } from "../domain/InvoiceDataMother";

const connection = new PostgresConnection();
const arranger = new BillingEnvironmentArranger(connection);
const repository = new PostgresInvoiceRepository(connection);

const samplePhoto = new InvoicePhoto(
	"image/png",
	new Uint8Array(readFileSync("etc/sample-invoices/pixelfix-receipt.png")),
);

function invoice(
	id: string,
	uploadedAt: string,
	data?: Partial<InvoiceDataPrimitives>,
): Invoice {
	return new Invoice(
		{ value: id },
		`${id}.png`,
		samplePhoto,
		InvoiceDataMother.create(data),
		uploadedAt,
	);
}

describeWithEnvironmentArranger(
	arranger,
	"PostgresInvoiceRepository should",
	() => {
		it("save an invoice with its photo and lines and read it back", async () => {
			const saved = invoice(
				"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a01",
				"2026-11-23T18:00:00.123Z",
			);

			await repository.save(saved);

			const [found] = await repository.searchAll();
			expect(found.toPrimitives()).toEqual(saved.toPrimitives());
			expect(Buffer.from(found.photo.bytes)).toEqual(
				Buffer.from(samplePhoto.bytes),
			);
		});

		it("keep null for the fields the invoice does not show", async () => {
			const saved = invoice(
				"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a02",
				"2026-11-23T18:00:00.000Z",
				{
					dueDate: null,
					supplierTaxId: null,
					customerName: null,
					currency: null,
					taxRate: null,
					lines: [
						{
							description: null,
							quantity: 2,
							unitPrice: 12.5,
							amount: null,
						},
					],
				},
			);

			await repository.save(saved);

			const [found] = await repository.searchAll();
			expect(found.toPrimitives().data).toEqual(
				saved.toPrimitives().data,
			);
		});

		it("replace the lines when an invoice is saved again", async () => {
			const id = "3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a03";
			await repository.save(invoice(id, "2026-11-23T18:00:00.000Z"));
			const corrected = invoice(id, "2026-11-23T18:00:00.000Z", {
				lines: [
					{
						description: "Only line",
						quantity: 1,
						unitPrice: 10,
						amount: 10,
					},
				],
			});

			await repository.save(corrected);

			const invoices = await repository.searchAll();
			expect(invoices.map((found) => found.toPrimitives())).toEqual([
				corrected.toPrimitives(),
			]);
		});

		it("return the newest invoices first", async () => {
			await repository.save(
				invoice(
					"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a04",
					"2026-11-23T10:00:00.000Z",
				),
			);
			await repository.save(
				invoice(
					"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a05",
					"2026-11-23T11:00:00.000Z",
				),
			);

			const invoices = await repository.searchAll();

			expect(invoices.map((found) => found.id.value)).toEqual([
				"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a05",
				"3f0c7a52-8d0e-4f5b-9a55-0c2f1b6c9a04",
			]);
		});
	},
);
