import { GatewayError } from "@ai-sdk/gateway";
import { AISDKError } from "ai";

const terminalColors = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");

export function isModelError(error: unknown): error is Error {
	return (
		AISDKError.isInstance(error) ||
		GatewayError.isInstance(error) ||
		(error instanceof Error && error.name === "GatewayAuthenticationError")
	);
}

export function plainModelErrorMessage(error: Error): string {
	return error.message.replaceAll(terminalColors, "").split("\n")[0];
}
