import { Outlet, Link } from 'react-router-dom'
import { ShoppingCart, User, Search, Store, Bell } from 'lucide-react'

function StorefrontLayout() {
  return (
    <div className="storefront-layout">
      <nav className="navbar">
        <div className="nav-brand-container">
          <Link to="/" className="brand-logo">THE BAZAAR</Link>
          <div className="nav-links">
            <Link to="/" className="nav-link active">Market</Link>
            <Link to="/sellers" className="nav-link">Sellers</Link>
            <Link to="/feed" className="nav-link">Feed</Link>
          </div>
        </div>

        <div className="nav-actions">
          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input type="text" placeholder="Search the market..." className="search-input" />
          </div>
          <button className="icon-btn">
            <Bell size={20} />
          </button>
          <button className="icon-btn">
            <User size={20} />
          </button>
          <Link to="/cart" className="cart-trigger">
            <ShoppingCart size={20} />
            <span className="cart-count">3</span>
          </Link>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        <Link to="/" className="bottom-nav-item active">
          <Store size={20} />
          <span className="label-caps">Market</span>
        </Link>
        <Link to="/search" className="bottom-nav-item">
          <Search size={20} />
          <span className="label-caps">Search</span>
        </Link>
        <Link to="/cart" className="bottom-nav-item">
          <ShoppingCart size={20} />
          <span className="label-caps">Cart</span>
        </Link>
        <Link to="/profile" className="bottom-nav-item">
          <User size={20} />
          <span className="label-caps">Profile</span>
        </Link>
      </nav>
    </div>
  )
}

export default StorefrontLayout
