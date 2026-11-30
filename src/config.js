import 'dotenv/config'

export function databaseConfig(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required. Set it to the Supabase PostgreSQL connection string.')
  return {
    connectionString: env.DATABASE_URL,
    // Supabase pooler requires TLS. To verify the certificate chain as well,
    // configure pg with Supabase's downloaded root certificate.
    ssl: { rejectUnauthorized: false },
  }
}

export const port = Number(process.env.PORT ?? 3005)
