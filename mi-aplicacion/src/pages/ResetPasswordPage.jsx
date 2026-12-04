import { LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthInput from '../components/AuthInput.jsx'
import MiniSuperLogo from '../components/MiniSuperLogo.jsx'
import { resetPassword } from '../utils/api.js'

function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const token = searchParams.get('token') ?? ''
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasResetLink = Boolean(email && token)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await resetPassword({
        email,
        token,
        password: form.password,
        confirmPassword: form.confirmPassword,
      })
      setMessage(response.message)
      setForm({ password: '', confirmPassword: '' })
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'No se pudo cambiar la contraseña. Solicita un enlace nuevo.',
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
        <h1>Restablecer contraseña</h1>
        {!hasResetLink ? (
          <>
            <p className="auth-message error-message" role="alert">
              El enlace no es válido o está incompleto. Solicita uno nuevo.
            </p>
            <p className="auth-switch">
              <Link to="/recuperar-contrasena">Solicitar enlace de recuperación</Link>
            </p>
          </>
        ) : (
          <>
            <p className="recovery-description">
              Crea una nueva contraseña segura para tu cuenta.
            </p>
            <form className="auth-form" onSubmit={handleSubmit}>
              <AuthInput
                autoComplete="new-password"
                icon={LockKeyhole}
                label="Nueva contraseña"
                name="password"
                onChange={handleChange}
                type="password"
                value={form.password}
              />
              <AuthInput
                autoComplete="new-password"
                icon={LockKeyhole}
                label="Confirmar nueva contraseña"
                name="confirmPassword"
                onChange={handleChange}
                type="password"
                value={form.confirmPassword}
              />
              <p className="recovery-password-hint">
                Usa al menos 8 caracteres, con mayúsculas, minúsculas, números y símbolos.
              </p>
              {error && <p className="auth-message error-message" role="alert">{error}</p>}
              {message && <p className="auth-message success-message" role="status">{message}</p>}
              <button className="auth-submit-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Cambiando…' : 'Cambiar contraseña'}
              </button>
            </form>
            <p className="auth-switch">
              <Link to="/login">Regresar al inicio de sesión</Link>
            </p>
          </>
        )}
      </section>
    </main>
  )
}

export default ResetPasswordPage
