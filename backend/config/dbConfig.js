import pg from "pg";

const { Pool } = pg;

// we used the special chars into password '#'
// so need to pass all values separately
/*export const dbPool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://kunsill_admin:kunsill_latent#27@127.0.0.1:5432/kunsill_ai",
  max: 10,
  idleTimeoutMillis: 30000,
});*/
export const dbPool = new Pool ({
	host    : process.env.PGHOST || "127.0.0.1",
	port    : Number(process.env.PGPORT || 5432),
	database: process.env.PGDATABASE || "kunsill_ai",
	user    : process.env.PGUSER || "kunsill_admin",
	password: process.env.PGPASSWORD || "kunsill_latent#27",
	max     : 10,
	idleTimeoutMillis: 30000,
});

export async function runQuery(text, params = []) {
  return dbPool.query(text, params);
}

export async function withTransaction(workFn) {
  const client = await dbPool.connect();
  try {
    await client.query("BEGIN");
    const result = await workFn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
