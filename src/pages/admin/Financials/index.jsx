import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { Check, X, DollarSign } from 'lucide-react'

function Financials() {
  const { token } = useAuth()
  const [pendingPayouts, setPendingPayouts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPendingPayouts()
  }, [])

  const fetchPendingPayouts = async () => {
    try {
      const response = await fetch(`${API_URL}admin/payout-approvals/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setPendingPayouts(data)
      }
    } catch (err) {
      console.error("Failed to load pending payouts", err)
    } finally {
      setLoading(false)
    }
  }

  const handlePayoutAction = async (payoutId, actionType) => {
    try {
      const response = await fetch(`${API_URL}admin/payout-approvals/${payoutId}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: actionType })
      })

      if (response.ok) {
        alert(`Payout request successfully ${actionType}d!`)
        fetchPendingPayouts()
      } else {
        alert("Action execution failed.")
      }
    } catch (err) {
      console.error("Failed to process payout approval", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        LOADING SETTLEMENT MATRIX...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Payout Settlements</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Release completed seller withdrawal wires and clear pipelines</p>
      </header>

      {pendingPayouts.length === 0 ? (
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No pending payout settlement requests.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {pendingPayouts.map(payout => (
            <div key={payout.id} className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
              <div>
                <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--primary)', color: 'var(--bg-secondary)', padding: '0.1rem 0.4rem' }}>Settlement Code: #{payout.id}</span>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold', fontSize: '16px', marginTop: '0.5rem' }}>
                  Vendor: {payout.vendor_name}
                </h3>
                <p className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Requested: {new Date(payout.created_at).toLocaleDateString()}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                {/* Payout Amount */}
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.25rem', marginRight: '0.25rem', color: 'var(--success)', fontWeight: 'bold' }}>Rs.</span>
                  <span style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 'bold' }}>
                    {parseFloat(payout.amount).toFixed(2)}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={() => handlePayoutAction(payout.id, 'approve')}
                    className="btn-add-product"
                    style={{ width: 'auto', backgroundColor: 'var(--success)', border: 'none', color: 'var(--bg-secondary)', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <Check size={16} /> <span className="label-caps" style={{ fontSize: '10px' }}>Release</span>
                  </button>
                  <button 
                    onClick={() => handlePayoutAction(payout.id, 'decline')}
                    className="btn-add-product"
                    style={{ width: 'auto', background: 'none', border: '2px solid var(--secondary)', color: 'var(--secondary)', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <X size={16} /> <span className="label-caps" style={{ fontSize: '10px' }}>Deny</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Financials
