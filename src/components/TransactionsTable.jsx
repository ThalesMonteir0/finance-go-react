import { formatCurrencyBRL, formatDateBRL } from '../utils/format'
import './TransactionsTable.css'

// transactions: [{ data, descricao, estabelecimento, cnpj, categoria, valor }]
function TransactionsTable({ transactions, colors }) {
  const sorted = [...transactions].sort((a, b) => b.data.localeCompare(a.data))

  return (
    <div className="transactions-table">
      <h2 className="transactions-table__title">
        Transações <span className="transactions-table__count">{sorted.length}</span>
      </h2>
      <div className="transactions-table__scroll">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Estabelecimento</th>
              <th>Descrição no extrato</th>
              <th>Categoria</th>
              <th className="transactions-table__amount-col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((tx, index) => {
              const color = colors[tx.categoria]
              return (
                <tr key={`${tx.data}-${tx.descricao}-${index}`}>
                  <td>{formatDateBRL(tx.data)}</td>
                  <td>
                    {tx.estabelecimento ?? '—'}
                    {tx.cnpj && (
                      <span className="transactions-table__cnpj">{tx.cnpj}</span>
                    )}
                  </td>
                  <td className="transactions-table__description">
                    {tx.descricao}
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{ color, background: `${color}1f` }}
                    >
                      {tx.categoria}
                    </span>
                  </td>
                  <td className="transactions-table__amount-col transactions-table__amount">
                    {formatCurrencyBRL(tx.valor)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TransactionsTable
