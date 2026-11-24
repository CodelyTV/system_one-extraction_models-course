import Image from "next/image";

import {
	documentFields,
	extractedTotalFields,
	type ExtractionType,
	formatMoney,
	formatNumber,
	type InvoiceFieldView,
	type InvoiceView,
	missingFieldsCount,
	partyFields,
	photoUrl,
} from "../ui/InvoiceView";

import styles from "./InvoiceDetail.module.scss";

function TypeBadge({ type }: { type: ExtractionType }) {
	return <span className={`${styles.type} ${styles[type]}`}>{type}</span>;
}

function Missing() {
	return <span className={styles.missing}>null · not on the invoice</span>;
}

function FieldGroup({
	title,
	fields,
}: {
	title: string;
	fields: InvoiceFieldView[];
}) {
	return (
		<section className={styles.group}>
			<h3 className={styles.groupTitle}>{title}</h3>
			<dl className={styles.fields}>
				{fields.map((field) => (
					<div key={field.label} className={styles.field}>
						<dt>{field.label}</dt>
						<dd>{field.value ?? <Missing />}</dd>
						<TypeBadge type={field.type} />
					</div>
				))}
			</dl>
		</section>
	);
}

const totalCheckLabels = {
	matches: "Matches the printed total",
	mismatch: "Does not match the printed total",
	unverifiable: "Cannot be checked against the printed total",
} as const;

export function InvoiceDetail({ invoice }: { invoice: InvoiceView }) {
	const { data, amounts } = invoice;
	const money = (amount: number | null) => formatMoney(amount, data.currency);
	const missing = missingFieldsCount(invoice);

	return (
		<article className={styles.detail}>
			<header className={styles.header}>
				<div>
					<p className="eyebrow">{invoice.fileName}</p>
					<h1 className={styles.title}>
						{data.supplierName ?? "Unknown supplier"}
						{data.number && (
							<span className={styles.invoiceNumber}>
								{data.number}
							</span>
						)}
					</h1>
				</div>
				<p className={styles.summary}>
					{missing === 0
						? "Every field found"
						: `${missing} field${missing === 1 ? "" : "s"} not found`}
				</p>
			</header>

			<div className={styles.layout}>
				<figure className={styles.photo}>
					<Image
						src={photoUrl(invoice)}
						alt={`Photo of ${invoice.fileName}`}
						width={0}
						height={0}
						sizes="100vw"
						unoptimized
					/>
				</figure>

				<div className={styles.extraction}>
					<FieldGroup
						title="Document"
						fields={documentFields(invoice)}
					/>
					<FieldGroup title="Parties" fields={partyFields(invoice)} />

					<section className={styles.group}>
						<h3 className={styles.groupTitle}>
							Line items
							<span className={styles.groupNote}>
								4 parallel <TypeBadge type="list" /> fields,
								zipped in code
							</span>
						</h3>
						{data.lines.length === 0 ? (
							<p className={styles.noLines}>
								<Missing />
							</p>
						) : (
							<div className={styles.tableWrapper}>
								<table className={styles.lines}>
									<thead>
										<tr>
											<th>
												Description{" "}
												<TypeBadge type="text" />
											</th>
											<th>
												Qty <TypeBadge type="number" />
											</th>
											<th>
												Unit price{" "}
												<TypeBadge type="number" />
											</th>
											<th>
												Amount{" "}
												<TypeBadge type="number" />
											</th>
										</tr>
									</thead>
									<tbody>
										{data.lines.map((line, index) => (
											<tr key={index}>
												<td>
													{line.description ?? (
														<Missing />
													)}
												</td>
												<td>
													{formatNumber(
														line.quantity,
													) ?? <Missing />}
												</td>
												<td>
													{money(line.unitPrice) ?? (
														<Missing />
													)}
												</td>
												<td>
													{money(line.amount) ?? (
														<Missing />
													)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</section>

					<FieldGroup
						title="Printed amounts"
						fields={extractedTotalFields(invoice)}
					/>

					<section className={`${styles.group} ${styles.computed}`}>
						<h3 className={styles.groupTitle}>
							Calculated by our code
							<span className={styles.groupNote}>
								the model extracts, the code calculates
							</span>
						</h3>
						<dl className={styles.fields}>
							<div className={styles.field}>
								<dt>Subtotal</dt>
								<dd>
									{money(amounts.subtotal) ?? <Missing />}
								</dd>
							</div>
							<div className={styles.field}>
								<dt>Tax</dt>
								<dd>
									{money(amounts.taxAmount) ??
										"No tax rate printed"}
								</dd>
							</div>
							<div className={`${styles.field} ${styles.total}`}>
								<dt>Total</dt>
								<dd>{money(amounts.total) ?? <Missing />}</dd>
							</div>
						</dl>
						<p
							className={`${styles.check} ${styles[amounts.totalCheck]}`}
						>
							{amounts.totalCheck === "matches" ? "✓ " : "⚠ "}
							{totalCheckLabels[amounts.totalCheck]}
						</p>
					</section>
				</div>
			</div>
		</article>
	);
}
