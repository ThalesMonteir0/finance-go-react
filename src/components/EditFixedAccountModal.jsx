import { useState } from 'react'
import Modal from './Modal'
import { updateFixedAccount } from '../api/fixedAccounts'
import { ACCOUNT_TYPES } from '../data/accountTypes'
import { parseInstallmentInputs } from '../utils/installments'
import './EditFixedAccountModal.css'

const initialFieldErrors = {
  name: '',
  amount: '',
  totalInstallments: '',
  paidInstallments: '',
}

function EditFixedAccountModal({ account, onClose, onSaved }) {
  const [name, setName] = useState(account.conta)
  const [amount, setAmount] = useState(String(account.valor))
  const [type, setType] = useState(account.tipo)
  const [totalInstallments, setTotalInstallments] = useState(
    account.total_parcelas != null ? String(account.total_parcelas) : '',
  )
  const [paidInstallments, setPaidInstallments] = useState(
    account.total_parcelas != null ? String(account.parcelas_pagas ?? 0) : '',
  )
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors)
  const [status, setStatus] = useState('idle') // idle | submitting | error
  const [errorMessage, setErrorMessage] = useState('')

  function validate() {
    const installments = parseInstallmentInputs(
      totalInstallments,
      paidInstallments,
    )
    const nextErrors = { ...initialFieldErrors, ...installments.errors }
    const parsedAmount = Number(amount.replace(',', '.'))

    if (!name.trim()) nextErrors.name = 'Informe o nome da conta.'
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Informe um valor válido maior que zero.'
    }

    setFieldErrors(nextErrors)
    const valid = Object.values(nextErrors).every((message) => !message)
    return valid ? installments : null
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const installments = validate()
    if (!installments) return

    setStatus('submitting')
    try {
      const updated = await updateFixedAccount(account.id, {
        name: name.trim(),
        amount: Number(amount.replace(',', '.')),
        type,
        paid: account.pago,
        totalInstallments: installments.totalInstallments,
        paidInstallments:
          installments.totalInstallments != null
            ? installments.paidInstallments
            : undefined,
      })
      onSaved(updated)
      onClose()
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Tente novamente em instantes.',
      )
      setStatus('error')
    }
  }

  return (
    <Modal
      title="Editar conta"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="button button--ghost"
            onClick={onClose}
            disabled={status === 'submitting'}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="edit-fixed-account-form"
            className="button button--primary"
            disabled={status === 'submitting'}
          >
            {status === 'submitting' ? 'Salvando...' : 'Salvar'}
          </button>
        </>
      }
    >
      <form
        id="edit-fixed-account-form"
        className="edit-account-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="edit-account-form__field">
          <label htmlFor="edit-account-name">
            Conta <span className="required">*</span>
          </label>
          <input
            id="edit-account-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setFieldErrors((prev) => ({ ...prev, name: '' }))
            }}
          />
          {fieldErrors.name && (
            <span className="edit-account-form__error">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="edit-account-form__field">
          <label htmlFor="edit-account-amount">
            Valor <span className="required">*</span>
          </label>
          <input
            id="edit-account-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setFieldErrors((prev) => ({ ...prev, amount: '' }))
            }}
          />
          {fieldErrors.amount && (
            <span className="edit-account-form__error">
              {fieldErrors.amount}
            </span>
          )}
        </div>

        <div className="edit-account-form__field">
          <label htmlFor="edit-account-type">
            Tipo <span className="required">*</span>
          </label>
          <select
            id="edit-account-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            {ACCOUNT_TYPES.map((accountType) => (
              <option key={accountType.value} value={accountType.value}>
                {accountType.label}
              </option>
            ))}
          </select>
        </div>

        <div className="edit-account-form__row">
          <div className="edit-account-form__field">
            <label htmlFor="edit-account-installments">Nº de parcelas</label>
            <input
              id="edit-account-installments"
              type="number"
              min="1"
              max="360"
              step="1"
              inputMode="numeric"
              placeholder="Vazio = sem fim"
              value={totalInstallments}
              onChange={(event) => {
                setTotalInstallments(event.target.value)
                setFieldErrors((prev) => ({ ...prev, totalInstallments: '' }))
              }}
            />
            {fieldErrors.totalInstallments && (
              <span className="edit-account-form__error">
                {fieldErrors.totalInstallments}
              </span>
            )}
          </div>

          <div className="edit-account-form__field">
            <label htmlFor="edit-account-paid-installments">Já pagas</label>
            <input
              id="edit-account-paid-installments"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="0"
              disabled={!totalInstallments.trim()}
              value={paidInstallments}
              onChange={(event) => {
                setPaidInstallments(event.target.value)
                setFieldErrors((prev) => ({ ...prev, paidInstallments: '' }))
              }}
            />
            {fieldErrors.paidInstallments && (
              <span className="edit-account-form__error">
                {fieldErrors.paidInstallments}
              </span>
            )}
          </div>
        </div>

        {status === 'error' && (
          <p className="edit-account-form__status edit-account-form__status--error">
            Não foi possível salvar as alterações. {errorMessage}
          </p>
        )}
      </form>
    </Modal>
  )
}

export default EditFixedAccountModal
