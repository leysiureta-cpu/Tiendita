import { LockKeyhole, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthInput from '../components/AuthInput.jsx'
import MiniSuperLogo from '../components/MiniSuperLogo.jsx'
import useAuth from '../hooks/useAuth.js'

function LoginPage() {
  const { authError, authLoading, login, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: typeof location.state?.email === 'string' ? location.state.email : '',
    password: '',
  })
  const [emailConfirmed, setEmailConfirmed] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const notice =
    typeof location.state?.notice === 'string' ? location.state.notice : ''

  if (authLoading) return null

  if (user) {
    return <Navigate to="/menu" replace />
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    if (name === 'email') {
      setEmailConfirmed(false)
      setRemember(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!emailConfirmed) {
      setEmailConfirmed(true)
      return
    }

    setIsSubmitting(true)

    try {
      await login(form.email, form.password, remember)
      navigate('/menu', { replace: true })
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'No se pudo iniciar sesión. Inténtalo nuevamente.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="welcome-top-bar" />
      <section className="auth-card login-card">
        <MiniSuperLogo compact />
        <h1>Iniciar sesión</h1>
        <p className="login-identification-note">
          Escribe tu correo para continuar. Puedes iniciar sesión o crear una cuenta sin revelar si el correo está registrado.
        </p>
        {notice && <p className="auth-message success-message">{notice}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <AuthInput
            autoComplete="email"
            icon={Mail}
            label="Correo electrónico"
            name="email"
            onChange={handleChange}
            type="email"
            value={form.email}
          />
          {emailConfirmed && (
            <>
              <AuthInput
                autoComplete="current-password"
                icon={LockKeyhole}
                label="Contraseña"
                name="password"
                onChange={handleChange}
                type="password"
                value={form.password}
              />
              <label className="remember-me-option">
                <input
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  type="checkbox"
                />
                <span>Recordarme en este dispositivo</span>
              </label>
              <div className="auth-forgot-password">
                <Link to="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
              </div>
            </>
          )}
          {(error || authError) && emailConfirmed && (
            <p className="auth-message error-message" role="alert">
              {error || authError}
            </p>
          )}
          <button className="auth-submit-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Verificando…' : emailConfirmed ? 'Entrar' : 'Continuar'}
          </button>
        </form>
        {emailConfirmed ? (
          <>
            <button
              className="login-change-email"
              onClick={() => {
                setEmailConfirmed(false)
                setForm((current) => ({ ...current, password: '' }))
              }}
              type="button"
            >
              Usar otro correo
            </button>
            <p className="auth-switch">
              ¿Primera vez aquí?{' '}
              <Link state={{ email: form.email.trim() }} to="/registro">Crear cuenta</Link>
            </p>
          </>
        ) : (
          <p className="auth-switch">
            ¿Aún no tienes cuenta?{' '}
            <Link state={{ email: form.email.trim() }} to="/registro">Crear cuenta</Link>
          </p>
        )}
      </section>
    </main>
  )
}

export default LoginPage
