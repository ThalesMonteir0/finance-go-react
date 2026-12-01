'use client'

import { createBrowserClient } from '@supabase/ssr'

// Client do navegador, usado na tela de login para disparar o magic link.
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )
}
