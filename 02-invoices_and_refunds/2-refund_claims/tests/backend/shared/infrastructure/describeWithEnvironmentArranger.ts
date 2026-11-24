import { afterAll, beforeEach, describe } from "vitest";

import type { BillingEnvironmentArranger } from "./BillingEnvironmentArranger";

export function describeWithEnvironmentArranger(
	arranger: BillingEnvironmentArranger,
	suiteName: string,
	fn: () => void,
): void {
	describe(suiteName, () => {
		beforeEach(async () => {
			await arranger.arrange();
		});

		afterAll(async () => {
			await arranger.close();
		});

		fn();
	});
}
