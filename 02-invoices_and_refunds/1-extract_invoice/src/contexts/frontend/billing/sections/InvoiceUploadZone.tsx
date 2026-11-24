"use client";

import { type ChangeEvent, type DragEvent, useState } from "react";

import FileInvoice from "@/contexts/frontend/design-system/icons/file-invoice.svg";

import styles from "./InvoiceUploadZone.module.scss";

const acceptedTypes = ["image/png", "image/jpeg", "image/webp"];

export function InvoiceUploadZone({
	onFiles,
}: {
	onFiles: (files: File[]) => void;
}) {
	const [isDragging, setIsDragging] = useState(false);

	const accept = (files: FileList | null) => {
		const images = [...(files ?? [])].filter((file) =>
			acceptedTypes.includes(file.type),
		);

		if (images.length > 0) {
			onFiles(images);
		}
	};

	const drop = (event: DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setIsDragging(false);
		accept(event.dataTransfer.files);
	};

	const choose = (event: ChangeEvent<HTMLInputElement>) => {
		accept(event.target.files);
		event.target.value = "";
	};

	return (
		<label
			className={`${styles.zone} ${isDragging ? styles.dragging : ""}`}
			onDragOver={(event) => {
				event.preventDefault();
				setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={drop}
		>
			<FileInvoice aria-hidden="true" className={styles.icon} />
			<span className={styles.title}>Upload invoice photos</span>
			<span className={styles.hint}>
				Drop them here or{" "}
				<span className={styles.browse}>browse your files</span>
			</span>
			<span className={styles.formats}>
				PNG, JPEG or WebP · up to 4 MiB
			</span>
			<input
				type="file"
				accept={acceptedTypes.join(",")}
				multiple
				className={styles.input}
				onChange={choose}
			/>
		</label>
	);
}
