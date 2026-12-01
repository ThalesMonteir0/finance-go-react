import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as fixedAccounts from '@/src/server/fixedAccounts'

const VALID_TYPES = ['LAZER', 'CONTAS FIXAS', 'INVESTIMENTO']

// Port de CreateRequest (dto/fixedaccount): conta/valor/tipo obrigatórios,
// valor > 0, tipo dentro do enum. usuario_id não é mais lido do corpo: vem
// da sessão autenticada.
function validateCreate(body) {
  if (!body || typeof body.conta !== 'string' || !body.conta.trim()) {
    return 'conta is required'
  }
  const amount = Number(body.valor)
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'valor must be greater than 0'
  }
  if (!VALID_TYPES.includes(body.tipo)) {
    return `tipo must be one of ${VALID_TYPES.join(', ')}`
  }
  return null
}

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
export async function POST(request) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const validationError = validateCreate(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    const account = await fixedAccounts.create(user.id, {
      name: body.conta,
      amount: Number(body.valor),
      type: body.tipo,
    })
    return NextResponse.json(account, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
