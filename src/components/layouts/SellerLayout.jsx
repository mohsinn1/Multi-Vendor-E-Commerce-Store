import { Outlet, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Boxes, Receipt, Settings, Shuffle, HelpCircle, Plus, LogOut } from 'lucide-react'
import { useAuth } from '../../stores/authStore'

function SellerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="seller-layout">
      {/* Sidebar navigation for desktop */}
      <nav className="seller-sidebar">
        <div className="sidebar-header">
          <h1 className="brand-logo">SELLER COCKPIT</h1>
          <p className="label-caps shop-id">Store: {user?.username}</p>
        </div>
        
        <div className="sidebar-actions">
          <button onClick={() => navigate('/seller/catalog/new')} className="btn-add-product">
            <Plus size={18} />
            <span className="label-caps">Add Product</span>
          </button>
        </div>

        <ul className="sidebar-menu">
          <li>
            <Link to="/seller" className="sidebar-link">
              <LayoutDashboard size={20} />
              <span className="label-caps">Cockpit</span>
            </Link>
          </li>
          <li>
            <Link to="/seller/catalog" className="sidebar-link">
              <Boxes size={20} />
              <span className="label-caps">Inventory</span>
            </Link>
          </li>
          <li>
            <Link to="/seller/orders" className="sidebar-link">
              <Receipt size={20} />
              <span className="label-caps">Orders</span>
            </Link>
          </li>
          <li>
            <Link to="/seller/ledger" className="sidebar-link">
              <Settings size={20} />
              <span className="label-caps">Ledger & Payouts</span>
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
      <main className="seller-content">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Dock */}
      <nav className="seller-bottom-nav">
        <Link to="/seller" className="bottom-nav-item">
          <LayoutDashboard size={20} />
          <span className="label-caps">Cockpit</span>
        </Link>
        <Link to="/seller/catalog" className="bottom-nav-item">
          <Boxes size={20} />
          <span className="label-caps">Inventory</span>
        </Link>
        <Link to="/seller/orders" className="bottom-nav-item">
          <Receipt size={20} />
          <span className="label-caps">Orders</span>
        </Link>
        <Link to="/" className="bottom-nav-item">
          <Shuffle size={20} />
          <span className="label-caps">Customer</span>
        </Link>
      </nav>
    </div>
  )
}

export default SellerLayout