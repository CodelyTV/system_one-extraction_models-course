import type { ClaimedPurchase } from "./ClaimedPurchase";
import { RefundPolicyCheck } from "./RefundPolicyCheck";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

export class RefundPolicy {
	static readonly windowDays = 30;
	static readonly maxAutomaticAmount = 300;

	static readonly rules = [
		`Approve refunds for defective, damaged, undelivered or wrong products claimed within ${RefundPolicy.windowDays} days of purchase for at most ${RefundPolicy.maxAutomaticAmount} in the invoice currency.`,
		`Deny claims made more than ${RefundPolicy.windowDays} days after purchase.`,
		"Deny claims where the customer just changed their mind, and claims for services that were already provided or food that was already served.",
		`Escalate to a human any claim above ${RefundPolicy.maxAutomaticAmount}, any claim whose product is not on the invoice and any claim that is unclear.`,
	];

	check(purchase: ClaimedPurchase, receivedOn: string): RefundPolicyCheck {
		const daysSincePurchase =
			purchase.purchaseDate === null
				? null
				: Math.round(
						(Date.parse(receivedOn) -
							Date.parse(purchase.purchaseDate)) /
							millisecondsPerDay,
					);

		return new RefundPolicyCheck(
			daysSincePurchase,
			daysSincePurchase === null
				? null
				: daysSincePurchase >= 0 &&
						daysSincePurchase <= RefundPolicy.windowDays,
			purchase.amount === null
				? null
				: purchase.amount <= RefundPolicy.maxAutomaticAmount,
			purchase.missingFacts(),
		);
	}
}
