import { useEffect, useState } from 'react'
import { getCurrentUser, loginUser, registerUser } from '../features/auth/authApi'
import { AuthContext } from './authContext'

const TOKEN_STORAGE_KEY = 'smart-expense-tracker-token'

function readStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredToken()))

  useEffect(() => {
    const storedToken = readStoredToken()
    if (!storedToken) return undefined

    const controller = new AbortController()
    let active = true

    getCurrentUser(storedToken, controller.signal)
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return
        if (error?.status === 401) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY)
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  function saveAuthResult(authResult) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, authResult.token)
    setToken(authResult.token)
    setUser(authResult.user)
    setIsLoading(false)
    return authResult.user
  }

  async function login(credentials) {
    const authResult = await loginUser(credentials)
    return saveAuthResult(authResult)
  }

  async function register(details) {
    const authResult = await registerUser(details)
    return saveAuthResult(authResult)
  }

  function logout() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
    setIsLoading(false)
  }

  return (
    <AuthContext.Provider value={{ token, user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
