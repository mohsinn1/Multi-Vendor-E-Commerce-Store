import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { DollarSign, Send, History } from 'lucide-react'

function Ledger() {
  const { token } = useAuth()
  const [vendorProfile, setVendorProfile] = useState(null)
  const [payouts, setPayouts] = useState([])
  const [payoutAmount, setPayoutAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchLedgerData()
  }, [])

  const fetchLedgerData = async () => {
    try {
      const [profileRes, payoutsRes] = await Promise.all([
        fetch(`${API_URL}vendor/profile/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_URL}vendor/payouts/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ])

      if (profileRes.ok && payoutsRes.ok) {
        const profile = await profileRes.json()
        const payoutData = await payoutsRes.json()
        setVendorProfile(profile)
        setPayouts(payoutData)
      }
    } catch (err) {
      console.error("Failed to load ledger data", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitPayout = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const amount = parseFloat(payoutAmount)
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount.")
      return
    }

    if (amount > parseFloat(vendorProfile?.balance || 0)) {
      setError("Requested amount exceeds your available wallet balance.")
      return
    }

    try {
      const response = await fetch(`${API_URL}vendor/payouts/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      })

      if (response.ok) {
        setSuccess(true)
        setPayoutAmount('')
        fetchLedgerData()
      } else {
        const errData = await response.json()
        setError(errData.detail || "Payout request failed.")
      }
    } catch (err) {
      console.error("Failed to post payout request", err)
      setError("Network error.")
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        RETRIEVING LEDGER REGISTERS...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Stall Ledger</h1>
        <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Wallet metrics, withdrawals, and platform fee ledgers</p>
      </header>

      {/* Balance split row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Available Wallet metrics (4 cols) */}
        <div style={{ gridColumn: 'span 4' }} className="ledger-balance-box">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Cleared Available Balance</span>
              <div style={{ fontSize: '3rem', fontFamily: 'var(--font-display)', fontWeight: '800', marginTop: '0.5rem', display: 'flex', alignItems: 'center', color: 'var(--primary)' }}>
                <span style={{ fontSize: '2rem', marginRight: '0.5rem', color: 'var(--success)', fontWeight: 'bold' }}>Rs.</span>
                {parseFloat(vendorProfile?.balance || 0).toFixed(2)}
              </div>
            </div>
            <div style={{ borderTop: '1px dashed var(--border-soft)', paddingTop: '1rem', marginTop: '2rem', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <p>Escrow Hold Balance: <strong>Rs. {parseFloat(vendorProfile?.pending_balance || 0).toFixed(2)}</strong></p>
            </div>
          </div>
        </div>

        {/* Withdrawal Form (8 cols) */}
        <div style={{ gridColumn: 'span 8' }} className="ledger-withdrawal-form">
          <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
            <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
              Request Wallet Payout
            </h2>

            {error && (
              <div className="crate-cell" style={{ borderColor: 'var(--error)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--error)', padding: '0.75rem', marginBottom: '1rem', fontSize: '14px' }}>
                {error}
              </div>
            )}

            {success && (
              <div className="crate-cell" style={{ borderColor: 'var(--success)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--success)', padding: '0.75rem', marginBottom: '1rem', fontSize: '14px' }}>
                Payout request successfully submitted to the administrator queue.
              </div>
            )}

            <form onSubmit={handleSubmitPayout} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="label-caps">Withdrawal Amount (Rs.)</label>
                <div style={{ display: 'flex', border: '1px solid var(--primary)', height: '45px' }}>
                  <span style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-tertiary)', borderRight: '1px solid var(--primary)', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                    Rs.
                  </span>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    required
                    style={{ flex: 1, padding: '0.75rem', border: 'none', background: 'var(--bg-primary)', outline: 'none', fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>

              <div style={{ border: '1px dashed var(--primary)', padding: '1rem', fontSize: '12px', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)' }}>
                <p>Funds will be routed directly to: <strong>{vendorProfile?.bank_name} (Acc: ****{vendorProfile?.account_number?.slice(-4)})</strong></p>
              </div>

              <button type="submit" className="btn-add-product" style={{ padding: '1rem', width: 'auto', alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Send size={16} />
                <span className="label-caps">Submit Payout Request</span>
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* Payout History Table */}
      <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
          <History size={18} />
          <h2 className="label-caps" style={{ fontSize: '14px', color: 'var(--secondary)' }}>Transaction History</h2>
        </div>

        {payouts.length === 0 ? (
          <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>
            No past withdrawal requests on record.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--primary)', backgroundColor: 'var(--bg-tertiary)' }}>
                  <th className="label-caps" style={{ padding: '0.75rem', fontSize: '11px' }}>Request ID</th>
                  <th className="label-caps" style={{ padding: '0.75rem', fontSize: '11px' }}>Date</th>
                  <th className="label-caps" style={{ padding: '0.75rem', fontSize: '11px' }}>Amount</th>
                  <th className="label-caps" style={{ padding: '0.75rem', fontSize: '11px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map(payout => (
                  <tr key={payout.id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)' }}>#{payout.id}</td>
                    <td style={{ padding: '0.75rem' }}>{new Date(payout.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                      Rs. {parseFloat(payout.amount).toFixed(2)}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className="label-caps" style={{ 
                        fontSize: '10px', 
                        padding: '0.2rem 0.5rem', 
                        border: '1px solid var(--primary)',
                        backgroundColor: payout.status === 'approved' ? 'var(--success)' : payout.status === 'declined' ? 'var(--error)' : 'var(--bg-primary)',
                        color: payout.status === 'pending' ? 'var(--primary)' : 'var(--bg-secondary)'
                      }}>
                        {payout.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}

export default Ledger
