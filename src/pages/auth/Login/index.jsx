import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../stores/authStore'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await login(username, password)
    if (res.success) {
      if (res.user && res.user.role === 'admin') {
        navigate('/admin')
      } else if (res.user && res.user.role === 'vendor') {
        navigate('/seller')
      } else {
        navigate('/')
      }
    } else {
      setError(res.error)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)' }}>
      <div className="crate-cell" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', textAlign: 'center', marginBottom: '1.5rem', textTransform: 'uppercase' }}>THE BAZAAR</h1>
        <h2 className="label-caps" style={{ fontSize: '14px', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>Secure Entry Cockpit</h2>
        
        {error && (
          <div className="crate-cell" style={{ borderColor: 'var(--error)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--error)', padding: '0.75rem', marginBottom: '1rem', fontFamily: 'var(--font-sans)', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label className="label-caps" htmlFor="username">Username</label>
            <input 
              type="text" 
              id="username" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
              style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label className="label-caps" htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', outline: 'none' }}
            />
          </div>

          <button type="submit" className="btn-add-product" style={{ width: '100%', marginTop: '1rem', cursor: 'pointer', padding: '1rem' }}>
            <span className="label-caps">Confirm Entry</span>
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '14px', fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>
          <p>New trader? <Link to="/register" style={{ color: 'var(--secondary)', fontWeight: 'bold', textDecoration: 'underline' }}>Register Stall</Link></p>
        </div>
      </div>
    </div>
  )
}

export default Login
