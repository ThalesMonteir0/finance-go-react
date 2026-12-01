// Port direto de services/budget/budget.go (finance-go). Mesmos códigos,
// percentuais, descrições e arredondamento — só a camada de transporte muda.

export const DEFAULT_METHOD = '50_30_20'

// Regras de divisão de salário, na ordem em que são exibidas. Percentuais em
// 0-100 e sempre somando 100. Em todas as regras o maior percentual vai para
// contas fixas, o do meio para lazer e o menor para investimento.
const METHODS = [
  {
    codigo: '50_30_20',
    nome: '50/30/20',
    descricao:
      'Regra clássica: 50% para contas fixas, 30% para lazer e 20% para investir.',
    contas_fixas: 50,
    lazer: 30,
    investimento: 20,
  },
  {
    codigo: '70_20_10',
    nome: '70/20/10',
    descricao:
      'Para orçamentos apertados: 70% para contas fixas, 20% para lazer e 10% para investir.',
    contas_fixas: 70,
    lazer: 20,
    investimento: 10,
  },
  {
    codigo: '60_30_10',
    nome: '60/30/10',
    descricao:
      'Custo de vida mais alto: 60% para contas fixas, 30% para lazer e 10% para investir.',
    contas_fixas: 60,
    lazer: 30,
    investimento: 10,
  },
  {
    codigo: '60_20_20',
    nome: '60/20/20',
    descricao: 'Equilíbrio: 60% para contas fixas, 20% para lazer e 20% para investir.',
    contas_fixas: 60,
    lazer: 20,
    investimento: 20,
  },
  {
    codigo: '40_30_30',
    nome: '40/30/30',
    descricao: 'Contas enxutas: 40% para contas fixas, 30% para lazer e 30% para investir.',
    contas_fixas: 40,
    lazer: 30,
    investimento: 30,
  },
]

function round2(value) {
  return Math.round(value * 100) / 100
}

function findMethod(code) {
  return METHODS.find((m) => m.codigo === code)
}

// Devolve as regras de divisão disponíveis.
export function listMethods() {
  return METHODS.map((m) => ({ ...m }))
}

// Diz se o código informado corresponde a uma regra conhecida.
export function isValidMethod(code) {
  return Boolean(findMethod(code))
}

// Divide o salário de acordo com a regra informada. Um código vazio ou
// desconhecido usa a regra padrão (50/30/20).
export function distribute(salary, code) {
  const method = findMethod(code) ?? findMethod(DEFAULT_METHOD)

  return {
    lazer: round2((salary * method.lazer) / 100),
    investimento: round2((salary * method.investimento) / 100),
    contas_fixas: round2((salary * method.contas_fixas) / 100),
    metodo_divisao: method.codigo,
  }
}
