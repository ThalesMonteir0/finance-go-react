// Validação compartilhada entre POST /api/fixed-accounts e
// PUT /api/fixed-accounts/:id. Port de Create/UpdateRequest
// (dto/fixedaccount): conta/valor/tipo obrigatórios, valor > 0, tipo dentro
// do enum. Parcelamento é opcional.
const VALID_TYPES = ['LAZER', 'CONTAS FIXAS', 'INVESTIMENTO']

export const MAX_INSTALLMENTS = 360

function isNonNegativeInt(value) {
  return Number.isInteger(value) && value >= 0
}

// Retorna { error } ou { value } com os campos já normalizados.
// total_parcelas / parcelas_pagas ausentes no corpo => undefined (mantém).
export function parseFixedAccountBody(body) {
  if (!body || typeof body.conta !== 'string' || !body.conta.trim()) {
    return { error: 'conta is required' }
  }
  const amount = Number(body.valor)
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'valor must be greater than 0' }
  }
  if (!VALID_TYPES.includes(body.tipo)) {
    return { error: `tipo must be one of ${VALID_TYPES.join(', ')}` }
  }

  let totalInstallments
  if ('total_parcelas' in body) {
    if (body.total_parcelas === null) {
      totalInstallments = null
    } else {
      const total = Number(body.total_parcelas)
      if (!Number.isInteger(total) || total < 1 || total > MAX_INSTALLMENTS) {
        return {
          error: `total_parcelas must be an integer between 1 and ${MAX_INSTALLMENTS}`,
        }
      }
      totalInstallments = total
    }
  }

  let paidInstallments
  if ('parcelas_pagas' in body && body.parcelas_pagas !== null) {
    const paid = Number(body.parcelas_pagas)
    if (!isNonNegativeInt(paid)) {
      return { error: 'parcelas_pagas must be a non-negative integer' }
    }
    if (totalInstallments != null && paid > totalInstallments) {
      return { error: 'parcelas_pagas cannot exceed total_parcelas' }
    }
    paidInstallments = paid
  }

  return {
    value: {
      name: body.conta.trim(),
      amount,
      type: body.tipo,
      paid: body.pago,
      totalInstallments,
      paidInstallments,
    },
  }
}
