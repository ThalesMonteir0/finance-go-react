'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/src/lib/supabase/client'
import './login.css'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('sending')
    setErrorMessage('')

    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setErrorMessage(error.message)
      setStatus('error')
      return
    }

    setStatus('sent')
  }

  return (
    <div className="login-page">
      <form className="login-page__card" onSubmit={handleSubmit} noValidate>
        <h1 className="login-page__title">Finanças</h1>
        <p className="login-page__subtitle">
          Informe seu e-mail para receber um link de acesso.
        </p>

        <div className="login-page__field">
          <label htmlFor="login-email">E-mail</label>
          <input
            id="login-email"
            type="email"
            required
            placeholder="voce@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={status === 'sending'}
          />
        </div>

        <button
          type="submit"
          className="button button--primary login-page__submit"
          disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Enviando...' : 'Enviar link mágico'}
        </button>

        {status === 'sent' && (
          <p className="login-page__status login-page__status--success">
            Link enviado! Confira seu e-mail para entrar.
          </p>
        )}
        {status === 'error' && (
          <p className="login-page__status login-page__status--error">
            Não foi possível enviar o link. {errorMessage}
          </p>
        )}
      </form>
    </div>
  )
}

export default LoginPage
