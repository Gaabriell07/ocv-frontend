import { useState, useEffect } from 'react'

interface User {
  id: string
  email: string
  name?: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check URL for token from extension
    const params = new URLSearchParams(window.location.search)
    const urlToken = params.get('token')

    if (urlToken) {
      localStorage.setItem('ocv_token', urlToken)
      window.history.replaceState({}, '', '/')
    }

    const stored = localStorage.getItem('ocv_token')
    const storedUser = localStorage.getItem('ocv_user')

    if (stored) {
      setToken(stored)
      if (storedUser) setUser(JSON.parse(storedUser))
    }

    setLoading(false)
  }, [])

  function logout() {
    localStorage.removeItem('ocv_token')
    localStorage.removeItem('ocv_user')
    setToken(null)
    setUser(null)
    window.location.reload()
  }

  return { user, token, loading, logout, isAuthenticated: !!token }
}