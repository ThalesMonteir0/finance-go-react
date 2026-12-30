import { apiRequest } from './client'

// GET /api/fixed-accounts -> FixedAccount[] (do usuário autenticado)
// { id, conta, valor, usuario_id, tipo, pago, total_parcelas, parcelas_pagas }
// total_parcelas null = conta recorrente sem data para acabar.
export async function fetchFixedAccounts() {
  const data = await apiRequest('/api/fixed-accounts')
  return data ?? []
}

// POST /api/fixed-accounts
// body: { conta, valor, tipo, total_parcelas?, parcelas_pagas? }
export async function createFixedAccount({
  name,
  amount,
  type,
  totalInstallments,
  paidInstallments,
}) {
  return apiRequest('/api/fixed-accounts', {
    method: 'POST',
    body: JSON.stringify({
      conta: name,
      valor: amount,
      tipo: type,
      total_parcelas: totalInstallments,
      parcelas_pagas: paidInstallments,
    }),
  })
}

// PUT /api/fixed-accounts/:id
// body: { conta, valor, tipo, pago, total_parcelas?, parcelas_pagas? }
// Campos undefined não são enviados (o servidor mantém o valor salvo);
// total_parcelas null remove o parcelamento.
export async function updateFixedAccount(
  id,
  { name, amount, type, paid, totalInstallments, paidInstallments },
) {
  return apiRequest(`/api/fixed-accounts/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      conta: name,
      valor: amount,
      tipo: type,
      pago: paid,
      total_parcelas: totalInstallments,
      parcelas_pagas: paidInstallments,
    }),
  })
}

// DELETE /api/fixed-accounts/:id
export async function deleteFixedAccount(id) {
  return apiRequest(`/api/fixed-accounts/${id}`, { method: 'DELETE' })
}
