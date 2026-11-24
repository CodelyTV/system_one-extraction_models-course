import type { PostgresConnection } from "@/contexts/backend/shared/infrastructure/PostgresConnection";

export class BillingEnvironmentArranger {
	constructor(private readonly connection: PostgresConnection) {}

	async arrange(): Promise<void> {
		await this.connection
			.sql`truncate table refund_claims, invoice_lines, invoices`;
	}

	async close(): Promise<void> {
		await this.connection.sql.end({ timeout: 5 });
	}
}
