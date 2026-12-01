'use client'

import { useEffect, useState } from 'react'
import BudgetCard from '../components/BudgetCard'
import BudgetPieChart from '../components/BudgetPieChart'
import MonthlyPlanningSummary from '../components/MonthlyPlanningSummary'
import BudgetMethodSelector from '../components/BudgetMethodSelector'
import { fetchSalary, updateSalary } from '../api/salary'
import { fetchBudgetMethods } from '../api/budgetMethods'
import { BUDGET_CATEGORIES } from '../data/budgetCategories'
import './SalaryPlanner.css'

function sumDistribution(distribution) {
  return (
    distribution.lazer + distribution.investimento + distribution.contas_fixas
  )
}

const DEFAULT_METHOD = '50_30_20'

function SalaryPlanner() {
  const [salaryInput, setSalaryInput] = useState('')
  const [methods, setMethods] = useState([])
  const [method, setMethod] = useState(DEFAULT_METHOD)
  const [fieldError, setFieldError] = useState('')
  const [distribution, setDistribution] = useState(null)
  const [status, setStatus] = useState('idle') // idle | submitting | error
  const [apiErrorMessage, setApiErrorMessage] = useState('')
  const [loadErrorMessage, setLoadErrorMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    fetchBudgetMethods()
      .then((data) => {
        if (!cancelled) setMethods(data)
      })
      .catch(() => {
        // Sem a lista, o formulário segue funcionando com a regra salva/padrão.
      })

    fetchSalary()
      .then((data) => {
        if (cancelled) return
        setDistribution(data)
        setSalaryInput(String(sumDistribution(data)))
        if (data.metodo_divisao) setMethod(data.metodo_divisao)
      })
      .catch((err) => {
        if (cancelled) return
        // 404 só significa que o usuário ainda não tem salário cadastrado —
        // não é um erro para mostrar, o formulário só começa vazio.
        if (err.response?.status === 404) return

        setLoadErrorMessage(
          err.response?.data?.message ||
            err.message ||
            'Tente novamente em instantes.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [])

  function parseSalary() {
    const salary = Number(salaryInput.replace(',', '.'))
    if (!salaryInput.trim() || Number.isNaN(salary) || salary < 0) return null
    return salary
  }

  async function calculate(salary, budgetMethod) {
    setFieldError('')
    setStatus('submitting')
    try {
      const data = await updateSalary(salary, budgetMethod)
      setDistribution(data)
      setStatus('idle')
    } catch (err) {
      setDistribution(null)
      setApiErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
      setStatus('error')
    }
  }

  function handleMethodChange(code) {
    setMethod(code)
    // Se já há um orçamento calculado, recalcula na hora com a nova regra.
    const salary = parseSalary()
    if (distribution && salary !== null) calculate(salary, code)
  }

  async function handleCalculate(event) {
    event.preventDefault()
    const salary = parseSalary()

    if (salary === null) {
      setFieldError('Informe um salário válido maior ou igual a zero.')
      setDistribution(null)
      return
    }

    await calculate(salary, method)
  }

  const selectedMethod = methods.find((m) => m.codigo === method)

  const categories = distribution
    ? BUDGET_CATEGORIES.map((category) => ({
        ...category,
        amount: distribution[category.apiKey],
        percent: selectedMethod?.[category.apiKey],
      }))
    : null

  return (
    <div className="salary-planner">
      <h1 className="salary-planner__title">Planejamento de salário</h1>
      <p className="salary-planner__subtitle">
        Escolha uma forma de dividir, informe seu salário e veja quanto você
        pode gastar em cada área.
      </p>

      {loadErrorMessage && (
        <p className="salary-planner__api-error">
          Não foi possível carregar seu salário salvo. {loadErrorMessage}
        </p>
      )}

      {methods.length > 0 && (
        <BudgetMethodSelector
          methods={methods}
          value={method}
          onChange={handleMethodChange}
          disabled={status === 'submitting'}
        />
      )}

      <form
        className="salary-planner__form"
        onSubmit={handleCalculate}
        noValidate
      >
        <div className="salary-planner__field">
          <label htmlFor="salary">Salário</label>
          <input
            id="salary"
            type="text"
            inputMode="decimal"
            placeholder="Ex: 5000"
            value={salaryInput}
            onChange={(event) => {
              setSalaryInput(event.target.value)
              setFieldError('')
            }}
          />
          {fieldError && (
            <span className="salary-planner__error">{fieldError}</span>
          )}
        </div>

        <button
          type="submit"
          className="button button--primary"
          disabled={status === 'submitting'}
        >
          {status === 'submitting' ? 'Calculando...' : 'Calcular'}
        </button>
      </form>

      {status === 'error' && (
        <p className="salary-planner__api-error">
          Não foi possível calcular o orçamento. {apiErrorMessage}
        </p>
      )}

      {categories && (
        <>
          <div className="salary-planner__results">
            {categories.map((category) => (
              <BudgetCard
                key={category.apiKey}
                label={category.label}
                amount={category.amount}
                percent={category.percent}
                color={category.color}
              />
            ))}
          </div>

          <div className="salary-planner__insights">
            <BudgetPieChart categories={categories} />
            <MonthlyPlanningSummary distribution={distribution} />
          </div>
        </>
      )}
    </div>
  )
}

export default SalaryPlanner
