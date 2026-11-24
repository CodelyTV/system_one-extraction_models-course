const codelyErrorBrand = Symbol.for("codely.error");

export abstract class CodelyError extends Error {
	readonly [codelyErrorBrand] = true;

	constructor(message: string) {
		super(message);
		this.name = new.target.name;
	}

	static is(error: unknown): error is CodelyError {
		return error instanceof Error && codelyErrorBrand in error;
	}
}
