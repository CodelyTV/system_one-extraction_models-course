export const refundClaimFailedSteps = ["extract", "decide", "write"] as const;

export type RefundClaimFailedStep = (typeof refundClaimFailedSteps)[number];

export type RefundClaimFailurePrimitives = {
	step: RefundClaimFailedStep;
	message: string;
};

export class RefundClaimFailure {
	constructor(
		readonly step: RefundClaimFailedStep,
		readonly message: string,
	) {}

	static of(step: RefundClaimFailedStep, error: unknown): RefundClaimFailure {
		return new RefundClaimFailure(
			step,
			error instanceof Error ? error.message : String(error),
		);
	}

	static fromPrimitives(
		primitives: RefundClaimFailurePrimitives,
	): RefundClaimFailure {
		return new RefundClaimFailure(primitives.step, primitives.message);
	}

	toPrimitives(): RefundClaimFailurePrimitives {
		return { step: this.step, message: this.message };
	}
}
