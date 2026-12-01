// Valores precisam bater exatamente com o `oneof` do backend
// (CreateRequest.Type): LAZER, 'CONTAS FIXAS', INVESTIMENTO.
// `budgetKey` é o campo correspondente em SalaryDistribution (GET /users/:id/salary).
export const ACCOUNT_TYPES = [
  {
    value: 'CONTAS FIXAS',
    label: 'Contas fixas',
    color: '#3b9dff',
    budgetKey: 'contas_fixas',
  },
  {
    value: 'INVESTIMENTO',
    label: 'Investimento',
    color: '#2e9e5b',
    budgetKey: 'investimento',
  },
  {
    value: 'LAZER',
    label: 'Lazer',
    color: '#aa3bff',
    budgetKey: 'lazer',
  },
]

export function getAccountTypeMeta(value) {
  return ACCOUNT_TYPES.find((type) => type.value === value)
}
