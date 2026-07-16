import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../../stores/cartStore'
import { useAuth } from '../../../stores/authStore'
import { ShieldCheck, Truck, ArrowLeft } from 'lucide-react'

function Checkout() {
  const { cartItems, getGroupedItems, checkout } = useCart()
  const { token } = useAuth()
  const navigate = useNavigate()

  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zip, setZip] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderResult, setOrderResult] = useState(null)
  const [error, setError] = useState('')

  const groups = getGroupedItems()

  // Calculate totals
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (parseFloat(item.offer.price) * item.quantity), 0)
  const totalShipping = groups.reduce((acc, group) => acc + group.shippingFee, 0)
  const grandTotal = itemsSubtotal + totalShipping

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    const shippingAddress = { street, city, state, zip }
    const res = await checkout(shippingAddress, token)

    setIsSubmitting(false)
    if (res.success) {
      setOrderResult(res.order)
    } else {
      setError(res.error)
    }
  }

  // If order was successfully completed, show checkout success screen
  if (orderResult) {
    return (
      <div style={{ maxWidth: '600px', margin: '4rem auto', padding: '2rem' }}>
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderWidth: '2px' }}>
          <ShieldCheck size={48} style={{ color: 'var(--success)', marginBottom: '1rem' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '1rem', textTransform: 'uppercase' }}>Purchase Confirmed</h2>
          <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Payment authorized and split orders successfully routed to vendors.
          </p>

          <div style={{ textAlign: 'left', backgroundColor: 'var(--bg-primary)', padding: '1.5rem', marginBottom: '2rem', border: '1px dashed var(--primary)' }}>
            <p className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Master Order details</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '0.5rem', fontWeight: 'bold' }}>
              Order Reference ID: #{orderResult.id}
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '0.25rem' }}>
              Amount Paid: Rs. {parseFloat(orderResult.total_amount).toFixed(2)}
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '0.25rem' }}>
              Shipping to: {orderResult.shipping_address?.street}, {orderResult.shipping_address?.city}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button onClick={() => navigate('/customer/orders')} className="btn-add-product" style={{ padding: '1rem', cursor: 'pointer', backgroundColor: 'var(--secondary)', color: 'var(--bg-secondary)' }}>
              <span className="label-caps">Track Orders</span>
            </button>
            <button onClick={() => navigate('/')} className="btn-add-product" style={{ padding: '1rem', cursor: 'pointer', background: 'none' }}>
              <span className="label-caps">Return to Market</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem', paddingBottom: '5rem' }}>
      
      {/* Back button */}
      <div style={{ marginBottom: '2rem' }}>
        <button onClick={() => navigate('/cart')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> <span className="label-caps">Return to Cart</span>
        </button>
      </div>

      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '3rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Bazaar Check-out</h1>
      </header>

      {error && (
        <div className="crate-cell" style={{ borderColor: 'var(--error)', backgroundColor: 'var(--bg-surface-low)', color: 'var(--error)', padding: '1rem', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {/* Checkout Form & Summary Split */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="checkout-grid-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
          
          {/* Left Form (7 columns) */}
          <form onSubmit={handleSubmit} style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '2rem' }} className="checkout-form-column">
            
            {/* Shipping Address Block */}
            <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
              <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
                1. Delivery Manifest
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label className="label-caps">Street Address</label>
                  <input 
                    type="text" 
                    value={street} 
                    onChange={(e) => setStreet(e.target.value)} 
                    required 
                    style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    placeholder="e.g. 102 Bazaar Boulevard"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label className="label-caps">City</label>
                    <input 
                      type="text" 
                      value={city} 
                      onChange={(e) => setCity(e.target.value)} 
                      required 
                      style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label className="label-caps">State</label>
                    <input 
                      type="text" 
                      value={state} 
                      onChange={(e) => setState(e.target.value)} 
                      required 
                      style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label className="label-caps">ZIP / Postal</label>
                    <input 
                      type="text" 
                      value={zip} 
                      onChange={(e) => setZip(e.target.value)} 
                      required 
                      style={{ padding: '0.75rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', outline: 'none' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Payment Block */}
            <div className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
              <h2 className="label-caps" style={{ fontSize: '14px', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
                2. Transaction Details
              </h2>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', border: '1px dashed var(--primary)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                <ShieldCheck size={28} style={{ color: 'var(--success)' }} />
                <div>
                  <h4 className="label-caps" style={{ fontSize: '12px', color: 'var(--primary)' }}>Authorized Escrow Authorization</h4>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Payment will be simulation-approved. Funds are locked securely in split escrow nodes.
                  </p>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-add-product" 
              disabled={isSubmitting}
              style={{ padding: '1.25rem', backgroundColor: 'var(--primary)', color: 'var(--bg-secondary)', cursor: 'pointer' }}
            >
              <span className="label-caps">{isSubmitting ? 'Authorizing Payout...' : 'Confirm Transaction'}</span>
            </button>
          </form>

          {/* Right Summary Column (5 columns) */}
          <aside style={{ gridColumn: 'span 5' }} className="checkout-summary-column">
            <div className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', textTransform: 'uppercase', marginBottom: '1rem', borderBottom: '1px solid var(--primary)', paddingBottom: '0.5rem' }}>
                Split Package list
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {groups.map(group => (
                  <div key={group.vendorId} style={{ borderBottom: '1px dashed var(--border-soft)', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className="label-caps" style={{ fontSize: '11px', color: 'var(--primary)' }}>
                        Package from: {group.vendorName}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                        Shipping: Rs. {group.shippingFee.toFixed(2)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {group.items.map(item => (
                        <div key={item.offer.id} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-sans)', fontSize: '13px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {item.quantity} x {item.offer.product_title} ({item.offer.variant_name})
                          </span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>
                            Rs. {(parseFloat(item.offer.price) * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Total calculations */}
              <div style={{ marginTop: '2rem', borderTop: '2px solid var(--primary)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Items sum:</span>
                  <span>Rs. {itemsSubtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Total Shipping:</span>
                  <span>Rs. {totalShipping.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: 'bold', borderTop: '1px solid var(--primary)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
                  <span className="label-caps" style={{ fontSize: '12px' }}>Total manifest</span>
                  <span style={{ color: 'var(--primary)' }}>Rs. {grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  )
}

export default Checkout
