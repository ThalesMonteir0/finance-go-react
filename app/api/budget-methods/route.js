import { NextResponse } from 'next/server'
import { listMethods } from '@/src/server/budget'

// Port de GET /budget-methods (controller/user). Sem checagem de usuário no
// Go original, então mantém igual aqui.
export async function GET() {
  return NextResponse.json(listMethods())
}
