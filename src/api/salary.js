import { apiRequest } from './client'

// GET /api/users/me/salary
// resposta: { "lazer", "investimento", "contas_fixas", "metodo_divisao" }
export async function fetchSalary() {
  return apiRequest('/api/users/me/salary')
}

// PUT /api/users/me/salary
// body: { "salario": <salário líquido>, "metodo_divisao": <código da regra> }
// resposta: { "lazer", "investimento", "contas_fixas", "metodo_divisao" }
export async function updateSalary(salary, budgetMethod) {
  return apiRequest('/api/users/me/salary', {
    method: 'PUT',
    body: JSON.stringify({
      salario: salary,
      metodo_divisao: budgetMethod,
    }),
  })
}
