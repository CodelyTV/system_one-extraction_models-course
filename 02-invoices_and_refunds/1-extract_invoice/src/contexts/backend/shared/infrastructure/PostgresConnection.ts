import postgres from "postgres";

const defaultDatabaseUrl = "postgres://billing:billing@localhost:55433/billing";

export function databaseUrl(): string {
	return process.env.DATABASE_URL ?? defaultDatabaseUrl;
}

export class PostgresConnection {
	readonly sql: postgres.Sql;

	constructor(url: string = databaseUrl()) {
		this.sql = postgres(url, { idle_timeout: 1, max: 5 });
	}
}
