import 'dotenv/config'

export function databaseConfig(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required. Set it to the Supabase PostgreSQL connection string.')
  return {
    connectionString: env.DATABASE_URL,
    // Supabase pooler requires TLS. Configure the Supabase root certificate to
    // enable certificate-chain verification in a stricter deployment.
    ssl: { rejectUnauthorized: false },
  }
}

export const port = Number(process.env.PORT ?? 3005)
