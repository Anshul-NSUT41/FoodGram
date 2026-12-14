import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './AuthContextValue'
import api, { getApiError } from '../services/api'

const SESSION_KEY = 'foodgram-session'

function getSavedSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY))
    if (
      (saved?.role === 'user' || saved?.role === 'foodpartner') &&
      saved?.user
    ) {
      return saved
    }
  } catch {
    clearSavedSession()
  }
  clearSavedSession()
  return null
}

function clearSavedSession() {
  localStorage.removeItem(SESSION_KEY)
}

export function AuthProvider({ children }) {
  const [initialSession] = useState(getSavedSession)
  const [session, setSession] = useState(initialSession)
  const [loading, setLoading] = useState(Boolean(initialSession))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    const saved = getSavedSession()
    if (!saved) return

    const endpoint =
      saved.role === 'foodpartner' ? '/auth/foodpartner/session' : '/auth/user/session'

    api
      .get(endpoint)
      .then(({ data }) => {
        const user = saved.role === 'foodpartner' ? data.foodPartner : data.user
        if (!user) {
          clearSavedSession()
          setSession(null)
          setSessionError('The server did not return an account profile.')
          return
        }
        const verifiedSession = { role: saved.role, user }
        localStorage.setItem(SESSION_KEY, JSON.stringify(verifiedSession))
        setSession(verifiedSession)
        setSessionError('')
      })
      .catch((error) => {
        clearSavedSession()
        setSession(null)
        if (error.response?.status !== 401) {
          setSessionError(`Could not restore your session: ${getApiError(error)}`)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const authenticate = useCallback(async (role, mode, values) => {
    const accountPath = role === 'foodpartner' ? 'foodpartner' : 'user'
    const { data } = await api.post(`/auth/${accountPath}/${mode}`, values)
    const user = role === 'foodpartner' ? data.foodPartner : data.user

    if (!user) {
      throw new Error('The server did not return an account profile.')
    }

    const nextSession = { role, user }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    setSessionError('')
    return nextSession
  }, [])

  const logout = useCallback(async () => {
    if (!session) return
    const accountPath = session.role === 'foodpartner' ? 'foodpartner' : 'user'
    await api.get(`/auth/${accountPath}/logout`)
    clearSavedSession()
    setSession(null)
  }, [session])

  const value = useMemo(
    () => ({ session, loading, sessionError, authenticate, logout }),
    [session, loading, sessionError, authenticate, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
