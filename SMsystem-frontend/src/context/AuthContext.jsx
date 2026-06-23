import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi, setToken } from '../api/client'
import { AuthContext } from './auth-store'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadUser = useCallback(async () => {
    const storedToken = localStorage.getItem('sms_token')
    if (!storedToken) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const profile = await authApi.me()
      setUser(profile)
      setError(null)
    } catch {
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = async (email, password) => {
    setError(null)
    const response = await authApi.login({ email, password })
    setToken(response.token)
    setUser(response.user)
    return response
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Clear local session even if the API call fails.
    } finally {
      setToken(null)
      setUser(null)
    }
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      setError,
      login,
      logout,
      isAuthenticated: Boolean(user),
    }),
    [user, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
