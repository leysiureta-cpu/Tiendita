import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthInput from '../components/AuthInput.jsx'
import MiniSuperLogo from '../components/MiniSuperLogo.jsx'
import { requestPasswordReset } from '../utils/api.js'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setIsSubmitting(true)

    try {
      const response = await requestPasswordReset(email)
      setMessage(response.message)
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'No se pudo enviar la solicitud. Inténtalo nuevamente.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="welcome-top-bar" />
      <section className="auth-card recovery-card">
        <MiniSuperLogo compact />
        <h1>Recuperar contraseña</h1>
        <p className="recovery-description">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <AuthInput
            autoComplete="email"
            icon={Mail}
            label="Correo electrónico"
            name="email"
            onChange={(event) => {
              setEmail(event.target.value)
              setMessage('')
              setError('')
            }}
            type="email"
            value={email}
          />
          {error && <p className="auth-message error-message" role="alert">{error}</p>}
          {message && <p className="auth-message success-message" role="status">{message}</p>}
          <button className="auth-submit-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>
        </form>
        <p className="auth-switch">
          <Link to="/login">Regresar al inicio de sesión</Link>
        </p>
      </section>
    </main>
  )
}

export default ForgotPasswordPage
