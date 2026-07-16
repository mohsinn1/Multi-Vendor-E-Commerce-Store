import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { Package, Truck, CheckCircle, RefreshCcw } from 'lucide-react'

function Orders() {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Fulfillment form states
  const [carrierMap, setCarrierMap] = useState({})
  const [trackingMap, setTrackingMap] = useState({})

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}vendor/orders/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (err) {
      console.error("Failed to load seller orders", err)
    } finally {
      setLoading(false)
    }
  }

  const handleFulfillSubmit = async (subOrderId) => {
    const carrier = carrierMap[subOrderId] || ''
    const tracking = trackingMap[subOrderId] || ''

    if (!carrier || !tracking) {
      alert("Please supply carrier and tracking number.")
      return
    }

    try {
      const response = await fetch(`${API_URL}vendor/orders/${subOrderId}/fulfill/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'shipped',
          carrier: carrier,
          tracking_number: tracking
        })
      })

      if (response.ok) {
        alert("Package dispatched!")
        fetchOrders()
      } else {
        alert("Fulfillment failed.")
      }
    } catch (err) {
      console.error("Failed to fulfill sub order", err)
    }
  }

  const handleMarkDelivered = async (subOrderId) => {
    try {
      const response = await fetch(`${API_URL}vendor/orders/${subOrderId}/fulfill/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'delivered'
        })
      })

      if (response.ok) {
        alert("Delivery verified! Escrow funds released to your wallet balance.")
        fetchOrders()
      } else {
        alert("Action failed.")
      }
    } catch (err) {
      console.error("Failed to verify delivery", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        RETRIEVING ORDER REGISTERS...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Routed Orders</h1>
          <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Fulfill incoming customer purchases and manage dispatches</p>
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No purchase packages are currently routed to your stall.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {orders.map(order => (
            <div key={order.id} className="crate-cell" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
              
              {/* Order Meta Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--primary)', paddingBottom: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={18} />
                  <span className="label-caps" style={{ fontWeight: 'bold' }}>Sub-Order Ref: #{order.id}</span>
                </div>
                
                {/* Status indicator */}
                <div>
                  {order.status === 'unfulfilled' && (
                    <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--bg-surface-low)', color: 'var(--text-secondary)', padding: '0.2rem 0.5rem', border: '1px solid var(--primary)' }}>
                      Awaiting Dispatch
                    </span>
                  )}
                  {order.status === 'shipped' && (
                    <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--primary)', padding: '0.2rem 0.5rem', border: '1px solid var(--primary)' }}>
                      In Transit
                    </span>
                  )}
                  {order.status === 'delivered' && (
                    <span className="label-caps" style={{ fontSize: '10px', backgroundColor: 'var(--success)', color: 'var(--bg-secondary)', padding: '0.2rem 0.5rem' }}>
                      Completed & Cleared
                    </span>
                  )}
                </div>
              </div>

              {/* Items in this order */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {order.items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontFamily: 'var(--font-sans)' }}>
                    <span>{item.quantity} x {item.product_title} ({item.variant_name})</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Financial Subtotal Info */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', borderTop: '1px dashed var(--border-soft)', paddingTop: '1rem', marginBottom: '1.5rem', fontSize: '13px', fontFamily: 'var(--font-mono)' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal:</span>
                  <p style={{ fontWeight: 'bold', marginTop: '0.25rem' }}>Rs. {parseFloat(order.subtotal).toFixed(2)}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Logistics Shipping:</span>
                  <p style={{ fontWeight: 'bold', marginTop: '0.25rem' }}>Rs. {parseFloat(order.shipping_fee).toFixed(2)}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Bazaar commission:</span>
                  <p style={{ fontWeight: 'bold', marginTop: '0.25rem', color: 'var(--secondary)' }}>-Rs. {parseFloat(order.commission_deducted).toFixed(2)}</p>
                </div>
              </div>

              {/* Fulfillment Actions block */}
              {order.status === 'unfulfilled' && (
                <div style={{ border: '1px dashed var(--primary)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                  <h4 className="label-caps" style={{ fontSize: '11px', marginBottom: '1rem', color: 'var(--primary)' }}>Fulfill Shipping manifest</h4>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <input 
                      type="text" 
                      placeholder="Shipping Carrier (e.g. UPS)" 
                      value={carrierMap[order.id] || ''}
                      onChange={(e) => setCarrierMap({ ...carrierMap, [order.id]: e.target.value })}
                      style={{ flex: 1, padding: '0.5rem', border: '1px solid var(--primary)', outline: 'none', background: 'var(--bg-secondary)' }}
                    />
                    <input 
                      type="text" 
                      placeholder="Tracking Code" 
                      value={trackingMap[order.id] || ''}
                      onChange={(e) => setTrackingMap({ ...trackingMap, [order.id]: e.target.value })}
                      style={{ flex: 1, padding: '0.5rem', border: '1px solid var(--primary)', outline: 'none', background: 'var(--bg-secondary)' }}
                    />
                    <button 
                      onClick={() => handleFulfillSubmit(order.id)}
                      className="btn-add-product"
                      style={{ width: 'auto', padding: '0.5rem 1.5rem', cursor: 'pointer' }}
                    >
                      <span className="label-caps">Dispatch Package</span>
                    </button>
                  </div>
                </div>
              )}

              {order.status === 'shipped' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--primary)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                  <div>
                    <span className="label-caps" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Transit Code</span>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{order.carrier} : {order.tracking_number}</p>
                  </div>
                  <button 
                    onClick={() => handleMarkDelivered(order.id)}
                    className="btn-add-product"
                    style={{ width: 'auto', padding: '0.5rem 1.5rem', cursor: 'pointer', backgroundColor: 'var(--success)', border: 'none', color: 'var(--bg-secondary)' }}
                  >
                    <span className="label-caps">Mark as Delivered</span>
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
