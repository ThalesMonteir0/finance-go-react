import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as fixedAccounts from '@/src/server/fixedAccounts'
import { parseFixedAccountBody } from '@/src/server/fixedAccountValidation'

async function requireUser() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

// Port de GET /fixed-accounts?usuario_id=... (controller/fixedaccount.List).
export async function GET() {
  const user = await requireUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  try {
    const accounts = await fixedAccounts.listByUser(user.id)
    return NextResponse.json(accounts)
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// Port de POST /fixed-accounts (controller/fixedaccount.Create).
// usuario_id não é lido do corpo: vem da sessão autenticada.
export async function POST(request) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const { error: validationError, value } = parseFixedAccountBody(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    const account = await fixedAccounts.create(user.id, value)
    return NextResponse.json(account, { status: 201 })
  } catch (err) {
    if (err instanceof fixedAccounts.ValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
