import React, { useState, useEffect } from 'react'
import { API_URL } from '../../../stores/authStore'
import { useAuth } from '../../../stores/authStore'
import { RefreshCw, Check, X, Edit2 } from 'lucide-react'

function Inventory() {
  const { token } = useAuth()
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingOfferId, setEditingOfferId] = useState(null)
  
  // Inline edit state variables
  const [editPrice, setEditPrice] = useState('')
  const [editStock, setEditStock] = useState('')
  const [editShippingFee, setEditShippingFee] = useState('')

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await fetch(`${API_URL}offers/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setOffers(data)
      }
    } catch (err) {
      console.error("Failed to load inventory", err)
    } finally {
      setLoading(false)
    }
  }

  const handleStartEdit = (offer) => {
    setEditingOfferId(offer.id)
    setEditPrice(offer.price)
    setEditStock(offer.stock)
    setEditShippingFee(offer.shipping_fee)
  }

  const handleSaveEdit = async (offerId) => {
    try {
      const response = await fetch(`${API_URL}offers/${offerId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          price: editPrice,
          stock: parseInt(editStock),
          shipping_fee: editShippingFee
        })
      })

      if (response.ok) {
        setEditingOfferId(null)
        fetchInventory()
      } else {
        alert("Failed to save changes. Make sure price and stock are valid.")
      }
    } catch (err) {
      console.error("Failed to update inventory offer", err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        RETRIEVING INVENTORY MATRIX...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', textTransform: 'uppercase' }}>Inventory</h1>
          <p className="label-caps" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Manage your active products and variations</p>
        </div>
      </header>

      {offers.length === 0 ? (
        <div className="crate-cell" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          You do not have any listings in your catalog. Click "Add Product" in the sidebar to establish a listing.
        </div>
      ) : (
        <div className="crate-cell" style={{ overflowX: 'auto', backgroundColor: 'var(--bg-secondary)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-sans)' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--primary)', backgroundColor: 'var(--bg-tertiary)' }}>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px' }}>Product & Variant</th>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px' }}>SKU</th>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px' }}>Price</th>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px' }}>Stock</th>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px' }}>Shipping Fee</th>
                <th className="label-caps" style={{ padding: '1rem', fontSize: '11px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map(offer => (
                <tr key={offer.id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{offer.product_title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{offer.variant_name}</div>
                  </td>
                  <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                    SKU-T-{offer.variant}
                  </td>
                  
                  {/* Inline Edit Controls */}
                  {editingOfferId === offer.id ? (
                    <>
                      <td style={{ padding: '0.75rem' }}>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          style={{ width: '80px', padding: '0.4rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)' }}
                        />
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <input 
                          type="number" 
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          style={{ width: '70px', padding: '0.4rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)' }}
                        />
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={editShippingFee}
                          onChange={(e) => setEditShippingFee(e.target.value)}
                          style={{ width: '70px', padding: '0.4rem', border: '1px solid var(--primary)', background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)' }}
                        />
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button onClick={() => handleSaveEdit(offer.id)} style={{ padding: '0.4rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', cursor: 'pointer', color: 'var(--success)' }}>
                            <Check size={16} />
                          </button>
                          <button onClick={() => setEditingOfferId(null)} style={{ padding: '0.4rem', border: '1px solid var(--primary)', background: 'var(--bg-secondary)', cursor: 'pointer', color: 'var(--secondary)' }}>
                            <X size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                        Rs. {parseFloat(offer.price).toFixed(2)}
                      </td>
                      <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)' }}>
                        {offer.stock} pcs
                      </td>
                      <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                        Rs. {parseFloat(offer.shipping_fee).toFixed(2)}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button 
                          onClick={() => handleStartEdit(offer)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <Edit2 size={14} /> <span className="label-caps" style={{ fontSize: '10px' }}>Edit</span>
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Inventory
