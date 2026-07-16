import React, { createContext, useState, useEffect, useContext } from 'react'

const AuthContext = createContext(null)

export const API_URL = 'http://localhost:8000/api/'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('access_token'))

  useEffect(() => {
    if (token) {
      fetchProfile(token)
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchProfile = async (accessToken) => {
    try {
      const response = await fetch(`${API_URL}auth/profile/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data)
      } else {
        logout()
      }
    } catch (error) {
      console.error("Failed to fetch user profile", error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const login = async (username, password) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      if (response.ok) {
        const data = await response.json()
        localStorage.setItem('access_token', data.access)
        localStorage.setItem('refresh_token', data.refresh)
        
        const profileRes = await fetch(`${API_URL}auth/profile/`, {
          headers: { 'Authorization': `Bearer ${data.access}` }
        })
        let profileData = null
        if (profileRes.ok) {
          profileData = await profileRes.json()
          setUser(profileData)
        }
        setToken(data.access)
        return { success: true, user: profileData }
      } else {
        const errData = await response.json()
        return { success: false, error: errData.detail || "Invalid credentials" }
      }
    } catch (error) {
      return { success: false, error: "Network error. Please check backend connection." }
    } finally {
      setLoading(false)
    }
  }

  const register = async (username, email, password, role = 'customer') => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errData = await response.json()
        const errorMsg = Object.values(errData).flat().join(" ")
        return { success: false, error: errorMsg || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error." }
    } finally {
      setLoading(false)
    }
  }

  const onboardVendor = async (storeData) => {
    try {
      const response = await fetch(`${API_URL}vendor/onboard/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(storeData)
      })

      if (response.ok) {
        const data = await response.json()
        // Refresh profile to update role to 'vendor'
        await fetchProfile(token)
        return { success: true, data }
      } else {
        const errData = await response.json()
        return { success: false, error: errData.detail || "Onboarding failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error." }
    }
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setToken(null)
    setUser(null)
    setLoading(false)
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    onboardVendor,
    isAuthenticated: !!user
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
