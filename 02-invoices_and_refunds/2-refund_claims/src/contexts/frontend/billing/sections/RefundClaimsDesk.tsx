"use client";

import { useEffect, useState } from "react";

import { isInProgress, type RefundClaimView } from "../ui/RefundClaimView";

import { RefundClaimDetail } from "./RefundClaimDetail";
import { RefundClaimForm } from "./RefundClaimForm";
import { RefundClaimList } from "./RefundClaimList";

import styles from "./RefundClaimsDesk.module.scss";

const pollingIntervalMs = 500;

export function RefundClaimsDesk({
	initialClaims,
}: {
	initialClaims: RefundClaimView[];
}) {
	const [claims, setClaims] = useState(initialClaims);
	const [selectedId, setSelectedId] = useState<string | undefined>();

	const selected = claims.find((claim) => claim.id === selectedId);

	const inProgressIds = claims
		.filter(isInProgress)
		.map((claim) => claim.id)
		.join(",");

	useEffect(() => {
		if (inProgressIds === "") {
			return;
		}

		const timer = setInterval(() => {
			inProgressIds.split(",").forEach((id) => {
				void fetch(`/api/refund-claims/${id}`)
					.then(
						(response) =>
							response.json() as Promise<{
								claim?: RefundClaimView;
							}>,
					)
					.then(({ claim }) => {
						if (claim) {
							setClaims((current) =>
								current.map((existing) =>
									existing.id === claim.id ? claim : existing,
								),
							);
						}
					});
			});
		}, pollingIntervalMs);

		return () => clearInterval(timer);
	}, [inProgressIds]);

	const onSelect = (id: string): void => {
		setSelectedId((current) => (current === id ? undefined : id));
	};

	const onSubmitted = (claim: RefundClaimView): void => {
		setClaims((current) => [claim, ...current]);
		setSelectedId(claim.id);
	};

	return (
		<main className={styles.desk}>
			<aside className={styles.sidebar}>
				<RefundClaimForm onSubmitted={onSubmitted} />
				<RefundClaimList
					claims={claims}
					selectedId={selected?.id}
					onSelect={onSelect}
				/>
			</aside>
			{selected && (
				<section className={styles.detail} aria-live="polite">
					<RefundClaimDetail claim={selected} />
				</section>
			)}
		</main>
	);
}
