import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { DollarSign, ShieldAlert, Store, Landmark } from 'lucide-react'

function AdminHome() {
  const { token } = useAuth()
  const [vendors, setVendors] = useState([])
  const [payouts, setPayouts] = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [venRes, payRes, catRes, prodRes] = await Promise.all([
          fetch(`${API_URL}admin/vendor-approvals/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${API_URL}admin/payout-approvals/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${API_URL}categories/`),
          fetch(`${API_URL}products/`)
        ])

        if (venRes.ok && payRes.ok && catRes.ok && prodRes.ok) {
          const venData = await venRes.ok ? await venRes.json() : []
          const payData = await payRes.ok ? await payRes.json() : []
          const catData = await catRes.json()
          const prodData = await prodRes.json()
          setVendors(venData)
          setPayouts(payData)
          setCategories(catData)
          setProducts(prodData)
        }
      } catch (err) {
        console.error("Failed to load admin dashboard data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAdminData()
  }, [token])

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        RETRIEVING AUDIT LEDGERS...
      </div>
    )
  }

  const pendingVendorsCount = vendors.length
  const pendingPayoutsCount = payouts.length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Page Header */}
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Admin Console</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Platform oversight, vendor compliance, and financial processing</p>
      </header>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }} className="metrics-grid">
        
        {/* Pending Vendors */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', position: 'relative' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Pending Approvals</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <Store size={24} style={{ color: 'var(--secondary)', marginRight: '8px' }} />
            {pendingVendorsCount} Vendors
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Applications awaiting verification
          </p>
        </div>

        {/* Pending Payout requests */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Payout Pipeline</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            <Landmark size={24} style={{ color: 'var(--success)', marginRight: '8px' }} />
            {pendingPayoutsCount} Requests
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Withdrawals requiring payout releases
          </p>
        </div>

        {/* Categories count */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Categories Nodes</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            {categories.length} Nodes
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Active category taxomomy
          </p>
        </div>

        {/* Global Catalog products */}
        <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Catalog Listings</span>
          <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
            {products.length} Products
          </div>
          <p className="label-caps" style={{ fontSize: '9px', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Total active database products
          </p>
        </div>

      </div>

      {/* Audit Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Platform Compliance Actions */}
        <div style={{ gridColumn: 'span 8' }} className="admin-actions-column">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', height: '100%' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              Compliance Matrix
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem', border: '1px dashed var(--primary)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                <ShieldAlert size={28} style={{ color: 'var(--secondary)' }} />
                <div>
                  <h4 className="label-caps" style={{ fontSize: '12px' }}>Verify Applications</h4>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Verify bank account information and tax registration EINs of sellers registering new storefront locations.
                  </p>
                  <Link to="/admin/approvals" className="label-caps" style={{ display: 'inline-block', fontSize: '11px', fontWeight: 'bold', color: 'var(--primary)', textDecoration: 'underline', marginTop: '0.5rem' }}>
                    Open Queue
                  </Link>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', border: '1px dashed var(--primary)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                <Landmark size={28} style={{ color: 'var(--success)' }} />
                <div>
                  <h4 className="label-caps" style={{ fontSize: '12px' }}>Payout Settlement Queue</h4>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Approve payout releases once wire payments are completed to the vendor banking coordinates.
                  </p>
                  <Link to="/admin/financials" className="label-caps" style={{ display: 'inline-block', fontSize: '11px', fontWeight: 'bold', color: 'var(--primary)', textDecoration: 'underline', marginTop: '0.5rem' }}>
                    Settlements View
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Global Commission Setup (4 cols) */}
        <div style={{ gridColumn: 'span 4' }} className="admin-rates-column">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', height: '100%' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              Fees configuration
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Default Platform Rate</span>
                <p style={{ fontSize: '24px', fontFamily: 'var(--font-mono)', fontWeight: 'bold', marginTop: '0.25rem' }}>10.00%</p>
              </div>
              <div>
                <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Commission Revenue (Est)</span>
                <p style={{ fontSize: '24px', fontFamily: 'var(--font-mono)', fontWeight: 'bold', marginTop: '0.25rem', color: 'var(--success)' }}>$0.00</p>
              </div>
              <button onClick={() => navigate('/admin/catalog')} className="btn-add-product" style={{ padding: '0.75rem' }}>
                <span className="label-caps">Configure Categories</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}

export default AdminHome
