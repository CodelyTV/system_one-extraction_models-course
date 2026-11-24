export type RefundPolicyCheckPrimitives = {
	daysSincePurchase: number | null;
	isWithinWindow: boolean | null;
	isWithinAutomaticLimit: boolean | null;
	missingFacts: string[];
};

export class RefundPolicyCheck {
	constructor(
		readonly daysSincePurchase: number | null,
		readonly isWithinWindow: boolean | null,
		readonly isWithinAutomaticLimit: boolean | null,
		readonly missingFacts: string[],
	) {}

	static fromPrimitives(
		primitives: RefundPolicyCheckPrimitives,
	): RefundPolicyCheck {
		return new RefundPolicyCheck(
			primitives.daysSincePurchase,
			primitives.isWithinWindow,
			primitives.isWithinAutomaticLimit,
			primitives.missingFacts,
		);
	}

	hasMissingFacts(): boolean {
		return this.missingFacts.length > 0;
	}

	toPrimitives(): RefundPolicyCheckPrimitives {
		return {
			daysSincePurchase: this.daysSincePurchase,
			isWithinWindow: this.isWithinWindow,
			isWithinAutomaticLimit: this.isWithinAutomaticLimit,
			missingFacts: this.missingFacts,
		};
	}
}
