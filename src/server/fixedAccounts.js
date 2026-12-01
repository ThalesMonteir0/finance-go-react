// Port de repository/fixedaccount + usecase/*_fixed_account.go (finance-go).
// Mesma forma/validação; a diferença é que o dono da conta vem da sessão
// Supabase (auth.uid()) em vez de um usuario_id enviado pelo cliente, e o
// update agora também confere a propriedade (o Go original só filtrava por
// id) — necessário porque antes havia um único usuário fixo; com login real
// de vários usuários, sem esse filtro qualquer usuário autenticado poderia
// editar contas de outra pessoa adivinhando o id.
import { getSupabaseAdmin } from '../lib/supabase/admin'

export class NotFoundError extends Error {}

const SELECT_COLUMNS = 'id, conta, valor, usuario_id, tipo, pago'

export async function create(userId, { name, amount, type }) {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('contas_fixas')
    .insert({ conta: name, valor: amount, usuario_id: userId, tipo: type })
    .select(SELECT_COLUMNS)
    .single()

  if (error) throw error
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

export async function update(userId, id, { name, amount, type, paid }) {
  const admin = getSupabaseAdmin()

  const patch = { conta: name, valor: amount, tipo: type }
  if (paid !== undefined && paid !== null) patch.pago = paid

  const { data, error } = await admin
    .from('contas_fixas')
    .update(patch)
    .eq('id', id)
    .eq('usuario_id', userId)
    .select(SELECT_COLUMNS)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new NotFoundError('fixed account not found')
  return data
}
