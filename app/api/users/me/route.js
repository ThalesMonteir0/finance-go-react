import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as users from '@/src/server/users'

// Port de GET /users/:id (controller/user.GetUser), para o usuário da sessão.
export async function GET() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  try {
    const profile = await users.getProfile(user.id)
    return NextResponse.json(profile)
  } catch (err) {
    if (err instanceof users.NotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 })
    }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
