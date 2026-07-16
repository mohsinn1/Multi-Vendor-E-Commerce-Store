import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../stores/authStore'

function RoleGuard({ allowedRoles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>LOADING ACCESS COCKPIT...</div>
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default RoleGuard