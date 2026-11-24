import {
	badgeOf,
	formatAmount,
	type RefundClaimView,
} from "../ui/RefundClaimView";

import styles from "./RefundClaimList.module.scss";

function titleOf(claim: RefundClaimView): string {
	if (claim.purchase === null) {
		return claim.status === "failed"
			? "Not extracted"
			: "Reading the invoice…";
	}

	return claim.purchase.productName ?? "Unknown product";
}

export function RefundClaimList({
	claims,
	selectedId,
	onSelect,
}: {
	claims: RefundClaimView[];
	selectedId: string | undefined;
	onSelect: (id: string) => void;
}) {
	if (claims.length === 0) {
		return null;
	}

	return (
		<ul className={styles.list} aria-label="Refund claims">
			{claims.map((claim) => {
				const badge = badgeOf(claim);

				return (
					<li key={claim.id}>
						<button
							type="button"
							className={
								claim.id === selectedId
									? styles.itemSelected
									: styles.item
							}
							onClick={() => onSelect(claim.id)}
						>
							<span className={styles.title}>
								{titleOf(claim)}
							</span>
							<span className={styles[badge.tone]}>
								{badge.label}
							</span>
							<span className={styles.meta}>
								{claim.customerName} ·{" "}
								{formatAmount(
									claim.purchase?.amount ?? null,
									claim.purchase?.currency ?? null,
								)}
							</span>
						</button>
					</li>
				);
			})}
		</ul>
	);
}
