// Port de repository/fixedaccount + usecase/*_fixed_account.go (finance-go).
// Mesma forma/validação; a diferença é que o dono da conta vem da sessão
// Supabase (auth.uid()) em vez de um usuario_id enviado pelo cliente, e o
// update agora também confere a propriedade (o Go original só filtrava por
// id) — necessário porque antes havia um único usuário fixo; com login real
// de vários usuários, sem esse filtro qualquer usuário autenticado poderia
// editar contas de outra pessoa adivinhando o id.
import { getSupabaseAdmin } from '../lib/supabase/admin'

export class NotFoundError extends Error {}
export class ValidationError extends Error {}

const SELECT_COLUMNS =
  'id, conta, valor, usuario_id, tipo, pago, total_parcelas, parcelas_pagas'

// 23514 = check_violation (ex.: parcelas_pagas > total_parcelas).
function mapError(error) {
  if (error?.code === '23514') {
    return new ValidationError('parcelas_pagas cannot exceed total_parcelas')
  }
  return error
}

export async function create(
  userId,
  { name, amount, type, totalInstallments, paidInstallments },
) {
  const admin = getSupabaseAdmin()
  const row = { conta: name, valor: amount, usuario_id: userId, tipo: type }
  if (totalInstallments != null) {
    row.total_parcelas = totalInstallments
    row.parcelas_pagas = paidInstallments ?? 0
  }

  const { data, error } = await admin
    .from('contas_fixas')
    .insert(row)
    .select(SELECT_COLUMNS)
    .single()

  if (error) throw mapError(error)
  return data
}

export async function listByUser(userId) {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('contas_fixas')
    .select(SELECT_COLUMNS)
    .eq('usuario_id', userId)
    .order('id', { ascending: true })

  if (error) throw error
  return data ?? []
}

// totalInstallments/paidInstallments: undefined = mantém o valor salvo;
// totalInstallments null = deixa de ser parcelada (zera parcelas_pagas).
export async function update(
  userId,
  id,
  { name, amount, type, paid, totalInstallments, paidInstallments },
) {
  const admin = getSupabaseAdmin()

  const patch = { conta: name, valor: amount, tipo: type }
  if (paid !== undefined && paid !== null) patch.pago = paid
  if (totalInstallments !== undefined) {
    patch.total_parcelas = totalInstallments
    if (totalInstallments === null) patch.parcelas_pagas = 0
  }
  if (paidInstallments !== undefined && totalInstallments !== null) {
    patch.parcelas_pagas = paidInstallments
  }

  const { data, error } = await admin
    .from('contas_fixas')
    .update(patch)
    .eq('id', id)
    .eq('usuario_id', userId)
    .select(SELECT_COLUMNS)
    .maybeSingle()

  if (error) throw mapError(error)
  if (!data) throw new NotFoundError('fixed account not found')
  return data
}

export async function remove(userId, id) {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('contas_fixas')
    .delete()
    .eq('id', id)
    .eq('usuario_id', userId)
    .select('id')
    .maybeSingle()

  if (error) throw error
  if (!data) throw new NotFoundError('fixed account not found')
}
