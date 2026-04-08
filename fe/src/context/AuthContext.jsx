import React, { createContext, useContext, useState } from 'react'
import { api } from '../utils/apiClient'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('auth_user')
      return raw ? JSON.parse(raw) : null
    } catch (err) {
      return null
    }
  })

  const login = async (username, password) => {
    try {
      const data = await api.post('/auth/login', { username, password })
      const nextUser = {
        ...data.user,
        avatar: data.user?.avatar || 'https://via.placeholder.com/40'
      }
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('auth_user', JSON.stringify(nextUser))
      setUser(nextUser)
      return { success: true, role: nextUser.role }
    } catch (err) {
      return { success: false, message: err.message }
    }
  }

  const logout = () => {
    try {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
    } catch (err) {}
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
