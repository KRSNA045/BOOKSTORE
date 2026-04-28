import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('folio_user')) || null } catch { return null }
  })

  const signup = (name, email, password) => {
    const users = JSON.parse(localStorage.getItem('folio_users') || '[]')
    if (users.find(u => u.email === email)) return { error: 'Email already registered.' }
    const newUser = { id: Date.now(), name, email, password, createdAt: new Date().toISOString() }
    users.push(newUser)
    localStorage.setItem('folio_users', JSON.stringify(users))
    const { password: _, ...safe } = newUser
    setUser(safe)
    localStorage.setItem('folio_user', JSON.stringify(safe))
    return { success: true }
  }

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('folio_users') || '[]')
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) return { error: 'Invalid email or password.' }
    const { password: _, ...safe } = found
    setUser(safe)
    localStorage.setItem('folio_user', JSON.stringify(safe))
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('folio_user')
  }

  return (
    <AuthContext.Provider value={{ user, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
