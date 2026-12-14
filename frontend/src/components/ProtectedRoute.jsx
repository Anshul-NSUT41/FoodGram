import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function ProtectedRoute({ role, children }) {
  const { loading, session } = useAuth()

  if (loading) {
    return <main className="page-loading" aria-label="Loading FoodGram" />
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (session.role !== role) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
