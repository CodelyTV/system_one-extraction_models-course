import type { CatalogFacets } from "@/contexts/backend/products/domain/garment-search/CatalogFacets";
import type { GarmentQueryPart } from "@/contexts/backend/products/domain/garment-search/GarmentQueryPart";

import { formatMoney } from "../../ui/format";

import styles from "./PartRefiner.module.scss";

type PartRefinerProps = {
	part: GarmentQueryPart;
	facets: CatalogFacets;
	onRefine: (part: GarmentQueryPart) => void;
};

function toggled<T>(values: T[], value: T): T[] {
	return values.includes(value)
		? values.filter((current) => current !== value)
		: [...values, value];
}

export function PartRefiner({ part, facets, onRefine }: PartRefinerProps) {
	if (part.facet === "category") {
		return (
			<fieldset className={styles.refiner}>
				<legend className={styles.question}>
					Which kind of garment? <span>Pick any</span>
				</legend>
				<div className={styles.chips}>
					{facets.categories.map((category) => (
						<button
							key={category}
							type="button"
							aria-pressed={part.categories.includes(category)}
							className={styles.chip}
							onClick={() =>
								onRefine({
									...part,
									categories: toggled(
										part.categories,
										category,
									),
								})
							}
						>
							{category}
						</button>
					))}
				</div>
			</fieldset>
		);
	}

	if (part.facet === "color") {
		return (
			<fieldset className={styles.refiner}>
				<legend className={styles.question}>
					Which color? <span>Pick any</span>
				</legend>
				<div className={styles.swatches}>
					{facets.colors.map((color) => (
						<button
							key={color.name}
							type="button"
							aria-pressed={part.colors.includes(color.name)}
							className={styles.swatch}
							onClick={() =>
								onRefine({
									...part,
									colors: toggled(part.colors, color.name),
								})
							}
						>
							<span
								className={styles.swatchColor}
								style={{ backgroundColor: color.hex }}
							/>
							{color.name}
						</button>
					))}
				</div>
			</fieldset>
		);
	}

	if (part.facet === "size") {
		return (
			<fieldset className={styles.refiner}>
				<legend className={styles.question}>
					Which size? <span>Pick any</span>
				</legend>
				<div className={styles.chips}>
					{facets.sizes.map((size) => (
						<button
							key={size}
							type="button"
							aria-pressed={part.sizes.includes(size)}
							className={styles.chip}
							onClick={() =>
								onRefine({
									...part,
									sizes: toggled(part.sizes, size),
								})
							}
						>
							{size}
						</button>
					))}
				</div>
			</fieldset>
		);
	}

	const { min, max } = facets.priceRange;
	const maxPrice = Math.min(Math.max(part.maxPrice ?? max, min), max);

	return (
		<fieldset className={styles.refiner}>
			<legend className={styles.question}>
				Up to how much?
				<output className={styles.amount}>
					{formatMoney({ amount: maxPrice, currency: "EUR" })}
				</output>
			</legend>
			<input
				type="range"
				aria-label="Maximum price"
				min={min}
				max={max}
				step={1}
				value={maxPrice}
				className={styles.slider}
				onChange={(event) =>
					onRefine({
						...part,
						maxPrice: Number(event.target.value),
					})
				}
			/>
			<div className={styles.range}>
				<span>{formatMoney({ amount: min, currency: "EUR" })}</span>
				<span>{formatMoney({ amount: max, currency: "EUR" })}</span>
			</div>
		</fieldset>
	);
}
