"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import {
	formatDate,
	formatMoney,
	type InvoiceView,
	photoUrl,
} from "../ui/InvoiceView";

import styles from "./InvoiceList.module.scss";

export type PendingUpload = {
	key: string;
	fileName: string;
	previewUrl: string;
	startedAt: number;
	error: string | null;
};

function ElapsedSeconds({ since }: { since: number }) {
	const [now, setNow] = useState(since);

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 100);

		return () => clearInterval(timer);
	}, []);

	return <>{((now - since) / 1000).toFixed(1)}s</>;
}

export function InvoiceList({
	invoices,
	pending,
	selectedId,
	onSelect,
	onDismiss,
}: {
	invoices: InvoiceView[];
	pending: PendingUpload[];
	selectedId: string | undefined;
	onSelect: (id: string) => void;
	onDismiss: (key: string) => void;
}) {
	if (invoices.length === 0 && pending.length === 0) {
		return null;
	}

	return (
		<div className={styles.list}>
			<p className={styles.heading}>
				Purchase invoices <span>{invoices.length}</span>
			</p>
			<ul className={styles.items}>
				{pending.map((upload) => (
					<li
						key={upload.key}
						className={`${styles.item} ${upload.error ? styles.failed : styles.pending}`}
					>
						<Image
							src={upload.previewUrl}
							alt=""
							className={styles.thumb}
							width={44}
							height={56}
							unoptimized
						/>
						<span className={styles.body}>
							<span className={styles.title}>
								{upload.fileName}
							</span>
							{upload.error ? (
								<span className={styles.error}>
									{upload.error}
								</span>
							) : (
								<span className={styles.meta}>
									<span
										className={styles.spinner}
										aria-hidden="true"
									/>
									Extracting with Clairic ·{" "}
									<ElapsedSeconds since={upload.startedAt} />
								</span>
							)}
						</span>
						{upload.error && (
							<button
								type="button"
								className={styles.dismiss}
								onClick={() => onDismiss(upload.key)}
								aria-label={`Dismiss ${upload.fileName}`}
							>
								×
							</button>
						)}
					</li>
				))}
				{invoices.map((invoice) => (
					<li key={invoice.id}>
						<button
							type="button"
							className={`${styles.item} ${invoice.id === selectedId ? styles.selected : ""}`}
							onClick={() => onSelect(invoice.id)}
							aria-current={invoice.id === selectedId}
						>
							<Image
								src={photoUrl(invoice)}
								alt=""
								className={styles.thumb}
								width={44}
								height={56}
								unoptimized
							/>
							<span className={styles.body}>
								<span className={styles.title}>
									{invoice.data.supplierName ??
										invoice.fileName}
								</span>
								<span className={styles.meta}>
									{invoice.data.number ?? "No number"} ·{" "}
									{formatDate(invoice.data.issueDate) ??
										"No date"}
								</span>
							</span>
							<span className={styles.amount}>
								{formatMoney(
									invoice.amounts.total,
									invoice.data.currency,
								) ?? "—"}
								{invoice.amounts.totalCheck === "mismatch" && (
									<span className={styles.warning}>
										Check total
									</span>
								)}
							</span>
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
