import { Routes, Route, Navigate } from 'react-router-dom'
import RoleGuard from './RoleGuard'

// Layouts
import StorefrontLayout from '../components/layouts/StorefrontLayout'
import SellerLayout from '../components/layouts/SellerLayout'
import AdminLayout from '../components/layouts/AdminLayout'

// Storefront Pages
import Home from '../pages/storefront/Home'
import ProductDetails from '../pages/storefront/ProductDetails'
import SearchPage from '../pages/storefront/Search'
import Cart from '../pages/storefront/Cart'
import Checkout from '../pages/storefront/Checkout'
import CustomerOrders from '../pages/storefront/CustomerOrders'

// Auth Pages
import Login from '../pages/auth/Login'
import Signup from '../pages/auth/Signup'
import SellerOnboard from '../pages/auth/SellerOnboard'

// Seller Dashboard Pages
import SellerHome from '../pages/seller/SellerHome'
import Inventory from '../pages/seller/Inventory'
import ProductEditor from '../pages/seller/ProductEditor'
import Orders from '../pages/seller/Orders'
import Ledger from '../pages/seller/Ledger'

// Admin Center Pages
import AdminHome from '../pages/admin/AdminHome'
import Approvals from '../pages/admin/Approvals'
import Moderation from '../pages/admin/Moderation'
import Financials from '../pages/admin/Financials'

function AppRoutes() {
  return (
    <Routes>
      {/* Customer Storefront Routes (Wrapped in storefront layout) */}
      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/customer/orders" element={<CustomerOrders />} />
      </Route>

      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Signup />} />
      <Route path="/vendor-onboard" element={<SellerOnboard />} />

      {/* Seller Console Routes (Protected + Seller Sidebar Layout) */}
      <Route element={<RoleGuard allowedRoles={['vendor']} />}>
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<SellerHome />} />
          <Route path="catalog" element={<Inventory />} />
          <Route path="catalog/new" element={<ProductEditor />} />
          <Route path="orders" element={<Orders />} />
          <Route path="ledger" element={<Ledger />} />
        </Route>
      </Route>

      {/* Admin Panel Routes (Protected + Admin Sidebar Layout) */}
      <Route element={<RoleGuard allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="catalog" element={<Moderation />} />
          <Route path="financials" element={<Financials />} />
        </Route>
      </Route>

      {/* Wildcard Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes