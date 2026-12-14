import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/useAuth'
import AuthPage from './pages/AuthPage'
import FeedPage from './pages/FeedPage'
import PartnerDashboard from './pages/PartnerDashboard'
import './App.css'

function HomeRedirect() {
  const { loading, session } = useAuth()

  if (loading) {
    return <main className="page-loading" aria-label="Loading FoodGram" />
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return (
    <Navigate
      to={session.role === 'foodpartner' ? '/partner/dashboard' : '/feed'}
      replace
    />
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route
        path="/feed"
        element={
          <ProtectedRoute role="user">
            <FeedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/partner/dashboard"
        element={
          <ProtectedRoute role="foodpartner">
            <PartnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
