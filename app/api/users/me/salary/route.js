import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'
import * as users from '@/src/server/users'

async function requireUser() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

// Port de GET /users/:id/salary (controller/user.GetSalary).
export async function GET() {
  const user = await requireUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  try {
    const distribution = await users.getSalaryDistribution(user.id)
    return NextResponse.json(distribution)
  } catch (err) {
    if (err instanceof users.NotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 })
    }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// Port de PUT /users/:id/salary (controller/user.UpdateSalary). UpdateSalaryRequest
// exige salário >= 0; metodo_divisao é opcional.
export async function PUT(request) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const salary = Number(body?.salario)
  if (!Number.isFinite(salary) || salary < 0) {
    return NextResponse.json({ error: 'salario must be >= 0' }, { status: 400 })
  }

  try {
    const distribution = await users.updateSalary(
      user.id,
      user.email,
      salary,
      body?.metodo_divisao ?? '',
    )
    return NextResponse.json(distribution)
  } catch (err) {
    if (err instanceof users.InvalidBudgetMethodError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
