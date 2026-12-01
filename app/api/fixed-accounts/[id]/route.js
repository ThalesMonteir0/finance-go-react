import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as fixedAccounts from '@/src/server/fixedAccounts'

const VALID_TYPES = ['LAZER', 'CONTAS FIXAS', 'INVESTIMENTO']

// Port de UpdateRequest (dto/fixedaccount): conta/valor/tipo obrigatórios,
// valor > 0, tipo dentro do enum; pago é opcional (mantém o valor salvo
// quando omitido).
function validateUpdate(body) {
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

// Port de PUT /fixed-accounts/:id (controller/fixedaccount.Update).
export async function PUT(request, { params }) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: 'invalid id' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const validationError = validateUpdate(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    const account = await fixedAccounts.update(user.id, numericId, {
      name: body.conta,
      amount: Number(body.valor),
      type: body.tipo,
      paid: body.pago,
    })
    return NextResponse.json(account)
  } catch (err) {
    if (err instanceof fixedAccounts.NotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 })
    }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
