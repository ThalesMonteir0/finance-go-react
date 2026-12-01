import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Client do servidor (Route Handlers / Server Components) amarrado aos
// cookies da requisição — usado só para descobrir QUEM é o usuário logado
// (supabase.auth.getUser()). As queries de dados usam o client admin
// (src/lib/supabase/admin.js), que já recebe o id do usuário autenticado.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Chamado a partir de um Server Component (sem permissão de
            // escrever cookies) — o middleware já renova a sessão nesse caso.
          }
        },
      },
    },
  )
}
