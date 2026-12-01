import { BUDGET_CATEGORIES } from '../data/budgetCategories'
import './BudgetMethodSelector.css'

// Lista as regras de divisão do salário (50/30/20, 70/20/10...) como cartões
// selecionáveis. Cada cartão mostra uma barra com a proporção de cada área.
function BudgetMethodSelector({ methods, value, onChange, disabled }) {
  return (
    <fieldset className="budget-methods" disabled={disabled}>
      <legend className="budget-methods__legend">Forma de dividir o salário</legend>

      <div className="budget-methods__grid">
        {methods.map((method) => {
          const selected = method.codigo === value

          return (
            <label
              key={method.codigo}
              className={`budget-methods__option${
                selected ? ' budget-methods__option--selected' : ''
              }`}
            >
              <input
                type="radio"
                name="budget-method"
                value={method.codigo}
                checked={selected}
                onChange={() => onChange(method.codigo)}
              />
              <span className="budget-methods__name">{method.nome}</span>
              <span className="budget-methods__description">
                {method.descricao}
              </span>

              <span className="budget-methods__bar" aria-hidden="true">
                {BUDGET_CATEGORIES.map((category) => (
                  <span
                    key={category.apiKey}
                    style={{
                      width: `${method[category.apiKey]}%`,
                      background: category.color,
                    }}
                  />
                ))}
              </span>

              <span className="budget-methods__shares">
                {BUDGET_CATEGORIES.map((category) => (
                  <span key={category.apiKey}>
                    <i style={{ background: category.color }} />
                    {category.label.toLowerCase()} {method[category.apiKey]}%
                  </span>
                ))}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default BudgetMethodSelector
