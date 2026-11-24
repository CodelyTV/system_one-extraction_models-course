export type RefundClaimTimingsPrimitives = {
	extractionMs: number | null;
	decisionMs: number | null;
	replyMs: number | null;
};

export class RefundClaimTimings {
	constructor(
		readonly extractionMs: number | null,
		readonly decisionMs: number | null,
		readonly replyMs: number | null,
	) {}

	static none(): RefundClaimTimings {
		return new RefundClaimTimings(null, null, null);
	}

	static elapsedMs(startedAt: string, finishedAt: string): number {
		return Date.parse(finishedAt) - Date.parse(startedAt);
	}

	static fromPrimitives(
		primitives: RefundClaimTimingsPrimitives,
	): RefundClaimTimings {
		return new RefundClaimTimings(
			primitives.extractionMs,
			primitives.decisionMs,
			primitives.replyMs,
		);
	}

	withExtraction(milliseconds: number): RefundClaimTimings {
		return new RefundClaimTimings(
			milliseconds,
			this.decisionMs,
			this.replyMs,
		);
	}

	withDecision(milliseconds: number): RefundClaimTimings {
		return new RefundClaimTimings(
			this.extractionMs,
			milliseconds,
			this.replyMs,
		);
	}

	withReply(milliseconds: number): RefundClaimTimings {
		return new RefundClaimTimings(
			this.extractionMs,
			this.decisionMs,
			milliseconds,
		);
	}

	toPrimitives(): RefundClaimTimingsPrimitives {
		return {
			extractionMs: this.extractionMs,
			decisionMs: this.decisionMs,
			replyMs: this.replyMs,
		};
	}
}
