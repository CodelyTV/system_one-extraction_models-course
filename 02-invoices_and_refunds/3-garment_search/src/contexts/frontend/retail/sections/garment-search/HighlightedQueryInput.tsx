"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { CatalogFacets } from "@/contexts/backend/products/domain/garment-search/CatalogFacets";
import type {
	GarmentQueryFacet,
	GarmentQueryPart,
} from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";

import { segmentsOf } from "../../ui/garmentQuery";

import { PartRefiner } from "./PartRefiner";

import styles from "./HighlightedQueryInput.module.scss";

type HighlightedQueryInputProps = {
	query: string;
	parts: GarmentQueryPart[];
	facets: CatalogFacets;
	onQueryChange: (query: string) => void;
	onRefine: (part: GarmentQueryPart) => void;
};

const closeDelayInMilliseconds = 200;

const facetLabels: Record<GarmentQueryFacet, string> = {
	category: "garment",
	color: "color",
	size: "size",
	maxPrice: "budget",
};

export function HighlightedQueryInput({
	query,
	parts,
	facets,
	onQueryChange,
	onRefine,
}: HighlightedQueryInputProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const highlightsRef = useRef<HTMLDivElement>(null);
	const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [openFacet, setOpenFacet] = useState<GarmentQueryFacet | null>(null);
	const [refinerLeft, setRefinerLeft] = useState(0);

	const openPart = parts.find((part) => part.facet === openFacet) ?? null;

	const followInputScroll = () => {
		if (highlightsRef.current && inputRef.current) {
			highlightsRef.current.scrollLeft = inputRef.current.scrollLeft;
		}
	};

	useLayoutEffect(followInputScroll);

	useEffect(() => () => clearTimeout(closeTimer.current), []);

	const open = (facet: GarmentQueryFacet, highlight: HTMLElement) => {
		clearTimeout(closeTimer.current);
		setRefinerLeft(
			highlight.offsetLeft - (highlightsRef.current?.scrollLeft ?? 0),
		);
		setOpenFacet(facet);
	};

	const placeCaretInside = (
		part: GarmentQueryPart,
		pointerOffset: number,
		highlight: HTMLElement,
	) => {
		const caret =
			part.start +
			Math.round(
				(pointerOffset / highlight.offsetWidth) *
					(part.end - part.start),
			);

		inputRef.current?.focus();
		inputRef.current?.setSelectionRange(caret, caret);
	};

	const keepOpen = () => clearTimeout(closeTimer.current);

	const closeSoon = () => {
		clearTimeout(closeTimer.current);
		closeTimer.current = setTimeout(
			() => setOpenFacet(null),
			closeDelayInMilliseconds,
		);
	};

	return (
		<div
			className={styles.field}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					setOpenFacet(null);
				}
			}}
		>
			<input
				ref={inputRef}
				type="text"
				role="searchbox"
				value={query}
				placeholder="Search your garment"
				aria-label="Describe the garment you are looking for"
				autoComplete="off"
				spellCheck={false}
				className={styles.input}
				onChange={(event) => onQueryChange(event.target.value)}
				onScroll={followInputScroll}
			/>
			<div ref={highlightsRef} className={styles.highlights}>
				{segmentsOf(query, parts).map((segment, index) =>
					segment.part === null ? (
						<span key={index} aria-hidden>
							{segment.text}
						</span>
					) : (
						<button
							key={index}
							type="button"
							aria-label={`Refine the ${facetLabels[segment.part.facet]}: ${segment.text}`}
							aria-expanded={openFacet === segment.part.facet}
							data-facet={segment.part.facet}
							className={styles.highlight}
							onMouseEnter={(event) =>
								segment.part &&
								open(segment.part.facet, event.currentTarget)
							}
							onFocus={(event) =>
								segment.part &&
								open(segment.part.facet, event.currentTarget)
							}
							onMouseDown={(event) => {
								event.preventDefault();

								if (segment.part) {
									placeCaretInside(
										segment.part,
										event.nativeEvent.offsetX,
										event.currentTarget,
									);
								}
							}}
							onMouseLeave={closeSoon}
							onBlur={closeSoon}
						>
							{segment.text}
						</button>
					),
				)}
			</div>
			{openPart ? (
				<div
					className={styles.refiner}
					style={{ left: refinerLeft }}
					onMouseEnter={keepOpen}
					onMouseLeave={closeSoon}
					onFocus={keepOpen}
					onBlur={closeSoon}
				>
					<PartRefiner
						part={openPart}
						facets={facets}
						onRefine={onRefine}
					/>
				</div>
			) : null}
		</div>
	);
}
