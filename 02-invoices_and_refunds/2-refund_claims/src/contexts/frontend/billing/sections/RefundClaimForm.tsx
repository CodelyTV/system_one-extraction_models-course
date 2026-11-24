"use client";

import { type FormEvent, useEffect, useState } from "react";

import {
	type RefundClaimView,
	type SampleRefundClaim,
	sampleRefundClaims,
} from "../ui/RefundClaimView";

import styles from "./RefundClaimForm.module.scss";

type SubmitResponse = { claim?: RefundClaimView; error?: string };

function today(): string {
	return new Date().toISOString().slice(0, 10);
}

export function RefundClaimForm({
	onSubmitted,
}: {
	onSubmitted: (claim: RefundClaimView) => void;
}) {
	const [customerName, setCustomerName] = useState("");
	const [message, setMessage] = useState("");
	const [receivedOn, setReceivedOn] = useState(today);
	const [invoice, setInvoice] = useState<File | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [startedAt, setStartedAt] = useState<number | null>(null);
	const [elapsedMs, setElapsedMs] = useState(0);

	useEffect(() => {
		if (startedAt === null) {
			return;
		}

		const timer = setInterval(
			() => setElapsedMs(Date.now() - startedAt),
			100,
		);

		return () => clearInterval(timer);
	}, [startedAt]);

	const loadSample = async (sample: SampleRefundClaim): Promise<void> => {
		const response = await fetch(`/sample-claims/${sample.invoiceFile}`);

		setCustomerName(sample.customerName);
		setMessage(sample.message);
		setReceivedOn(sample.receivedOn);
		setInvoice(
			new File([await response.blob()], sample.invoiceFile, {
				type: "image/png",
			}),
		);
		setError(null);
	};

	const onSubmit = async (
		event: FormEvent<HTMLFormElement>,
	): Promise<void> => {
		event.preventDefault();

		if (!invoice) {
			setError("Attach the invoice photo");

			return;
		}

		const form = new FormData();
		form.set("customerName", customerName);
		form.set("message", message);
		form.set("receivedOn", receivedOn);
		form.set("invoice", invoice);

		setError(null);
		setElapsedMs(0);
		setStartedAt(Date.now());

		try {
			const response = await fetch("/api/refund-claims", {
				method: "POST",
				body: form,
			});
			const body = (await response.json()) as SubmitResponse;

			if (body.claim) {
				onSubmitted(body.claim);
			} else {
				setError(body.error ?? "The claim could not be submitted");
			}
		} catch {
			setError("The claim could not be submitted");
		} finally {
			setStartedAt(null);
		}
	};

	const isResolving = startedAt !== null;

	return (
		<form
			className={styles.form}
			onSubmit={(event) => void onSubmit(event)}
		>
			<h2 className={styles.heading}>
				New refund claim
				<span className={styles.underscore} aria-hidden="true">
					_
				</span>
			</h2>

			<div className={styles.samples} aria-label="Sample claims">
				<span className={styles.samplesLabel}>Try a sample</span>
				{sampleRefundClaims.map((sample) => (
					<button
						key={sample.label}
						type="button"
						className={styles.sample}
						onClick={() => void loadSample(sample)}
						disabled={isResolving}
					>
						{sample.label}
					</button>
				))}
			</div>

			<label className={styles.field}>
				<span>Customer</span>
				<input
					value={customerName}
					onChange={(event) => setCustomerName(event.target.value)}
					required
				/>
			</label>

			<label className={styles.field}>
				<span>Claim message</span>
				<textarea
					value={message}
					onChange={(event) => setMessage(event.target.value)}
					rows={4}
					maxLength={2000}
					required
				/>
			</label>

			<div className={styles.row}>
				<label className={styles.field}>
					<span>Received on</span>
					<input
						type="date"
						value={receivedOn}
						onChange={(event) => setReceivedOn(event.target.value)}
						required
					/>
				</label>

				<div className={styles.field}>
					<span>Invoice photo</span>
					<label className={styles.filePicker}>
						<input
							type="file"
							accept="image/png,image/jpeg,image/webp"
							onChange={(event) =>
								setInvoice(event.target.files?.item(0) ?? null)
							}
						/>
						{invoice ? (
							<span className={styles.fileName}>
								{invoice.name}
							</span>
						) : (
							"Choose an image"
						)}
					</label>
				</div>
			</div>

			<div className={styles.footer}>
				<span className={styles.error} role="alert">
					{error}
				</span>
				<button
					type="submit"
					className={styles.submit}
					disabled={isResolving}
				>
					{isResolving
						? `Submitting… ${(elapsedMs / 1000).toFixed(1)} s`
						: "Submit claim"}
				</button>
			</div>
		</form>
	);
}
