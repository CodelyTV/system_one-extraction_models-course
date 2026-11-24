import { InvalidInvoicePhotoError } from "./errors/InvalidInvoicePhotoError";

export type InvoicePhotoMediaType = "image/png" | "image/jpeg" | "image/webp";

export type InvoicePhotoPrimitives = {
	mediaType: InvoicePhotoMediaType;
	base64: string;
};

const signatures: Record<
	InvoicePhotoMediaType,
	(bytes: Uint8Array) => boolean
> = {
	"image/png": (bytes) =>
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47,
	"image/jpeg": (bytes) =>
		bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
	"image/webp": (bytes) =>
		String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
		String.fromCharCode(...bytes.slice(8, 12)) === "WEBP",
};

export class InvoicePhoto {
	static readonly maxBytes = 4 * 1024 * 1024;

	readonly mediaType: InvoicePhotoMediaType;

	constructor(
		mediaType: string,
		readonly bytes: Uint8Array,
	) {
		if (!InvoicePhoto.isSupported(mediaType)) {
			throw new InvalidInvoicePhotoError(
				"The invoice photo must be a PNG, JPEG or WebP image",
			);
		}

		if (bytes.byteLength === 0) {
			throw new InvalidInvoicePhotoError("The invoice photo is empty");
		}

		if (bytes.byteLength > InvoicePhoto.maxBytes) {
			throw new InvalidInvoicePhotoError(
				"The invoice photo must weigh at most 4 MiB",
			);
		}

		if (!signatures[mediaType](bytes)) {
			throw new InvalidInvoicePhotoError(
				`The invoice photo is not a valid ${mediaType} file`,
			);
		}

		this.mediaType = mediaType;
	}

	static fromPrimitives(primitives: InvoicePhotoPrimitives): InvoicePhoto {
		return new InvoicePhoto(
			primitives.mediaType,
			new Uint8Array(Buffer.from(primitives.base64, "base64")),
		);
	}

	private static isSupported(
		mediaType: string,
	): mediaType is InvoicePhotoMediaType {
		return mediaType in signatures;
	}

	toPrimitives(): InvoicePhotoPrimitives {
		return {
			mediaType: this.mediaType,
			base64: Buffer.from(this.bytes).toString("base64"),
		};
	}
}
