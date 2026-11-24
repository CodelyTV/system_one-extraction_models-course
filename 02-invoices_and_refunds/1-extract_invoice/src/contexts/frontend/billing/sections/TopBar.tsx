import Link from "next/link";

import Brand from "@/contexts/frontend/design-system/icons/brand.svg";
import Codely from "@/contexts/frontend/design-system/icons/codely.svg";
import FileInvoice from "@/contexts/frontend/design-system/icons/file-invoice.svg";

import styles from "./TopBar.module.scss";

export function TopBar() {
	return (
		<header className={styles.topBar}>
			<Link
				href="/"
				className={styles.brand}
				aria-label="Codely Billing, home"
			>
				<Brand aria-hidden="true" className={styles.brandLogo} />
				<span className={styles.brandTag}>Billing</span>
			</Link>

			<nav className={styles.nav} aria-label="Billing sections">
				<Link
					href="/"
					className={styles.navLinkActive}
					aria-current="page"
				>
					<FileInvoice aria-hidden="true" />
					Purchase invoices
				</Link>
			</nav>

			<span className={styles.account} aria-label="Codely account">
				<Codely aria-hidden="true" />
			</span>
		</header>
	);
}
