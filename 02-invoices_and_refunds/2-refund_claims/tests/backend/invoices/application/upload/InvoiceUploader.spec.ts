import { beforeEach, describe, expect, it } from "vitest";

import { InvoiceUploader } from "@/contexts/backend/invoices/application/upload/InvoiceUploader";
import { Invoice } from "@/contexts/backend/invoices/domain/Invoice";
import type { InvoiceDataExtractor } from "@/contexts/backend/invoices/domain/InvoiceDataExtractor";
import type { InvoiceRepository } from "@/contexts/backend/invoices/domain/InvoiceRepository";
import { InvoiceUploadedDomainEvent } from "@/contexts/backend/invoices/domain/InvoiceUploadedDomainEvent";
import type { Clock } from "@/contexts/shared/domain/Clock";
import { InvalidInvoicePhotoError } from "@/contexts/shared/domain/errors/InvalidInvoicePhotoError";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { InvoicePhotoMother } from "../../../../shared/domain/InvoicePhotoMother";
import { Mock } from "../../../../shared/Mock";
import { InvoiceDataMother } from "../../domain/InvoiceDataMother";

describe("InvoiceUploader should", () => {
	const repository = Mock.create<InvoiceRepository>();
	const extractor = Mock.create<InvoiceDataExtractor>();
	const clock = Mock.create<Clock>();
	const eventBus = Mock.create<EventBus>();
	const uploader = new InvoiceUploader(
		repository,
		extractor,
		clock,
		eventBus,
	);
	const id = "0b6f4c1e-6c55-4c4f-9a43-58e7c2c3a001";
	const now = "2026-11-23T18:00:00.000Z";

	beforeEach(() => {
		clock.nowShouldReturn(now);
	});

	it("save the invoice with the data extracted from its photo and publish its calculated total", async () => {
		const data = InvoiceDataMother.create();
		extractor.extractShouldReturn(data);

		await uploader.upload(
			id,
			"northwind.png",
			"image/png",
			InvoicePhotoMother.pngBytes(),
		);

		extractor.expectExtractToHaveBeenCalledWith(
			InvoicePhotoMother.png(),
			now,
		);
		repository.expectSaveToHaveBeenCalledWith(
			new Invoice(
				{ value: id },
				"northwind.png",
				InvoicePhotoMother.png(),
				data,
				now,
			),
		);
		eventBus.expectPublishToHaveBeenCalledWith([
			new InvoiceUploadedDomainEvent(
				id,
				"Northwind Office Supplies Ltd.",
				"NW-2026-0418",
				1820.4,
				"GBP",
			),
		]);
	});

	it("reject photos that are not images without calling the extraction model", async () => {
		await expect(
			uploader.upload(
				id,
				"invoice.pdf",
				"application/pdf",
				new Uint8Array([0x25, 0x50, 0x44, 0x46]),
			),
		).rejects.toThrow(InvalidInvoicePhotoError);

		extractor.expectExtractNotToHaveBeenCalled();
		repository.expectSaveNotToHaveBeenCalled();
	});

	it("reject photos whose bytes do not match their media type", async () => {
		await expect(
			uploader.upload(
				id,
				"fake.png",
				"image/png",
				new Uint8Array([0x47, 0x49, 0x46, 0x38]),
			),
		).rejects.toThrow("not a valid image/png file");
	});
});
