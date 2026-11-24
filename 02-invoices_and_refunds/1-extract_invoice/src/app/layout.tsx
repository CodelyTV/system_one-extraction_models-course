import type { Metadata } from "next";
import type { ReactNode } from "react";

import { TopBar } from "@/contexts/frontend/billing/sections/TopBar";

import "@/contexts/frontend/design-system/index.scss";
import "./app.scss";

export const metadata: Metadata = {
	title: "Codely Billing",
	description:
		"Codely's billing software: extract the fields of purchase invoices from their photos.",
};

export default function RootLayout({
	children,
}: Readonly<{ children: ReactNode }>) {
	return (
		<html lang="en" translate="no">
			<body>
				<div className="app-shell">
					<TopBar />
					{children}
				</div>
			</body>
		</html>
	);
}
