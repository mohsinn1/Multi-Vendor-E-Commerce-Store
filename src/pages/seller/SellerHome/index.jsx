import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { DollarSign, ShoppingBag, Star, Clock, ArrowRight } from 'lucide-react'

function SellerHome() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [vendorProfile, setVendorProfile] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSellerData = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          fetch(`${API_URL}vendor/profile/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${API_URL}vendor/orders/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ])

        if (profileRes.ok && ordersRes.ok) {
          const profile = await profileRes.json()
          const orderData = await ordersRes.json()
          setVendorProfile(profile)
          setOrders(orderData)
        }
      } catch (err) {
        console.error("Failed to load seller cockpit data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchSellerData()
  }, [token])

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        LOADING COCKPIT MATRIX...
      </div>
    )
  }

  // Calculate some simple metrics
  const totalSalesCount = orders.length
  const completedOrders = orders.filter(o => o.status === 'delivered')
  const totalRevenue = completedOrders.reduce((acc, o) => acc + parseFloat(o.subtotal), 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Page Header */}
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Overview</h1>
          <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Stall: {vendorProfile?.store_name}</p>
        </div>
        <span className="font-data-mono text-data-mono" style={{ fontSize: '12px' }}>
          Stall Rating: {vendorProfile?.rating} / 5.0
        </span>
      </header>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }} className="metrics-grid">
        
        {/* Available Wallet Balance */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', position: 'relative' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Wallet Balance</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '1.25rem', marginRight: '0.25rem', color: 'var(--success)', fontWeight: 'bold' }}>Rs.</span>
            {parseFloat(vendorProfile?.balance || 0).toFixed(2)}
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Available for immediate withdrawal
          </p>
        </div>

        {/* Escrow/Pending Balance */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Escrow Hold</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '1.25rem', marginRight: '0.25rem', color: 'var(--secondary)', fontWeight: 'bold' }}>Rs.</span>
            {parseFloat(vendorProfile?.pending_balance || 0).toFixed(2)}
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Funds locked until order deliveries
          </p>
        </div>

        {/* Total Sales Count */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Total Sub-orders</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <ShoppingBag size={24} />
            {totalSalesCount}
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Total routed transactions
          </p>
        </div>

        {/* Total Completed Earnings */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Delivered Revenue</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '1.25rem', marginRight: '0.25rem', color: 'var(--success)', fontWeight: 'bold' }}>Rs.</span>
            {totalRevenue.toFixed(2)}
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Total cleared sales funds
          </p>
        </div>

      </div>

      {/* Two columns - Orders & Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Recent Orders List (8 columns) */}
        <div style={{ gridColumn: 'span 8' }} className="cockpit-orders-column">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              <h2 className="label-caps" style={{ fontSize: '14px', color: 'var(--secondary)' }}>Recent Dispensation Orders</h2>
              <Link to="/seller/orders" style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 'bold' }}>View All</Link>
            </div>

            {orders.length === 0 ? (
              <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>
                No active orders routed to your store.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {orders.slice(0, 3).map(order => (
                  <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--primary)', backgroundColor: 'var(--bg-primary)' }}>
                    <div>
                      <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '14px' }}>SubOrder #{order.id}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Carrier: {order.carrier || 'Bazaar'} | Items subtotal: Rs. {parseFloat(order.subtotal).toFixed(2)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className="label-caps" style={{ fontSize: '10px', backgroundColor: order.status === 'delivered' ? 'var(--success)' : 'var(--bg-secondary)', color: order.status === 'delivered' ? 'var(--bg-secondary)' : 'var(--primary)', padding: '0.2rem 0.5rem', border: order.status === 'delivered' ? 'none' : '1px solid var(--primary)' }}>
                        {order.status}
                      </span>
                      <button onClick={() => navigate('/seller/orders')} className="label-caps" style={{ padding: '0.25rem 0.5rem', border: '1px solid var(--primary)', background: 'none', cursor: 'pointer', fontSize: '10px' }}>
                        Manage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick actions (4 columns) */}
        <div style={{ gridColumn: 'span 4' }} className="cockpit-actions-column">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              Stall Management
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button onClick={() => navigate('/seller/catalog/new')} className="btn-add-product" style={{ padding: '0.75rem' }}>
                <span className="label-caps">Add New Product</span>
              </button>
              <button onClick={() => navigate('/seller/catalog')} className="btn-add-product" style={{ padding: '0.75rem', background: 'none' }}>
                <span className="label-caps">Manage Inventory</span>
              </button>
              <button onClick={() => navigate('/seller/ledger')} className="btn-add-product" style={{ padding: '0.75rem', background: 'none' }}>
                <span className="label-caps">Request Wallet Payout</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}

export default SellerHome
