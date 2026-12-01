import { apiRequest } from './client'

// GET /api/fixed-accounts -> FixedAccount[] (do usuário autenticado)
// { id, conta, valor, usuario_id, tipo, pago }
export async function fetchFixedAccounts() {
  const data = await apiRequest('/api/fixed-accounts')
  return data ?? []
}

// POST /api/fixed-accounts
// body: { conta, valor, tipo }
export async function createFixedAccount({ name, amount, type }) {
  return apiRequest('/api/fixed-accounts', {
    method: 'POST',
    body: JSON.stringify({
      conta: name,
      valor: amount,
      tipo: type,
    }),
  })
}

// PUT /api/fixed-accounts/:id
// body: { conta, valor, tipo, pago }
export async function updateFixedAccount(id, { name, amount, type, paid }) {
  return apiRequest(`/api/fixed-accounts/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      conta: name,
      valor: amount,
      tipo: type,
      pago: paid,
    }),
  })
}
