import { CodelyError } from "@/contexts/shared/domain/CodelyError";

export class RefundClaimNotFoundError extends CodelyError {
	constructor(id: string) {
		super(`The refund claim ${id} does not exist`);
	}
}
