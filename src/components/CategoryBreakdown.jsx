import { formatCurrencyBRL } from '../utils/format'
import './CategoryBreakdown.css'

// Lista as categorias com valor, porcentagem e uma barra proporcional.
function CategoryBreakdown({ categorias, colors }) {
  return (
    <div className="category-breakdown">
      <h2 className="category-breakdown__title">Onde está indo o dinheiro</h2>
      <ul>
        {categorias.map((c) => (
          <li key={c.categoria} className="category-breakdown__item">
            <div className="category-breakdown__row">
              <span className="category-breakdown__name">
                <i style={{ background: colors[c.categoria] }} />
                {c.categoria}
              </span>
              <span className="category-breakdown__percent">
                {c.porcentagem.toFixed(2).replace('.', ',')}%
              </span>
            </div>
            <div className="category-breakdown__bar">
              <span
                style={{
                  width: `${c.porcentagem}%`,
                  background: colors[c.categoria],
                }}
              />
            </div>
            <div className="category-breakdown__row category-breakdown__meta">
              <span>
                {c.quantidade} {c.quantidade === 1 ? 'transação' : 'transações'}
              </span>
              <span>{formatCurrencyBRL(c.total)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CategoryBreakdown
