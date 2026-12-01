// Lê o JSON gerado pelo Claude (ver src/data/statementPrompt.js) e calcula o
// resumo por categoria exibido no Painel financeiro.

export class StatementParseError extends Error {}

function fail(message) {
  throw new StatementParseError(message)
}

// Remove um bloco ```json ... ``` em volta do conteúdo, se houver.
function stripCodeFence(text) {
  const match = text.trim().match(/^```[a-zA-Z]*\s*([\s\S]*?)\s*```$/)
  return match ? match[1] : text.trim()
}

// Aceita "AAAA-MM-DD" (ou ISO completo) e "DD/MM/AAAA"; devolve "AAAA-MM-DD".
function normalizeDate(value, path) {
  if (typeof value !== 'string' || !value.trim()) {
    fail(`${path} precisa ser uma data (AAAA-MM-DD).`)
  }
  const iso = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`

  const br = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (br) return `${br[3]}-${br[2]}-${br[1]}`

  fail(`${path} tem uma data inválida: "${value}". Use AAAA-MM-DD.`)
}

function normalizeAmount(value, path) {
  const amount =
    typeof value === 'string'
      ? Number(value.replace(/[R$\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'))
      : value
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    fail(`${path} precisa ser um número.`)
  }
  return Math.abs(amount)
}

function optionalText(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function parseStatement(text) {
  if (!text || !text.trim()) fail('Cole o JSON ou envie um arquivo .json.')

  let raw
  try {
    raw = JSON.parse(stripCodeFence(text))
  } catch (err) {
    fail(`JSON inválido: ${err.message}`)
  }

  // Também aceita só a lista de transações, sem o objeto em volta.
  const list = Array.isArray(raw) ? raw : raw?.transacoes
  if (!Array.isArray(list)) {
    fail('O JSON precisa ter a lista "transacoes".')
  }
  if (list.length === 0) fail('A lista "transacoes" está vazia.')

  const transacoes = list.map((item, index) => {
    const path = `transacoes[${index}]`
    if (!item || typeof item !== 'object') fail(`${path} precisa ser um objeto.`)

    const categoria = optionalText(item.categoria)
    if (!categoria) fail(`${path}.categoria é obrigatória.`)

    return {
      data: normalizeDate(item.data, `${path}.data`),
      descricao: optionalText(item.descricao) ?? '',
      estabelecimento: optionalText(item.estabelecimento),
      cnpj: optionalText(item.cnpj),
      categoria: categoria.toUpperCase().replace(/\s+/g, ' '),
      valor: normalizeAmount(item.valor, `${path}.valor`),
    }
  })

  let periodo = null
  if (!Array.isArray(raw) && raw.periodo?.inicio && raw.periodo?.fim) {
    periodo = {
      inicio: normalizeDate(raw.periodo.inicio, 'periodo.inicio'),
      fim: normalizeDate(raw.periodo.fim, 'periodo.fim'),
    }
  } else {
    const dates = transacoes.map((t) => t.data).sort()
    periodo = { inicio: dates[0], fim: dates[dates.length - 1] }
  }

  return { periodo, transacoes }
}

const round2 = (value) => Math.round(value * 100) / 100

// Agrupa os gastos por categoria, do maior para o menor.
export function summarizeByCategory(transacoes) {
  const groups = new Map()
  for (const t of transacoes) {
    const group = groups.get(t.categoria) ?? { total: 0, quantidade: 0 }
    group.total += t.valor
    group.quantidade += 1
    groups.set(t.categoria, group)
  }

  const total = transacoes.reduce((sum, t) => sum + t.valor, 0)
  const categorias = [...groups.entries()]
    .map(([categoria, group]) => ({
      categoria,
      total: round2(group.total),
      quantidade: group.quantidade,
      porcentagem: total > 0 ? round2((group.total / total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total)

  return { total: round2(total), categorias }
}

const CATEGORY_COLORS = [
  '#aa3bff',
  '#3b9dff',
  '#2e9e5b',
  '#f5a623',
  '#e5484d',
  '#00b8a9',
  '#d6409f',
  '#8e7cc3',
  '#7c9a2f',
  '#e0782b',
  '#4a6cf7',
  '#9a6b4f',
]

// Cor estável por posição no ranking, usada no gráfico, na lista e nos badges.
export function buildCategoryColors(categorias) {
  return Object.fromEntries(
    categorias.map((c, index) => [
      c.categoria,
      CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    ]),
  )
}
