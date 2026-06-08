import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

let queryClient: ReturnType<typeof postgres> | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb(databaseUrl: string) {
  if (!dbInstance) {
    // Enable SSL for Neon or other cloud databases, disable for localhost
    const isLocal = databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");
    
    queryClient = postgres(databaseUrl, {
      max: 10,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
    
    dbInstance = drizzle(queryClient);
  }
  return dbInstance;
}
