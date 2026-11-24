import { InvalidRefundClaimError } from "./errors/InvalidRefundClaimError";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export class RefundClaimRequest {
	static readonly maxMessageLength = 2000;

	readonly customerName: string;
	readonly message: string;

	constructor(
		customerName: string,
		message: string,
		readonly receivedOn: string,
	) {
		this.customerName = customerName.trim();
		this.message = message.trim();

		if (this.customerName.length === 0) {
			throw new InvalidRefundClaimError("Write the customer name");
		}

		if (this.message.length === 0) {
			throw new InvalidRefundClaimError("Write the claim message");
		}

		if (this.message.length > RefundClaimRequest.maxMessageLength) {
			throw new InvalidRefundClaimError(
				`The claim message must have at most ${RefundClaimRequest.maxMessageLength} characters`,
			);
		}

		if (!isoDate.test(receivedOn) || Number.isNaN(Date.parse(receivedOn))) {
			throw new InvalidRefundClaimError(
				"The received date must be a valid YYYY-MM-DD date",
			);
		}
	}
}
