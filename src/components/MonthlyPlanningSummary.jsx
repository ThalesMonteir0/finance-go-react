import { formatCurrencyBRL } from '../utils/format'
import './MonthlyPlanningSummary.css'

const WEEKS_PER_MONTH = 4
const DAYS_PER_MONTH = 30

function MonthlyPlanningSummary({ distribution }) {
  const { lazer, investimento, contas_fixas: contasFixas } = distribution
  const total = lazer + investimento + contasFixas
  const committed = investimento + contasFixas
  const leisureShare = total > 0 ? (lazer / total) * 100 : 0

  const items = [
    {
      label: 'Lazer disponível por semana',
      value: formatCurrencyBRL(lazer / WEEKS_PER_MONTH),
      hint: `considerando ${WEEKS_PER_MONTH} semanas no mês`,
    },
    {
      label: 'Lazer disponível por dia',
      value: formatCurrencyBRL(lazer / DAYS_PER_MONTH),
      hint: `considerando ${DAYS_PER_MONTH} dias no mês`,
    },
    {
      label: 'Total comprometido no mês',
      value: formatCurrencyBRL(committed),
      hint: 'contas fixas + investimento',
    },
    {
      label: 'Lazer no orçamento',
      value: `${leisureShare.toFixed(1)}%`,
      hint: 'participação do lazer no total distribuído',
    },
  ]

  return (
    <div className="monthly-summary">
      <h2 className="monthly-summary__title">Planejamento do mês</h2>
      <ul className="monthly-summary__list">
        {items.map((item) => (
          <li key={item.label} className="monthly-summary__item">
            <span className="monthly-summary__label">{item.label}</span>
            <span className="monthly-summary__value">{item.value}</span>
            <span className="monthly-summary__hint">{item.hint}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default MonthlyPlanningSummary
