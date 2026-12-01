'use client'

import { useState } from 'react'
import SpentCard from '../components/SpentCard'
import TransactionsTable from '../components/TransactionsTable'
import CategoryPieChart from '../components/CategoryPieChart'
import CategoryBreakdown from '../components/CategoryBreakdown'
import ImportStatementModal from '../components/ImportStatementModal'
import {
  buildCategoryColors,
  summarizeByCategory,
} from '../utils/statementJson'
import { formatDateBRL } from '../utils/format'
import './Dashboard.css'

const STORAGE_KEY = 'dashboard:statement'

function loadStatement() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function saveStatement(statement) {
  try {
    if (statement) localStorage.setItem(STORAGE_KEY, JSON.stringify(statement))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // sem localStorage a análise só não sobrevive ao recarregar
  }
}

function Dashboard() {
  const [statement, setStatement] = useState(loadStatement)
  const [isImportModalOpen, setImportModalOpen] = useState(false)

  function updateStatement(next) {
    setStatement(next)
    saveStatement(next)
  }

  const summary = statement ? summarizeByCategory(statement.transacoes) : null
  const colors = summary ? buildCategoryColors(summary.categorias) : {}
  const periodHint = statement?.periodo
    ? `de ${formatDateBRL(statement.periodo.inicio)} a ${formatDateBRL(
        statement.periodo.fim,
      )}`
    : null

  return (
    <div className="dashboard">
      <h1 className="dashboard__title">Painel financeiro</h1>

      <div className="dashboard__top">
        <div className="dashboard__spent-column">
          <SpentCard totalAmountOut={summary?.total ?? 0} hint={periodHint} />
          <div className="dashboard__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => setImportModalOpen(true)}
            >
              Importar análise
            </button>
            {statement && (
              <button
                type="button"
                className="button button--ghost"
                onClick={() => updateStatement(null)}
              >
                Limpar
              </button>
            )}
          </div>
          {summary && (
            <CategoryBreakdown categorias={summary.categorias} colors={colors} />
          )}
        </div>

        {summary ? (
          <CategoryPieChart data={summary.categorias} colors={colors} />
        ) : (
          <div className="dashboard__empty-state">
            Peça ao Claude para analisar seu extrato e importe o JSON em
            "Importar análise" para ver o gasto por categoria.
          </div>
        )}
      </div>

      {statement ? (
        <TransactionsTable transactions={statement.transacoes} colors={colors} />
      ) : (
        <div className="dashboard__empty-state">
          Nenhuma transação carregada ainda. Importe uma análise para começar.
        </div>
      )}

      {isImportModalOpen && (
        <ImportStatementModal
          onClose={() => setImportModalOpen(false)}
          onImported={updateStatement}
        />
      )}
    </div>
  )
}

export default Dashboard
