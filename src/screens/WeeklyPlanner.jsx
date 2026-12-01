'use client'

import { useState } from 'react'
import BudgetCard from '../components/BudgetCard'
import { calculateDailyBudget } from '../utils/dailyBudget'
import { formatCurrencyBRL } from '../utils/format'
import './WeeklyPlanner.css'

const BALANCE_STORAGE_KEY = 'weekly-planner:balance'

function readStoredBalance() {
  try {
    return localStorage.getItem(BALANCE_STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function storeBalance(value) {
  try {
    localStorage.setItem(BALANCE_STORAGE_KEY, value)
  } catch {
    // sem localStorage o valor só não fica lembrado
  }
}

function toInputDate(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function fromInputDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const formatShortDate = (date) =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(
    date,
  )

const formatWeekday = (date) =>
  new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
    .format(date)
    .replace('.', '')

function WeeklyPlanner() {
  const [balanceInput, setBalanceInput] = useState(readStoredBalance)
  const [dateInput, setDateInput] = useState(() => toInputDate(new Date()))

  const balance = Number(balanceInput.replace(/\./g, '').replace(',', '.'))
  const balanceIsValid =
    balanceInput.trim() !== '' && !Number.isNaN(balance) && balance >= 0
  const showBalanceError = balanceInput.trim() !== '' && !balanceIsValid

  const result =
    balanceIsValid && dateInput
      ? calculateDailyBudget(balance, fromInputDate(dateInput))
      : null

  return (
    <div className="weekly-planner">
      <h1 className="weekly-planner__title">Planejamento semanal</h1>
      <p className="weekly-planner__subtitle">
        Informe quanto você tem na conta e veja quanto pode gastar por dia até o
        fim do mês.
      </p>

      <form
        className="weekly-planner__form"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <div className="weekly-planner__field">
          <label htmlFor="balance">Saldo na conta</label>
          <input
            id="balance"
            type="text"
            inputMode="decimal"
            placeholder="Ex: 1000"
            value={balanceInput}
            onChange={(event) => {
              setBalanceInput(event.target.value)
              storeBalance(event.target.value)
            }}
          />
          {showBalanceError && (
            <span className="weekly-planner__error">
              Informe um valor válido maior ou igual a zero.
            </span>
          )}
        </div>

        <div className="weekly-planner__field">
          <label htmlFor="reference-date">Data de hoje</label>
          <input
            id="reference-date"
            type="date"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
          />
        </div>
      </form>

      {result && (
        <>
          <div className="weekly-planner__results">
            <BudgetCard
              label="POR DIA"
              amount={result.perDay}
              color="#aa3bff"
              hint={`${formatCurrencyBRL(balance)} ÷ ${result.remainingDays} ${
                result.remainingDays === 1 ? 'dia' : 'dias'
              }`}
            />
            <BudgetCard
              label="POR SEMANA"
              amount={result.perWeek}
              color="#3b9dff"
              hint="7 dias no ritmo diário"
            />
            <div className="weekly-planner__days">
              <span className="weekly-planner__days-label">DIAS RESTANTES</span>
              <span className="weekly-planner__days-value">
                {result.remainingDays}
              </span>
              <span className="weekly-planner__days-hint">
                {result.remainingDays === 1
                  ? `só ${formatShortDate(result.periodEnd)}`
                  : `de ${formatShortDate(result.periodStart)} a ${formatShortDate(
                      result.periodEnd,
                    )}`}
              </span>
            </div>
          </div>

          <section className="weekly-planner__weeks">
            <h2 className="weekly-planner__weeks-title">Semanas até o fim do mês</h2>
            <ul>
              {result.weeks.map((week) => (
                <li key={week.start.toISOString()} className="weekly-planner__week">
                  <span className="weekly-planner__week-range">
                    {formatWeekday(week.start)} {formatShortDate(week.start)}
                    {week.days > 1 && (
                      <>
                        {' '}
                        – {formatWeekday(week.end)} {formatShortDate(week.end)}
                      </>
                    )}
                  </span>
                  <span className="weekly-planner__week-days">
                    {week.days} {week.days === 1 ? 'dia' : 'dias'}
                  </span>
                  <span className="weekly-planner__week-amount">
                    {formatCurrencyBRL(week.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}

export default WeeklyPlanner
