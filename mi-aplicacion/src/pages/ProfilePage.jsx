import {
  CalendarDays,
  Camera,
  CheckCircle2,
  ImagePlus,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProfileAvatar from '../components/ProfileAvatar.jsx'
import ProfilePhotoEditor from '../components/ProfilePhotoEditor.jsx'
import useAuth from '../hooks/useAuth.js'
import { getRoleLabel } from '../utils/auth.js'

const MAX_PROFILE_PHOTO_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_PROFILE_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function ProfilePage() {
  const {
    authError,
    changePassword,
    deleteProfilePhoto,
    logout,
    saveProfilePhoto,
    updateProfile,
    user,
  } = useAuth()
  const fileInputRef = useRef(null)
  const [profileName, setProfileName] = useState(user.username)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: '',
  })
  const [isSavingName, setIsSavingName] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const registeredAt = user.registeredAt
    ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date(user.registeredAt))
    : 'No disponible'

  async function handleChangePassword(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (passwordForm.password !== passwordForm.confirmPassword) {
      setError('Las contraseñas nuevas no coinciden.')
      return
    }

    setIsChangingPassword(true)
    try {
      await changePassword(passwordForm)
      setPasswordForm({ currentPassword: '', password: '', confirmPassword: '' })
      setNotice('La contraseña se cambió correctamente.')
    } catch (changeError) {
      setError(
        changeError instanceof Error
          ? changeError.message
          : 'No se pudo cambiar la contraseña. Verifica los datos e inténtalo nuevamente.',
      )
    } finally {
      setIsChangingPassword(false)
    }
  }

  async function handleSaveName(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSavingName(true)
    try {
      const updatedUser = await updateProfile(profileName.trim())
      setProfileName(updatedUser.username)
      setNotice('El nombre de perfil se actualizó correctamente.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo actualizar el nombre.')
    } finally {
      setIsSavingName(false)
    }
  }

  function handleSelectPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setNotice('')
    setError('')
    const extension = file.name.split('.').pop()?.toLowerCase()
    const extensionIsSupported = ['jpg', 'jpeg', 'png', 'webp'].includes(extension)
    const mimeTypeIsSupported = ACCEPTED_PROFILE_PHOTO_TYPES.includes(file.type) ||
      (file.type === 'image/jpg' && ['jpg', 'jpeg'].includes(extension))
    if (!mimeTypeIsSupported && !(file.type === '' && extensionIsSupported)) {
      setError('Elige una imagen JPG, JPEG, PNG o WEBP.')
      return
    }
    if (file.size > MAX_PROFILE_PHOTO_FILE_SIZE) {
      setError('La imagen supera el límite de 10 MB. Selecciona un archivo más ligero.')
      return
    }
    setSelectedFile(file)
  }

  async function handleSavePhoto({ dataUrl, crop }) {
    try {
      await saveProfilePhoto({ dataUrl, crop })
      setSelectedFile(null)
      setNotice('La fotografía de perfil se guardó correctamente.')
      setError('')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la fotografía.')
    }
  }

  async function removePhoto() {
    try {
      await deleteProfilePhoto()
      setNotice('Se quitó la fotografía. Se muestra el avatar predeterminado.')
      setError('')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo quitar la fotografía.')
    }
  }

  return (
    <section className="profile-page">
      <header className="products-page-heading">
        <div>
          <p className="products-eyebrow">CUENTA</p>
          <h1>Mi cuenta</h1>
        </div>
      </header>

      <article className="profile-card">
        <ProfileAvatar
          className="profile-avatar-large"
          photo={user.preferences?.profilePhoto}
          username={user.username}
        />
        <h2>{user.username}</h2>
        <p className="profile-role">{getRoleLabel(user)}</p>
        <form className="profile-name-editor" onSubmit={handleSaveName}>
          <label>
            Nombre completo
            <input
              maxLength={255}
              onChange={(event) => setProfileName(event.target.value)}
              required
              value={profileName}
            />
          </label>
          <button className="primary-button" disabled={isSavingName} type="submit">
            {isSavingName ? 'Guardando…' : 'Guardar nombre'}
          </button>
        </form>
        <section className="profile-photo-settings">
          <div>
            <h3>Fotografía de perfil</h3>
            <p>JPG, JPEG, PNG o WEBP · hasta 10 MB antes de optimizar</p>
          </div>
          <div className="profile-photo-actions">
            <input
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className="visually-hidden"
              onChange={handleSelectPhoto}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="secondary-button"
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              {user.preferences?.profilePhoto ? <Camera size={17} /> : <ImagePlus size={17} />}
              {user.preferences?.profilePhoto ? 'Cambiar fotografía' : 'Subir fotografía'}
            </button>
            {user.preferences?.profilePhoto && (
              <button className="danger-button" onClick={() => void removePhoto()} type="button">
                <Trash2 size={16} aria-hidden="true" /> Quitar fotografía
              </button>
            )}
          </div>
        </section>
        {notice && <p className="products-feedback success-message" role="status">{notice}</p>}
        {(error || authError) && (
          <p className="products-feedback error-message" role="alert">{error || authError}</p>
        )}
        <dl className="profile-details">
          <div>
            <dt>
              <UserRound size={17} aria-hidden="true" />
              Nombre completo
            </dt>
            <dd>{user.username}</dd>
          </div>
          <div>
            <dt>
              <Mail size={17} aria-hidden="true" />
              Correo electrónico
            </dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>
              <ShieldCheck size={17} aria-hidden="true" />
              Rol
            </dt>
            <dd>{getRoleLabel(user)}</dd>
          </div>
          <div>
            <dt>
              <CheckCircle2 size={17} aria-hidden="true" />
              Estado de la cuenta
            </dt>
            <dd>{user.active ? 'Activa' : 'Inactiva'}</dd>
          </div>
          <div>
            <dt>
              <CalendarDays size={17} aria-hidden="true" />
              Fecha de registro
            </dt>
            <dd>{registeredAt}</dd>
          </div>
        </dl>
        <section className="profile-password-section">
          <div>
            <h3>Cambiar contraseña</h3>
            <p>Confirma tu contraseña actual y elige una nueva.</p>
          </div>
          <form className="profile-password-form" onSubmit={handleChangePassword}>
            <label>
              Contraseña actual
              <input
                autoComplete="current-password"
                minLength={8}
                onChange={(event) => {
                  setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                  setNotice('')
                  setError('')
                }}
                required
                type="password"
                value={passwordForm.currentPassword}
              />
            </label>
            <label>
              Nueva contraseña
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => {
                  setPasswordForm((current) => ({ ...current, password: event.target.value }))
                  setNotice('')
                  setError('')
                }}
                required
                type="password"
                value={passwordForm.password}
              />
            </label>
            <label>
              Confirmar nueva contraseña
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => {
                  setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))
                  setNotice('')
                  setError('')
                }}
                required
                type="password"
                value={passwordForm.confirmPassword}
              />
            </label>
            <button className="primary-button" disabled={isChangingPassword} type="submit">
              <KeyRound size={16} aria-hidden="true" />
              {isChangingPassword ? 'Actualizando…' : 'Actualizar contraseña'}
            </button>
          </form>
        </section>
        <div className="profile-actions">
          <Link className="secondary-button" to="/dashboard">
            Volver al panel
          </Link>
          <Link
            className="danger-button"
            onClick={(event) => {
              event.preventDefault()
              void logout()
            }}
            to="/login"
          >
            <LogOut size={17} aria-hidden="true" />
            Cerrar sesión
          </Link>
        </div>
      </article>
      {selectedFile && (
        <ProfilePhotoEditor
          file={selectedFile}
          onCancel={() => setSelectedFile(null)}
          onSave={handleSavePhoto}
        />
      )}
    </section>
  )
}

export default ProfilePage
