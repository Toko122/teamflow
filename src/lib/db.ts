import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool(): Pool {
    const connectionString = process.env.DB_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL is not set");
    }

    const pool = new Pool({
        connectionString,
        max: 10,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 5_000,
    });

    pool.on("error", (error) => {
        console.error("Unexpected PostgreSQL pool error:", error);
    });

    return pool;
}

export const pool = globalForDb.pool ?? createPool();

if (process.env.NODE_ENV !== "production") {
    globalForDb.pool = pool;
}

export function query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
): Promise<QueryResult<T>> {
    return pool.query<T>(text, params);
}

export async function withTransaction<T>(
    callback: (client: PoolClient) => Promise<T>,
): Promise<T> {
    const client = await pool.connect();
    let broken = false;

    try {
        await client.query("BEGIN");
        const result = await callback(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {
            broken = true;
        });
        throw error;
    } finally {
        client.release(broken);
    }
}