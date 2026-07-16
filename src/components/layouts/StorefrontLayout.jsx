import { Outlet, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, Search, Store, Bell, LogOut, Layout } from 'lucide-react'
import { useAuth } from '../../stores/authStore'
import { useCart } from '../../stores/cartStore'
import { useState } from 'react'

function StorefrontLayout() {
  const { user, logout, isAuthenticated } = useAuth()
  const { cartCount } = useCart()
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div className="storefront-layout">
      <nav className="navbar">
        <div className="nav-brand-container">
          <Link to="/" className="brand-logo">THE BAZAAR</Link>
          <div className="nav-links">
            <Link to="/" className="nav-link">Market</Link>
            {isAuthenticated && user.role === 'vendor' && (
              <Link to="/seller" className="nav-link">Seller Cockpit</Link>
            )}
            {isAuthenticated && user.role === 'admin' && (
              <Link to="/admin" className="nav-link">Admin Panel</Link>
            )}
          </div>
        </div>

        <div className="nav-actions">
          <form onSubmit={handleSearchSubmit} className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search the market..." 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          
          {isAuthenticated ? (
            <>
              <span className="label-caps user-tag">Hello, {user.username}</span>
              <button onClick={logout} className="icon-btn" title="Logout">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link to="/login" className="icon-btn" title="Login">
              <User size={20} />
            </Link>
          )}

          <Link to="/cart" className="cart-trigger">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        <Link to="/" className="bottom-nav-item">
          <Store size={20} />
          <span className="label-caps">Market</span>
        </Link>
        <Link to="/cart" className="bottom-nav-item">
          <ShoppingCart size={20} />
          <span className="label-caps">Cart</span>
        </Link>
        {isAuthenticated ? (
          <>
            {user.role === 'vendor' && (
              <Link to="/seller" className="bottom-nav-item">
                <Layout size={20} />
                <span className="label-caps">Seller</span>
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className="bottom-nav-item">
                <Layout size={20} />
                <span className="label-caps">Admin</span>
              </Link>
            )}
            <button onClick={logout} className="bottom-nav-item" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <LogOut size={20} />
              <span className="label-caps">Logout</span>
            </button>
          </>
        ) : (
          <Link to="/login" className="bottom-nav-item">
            <User size={20} />
            <span className="label-caps">Login</span>
          </Link>
        )}
      </nav>
    </div>
  )
}

export default StorefrontLayout
