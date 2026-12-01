import { formatCurrencyBRL } from '../utils/format'
import './BudgetCard.css'

function BudgetCard({ label, amount, color, percent, hint }) {
  return (
    <div className="budget-card" style={{ '--budget-color': color }}>
      <span className="budget-card__label">
        {label}
        {percent != null && (
          <span className="budget-card__percent">{percent}%</span>
        )}
      </span>
      <span className="budget-card__amount">{formatCurrencyBRL(amount)}</span>
      {hint && <span className="budget-card__hint">{hint}</span>}
    </div>
  )
}

export default BudgetCard

