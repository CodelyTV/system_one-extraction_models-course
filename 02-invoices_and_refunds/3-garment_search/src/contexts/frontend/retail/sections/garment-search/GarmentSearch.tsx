"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { interpretGarmentQuery } from "@/app/actions/garment-search/interpretGarmentQuery";
import { searchGarments } from "@/app/actions/garment-search/searchGarments";
import type { ProductResponse } from "@/contexts/backend/products/application/ProductResponse";
import type { CatalogFacets } from "@/contexts/backend/products/domain/garment-search/CatalogFacets";
import type { GarmentQueryPart } from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";

import {
	criteriaOf,
	partsStillWritten,
	refinedParts,
	refinementKey,
	type Refinements,
} from "../../ui/garmentQuery";
import { ProductCard } from "../ProductCard";

import { HighlightedQueryInput } from "./HighlightedQueryInput";

import styles from "./GarmentSearch.module.scss";

type GarmentSearchProps = {
	initialProducts: ProductResponse[];
	facets: CatalogFacets;
	collection?: string;
};

type Interpretation = { query: string; parts: GarmentQueryPart[] };

export function GarmentSearch({
	initialProducts,
	facets,
	collection,
}: GarmentSearchProps) {
	const [query, setQuery] = useState("");
	const [interpretation, setInterpretation] = useState<Interpretation>({
		query: "",
		parts: [],
	});
	const [refinements, setRefinements] = useState<Refinements>({});
	const [foundProducts, setFoundProducts] = useState(initialProducts);
	const [hasInterpretationFailed, setHasInterpretationFailed] =
		useState(false);
	const latestQuery = useRef(query);
	const isInterpreting = useRef(false);
	const latestSearch = useRef(0);

	const interpretWhileTheQueryChanges = useCallback(
		function interpretLatestQuery(): void {
			if (isInterpreting.current) {
				return;
			}

			isInterpreting.current = true;
			const interpretedQuery = latestQuery.current;

			interpretGarmentQuery(interpretedQuery)
				.then((parts) => {
					setInterpretation({ query: interpretedQuery, parts });
					setHasInterpretationFailed(false);
				})
				.catch(() => setHasInterpretationFailed(true))
				.finally(() => {
					isInterpreting.current = false;

					if (interpretedQuery !== latestQuery.current) {
						interpretLatestQuery();
					}
				});
		},
		[],
	);

	useEffect(() => {
		latestQuery.current = query;
		interpretWhileTheQueryChanges();
	}, [query, interpretWhileTheQueryChanges]);

	const parts = useMemo(
		() =>
			refinedParts(
				query,
				partsStillWritten(
					interpretation.parts,
					interpretation.query,
					query,
				),
				refinements,
			),
		[query, interpretation, refinements],
	);

	const criteria = JSON.stringify(criteriaOf(parts));
	const isFirstCriteria = useRef(true);

	useEffect(() => {
		if (isFirstCriteria.current) {
			isFirstCriteria.current = false;

			return;
		}

		const current = ++latestSearch.current;

		searchGarments(JSON.parse(criteria))
			.then((found) => {
				if (current === latestSearch.current) {
					setFoundProducts(found);
				}
			})
			.catch(() => undefined);
	}, [criteria]);

	const products = foundProducts.filter(
		(product) => !collection || product.collection === collection,
	);

	const refine = (part: GarmentQueryPart) =>
		setRefinements((current) => ({
			...current,
			[refinementKey(query, part)]: part,
		}));

	return (
		<>
			<div className={styles.search}>
				<HighlightedQueryInput
					query={query}
					parts={parts}
					facets={facets}
					onQueryChange={setQuery}
					onRefine={refine}
				/>
				<p className={styles.hint} role="status">
					{hasInterpretationFailed
						? "We could not understand your search right now. Try again in a moment."
						: "We underline what we understood. Hover an underlined word to refine it."}
				</p>
			</div>

			<p className={styles.count}>
				{products.length}{" "}
				{products.length === 1 ? "garment" : "garments"}
			</p>

			{products.length === 0 ? (
				<p className={styles.empty}>
					No garment matches your search. Hover an underlined word to
					widen it.
				</p>
			) : (
				<div className={styles.grid}>
					{products.map((product, index) => (
						<ProductCard
							key={product.id}
							product={product}
							priority={index === 0}
						/>
					))}
				</div>
			)}
		</>
	);
}
