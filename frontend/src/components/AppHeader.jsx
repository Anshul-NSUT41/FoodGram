import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getApiError } from '../services/api'
import Brand from './Brand'

function AppHeader({ section }) {
  const { session, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    setLogoutError('')
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(getApiError(error))
    } finally {
      setLoggingOut(false)
    }
  }

  const displayName =
    session.role === 'foodpartner' ? session.user.name : session.user.fullname

  return (
    <header className="app-header">
      <Link to="/" className="brand-link" aria-label="FoodGram home">
        <Brand />
      </Link>
      <span className="header-section">{section}</span>
      <div className="header-account">
        <span className="header-name">{displayName}</span>
        <button
          className="button button--quiet"
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? 'Signing out' : 'Log out'}
        </button>
      </div>
      {logoutError && <p className="header-error" role="alert">{logoutError}</p>}
    </header>
  )
}

export default AppHeader
