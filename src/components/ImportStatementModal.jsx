import { useState } from 'react'
import Modal from './Modal'
import { STATEMENT_PROMPT } from '../data/statementPrompt'
import { parseStatement } from '../utils/statementJson'
import './ImportStatementModal.css'

function ImportStatementModal({ onClose, onImported }) {
  const [jsonText, setJsonText] = useState('')
  const [fileName, setFileName] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [copyStatus, setCopyStatus] = useState('idle') // idle | copied | error

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(STATEMENT_PROMPT)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('error')
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setJsonText(await file.text())
      setFileName(file.name)
      setErrorMessage('')
    } catch {
      setErrorMessage('Não foi possível ler o arquivo.')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const statement = parseStatement(jsonText)
      onImported(statement)
      onClose()
    } catch (err) {
      setErrorMessage(err.message)
    }
  }

  return (
    <Modal
      title="Importar análise do Claude"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="button button--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="submit"
            form="import-statement-form"
            className="button button--primary"
          >
            Importar
          </button>
        </>
      }
    >
      <form
        id="import-statement-form"
        className="import-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="import-form__steps">
          <p>
            <strong>1.</strong> Copie o prompt e mande para o Claude junto com o
            extrato (PDF ou texto).
          </p>
          <button
            type="button"
            className="button button--ghost import-form__copy"
            onClick={handleCopyPrompt}
          >
            {copyStatus === 'copied' ? 'Prompt copiado ✓' : 'Copiar prompt para o Claude'}
          </button>
          {copyStatus === 'error' && (
            <span className="import-form__error">
              Não foi possível copiar automaticamente. Selecione e copie o texto
              abaixo.
            </span>
          )}
          {copyStatus === 'error' && (
            <textarea
              className="import-form__prompt"
              readOnly
              value={STATEMENT_PROMPT}
              onFocus={(event) => event.target.select()}
            />
          )}
          <p>
            <strong>2.</strong> Cole aqui o JSON que o Claude devolveu, ou envie o
            arquivo .json.
          </p>
        </div>

        <div className="import-form__field">
          <label htmlFor="statement-json">JSON da análise</label>
          <textarea
            id="statement-json"
            className="import-form__json"
            placeholder={'{\n  "transacoes": [ ... ]\n}'}
            spellCheck={false}
            value={jsonText}
            onChange={(event) => {
              setJsonText(event.target.value)
              setFileName('')
              setErrorMessage('')
            }}
          />
        </div>

        <div className="import-form__field">
          <label htmlFor="statement-file">Ou envie o arquivo</label>
          <input
            id="statement-file"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
          />
          {fileName && <span className="import-form__file-name">{fileName}</span>}
        </div>

        {errorMessage && (
          <p className="import-form__status" role="alert">
            {errorMessage}
          </p>
        )}
      </form>
    </Modal>
  )
}

export default ImportStatementModal
