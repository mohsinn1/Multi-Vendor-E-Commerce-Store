import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { Package, Truck, CheckCircle, RefreshCcw } from 'lucide-react'

function CustomerOrders() {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewItemId, setReviewItemId] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewProductId, setReviewProductId] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}customer/orders/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (err) {
      console.error("Failed to load customer orders", err)
    } finally {
      setLoading(false)
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          product: reviewProductId,
          rating: reviewRating,
          comment: reviewComment
        })
      })

      if (response.ok) {
        alert("Review submitted successfully!")
        setReviewItemId(null)
        setReviewComment('')
      }
    } catch (err) {
      console.error("Failed to submit review", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        LOADING ORDER HISTORIES...
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem', paddingBottom: '5rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Your Purchases</h1>
          <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Track split packages and leave feedback</p>
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          You have not completed any purchases inside the Bazaar.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {orders.map(order => (
            <div key={order.id} className="crate-cell" style={{ padding: '2rem', backgroundColor: 'var(--bg-secondary)' }}>
              
              {/* Order Meta */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Master Order ID</span>
                  <h3 style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>#{order.id}</h3>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Authorized Payout</span>
                  <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--primary)' }}>
                    Rs. {parseFloat(order.total_amount).toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Sub Orders (Split Packages) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {order.sub_orders?.map(sub => (
                  <div key={sub.id} style={{ border: '1px solid var(--primary)', padding: '1.5rem', backgroundColor: 'var(--bg-primary)' }}>
                    
                    {/* Sub Order Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-soft)', paddingBottom: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Package size={18} />
                        <span className="label-caps" style={{ fontWeight: 'bold' }}>Package from: {sub.vendor_name}</span>
                      </div>
                      
                      {/* Status Badges */}
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {sub.status === 'unfulfilled' && (
                          <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--bg-surface-low)', color: 'var(--text-secondary)', padding: '0.2rem 0.5rem', border: '1px solid var(--primary)' }}>
                            <RefreshCcw size={10} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} />
                            Awaiting Dispatch
                          </span>
                        )}
                        {sub.status === 'shipped' && (
                          <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--primary)', padding: '0.2rem 0.5rem', border: '1px solid var(--primary)' }}>
                            <Truck size={10} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} />
                            Dispatched
                          </span>
                        )}
                        {sub.status === 'delivered' && (
                          <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--success)', color: 'var(--bg-secondary)', padding: '0.2rem 0.5rem' }}>
                            <CheckCircle size={10} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} />
                            Received
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tracking Info if Dispatched/Delivered */}
                    {(sub.carrier || sub.tracking_number) && (
                      <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '0.75rem', fontSize: '12px', fontFamily: 'var(--font-mono)', marginBottom: '1rem', borderLeft: '3px solid var(--primary)' }}>
                        Carrier: {sub.carrier || 'Bazaar Logistics'} | Tracking Code: {sub.tracking_number || 'Pending'}
                      </div>
                    )}

                    {/* Items inside this Sub Order */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {sub.items?.map(item => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                          <div>
                            <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold' }}>{item.product_title}</p>
                            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Variant: {item.variant_name} | Qty: {item.quantity}</p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <span style={{ fontFamily: 'var(--font-mono)' }}>
                              Rs. {(parseFloat(item.price) * item.quantity).toFixed(2)}
                            </span>
                            
                            {/* Leave Review Option if Delivered */}
                            {sub.status === 'delivered' && (
                              <button 
                                onClick={() => {
                                  setReviewItemId(item.id)
                                  setReviewProductId(item.offer?.variant?.product || item.id) // Fallback
                                }} 
                                className="label-caps" 
                                style={{ padding: '0.4rem 0.8rem', border: '1px solid var(--primary)', cursor: 'pointer', background: 'var(--bg-secondary)', fontSize: '10px' }}
                              >
                                Review Item
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Review Form Drawer */}
                    {reviewItemId && sub.items?.find(i => i.id === reviewItemId) && (
                      <form onSubmit={handleReviewSubmit} style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--border-soft)' }}>
                        <h4 className="label-caps" style={{ fontSize: '11px', marginBottom: '1rem' }}>Write Review for Item</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label className="label-caps" style={{ fontSize: '11px' }}>Rating</label>
                            <select 
                              value={reviewRating} 
                              onChange={(e) => setReviewRating(parseInt(e.target.value))}
                              style={{ padding: '0.25rem', border: '1px solid var(--primary)' }}
                            >
                              {[5, 4, 3, 2, 1].map(num => (
                                <option key={num} value={num}>{num} Stars</option>
                              ))}
                            </select>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <label className="label-caps" style={{ fontSize: '11px' }}>Comment</label>
                            <textarea 
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              rows={3}
                              required
                              style={{ padding: '0.5rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)' }}
                            />
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" className="btn-add-product" style={{ padding: '0.5rem 1rem', width: 'auto' }}>
                              <span className="label-caps">Submit</span>
                            </button>
                            <button type="button" onClick={() => setReviewItemId(null)} className="btn-add-product" style={{ padding: '0.5rem 1rem', width: 'auto', background: 'none' }}>
                              <span className="label-caps">Cancel</span>
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                  </div>
                ))}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CustomerOrders
