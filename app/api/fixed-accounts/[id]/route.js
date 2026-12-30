import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as fixedAccounts from '@/src/server/fixedAccounts'
import { parseFixedAccountBody } from '@/src/server/fixedAccountValidation'

async function resolveRequest(params) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return { response: NextResponse.json({ error: 'invalid id' }, { status: 400 }) }
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return {
      response: NextResponse.json({ error: 'unauthorized' }, { status: 401 }),
    }
  }

  return { id: numericId, user }
}

function errorResponse(err) {
  if (err instanceof fixedAccounts.NotFoundError) {
    return NextResponse.json({ error: err.message }, { status: 404 })
  }
  if (err instanceof fixedAccounts.ValidationError) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
  return NextResponse.json({ error: err.message }, { status: 500 })
}

// Port de PUT /fixed-accounts/:id (controller/fixedaccount.Update).
// pago, total_parcelas e parcelas_pagas são opcionais (mantêm o valor salvo
// quando omitidos).
export async function PUT(request, { params }) {
  const { id, user, response } = await resolveRequest(params)
  if (response) return response

  const body = await request.json().catch(() => null)
  const { error: validationError, value } = parseFixedAccountBody(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    const account = await fixedAccounts.update(user.id, id, value)
    return NextResponse.json(account)
  } catch (err) {
    return errorResponse(err)
  }
}

// DELETE /fixed-accounts/:id — só apaga contas do próprio usuário.
export async function DELETE(_request, { params }) {
  const { id, user, response } = await resolveRequest(params)
  if (response) return response

  try {
    await fixedAccounts.remove(user.id, id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return errorResponse(err)
  }
}
