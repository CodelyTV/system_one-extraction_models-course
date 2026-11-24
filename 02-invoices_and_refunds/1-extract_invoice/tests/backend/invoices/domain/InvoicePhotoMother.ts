import { InvoicePhoto } from "@/contexts/backend/invoices/domain/InvoicePhoto";

export class InvoicePhotoMother {
	static pngBytes(): Uint8Array {
		return new Uint8Array([
			0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00,
			0x0d,
		]);
	}

	static png(): InvoicePhoto {
		return new InvoicePhoto("image/png", InvoicePhotoMother.pngBytes());
	}
}
