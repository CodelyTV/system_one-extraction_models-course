import { CodelyError } from "@/contexts/shared/domain/CodelyError";

export class RefundClaimStepNotReachedError extends CodelyError {
	constructor(id: string, missing: string) {
		super(`The refund claim ${id} has no ${missing} yet`);
	}
}
