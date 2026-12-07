import Image from "next/image";
import type { ReactNode } from "react";

import { classNames } from "@/contexts/frontend/design-system/shared/classNames";

import {
	badgeOf,
	formatAmount,
	formatSeconds,
	formatUsd,
	isInProgress,
	outcomeLabels,
	type RefundClaimView,
} from "../ui/RefundClaimView";

import styles from "./RefundClaimDetail.module.scss";

type StepState =
	"done" | "running" | "pending" | "unreached" | "failed" | "skipped";

type CascadeStep = {
	verb: string;
	model: string;
	durationMs: number | null;
	costUsd: number | null;
	tone: string;
	state: StepState;
};

const nodeStates: Record<StepState, string> = {
	done: styles.nodeDone,
	running: styles.nodeRunning,
	pending: styles.nodePending,
	unreached: styles.nodePending,
	failed: styles.nodeFailed,
	skipped: styles.nodeSkipped,
};

const stateLabels: Record<StepState, string> = {
	done: "",
	running: "working",
	pending: "waiting",
	unreached: "not reached",
	failed: "failed",
	skipped: "skipped",
};

function Fact({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className={styles.fact}>
			<dt>{label}</dt>
			<dd>{value ?? <span className={styles.null}>null</span>}</dd>
		</div>
	);
}

function yesNo(value: boolean | null): string | null {
	if (value === null) {
		return null;
	}

	return value ? "Yes" : "No";
}

function stateOf(
	claim: RefundClaimView,
	isDone: boolean,
	failedStep: "extract" | "decide" | "write" | null,
	isFirstPending: boolean,
): StepState {
	if (isDone) {
		return "done";
	}

	if (failedStep !== null && claim.failure?.step === failedStep) {
		return "failed";
	}

	if (claim.status === "failed") {
		return "unreached";
	}

	return isFirstPending && isInProgress(claim) ? "running" : "pending";
}

function cascadeOf(claim: RefundClaimView): CascadeStep[] {
	const { timings, costs, decision } = claim;
	const isDecidedByCode = decision?.decidedBy === "policy";
	const done = [
		claim.purchase !== null,
		claim.policyCheck !== null,
		decision !== null,
		claim.reply !== null,
	];
	const firstPending = done.indexOf(false);
	const failedSteps = ["extract", null, "decide", "write"] as const;
	const states = done.map((isDone, index) =>
		stateOf(claim, isDone, failedSteps[index], index === firstPending),
	);

	return [
		{
			verb: "Extract",
			model: "Clairic",
			durationMs: timings.extractionMs,
			costUsd: claim.purchase === null ? null : costs.extractionUsd,
			tone: styles.extract,
			state: states[0],
		},
		{
			verb: "Calculate",
			model: "Our code",
			durationMs: claim.policyCheck === null ? null : 0,
			costUsd: claim.policyCheck === null ? null : 0,
			tone: styles.calculate,
			state: states[1],
		},
		{
			verb: "Decide",
			model: "Jev",
			durationMs: isDecidedByCode ? null : timings.decisionMs,
			costUsd:
				isDecidedByCode || decision === null ? null : costs.decisionUsd,
			tone: styles.decide,
			state: isDecidedByCode ? "skipped" : states[2],
		},
		{
			verb: "Write",
			model: "GPT-6 Luna",
			durationMs: timings.replyMs,
			costUsd: claim.reply === null ? null : costs.replyUsd,
			tone: styles.write,
			state: states[3],
		},
	];
}

function stepNumber(index: number): string {
	return String(index + 1).padStart(2, "0");
}

function Bar({
	steps,
	weightOf,
	labelOf,
}: {
	steps: CascadeStep[];
	weightOf: (step: CascadeStep) => number | null;
	labelOf: (weight: number) => string;
}) {
	const total = steps.reduce((sum, step) => sum + (weightOf(step) ?? 0), 0);

	return (
		<div className={styles.bar} aria-hidden="true">
			{steps.map((step) => {
				const weight = weightOf(step);

				return (
					weight !== null && (
						<span
							key={step.verb}
							className={classNames(styles.segment, step.tone)}
							style={{
								flexGrow: total > 0 ? weight / total : 0,
							}}
							title={`${step.model}: ${labelOf(weight)}`}
						/>
					)
				);
			})}
		</div>
	);
}

function Cascade({ steps }: { steps: CascadeStep[] }) {
	return (
		<section className={styles.cascade} aria-label="Model cascade">
			<ol className={styles.nodes}>
				{steps.map((step, index) => (
					<li
						key={step.verb}
						className={classNames(
							styles.node,
							step.tone,
							nodeStates[step.state],
						)}
					>
						<span className={styles.nodeVerb}>
							{stepNumber(index)} {step.verb}
						</span>
						<strong className={styles.nodeModel}>
							<span
								className={styles.swatch}
								aria-hidden="true"
							/>
							{step.model}
						</strong>
						<span className={styles.nodeTime}>
							{step.durationMs === null
								? stateLabels[step.state]
								: formatSeconds(step.durationMs)}
						</span>
					</li>
				))}
			</ol>
			<Bar
				steps={steps}
				weightOf={(step) => step.durationMs}
				labelOf={formatSeconds}
			/>
			<ul className={styles.costs} aria-label="Cost of each step">
				{steps.map((step) => (
					<li key={step.verb} className={styles.cost}>
						{step.costUsd === null ? (
							<span className={styles.costPending}>—</span>
						) : (
							formatUsd(step.costUsd)
						)}
					</li>
				))}
			</ul>
			<Bar
				steps={steps}
				weightOf={(step) => step.costUsd}
				labelOf={formatUsd}
			/>
		</section>
	);
}

