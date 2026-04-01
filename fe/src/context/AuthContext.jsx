import React, { createContext, useContext, useState } from 'react'
import { accounts } from '../utils/accounts'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  // Tạm thời mock user - sau này sẽ lấy từ BE
  const [user, setUser] = useState({
    id: 1,
    name: 'Admin User',
    email: 'admin@clinic.com',
    role: 'admin', // admin, doctor, receptionist, customer
    avatar: 'https://via.placeholder.com/40'
  })


  // Login with username/password (demo only)
  const login = (username, password) => {
    const found = accounts.find(acc => acc.username === username && acc.password === password)
    if (found) {
      setUser({
        id: Date.now(),
        name: found.name,
        email: found.email,
        role: found.role,
        avatar: 'https://via.placeholder.com/40'
      })
      return { success: true, role: found.role }
    }
    return { success: false }
  }

  const logout = () => {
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
