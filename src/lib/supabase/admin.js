import { createClient } from '@supabase/supabase-js'

let adminClient = null

// Client com a service role key: só é usado no server (Route Handlers e
// scripts), nunca exposto ao navegador. As rotas já verificam a sessão do
// usuário (createSupabaseServerClient) antes de usar este client, e todas as
// queries filtram explicitamente por usuario_id — equivalente ao que o
// backend Go fazia com o Postgres direto.
export function getSupabaseAdmin() {
  if (!adminClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!url || !serviceRoleKey) {
      throw new Error(
        'Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.',
      )
    }

    adminClient = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }

  return adminClient
}
