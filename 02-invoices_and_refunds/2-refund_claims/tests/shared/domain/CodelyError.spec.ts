import { describe, expect, it } from "vitest";

import { CodelyError } from "@/contexts/shared/domain/CodelyError";

class SomethingWentWrongError extends CodelyError {}

describe("CodelyError should", () => {
	it("recognize its errors even when they come from another copy of the class", () => {
		const errorFromAnotherBundle = Object.assign(new Error("boom"), {
			[Symbol.for("codely.error")]: true,
		});

		expect(CodelyError.is(new SomethingWentWrongError("boom"))).toBe(true);
		expect(CodelyError.is(errorFromAnotherBundle)).toBe(true);
	});

	it("not recognize other errors", () => {
		expect(CodelyError.is(new Error("boom"))).toBe(false);
		expect(CodelyError.is("boom")).toBe(false);
	});
});
