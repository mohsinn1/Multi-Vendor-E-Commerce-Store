import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { Check, X, ShieldAlert } from 'lucide-react'

function Approvals() {
  const { token } = useAuth()
  const [pendingVendors, setPendingVendors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPendingVendors()
  }, [])

  const fetchPendingVendors = async () => {
    try {
      const response = await fetch(`${API_URL}admin/vendor-approvals/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setPendingVendors(data)
      }
    } catch (err) {
      console.error("Failed to load pending vendors", err)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (vendorId, actionType) => {
    try {
      const response = await fetch(`${API_URL}admin/vendor-approvals/${vendorId}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: actionType })
      })

      if (response.ok) {
        alert(`Storefront application successfully ${actionType}d!`)
        fetchPendingVendors()
      } else {
        alert("Action execution failed.")
      }
    } catch (err) {
      console.error("Failed to execute vendor approval", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        LOADING REGISTRAR REGISTERS...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Vendor Applications</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Review storefront applications and verify bank structures</p>
      </header>

      {pendingVendors.length === 0 ? (
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No pending vendor applications in the compliance pipeline.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {pendingVendors.map(vendor => (
            <div key={vendor.id} className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
              
              {/* Profile details (8 cols) */}
              <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)', padding: '0.1rem 0.4rem' }}>Application</span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textTransform: 'uppercase', marginTop: '0.25rem' }}>{vendor.store_name}</h3>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{vendor.description}</p>
                </div>
                
                {/* Financial accounts info */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px dashed var(--border-soft)', paddingTop: '0.75rem', fontSize: '13px', fontFamily: 'var(--font-mono)' }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Bank:</span>
                    <p style={{ fontWeight: 'bold' }}>{vendor.bank_name}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>IBAN/Account Code:</span>
                    <p style={{ fontWeight: 'bold' }}>{vendor.account_number}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Account Name:</span>
                    <p style={{ fontWeight: 'bold' }}>{vendor.account_name}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>EIN Tax ID:</span>
                    <p style={{ fontWeight: 'bold' }}>{vendor.tax_id}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons (4 cols) */}
              <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center' }}>
                <button 
                  onClick={() => handleAction(vendor.id, 'approve')}
                  className="btn-add-product"
                  style={{ backgroundColor: 'var(--success)', border: 'none', color: 'var(--bg-secondary)', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <Check size={18} />
                  <span className="label-caps">Approve Storefront</span>
                </button>
                <button 
                  onClick={() => handleAction(vendor.id, 'reject')}
                  className="btn-add-product"
                  style={{ background: 'none', border: '2px solid var(--secondary)', color: 'var(--secondary)', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <X size={18} />
                  <span className="label-caps">Decline Application</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Approvals
