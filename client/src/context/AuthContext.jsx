import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api'
import AuthContext from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api.get('/users/me')
      .then(({ data }) => {
        if (active) setUser(data?.user || null)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/users/login', credentials)
    if (!data?.user) throw new Error('Login succeeded without returning a user.')
    setUser(data.user)
    return data.user
  }, [])

  const signup = useCallback(async (details) => {
    const { data } = await api.post('/users/signup', details)
    if (!data?.user) throw new Error('Signup succeeded without returning a user.')
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await api.post('/users/logout')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout }),
    [user, loading, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
