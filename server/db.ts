import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Configure connection with SSL settings for Supabase
let connectionConfig;

// Check if DATABASE_URL is properly formatted for Supabase
if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('supabase.com')) {
  // Construct URL with proper encoding for Supabase
  connectionConfig = {
    connectionString: "postgresql://postgres.zccgnrikkdhzwzupnmyy:230723Davi%23b@aws-1-us-east-2.pooler.supabase.com:6543/postgres",
    ssl: {
      rejectUnauthorized: false // Required for Supabase pooler connections
    }
  };
} else {
  // Fallback to standard configuration
  connectionConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false }
  };
}

export const pool = new Pool(connectionConfig);

export const db = drizzle({ client: pool, schema });