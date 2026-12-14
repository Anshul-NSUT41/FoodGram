import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuth } from '../context/useAuth'
import { getApiError } from '../services/api'

const foodPhoto =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=85'

function AuthPage({ mode }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const role = searchParams.get('type') === 'partner' ? 'foodpartner' : 'user'
  const { authenticate, loading, session, sessionError } = useAuth()
  const [fullname, setFullname] = useState('')
  const [partnerName, setPartnerName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const isRegistering = mode === 'register'
  const isPartner = role === 'foodpartner'

  useEffect(() => {
    if (!loading && session) {
      navigate(session.role === 'foodpartner' ? '/partner/dashboard' : '/feed', {
        replace: true,
      })
    }
  }, [loading, navigate, session])

  function chooseRole(nextRole) {
    setSearchParams(nextRole === 'foodpartner' ? { type: 'partner' } : {})
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const values = { email: email.trim(), password }
    if (isRegistering) {
      values[isPartner ? 'name' : 'fullname'] = (isPartner ? partnerName : fullname).trim()
    }

    try {
      const nextSession = await authenticate(role, mode, values)
      navigate(nextSession.role === 'foodpartner' ? '/partner/dashboard' : '/feed', {
        replace: true,
      })
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link to="/" className="brand-link auth-brand" aria-label="FoodGram home">
          <Brand />
        </Link>

        <div className="auth-content">
          <p className="eyebrow">FoodGram community</p>
          <h1>{isRegistering ? 'Join FoodGram' : 'Welcome back'}</h1>
          <p className="auth-intro">
            {isPartner
              ? 'Share what you make with people nearby.'
              : 'Find the next meal you will want to share.'}
          </p>

          <div className="account-switch" aria-label="Account type">
            <button
              type="button"
              className={isPartner ? '' : 'is-selected'}
              aria-pressed={!isPartner}
              onClick={() => chooseRole('user')}
            >
              Diner
            </button>
            <button
              type="button"
              className={isPartner ? 'is-selected' : ''}
              aria-pressed={isPartner}
              onClick={() => chooseRole('foodpartner')}
            >
              Food partner
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegistering && (
              <label className="field">
                <span>{isPartner ? 'Restaurant name' : 'Full name'}</span>
                <input
                  type="text"
                  name={isPartner ? 'name' : 'fullname'}
                  autoComplete="name"
                  required
                  value={isPartner ? partnerName : fullname}
                  onChange={(event) =>
                    isPartner
                      ? setPartnerName(event.target.value)
                      : setFullname(event.target.value)
                  }
                />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                required
                minLength={isRegistering ? 6 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            {(error || sessionError) && (
              <p className="form-error" role="alert">{error || sessionError}</p>
            )}

            <button className="button button--primary auth-submit" type="submit" disabled={submitting}>
              {submitting
                ? 'Please wait'
                : isRegistering
                  ? 'Create account'
                  : 'Log in'}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? 'Already have an account?' : 'New to FoodGram?'}{' '}
            <Link
              to={`/${isRegistering ? 'login' : 'register'}${isPartner ? '?type=partner' : ''}`}
            >
              {isRegistering ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
        <p className="auth-footnote">Good food is better when it is shared.</p>
      </section>

      <aside className="auth-visual">
        <img src={foodPhoto} alt="A fresh meal ready to share" />
        <div className="auth-visual-copy">
          <span>Made nearby. Found here.</span>
          <p>Discover the people and plates behind your next favorite meal.</p>
        </div>
      </aside>
    </main>
  )
}

export default AuthPage
