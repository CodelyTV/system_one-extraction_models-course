export type RefundClaimCostsPrimitives = {
	extractionUsd: number | null;
	decisionUsd: number | null;
	replyUsd: number | null;
};

export class RefundClaimCosts {
	constructor(
		readonly extractionUsd: number | null,
		readonly decisionUsd: number | null,
		readonly replyUsd: number | null,
	) {}

	static none(): RefundClaimCosts {
		return new RefundClaimCosts(null, null, null);
	}

	static fromPrimitives(
		primitives: RefundClaimCostsPrimitives,
	): RefundClaimCosts {
		return new RefundClaimCosts(
			primitives.extractionUsd,
			primitives.decisionUsd,
			primitives.replyUsd,
		);
	}

	withExtraction(usd: number | null): RefundClaimCosts {
		return new RefundClaimCosts(usd, this.decisionUsd, this.replyUsd);
	}

	withDecision(usd: number | null): RefundClaimCosts {
		return new RefundClaimCosts(this.extractionUsd, usd, this.replyUsd);
	}

	withReply(usd: number | null): RefundClaimCosts {
		return new RefundClaimCosts(this.extractionUsd, this.decisionUsd, usd);
	}

	toPrimitives(): RefundClaimCostsPrimitives {
		return {
			extractionUsd: this.extractionUsd,
			decisionUsd: this.decisionUsd,
			replyUsd: this.replyUsd,
		};
	}
}
