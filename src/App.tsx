import { useAuth } from './hooks/useAuth'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'

export default function App() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background:'var(--bg)'}}>
        <div className="text-sm" style={{color:'var(--muted)'}}>Cargando...</div>
      </div>
    )
  }

  return isAuthenticated ? <Dashboard /> : <Login />
}