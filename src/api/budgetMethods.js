import { apiRequest } from './client'

// GET /api/budget-methods
// resposta: [{ "codigo", "nome", "descricao", "contas_fixas", "lazer", "investimento" }]
// (percentuais de 0 a 100)
export async function fetchBudgetMethods() {
  return apiRequest('/api/budget-methods')
}
