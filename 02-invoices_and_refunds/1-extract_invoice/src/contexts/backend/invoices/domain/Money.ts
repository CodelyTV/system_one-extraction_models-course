export class Money {
	static readonly tolerance = 0.01;

	static round(amount: number): number {
		return Math.round((amount + Number.EPSILON) * 100) / 100;
	}

	static sameAmount(first: number, second: number): boolean {
		return Math.abs(first - second) < Money.tolerance + Number.EPSILON;
	}
}
