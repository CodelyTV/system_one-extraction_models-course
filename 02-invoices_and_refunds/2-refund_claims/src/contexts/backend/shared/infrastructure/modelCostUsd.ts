import type { SharedV4ProviderMetadata as ProviderMetadata } from "@ai-sdk/provider";

export function modelCostUsd(
	providerMetadata: ProviderMetadata | undefined,
): number | null {
	const metadata: Partial<ProviderMetadata> = providerMetadata ?? {};
	const cost =
		metadata.gateway?.gatewayCost ?? metadata.cloudflare?.costUsd ?? null;
	const usd = Number(cost);

	return cost === null || Number.isNaN(usd) ? null : usd;
}
