"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Brand from "@/contexts/frontend/design-system/icons/brand.svg";
import Codely from "@/contexts/frontend/design-system/icons/codely.svg";
import Exchange from "@/contexts/frontend/design-system/icons/exchange.svg";
import FileInvoice from "@/contexts/frontend/design-system/icons/file-invoice.svg";

import styles from "./TopBar.module.scss";

const sections = [
	{ href: "/", label: "Purchase invoices", Icon: FileInvoice },
	{ href: "/refunds", label: "Refund claims", Icon: Exchange },
];

export function TopBar() {
	const pathname = usePathname();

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
				{sections.map(({ href, label, Icon }) => {
					const isCurrent = pathname === href;

					return (
						<Link
							key={href}
							href={href}
							className={
								isCurrent
									? styles.navLinkActive
									: styles.navLink
							}
							aria-current={isCurrent ? "page" : undefined}
						>
							<Icon aria-hidden="true" />
							{label}
						</Link>
					);
				})}
			</nav>

			<span className={styles.account} aria-label="Codely account">
				<Codely aria-hidden="true" />
			</span>
		</header>
	);
}
