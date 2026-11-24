"use client";

import { useState } from "react";

import type { InvoiceView } from "../ui/InvoiceView";

import { InvoiceDetail } from "./InvoiceDetail";
import { InvoiceList, type PendingUpload } from "./InvoiceList";
import { InvoiceUploadZone } from "./InvoiceUploadZone";

import styles from "./InvoiceInbox.module.scss";

type UploadResponse = { invoice?: InvoiceView; error?: string };

export function InvoiceInbox({
	initialInvoices,
}: {
	initialInvoices: InvoiceView[];
}) {
	const [invoices, setInvoices] = useState(initialInvoices);
	const [pending, setPending] = useState<PendingUpload[]>([]);
	const [selectedId, setSelectedId] = useState(initialInvoices.at(0)?.id);

	const selected =
		invoices.find((invoice) => invoice.id === selectedId) ?? invoices.at(0);

	const updatePending = (key: string, change: Partial<PendingUpload>) => {
		setPending((current) =>
			current.map((upload) =>
				upload.key === key ? { ...upload, ...change } : upload,
			),
		);
	};

	const upload = async (file: File, key: string) => {
		const body = new FormData();
		body.append("photo", file);

		try {
			const response = await fetch("/api/invoices", {
				method: "POST",
				body,
			});
			const result = (await response.json()) as UploadResponse;
			const { invoice } = result;

			if (!response.ok || !invoice) {
				updatePending(key, {
					error: result.error ?? `Upload failed (${response.status})`,
				});

				return;
			}

			setPending((current) =>
				current.filter((pendingUpload) => pendingUpload.key !== key),
			);
			setInvoices((current) => [invoice, ...current]);
			setSelectedId(invoice.id);
		} catch {
			updatePending(key, { error: "Could not reach the server" });
		}
	};

	const uploadAll = (files: File[]) => {
		const uploads = files.map((file) => ({
			key: crypto.randomUUID(),
			fileName: file.name,
			previewUrl: URL.createObjectURL(file),
			startedAt: Date.now(),
			error: null,
		}));

		setPending((current) => [...uploads, ...current]);
		uploads.forEach((pendingUpload, index) => {
			void upload(files[index], pendingUpload.key);
		});
	};

	const dismiss = (key: string) => {
		setPending((current) =>
			current.filter((pendingUpload) => pendingUpload.key !== key),
		);
	};

	return (
		<main className={styles.inbox}>
			<aside className={styles.sidebar}>
				<InvoiceUploadZone onFiles={uploadAll} />
				<InvoiceList
					invoices={invoices}
					pending={pending}
					selectedId={selected?.id}
					onSelect={setSelectedId}
					onDismiss={dismiss}
				/>
			</aside>
			<section className={styles.detail}>
				{selected ? (
					<InvoiceDetail invoice={selected} />
				) : (
					<div className={styles.empty}>
						<p className="eyebrow">No invoices yet</p>
						<h1>Upload invoice photos to extract their fields</h1>
						<p>
							Clairic reads each photo and returns typed fields:{" "}
							<strong>text</strong>, <strong>date</strong>,{" "}
							<strong>number</strong> and <strong>list</strong>,
							or <strong>null</strong> when the invoice does not
							show them. Totals are calculated in our code. Try
							the photos in <code>etc/sample-invoices</code>.
						</p>
					</div>
				)}
			</section>
		</main>
	);
}
