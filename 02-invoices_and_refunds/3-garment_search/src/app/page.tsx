import { retailContainer } from "@/contexts/backend/shared/infrastructure/RetailContainer";
import { GarmentSearch } from "@/contexts/frontend/retail/sections/garment-search/GarmentSearch";
import { PageHeader } from "@/contexts/frontend/retail/sections/PageHeader";

import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

type CatalogPageProps = {
	searchParams: Promise<{ collection?: string }>;
};

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
	const { collection } = await searchParams;
	const [products, facets] = await Promise.all([
		retailContainer.garmentsByCriteriaSearcher.search({
			categories: [],
			colors: [],
			sizes: [],
			maxPrice: null,
		}),
		retailContainer.catalogFacetsLister.list(),
	]);

	return (
		<main>
			<PageHeader
				showUnderscore
				eyebrow={collection ? "Collection" : "Codely Atelier"}
				title={collection ?? "Clean code, pro style"}
				description={
					collection
						? `All the best of the ${collection} collection, with no technical debt.`
						: "Production-ready garments, with no legacy seams. Describe what you are looking for, and we deploy straight to your wardrobe."
				}
			/>

			<section className={`container ${styles.section}`}>
				<GarmentSearch
					initialProducts={products}
					facets={facets}
					collection={collection}
				/>
			</section>
		</main>
	);
}
