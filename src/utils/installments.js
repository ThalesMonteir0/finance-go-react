// Helpers para contas parceladas (total_parcelas != null).

export function isInstallment(account) {
  return account.total_parcelas != null
}

export function remainingInstallments(account) {
  if (!isInstallment(account)) return null
  return Math.max(account.total_parcelas - (account.parcelas_pagas ?? 0), 0)
}

// Mês estimado da última parcela. Se a conta já está marcada como paga
// neste mês, a próxima parcela cai no mês seguinte.
export function lastInstallmentDate(account, now = new Date()) {
  const remaining = remainingInstallments(account)
  if (!remaining) return null
  const offset = account.pago ? remaining : remaining - 1
  return new Date(now.getFullYear(), now.getMonth() + offset, 1)
}

export function formatMonthYear(date) {
  return date
    .toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
    .replace('.', '')
    .replace(' de ', '/')
}

// Valida os campos de texto do formulário. Retorna { errors, totalInstallments, paidInstallments }.
// total vazio => conta recorrente (null).
export function parseInstallmentInputs(totalText, paidText) {
  const errors = { totalInstallments: '', paidInstallments: '' }
  const trimmedTotal = totalText.trim()
  if (!trimmedTotal) {
    return { errors, totalInstallments: null, paidInstallments: 0 }
  }

  const total = Number(trimmedTotal)
  if (!Number.isInteger(total) || total < 1 || total > 360) {
    errors.totalInstallments = 'Informe um número de parcelas entre 1 e 360.'
  }

  const trimmedPaid = paidText.trim()
  const paid = trimmedPaid ? Number(trimmedPaid) : 0
  if (!Number.isInteger(paid) || paid < 0) {
    errors.paidInstallments = 'Informe um número inteiro.'
  } else if (!errors.totalInstallments && paid > total) {
    errors.paidInstallments = 'Não pode ser maior que o total de parcelas.'
  }

  return { errors, totalInstallments: total, paidInstallments: paid }
}
