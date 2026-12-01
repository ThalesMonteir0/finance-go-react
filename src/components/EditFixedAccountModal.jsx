import { useState } from 'react'
import Modal from './Modal'
import { updateFixedAccount } from '../api/fixedAccounts'
import { ACCOUNT_TYPES } from '../data/accountTypes'
import './EditFixedAccountModal.css'

const initialFieldErrors = { name: '', amount: '' }

function EditFixedAccountModal({ account, onClose, onSaved }) {
  const [name, setName] = useState(account.conta)
  const [amount, setAmount] = useState(String(account.valor))
  const [type, setType] = useState(account.tipo)
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors)
  const [status, setStatus] = useState('idle') // idle | submitting | error
  const [errorMessage, setErrorMessage] = useState('')

  function validate() {
    const nextErrors = { ...initialFieldErrors }
    const parsedAmount = Number(amount.replace(',', '.'))

    if (!name.trim()) nextErrors.name = 'Informe o nome da conta.'
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Informe um valor válido maior que zero.'
    }

    setFieldErrors(nextErrors)
    return Object.values(nextErrors).every((message) => !message)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return

    setStatus('submitting')
    try {
      const updated = await updateFixedAccount(account.id, {
        name: name.trim(),
        amount: Number(amount.replace(',', '.')),
        type,
        paid: account.pago,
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
