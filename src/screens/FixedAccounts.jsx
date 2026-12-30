'use client'

import { Fragment, useEffect, useState } from 'react'
import {
  createFixedAccount,
  deleteFixedAccount,
  fetchFixedAccounts,
  updateFixedAccount,
} from '../api/fixedAccounts'
import { fetchSalary } from '../api/salary'
import { ACCOUNT_TYPES, getAccountTypeMeta } from '../data/accountTypes'
import { formatCurrencyBRL } from '../utils/format'
import {
  formatMonthYear,
  isInstallment,
  lastInstallmentDate,
  parseInstallmentInputs,
  remainingInstallments,
} from '../utils/installments'
import EditFixedAccountModal from '../components/EditFixedAccountModal'
import BudgetCard from '../components/BudgetCard'
import './FixedAccounts.css'

const initialForm = {
  name: '',
  amount: '',
  type: '',
  totalInstallments: '',
  paidInstallments: '',
}
const initialFieldErrors = {
  name: '',
  amount: '',
  type: '',
  totalInstallments: '',
  paidInstallments: '',
}

function FixedAccounts() {
  const [accounts, setAccounts] = useState(null)
  const [listStatus, setListStatus] = useState('loading') // loading | idle | error
  const [listErrorMessage, setListErrorMessage] = useState('')

  const [form, setForm] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors)
  const [createStatus, setCreateStatus] = useState('idle') // idle | submitting | error
  const [createErrorMessage, setCreateErrorMessage] = useState('')

  const [togglingId, setTogglingId] = useState(null)
  const [toggleErrorMessage, setToggleErrorMessage] = useState('')
  const [unmarkingAll, setUnmarkingAll] = useState(false)

  const [editingAccount, setEditingAccount] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteErrorMessage, setDeleteErrorMessage] = useState('')

  const [salaryDistribution, setSalaryDistribution] = useState(null)
  const [salaryErrorMessage, setSalaryErrorMessage] = useState('')

  useEffect(() => {
    fetchSalary()
      .then(setSalaryDistribution)
      .catch((err) => {
        // 404 só significa que o usuário ainda não cadastrou salário —
        // não é um erro, os cards de "resta" só ficam ocultos.
        if (err.response?.status === 404) return

        setSalaryErrorMessage(
          err.response?.data?.message ||
            err.message ||
            'Tente novamente em instantes.',
        )
      })
  }, [])

  async function loadAccounts() {
    setListStatus('loading')
    try {
      const data = await fetchFixedAccounts()
      setAccounts(data)
      setListStatus('idle')
    } catch (err) {
      setListErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
      setListStatus('error')
    }
  }

  useEffect(() => {
    loadAccounts()
  }, [])

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: '' }))
  }

  function validate() {
    const installments = parseInstallmentInputs(
      form.totalInstallments,
      form.paidInstallments,
    )
    const nextErrors = { ...initialFieldErrors, ...installments.errors }
    const amount = Number(form.amount.replace(',', '.'))

    if (!form.name.trim()) nextErrors.name = 'Informe o nome da conta.'
    if (!form.amount.trim() || Number.isNaN(amount) || amount <= 0) {
      nextErrors.amount = 'Informe um valor válido maior que zero.'
    }
    if (!form.type) nextErrors.type = 'Selecione o tipo.'

    setFieldErrors(nextErrors)
    const valid = Object.values(nextErrors).every((message) => !message)
    return valid ? installments : null
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const installments = validate()
    if (!installments) return

    setCreateStatus('submitting')
    try {
      await createFixedAccount({
        name: form.name.trim(),
        amount: Number(form.amount.replace(',', '.')),
        type: form.type,
        totalInstallments: installments.totalInstallments ?? undefined,
        paidInstallments:
          installments.totalInstallments != null
            ? installments.paidInstallments
            : undefined,
      })
      setForm(initialForm)
      setCreateStatus('idle')
      await loadAccounts()
    } catch (err) {
      setCreateErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
      setCreateStatus('error')
    }
  }

  async function handleTogglePaid(account) {
    const nextPaid = !account.pago

    setToggleErrorMessage('')
    setTogglingId(account.id)
    setAccounts((prev) =>
      prev.map((item) =>
        item.id === account.id ? { ...item, pago: nextPaid } : item,
      ),
    )

    try {
      const updated = await updateFixedAccount(account.id, {
        name: account.conta,
        amount: account.valor,
        type: account.tipo,
        paid: nextPaid,
      })
      setAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? updated : item)),
      )
    } catch (err) {
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === account.id ? { ...item, pago: account.pago } : item,
        ),
      )
      setToggleErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
    } finally {
      setTogglingId(null)
    }
  }

  async function handleUnmarkAll() {
    const paidAccounts = (accounts ?? []).filter((account) => account.pago)
    if (paidAccounts.length === 0) return

    setToggleErrorMessage('')
    setUnmarkingAll(true)
    setAccounts((prev) =>
      prev.map((item) => (item.pago ? { ...item, pago: false } : item)),
    )

    try {
      const updatedAccounts = await Promise.all(
        paidAccounts.map((account) =>
          updateFixedAccount(account.id, {
            name: account.conta,
            amount: account.valor,
            type: account.tipo,
            paid: false,
          }),
        ),
      )
      setAccounts((prev) =>
        prev.map((item) => {
          const updated = updatedAccounts.find((acc) => acc.id === item.id)
          return updated ?? item
        }),
      )
    } catch (err) {
      setAccounts((prev) =>
        prev.map((item) => {
          const wasPaid = paidAccounts.some((account) => account.id === item.id)
          return wasPaid ? { ...item, pago: true } : item
        }),
      )
      setToggleErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
    } finally {
      setUnmarkingAll(false)
    }
  }

  async function handleChangePaidInstallments(account, delta) {
    const next = (account.parcelas_pagas ?? 0) + delta
    if (next < 0 || next > account.total_parcelas) return

    setToggleErrorMessage('')
    setTogglingId(account.id)
    setAccounts((prev) =>
      prev.map((item) =>
        item.id === account.id ? { ...item, parcelas_pagas: next } : item,
      ),
    )

    try {
      const updated = await updateFixedAccount(account.id, {
        name: account.conta,
        amount: account.valor,
        type: account.tipo,
        paidInstallments: next,
      })
      setAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? updated : item)),
      )
    } catch (err) {
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === account.id
            ? { ...item, parcelas_pagas: account.parcelas_pagas }
            : item,
        ),
      )
      setToggleErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDelete(account) {
    const confirmed = window.confirm(
      `Excluir a conta "${account.conta}"? Essa ação não pode ser desfeita.`,
    )
    if (!confirmed) return

    setDeleteErrorMessage('')
    setDeletingId(account.id)
    try {
      await deleteFixedAccount(account.id)
      setAccounts((prev) => prev.filter((item) => item.id !== account.id))
    } catch (err) {
      setDeleteErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  function handleAccountSaved(updated) {
    setAccounts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    )
  }

  const total = accounts?.reduce((sum, account) => sum + account.valor, 0) ?? 0
  const totalPaid =
    accounts
      ?.filter((account) => account.pago)
      .reduce((sum, account) => sum + account.valor, 0) ?? 0

  // Por categoria: quanto já foi pago (gasto), quanto está cadastrado no
  // mês e — se houver salário — quanto ainda resta do planejado.
  const byType = ACCOUNT_TYPES.map((type) => {
    const ofType = (accounts ?? []).filter(
      (account) => account.tipo === type.value,
    )
    const spent = ofType
      .filter((account) => account.pago)
      .reduce((sum, account) => sum + account.valor, 0)
    const registered = ofType.reduce((sum, account) => sum + account.valor, 0)
    const planned = salaryDistribution?.[type.budgetKey]

    return {
      ...type,
      spent,
      registered,
      planned,
      remaining: planned != null ? planned - spent : null,
    }
  })

  return (
    <div className="fixed-accounts">
      <h1 className="fixed-accounts__title">Contas fixas</h1>
      <p className="fixed-accounts__subtitle">
        Cadastre as contas do mês e marque como pagas conforme for quitando.
        Para compras parceladas, informe o número de parcelas.
      </p>

      <form
        className="fixed-accounts__form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="fixed-accounts__field">
          <label htmlFor="account-name">
            Conta <span className="required">*</span>
          </label>
          <input
            id="account-name"
            type="text"
            placeholder="Ex: Aluguel"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
          />
          {fieldErrors.name && (
            <span className="fixed-accounts__error">{fieldErrors.name}</span>
          )}
        </div>

        <div className="fixed-accounts__field">
          <label htmlFor="account-amount">
            Valor <span className="required">*</span>
          </label>
          <input
            id="account-amount"
            type="text"
            inputMode="decimal"
            placeholder="Ex: 1200"
            value={form.amount}
            onChange={(event) => updateField('amount', event.target.value)}
          />
          {fieldErrors.amount && (
            <span className="fixed-accounts__error">
              {fieldErrors.amount}
            </span>
          )}
        </div>

        <div className="fixed-accounts__field">
          <label htmlFor="account-type">
            Tipo <span className="required">*</span>
          </label>
          <select
            id="account-type"
            value={form.type}
            onChange={(event) => updateField('type', event.target.value)}
          >
            <option value="">Selecione</option>
            {ACCOUNT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {fieldErrors.type && (
            <span className="fixed-accounts__error">{fieldErrors.type}</span>
          )}
        </div>

        <div className="fixed-accounts__field fixed-accounts__field--small">
          <label htmlFor="account-installments">Nº de parcelas</label>
          <input
            id="account-installments"
            type="number"
            min="1"
            max="360"
            step="1"
            inputMode="numeric"
            placeholder="Vazio = sem fim"
            value={form.totalInstallments}
            onChange={(event) =>
              updateField('totalInstallments', event.target.value)
            }
          />
          {fieldErrors.totalInstallments && (
            <span className="fixed-accounts__error">
              {fieldErrors.totalInstallments}
            </span>
          )}
        </div>

        {form.totalInstallments.trim() && (
          <div className="fixed-accounts__field fixed-accounts__field--small">
            <label htmlFor="account-paid-installments">Já pagas</label>
            <input
              id="account-paid-installments"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="0"
              value={form.paidInstallments}
              onChange={(event) =>
                updateField('paidInstallments', event.target.value)
              }
            />
            {fieldErrors.paidInstallments && (
              <span className="fixed-accounts__error">
                {fieldErrors.paidInstallments}
              </span>
            )}
          </div>
        )}

        <button
          type="submit"
          className="button button--primary fixed-accounts__submit"
          disabled={createStatus === 'submitting'}
        >
          {createStatus === 'submitting' ? 'Adicionando...' : 'Adicionar'}
        </button>
      </form>

      {createStatus === 'error' && (
        <p className="fixed-accounts__api-error">
          Não foi possível adicionar a conta. {createErrorMessage}
        </p>
      )}

      <div className="fixed-accounts__content">
        <div className="fixed-accounts__list">
          <div className="fixed-accounts__list-header">
            <h2 className="fixed-accounts__list-title">Contas do mês</h2>
            {accounts && accounts.length > 0 && (
              <span className="fixed-accounts__summary">
                {formatCurrencyBRL(totalPaid)} pago de{' '}
                {formatCurrencyBRL(total)}
              </span>
            )}
            {accounts?.some((account) => account.pago) && (
              <button
                type="button"
                className="button button--ghost fixed-accounts__unmark-all"
                onClick={handleUnmarkAll}
                disabled={unmarkingAll}
              >
                {unmarkingAll ? 'Desmarcando...' : 'Desmarcar todas'}
              </button>
            )}
          </div>

          {listStatus === 'loading' && (
            <p className="fixed-accounts__message">Carregando contas...</p>
          )}

          {listStatus === 'error' && (
            <p className="fixed-accounts__api-error">
              Não foi possível carregar as contas. {listErrorMessage}
            </p>
          )}

          {toggleErrorMessage && (
            <p className="fixed-accounts__api-error">
              Não foi possível atualizar o status de pagamento.{' '}
              {toggleErrorMessage}
            </p>
          )}

          {deleteErrorMessage && (
            <p className="fixed-accounts__api-error">
              Não foi possível excluir a conta. {deleteErrorMessage}
            </p>
          )}

          {listStatus === 'idle' && accounts?.length === 0 && (
            <p className="fixed-accounts__message">
              Nenhuma conta cadastrada ainda. Adicione a primeira acima.
            </p>
          )}

          {listStatus === 'idle' && accounts && accounts.length > 0 && (
            <div className="fixed-accounts__scroll">
              <table>
                <thead>
                  <tr>
                    <th className="fixed-accounts__paid-col">Pago</th>
                    <th>Conta</th>
                    <th>Tipo</th>
                    <th>Parcelas</th>
                    <th className="fixed-accounts__amount-col">Valor</th>
                    <th className="fixed-accounts__actions-col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => {
                    const typeMeta = getAccountTypeMeta(account.tipo)
                    const remaining = remainingInstallments(account)
                    const endDate = lastInstallmentDate(account)
                    return (
                      <tr
                        key={account.id}
                        className={
                          account.pago ? 'fixed-accounts__row--paid' : ''
                        }
                      >
                        <td className="fixed-accounts__paid-col">
                          <input
                            type="checkbox"
                            checked={account.pago}
                            disabled={togglingId === account.id}
                            onChange={() => handleTogglePaid(account)}
                            aria-label={`Marcar ${account.conta} como ${
                              account.pago ? 'pendente' : 'paga'
                            }`}
                          />
                        </td>
                        <td>{account.conta}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              color: typeMeta?.color,
                              background: typeMeta
                                ? `${typeMeta.color}1f`
                                : undefined,
                            }}
                          >
                            {typeMeta?.label ?? account.tipo}
                          </span>
                        </td>
                        <td className="fixed-accounts__installments-col">
                          {isInstallment(account) ? (
                            <div className="installments">
                              <div className="installments__stepper">
                                <button
                                  type="button"
                                  className="installments__step"
                                  onClick={() =>
                                    handleChangePaidInstallments(account, -1)
                                  }
                                  disabled={
                                    togglingId === account.id ||
                                    account.parcelas_pagas <= 0
                                  }
                                  aria-label={`Desmarcar uma parcela paga de ${account.conta}`}
                                >
                                  −
                                </button>
                                <span className="installments__count">
                                  {account.parcelas_pagas}/
                                  {account.total_parcelas}
                                </span>
                                <button
                                  type="button"
                                  className="installments__step"
                                  onClick={() =>
                                    handleChangePaidInstallments(account, 1)
                                  }
                                  disabled={
                                    togglingId === account.id ||
                                    remaining === 0
                                  }
                                  aria-label={`Marcar mais uma parcela paga de ${account.conta}`}
                                >
                                  +
                                </button>
                              </div>
                              <span className="installments__hint">
                                {remaining === 0
                                  ? 'Quitada'
                                  : `${remaining === 1 ? 'Falta 1' : `Faltam ${remaining}`} · até ${formatMonthYear(endDate)}`}
                              </span>
                            </div>
                          ) : (
                            <span className="installments__hint">
                              Recorrente
                            </span>
                          )}
                        </td>
                        <td className="fixed-accounts__amount-col">
                          {formatCurrencyBRL(account.valor)}
                        </td>
                        <td className="fixed-accounts__actions-col">
                          <button
                            type="button"
                            className="button button--ghost fixed-accounts__edit-button"
                            onClick={() => setEditingAccount(account)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="button button--ghost fixed-accounts__delete-button"
                            onClick={() => handleDelete(account)}
                            disabled={deletingId === account.id}
                          >
                            {deletingId === account.id
                              ? 'Excluindo...'
                              : 'Excluir'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="fixed-accounts__totals">
          <h2 className="fixed-accounts__remaining-title">Gasto no mês</h2>
          <h2 className="fixed-accounts__remaining-title">Resta no mês</h2>

          {byType.map((type) => (
            <Fragment key={type.value}>
              <BudgetCard
                label={`${type.label} gasto`}
                amount={type.spent}
                color={type.color}
                hint={`pago de ${formatCurrencyBRL(type.registered)} cadastrado`}
              />
              {salaryDistribution && (
                <BudgetCard
                  label={`${type.label} disponível`}
                  amount={type.remaining}
                  color={type.color}
                  hint={`de ${formatCurrencyBRL(type.planned)} planejado`}
                />
              )}
            </Fragment>
          ))}

          {!salaryDistribution && (
            <div className="fixed-accounts__remaining--empty">
              <p className="fixed-accounts__message">
                Cadastre seu salário em "Planejamento de salário" para ver
                quanto ainda resta por categoria.
              </p>
              {salaryErrorMessage && (
                <p className="fixed-accounts__api-error">
                  Não foi possível carregar seu salário. {salaryErrorMessage}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {editingAccount && (
        <EditFixedAccountModal
          account={editingAccount}
          onClose={() => setEditingAccount(null)}
          onSaved={handleAccountSaved}
        />
      )}
    </div>
  )
}

export default FixedAccounts