function Step({
	number,
	title,
	model,
	tone,
	children,
}: {
	number: number;
	title: string;
	model: string;
	tone: string;
	children: ReactNode;
}) {
	return (
		<article className={classNames(styles.step, tone)}>
			<header className={styles.stepHeader}>
				<span className={styles.stepNumber}>
					{stepNumber(number - 1)}
				</span>
				<h3>{title}</h3>
				<span className={styles.stepModel}>
					<span className={styles.swatch} aria-hidden="true" />
					{model}
				</span>
			</header>
			{children}
		</article>
	);
}

function Waiting({ claim }: { claim: RefundClaimView }) {
	return (
		<p className={styles.note}>
			{claim.status === "failed"
				? "Not reached: an earlier step failed."
				: "Waiting for the previous step…"}
		</p>
	);
}

function Answer({ claim }: { claim: RefundClaimView }) {
	if (claim.reply !== null) {
		return <p className={styles.reply}>{claim.reply}</p>;
	}

	if (claim.failure !== null) {
		return (
			<p className={styles.failure}>
				The {claim.failure.step} step failed: {claim.failure.message}
			</p>
		);
	}

	return (
		<p className={styles.pendingReply}>
			Waiting for the decision
			<span className={styles.cursor} aria-hidden="true">
				_
			</span>
		</p>
	);
}

export function RefundClaimDetail({ claim }: { claim: RefundClaimView }) {
	const { purchase, policyCheck, decision, timings } = claim;
	const totalMs =
		(timings.extractionMs ?? 0) +
		(timings.decisionMs ?? 0) +
		(timings.replyMs ?? 0);
	const totalUsd =
		(claim.costs.extractionUsd ?? 0) +
		(claim.costs.decisionUsd ?? 0) +
		(claim.costs.replyUsd ?? 0);
	const badge = badgeOf(claim);

	return (
		<div className={styles.detail}>
			<header className={styles.header}>
				<div>
					<h1 className={styles.title}>
						{claim.customerName}
						<span className={styles.underscore} aria-hidden="true">
							_
						</span>
					</h1>
					<p className={styles.subtitle}>
						Received {claim.receivedOn} ·{" "}
						{claim.status === "resolved"
							? `resolved in ${formatSeconds(totalMs)}`
							: `${formatSeconds(totalMs)} so far`}{" "}
						· {formatUsd(totalUsd)}
					</p>
				</div>
				<span className={styles[badge.tone]}>{badge.label}</span>
			</header>

			<section className={styles.conversation}>
				<article className={styles.customer}>
					<p className={styles.speaker}>{claim.customerName} wrote</p>
					<blockquote className={styles.message}>
						{claim.message}
					</blockquote>
					<Image
						className={styles.photo}
						src={`data:${claim.invoicePhoto.mediaType};base64,${claim.invoicePhoto.base64}`}
						alt="Attached invoice"
						width={240}
						height={240}
						unoptimized
					/>
				</article>
				<article className={styles.answer}>
					<p className={styles.speaker}>We answered · GPT-6 Luna</p>
					<Answer claim={claim} />
				</article>
			</section>

			<Cascade steps={cascadeOf(claim)} />

			<div className={styles.steps}>
				<Step
					number={1}
					title="Extract"
					model="Clairic"
					tone={styles.extract}
				>
					{purchase === null ? (
						<Waiting claim={claim} />
					) : (
						<dl className={styles.facts}>
							<Fact
								label="Product"
								value={purchase.productName}
							/>
							<Fact
								label="Amount"
								value={
									purchase.amount === null
										? null
										: formatAmount(
												purchase.amount,
												purchase.currency,
											)
								}
							/>
							<Fact
								label="Purchase date"
								value={purchase.purchaseDate}
							/>
							<Fact
								label="Invoice"
								value={purchase.invoiceNumber}
							/>
							<Fact
								label="Language"
								value={purchase.customerLanguage}
							/>
						</dl>
					)}
				</Step>

				<Step
					number={2}
					title="Calculate"
					model="Our code"
					tone={styles.calculate}
				>
					{policyCheck === null ? (
						<Waiting claim={claim} />
					) : (
						<dl className={styles.facts}>
							<Fact
								label="Days since purchase"
								value={policyCheck.daysSincePurchase}
							/>
							<Fact
								label="Within 30 days"
								value={yesNo(policyCheck.isWithinWindow)}
							/>
							<Fact
								label="At most 300"
								value={yesNo(
									policyCheck.isWithinAutomaticLimit,
								)}
							/>
							<Fact
								label="Missing"
								value={
									policyCheck.missingFacts.length > 0
										? policyCheck.missingFacts.join(", ")
										: "Nothing"
								}
							/>
						</dl>
					)}
				</Step>

				<Step
					number={3}
					title="Decide"
					model={
						decision?.decidedBy === "policy" ? "Our code" : "Jev"
					}
					tone={
						decision?.decidedBy === "policy"
							? styles.calculate
							: styles.decide
					}
				>
					{decision === null && <Waiting claim={claim} />}
					{decision?.decidedBy === "decision_model" && (
						<dl className={styles.facts}>
							<Fact
								label="Outcome"
								value={outcomeLabels[decision.outcome]}
							/>
							<Fact
								label="Reason"
								value={decision.reason.replace("_", " ")}
							/>
							<Fact
								label="Confidence"
								value={
									decision.confidence === null
										? null
										: `${Math.round(decision.confidence * 100)} %`
								}
							/>
						</dl>
					)}
					{decision?.decidedBy === "policy" && (
						<p className={styles.note}>
							Escalated by our code because Clairic could not find
							the {policyCheck?.missingFacts.join(", ")}. Jev was
							not called.
						</p>
					)}
				</Step>
			</div>
		</div>
	);
}
