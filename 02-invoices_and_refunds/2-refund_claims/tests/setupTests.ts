process.env.DATABASE_URL =
	process.env.TEST_DATABASE_URL ??
	"postgres://billing:billing@localhost:55435/billing_test";
