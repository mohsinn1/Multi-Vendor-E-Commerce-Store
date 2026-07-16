import { Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Users, FolderTree, Landmark, Shuffle, LogOut } from 'lucide-react'
import { useAuth } from '../../stores/authStore'

function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="admin-layout">
      {/* Sidebar navigation for desktop */}
      <nav className="admin-sidebar">
        <div className="sidebar-header">
          <h1 className="brand-logo">ADMIN CENTER</h1>
          <p className="label-caps shop-id">User: {user?.username}</p>
        </div>

        <ul className="sidebar-menu">
          <li>
            <Link to="/admin" className="sidebar-link">
              <LayoutDashboard size={20} />
              <span className="label-caps">Overview</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/approvals" className="sidebar-link">
              <Users size={20} />
              <span className="label-caps">Vendor Approvals</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/catalog" className="sidebar-link">
              <FolderTree size={20} />
              <span className="label-caps">Catalog & Specs</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/financials" className="sidebar-link">
              <Landmark size={20} />
              <span className="label-caps">Payouts & Fees</span>
            </Link>
          </li>
        </ul>

        <div className="sidebar-footer">
          <Link to="/" className="sidebar-footer-link">
            <Shuffle size={18} />
            <span className="label-caps">Switch to Customer</span>
          </Link>
          <button onClick={logout} className="sidebar-footer-btn">
            <LogOut size={18} />
            <span className="label-caps">Logout</span>
          </button>
        </div>
      </nav>

      {/* Main viewport */}
      <main className="admin-content">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Dock */}
      <nav className="admin-bottom-nav">
        <Link to="/admin" className="bottom-nav-item">
          <LayoutDashboard size={20} />
          <span className="label-caps">Overview</span>
        </Link>
        <Link to="/admin/approvals" className="bottom-nav-item">
          <Users size={20} />
          <span className="label-caps">Approvals</span>
        </Link>
        <Link to="/admin/catalog" className="bottom-nav-item">
          <FolderTree size={20} />
          <span className="label-caps">Catalog</span>
        </Link>
        <Link to="/" className="bottom-nav-item">
          <Shuffle size={20} />
          <span className="label-caps">Customer</span>
        </Link>
      </nav>
    </div>
  )
}

export default AdminLayout
